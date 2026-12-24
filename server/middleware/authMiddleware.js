import { findUserById } from '../controllers/authController.js';
import { isCurrent, needsRenewal, readSession, startSession } from '../utils/session.js';

/**
 * Who a session cookie belongs to. Looked up every time, so that a session ends
 * at once when its account is deleted or gets another password.
 * @returns {Promise<{session: object, account: object}|null>}
 */
export const findSignedIn = async (token) => {
  const session = readSession(token);
  const account = session && (await findUserById(session.id));
  return account && isCurrent(session, account) ? { session, account } : null;
};

/**
 * Lets signed-in people through.
 *
 * A session lasts an hour, but the hour restarts while someone keeps working.
 * Without that, saving started to fail in the middle of writing a capsule.
 */
const authenticate = async (req, res, next) => {
  const signedIn = await findSignedIn(req.cookies.token);

  // The cookie is left alone. Right after a change of password, an answer to an
  // older request would otherwise remove the new one.
  if (!signedIn) return res.status(401).json({ error: 'Please sign in to continue' });

  if (needsRenewal(signedIn.session)) startSession(res, signedIn.account);
  req.user = signedIn.session;
  req.account = signedIn.account;
  next();
};

export default authenticate;
