import rateLimit from 'express-rate-limit';
import { cleanEmail } from '../utils/emails.js';
import { readSession } from '../utils/session.js';

const WINDOW_MS = 15 * 60 * 1000;
const ANONYMOUS_MAX = 600;
const FAILED_SIGN_INS_MAX = 10;

const signedInMax = () => Number(process.env.RATE_LIMIT_MAX) || 3000;

const tooMany = (error) => ({ code: 'too-many', error });

/**
 * Counts signed-in people one by one. Counting by network address made everyone
 * in the same house or office share one allowance, and locked them all out.
 */
export const generalLimiter = rateLimit({
  windowMs: WINDOW_MS,
  keyGenerator: (req) => {
    const session = readSession(req.cookies.token);
    return session ? `user ${session.id}` : `ip ${req.ip}`;
  },
  max: (req) => (readSession(req.cookies.token) ? signedInMax() : ANONYMOUS_MAX),
  message: tooMany('Too many requests. Please wait a few minutes and try again.'),
});

/** Slows down guessing the password of one account, without affecting anyone else. */
export const signInLimiter = rateLimit({
  windowMs: WINDOW_MS,
  max: FAILED_SIGN_INS_MAX,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `${req.path} ${req.ip} ${cleanEmail(req.body?.email)}`,
  message: tooMany('Too many failed attempts. Please wait 15 minutes and try again.'),
});
