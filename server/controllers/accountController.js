import bcrypt from 'bcrypt';
import { pool } from '../config/db.js';
import { CLOSE } from '../live/closeCodes.js';
import { rooms } from '../live/index.js';
import { findUserById, publicUser } from './authController.js';
import Activity from '../models/activity.js';
import Capsule from '../models/capsule.js';
import LiveDoc from '../models/liveDoc.js';
import { media } from '../utils/media.js';
import { failed, refuse } from '../utils/responses.js';
import { endSession, startSession } from '../utils/session.js';

const MAX_NEWS = 30;

/** Accounts made through Google have no password, so there is nothing to check for them. */
const knowsPassword = async (user, password) =>
  !user.password || (typeof password === 'string' && bcrypt.compare(password, user.password));

/** PATCH /api/account */
export const updateProfile = async (req, res) => {
  try {
    await pool.query('UPDATE userlogin SET name = $1 WHERE id = $2', [req.body.name, req.user.id]);
    res.json(publicUser(await findUserById(req.user.id)));
  } catch (error) {
    failed(res, error, 'updating profile');
  }
};

/** Changes the password, which signs out every other device. PUT /api/account/password */
export const changePassword = async (req, res) => {
  try {
    const user = await findUserById(req.user.id);
    if (!(await knowsPassword(user, req.body.currentPassword))) {
      return refuse(res, 403, 'wrong-password', 'Your current password is not correct');
    }
    const hash = await bcrypt.hash(req.body.newPassword, 10);
    // Only if it is still the password that was checked above. Signing in with
    // Google can remove it in the meantime, and it must not come back then.
    const { rowCount } = await pool.query(
      'UPDATE userlogin SET password = $1 WHERE id = $2 AND password IS NOT DISTINCT FROM $3',
      [hash, user.id, user.password]
    );
    if (rowCount === 0) {
      return refuse(res, 409, 'password-changed', 'Your password was just changed somewhere else. Please sign in again.');
    }

    const changed = await findUserById(user.id);
    startSession(res, changed);
    res.json(publicUser(changed));
    await rooms.dismiss(user.id, CLOSE.restarting, 'the password was changed');
  } catch (error) {
    failed(res, error, 'changing password');
  }
};

/** Deletes the account, every capsule it owns, and their files. DELETE /api/account */
export const deleteAccount = async (req, res) => {
  try {
    const user = await findUserById(req.user.id);
    if (!(await knowsPassword(user, req.body?.password))) {
      return refuse(res, 403, 'wrong-password', 'The password is not correct');
    }

    const ids = (await Capsule.find({ owner: user.id }).select('_id').lean()).map(({ _id }) => _id);
    await Promise.all(ids.map((id) => rooms.close(id, CLOSE.notFound, 'the capsule was deleted')));
    // One by one, because a capsule can be large.
    for await (const { content } of Capsule.find({ owner: user.id }).select('content').lean().cursor()) {
      await media.aboutToDelete(content);
    }
    await Promise.all([
      Capsule.deleteMany({ owner: user.id }),
      LiveDoc.deleteMany({ _id: { $in: ids } }),
      Activity.deleteMany({ $or: [{ capsule: { $in: ids } }, { user: user.id }] }),
      Capsule.updateMany(
        {},
        { $pull: { collaborators: user.id, likes: user.id, bookmarks: user.id, openedBy: user.id } }
      ),
    ]);
    // Last, so that a failure above can simply be tried again.
    await pool.query('DELETE FROM userlogin WHERE id = $1', [user.id]);

    endSession(res);
    res.json({ message: 'Account deleted' });
    await rooms.dismiss(user.id, CLOSE.signedOut, 'the account was deleted');
  } catch (error) {
    failed(res, error, 'deleting account');
  }
};

/**
 * What happened to the signed-in person's capsules: others working on them, and
 * capsules whose opening day has come. GET /api/account/news
 */
export const getNews = async (req, res) => {
  try {
    const capsules = await Capsule.find({ owner: req.user.id }).select('title lockDate inMaking').lean();
    const titles = new Map(capsules.map(({ _id, title }) => [_id, title]));

    const visits = await Activity.find({ capsule: { $in: [...titles.keys()] }, user: { $ne: req.user.id } })
      .sort({ at: -1 })
      .limit(MAX_NEWS)
      .lean();
    const openings = capsules.filter(
      ({ inMaking, lockDate }) => !inMaking && lockDate && lockDate <= new Date()
    );

    const news = [
      ...visits.map(({ _id, capsule, name, kind, what, count, at }) => ({
        id: String(_id),
        capsule,
        title: titles.get(capsule),
        name,
        kind,
        what,
        count,
        at,
      })),
      ...openings.map(({ _id, title, lockDate }) => ({
        id: `opened ${_id}`,
        capsule: _id,
        title,
        kind: 'opened',
        at: lockDate,
      })),
    ];
    res.json(news.sort((a, b) => b.at - a.at).slice(0, MAX_NEWS));
  } catch (error) {
    failed(res, error, 'loading news');
  }
};
