import { endSession, needsRenewal, readSession, startSession } from '../utils/session.js';

/**
 * Lets signed-in people through.
 *
 * A session lasts an hour, but the hour restarts while someone keeps working.
 * Without that, saving started to fail in the middle of writing a capsule.
 */
const authenticate = (req, res, next) => {
  const token = req.cookies.token;
  const session = readSession(token);

  if (!session) {
    if (token) endSession(res);
    return res.status(401).json({ error: 'Please sign in to continue' });
  }

  if (needsRenewal(session)) startSession(res, session);
  req.user = session;
  next();
};

export default authenticate;
