import Capsule from '../models/capsule.js';
import { rooms } from '../live/index.js';
import { canEdit, canKnow, isLocked, isOwner, isPrivate } from '../utils/capsuleAccess.js';
import { needsPlace } from '../utils/capsuleSummary.js';
import { distanceBetween, RADIUS_M } from '../utils/places.js';
import { failed, refuse } from '../utils/responses.js';
import { namesOf } from '../utils/users.js';

/** `null` when the capsule may be read, otherwise why not. */
const closedReason = (capsule, userId) => {
  if (isLocked(capsule)) return 'date';
  return !capsule.inMaking && needsPlace(capsule, userId) ? 'place' : null;
};

const describe = async (capsule, userId) => {
  const names = await namesOf([capsule.owner]);
  const closed = closedReason(capsule, userId);
  return {
    id: capsule._id,
    title: capsule.title,
    author: names.get(capsule.owner) ?? null,
    createdAt: capsule.createdAt,
    isOwner: isOwner(capsule, userId),
    isPrivate: isPrivate(capsule),
    canEdit: !closed && canEdit(capsule, userId),
    inMaking: capsule.inMaking,
    closed,
    unlockDate: capsule.lockDate ?? null,
    unlockLocation: capsule.lockLocation || null,
    content: closed ? null : capsule.content,
    likes: capsule.likes?.length ?? 0,
    isLiked: (capsule.likes ?? []).includes(userId),
    isBookmarked: (capsule.bookmarks ?? []).includes(userId),
  };
};

/** Finds a capsule that the signed-in person may know about. Answers the request when there is none. */
const findReadable = async (req, res) => {
  const capsule = await Capsule.findById(req.params.id).lean();
  if (!capsule) {
    refuse(res, 404, 'not-found', 'This capsule does not exist');
    return null;
  }
  if (!canKnow(capsule, req.user.id)) {
    refuse(
      res,
      403,
      'not-allowed',
      capsule.inMaking
        ? 'This capsule is still being made. Its maker has not shared it yet.'
        : 'This capsule is private. Only its maker and the people who worked on it can open it.'
    );
    return null;
  }
  return capsule;
};

/**
 * One capsule for the reading page. What is inside is left out while it is closed.
 * GET /view/capsule/:id
 */
export const readCapsule = async (req, res) => {
  try {
    await rooms.save(req.params.id);
    const capsule = await findReadable(req, res);
    if (capsule) res.json(await describe(capsule, req.user.id));
  } catch (error) {
    failed(res, error, 'loading capsule');
  }
};

/**
 * Opens a capsule that is tied to a place, for someone who is there.
 * POST /view/capsule/:id/open
 */
export const openAtPlace = async (req, res) => {
  try {
    const { latitude, longitude } = req.body ?? {};
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return refuse(res, 400, 'invalid', 'Your location could not be read');
    }

    const capsule = await findReadable(req, res);
    if (!capsule) return;
    if (closedReason(capsule, req.user.id) === 'date') {
      return refuse(res, 423, 'locked', 'It is not time to open this capsule yet');
    }

    if (needsPlace(capsule, req.user.id)) {
      const metres = distanceBetween([longitude, latitude], capsule.coordinates.coordinates);
      if (metres > RADIUS_M.here) {
        const away = metres < 1000 ? `${Math.round(metres / 10) * 10} m` : `${(metres / 1000).toFixed(metres < 10000 ? 1 : 0)} km`;
        return refuse(res, 403, 'too-far', `You are about ${away} away from the place where this capsule opens`);
      }
      await Capsule.updateOne({ _id: capsule._id }, { $addToSet: { openedBy: req.user.id } });
      capsule.openedBy = [...(capsule.openedBy ?? []), req.user.id];
    }
    res.json(await describe(capsule, req.user.id));
  } catch (error) {
    failed(res, error, 'opening capsule');
  }
};

/** Adds or removes the signed-in person from a list on the capsule. */
const mark = (field) => async (req, res) => {
  try {
    if (typeof req.body?.on !== 'boolean') return refuse(res, 400, 'invalid', 'Say whether it is on or off');
    const capsule = await findReadable(req, res);
    if (!capsule) return;

    await Capsule.updateOne(
      { _id: capsule._id },
      { [req.body.on ? '$addToSet' : '$pull']: { [field]: req.user.id } }
    );
    const updated = await describe(await Capsule.findById(capsule._id).lean(), req.user.id);
    res.json({ likes: updated.likes, isLiked: updated.isLiked, isBookmarked: updated.isBookmarked });
  } catch (error) {
    failed(res, error, `changing ${field}`);
  }
};

/** PUT /view/capsule/:id/like */
export const likeCapsule = mark('likes');
/** PUT /view/capsule/:id/bookmark */
export const bookmarkCapsule = mark('bookmarks');
