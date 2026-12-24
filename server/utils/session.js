import jwt from 'jsonwebtoken';

const SESSION_MS = 60 * 60 * 1000;
/** Someone who is still working gets a fresh hour once this much has passed. */
const RENEW_AFTER_MS = 15 * 60 * 1000;

const isProduction = () => process.env.NODE_ENV === 'production';

/**
 * One definition of the session cookie for every sign-in path.
 *
 * Production serves the client and API from different hosts, so the cookie must
 * be SameSite=None; Secure. Locally both are on localhost (cookies ignore the
 * port) where Lax works and None would be rejected outright for lacking Secure.
 */
export const sessionCookieOptions = () => ({
  httpOnly: true,
  secure: isProduction(),
  sameSite: isProduction() ? 'None' : 'Lax',
  maxAge: SESSION_MS,
});

/** Signs a user in by setting the session cookie. */
export const startSession = (res, { id, email }) => {
  const token = jwt.sign({ id, email }, process.env.JWT_SECRET, { expiresIn: SESSION_MS / 1000 });
  res.cookie('token', token, sessionCookieOptions());
};

/** clearCookie only matches when the attributes match how the cookie was set. */
export const endSession = (res) => {
  const { maxAge: _maxAge, ...options } = sessionCookieOptions();
  res.clearCookie('token', options);
};

/** @returns {{id: number, email?: string, iat: number}|null} null when missing, damaged or expired */
export const readSession = (token) => {
  if (!token) return null;
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
};

export const needsRenewal = (session, now = Date.now()) =>
  now - session.iat * 1000 > RENEW_AFTER_MS;
