import crypto from 'crypto';
import { google } from 'googleapis';
import { pool } from '../config/db.js';
import {
  createOAuthClient,
  getClientUrl,
  isGoogleOAuthConfigured,
  GOOGLE_SCOPES,
} from '../config/googleOAuth.js';
import { resolveGoogleUser } from '../utils/googleAccountLink.js';
import { CLOSE } from '../live/closeCodes.js';
import { rooms } from '../live/index.js';
import { startSession } from '../utils/session.js';
import { findUserById } from './authController.js';
import 'dotenv/config';

const STATE_COOKIE = 'g_oauth_state';
const STATE_MAX_AGE = 10 * 60 * 1000; // 10 minutes
/** The address of a page the way browsers write it, and short enough for a cookie. */
const PAGE = /^\/[\x21-\x7e]{0,999}$/;

const isProduction = () => process.env.NODE_ENV === 'production';

const stateCookieOptions = () => ({
  httpOnly: true,
  secure: isProduction(),
  sameSite: isProduction() ? 'None' : 'Lax',
  maxAge: STATE_MAX_AGE,
});

/**
 * Sends the browser to the login page. `next` is the page the person wanted. It
 * comes from an address anyone can write, so it is only passed on: the login page
 * checks it, and leads there at once when the person is signed in.
 */
const toLogin = (res, params) =>
  res.redirect(`${getClientUrl()}/login?${new URLSearchParams(params)}`);

/** Sends the browser back to the login page with a readable reason. */
const failRedirect = (res, reason, next) => toLogin(res, { error: reason, ...(next ? { next } : {}) });

/**
 * Step 1: bounce the user to Google's consent screen.
 * GET /api/auth/google?next=
 */
export const googleAuthStart = (req, res) => {
  const wanted = String(req.query.next ?? '');
  const next = PAGE.test(wanted) ? wanted : '';

  if (!isGoogleOAuthConfigured()) {
    console.error('Google OAuth is not configured (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET)');
    return failRedirect(res, 'Google sign-in is not configured on this server', next);
  }

  // A random state value, echoed back by Google, proves the callback belongs to
  // a flow this browser actually started.
  const state = crypto.randomBytes(24).toString('hex');
  res.cookie(STATE_COOKIE, { state, next }, stateCookieOptions());

  const oauth2Client = createOAuthClient();
  const url = oauth2Client.generateAuthUrl({
    access_type: 'online',
    scope: GOOGLE_SCOPES,
    state,
    // Always let the user pick which Google account to use.
    prompt: 'select_account',
  });

  return res.redirect(url);
};

/**
 * Step 2: Google redirects back with a code. Exchange it, then find, link or
 * create the matching local account.
 * GET /api/auth/google/callback
 */
export const googleAuthCallback = async (req, res) => {
  if (!isGoogleOAuthConfigured()) {
    return failRedirect(res, 'Google sign-in is not configured on this server');
  }

  const { code, state, error: googleError } = req.query;
  const { state: expectedState, next } = req.cookies?.[STATE_COOKIE] ?? {};
  res.clearCookie(STATE_COOKIE, { ...stateCookieOptions(), maxAge: undefined });

  if (googleError) {
    // User pressed "Cancel" on the consent screen.
    return failRedirect(res, 'Google sign-in was cancelled', next);
  }

  if (!code || !state || !expectedState || state !== expectedState) {
    return failRedirect(res, 'Google sign-in failed verification. Please try again', next);
  }

  try {
    const oauth2Client = createOAuthClient();
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
    const { data: profile } = await oauth2.userinfo.get();

    const googleId = profile.id;
    const email = (profile.email || '').toLowerCase().trim();
    const displayName = profile.name || email.split('@')[0];
    const avatarUrl = profile.picture || null;

    if (!googleId || !email) {
      return failRedirect(res, 'Google did not return an email address', next);
    }

    // Only a Google-verified email may be used to claim an existing account,
    // otherwise anyone able to set an unverified address could take one over.
    if (profile.verified_email === false) {
      return failRedirect(res, 'Please verify your email with Google first', next);
    }

    const { id, outcome } = await findLinkOrCreateUser({ googleId, email, displayName, avatarUrl });

    startSession(res, await findUserById(id));
    if (next) toLogin(res, { next });
    else res.redirect(`${getClientUrl()}/dashboard`);

    if (outcome === 'merged') await rooms.dismiss(id, CLOSE.restarting, 'the password was removed');
  } catch (err) {
    console.error('Google OAuth callback failed:', err?.response?.data || err);
    if (res.headersSent) return;
    return failRedirect(res, 'Google sign-in failed. Please try again', next);
  }
};

/**
 * Runs the link-or-create decision inside a transaction, so two simultaneous
 * callbacks cannot create duplicate rows for the same person.
 * @returns {ReturnType<typeof resolveGoogleUser>}
 */
export const findLinkOrCreateUser = async (profile) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    const { id, outcome } = await resolveGoogleUser(client, profile);
    await client.query('COMMIT');

    if (outcome === 'merged') {
      console.log(`Linked Google account to existing user ${id} (${profile.email})`);
    }

    return { id, outcome };
  } catch (err) {
    try {
      await client.query('ROLLBACK');
    } catch {
      /* connection may already be unusable */
    }
    throw err;
  } finally {
    client.release();
  }
};
