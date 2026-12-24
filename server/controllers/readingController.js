import Capsule from '../models/capsule.js';
import { rooms } from '../live/index.js';
import { isLocked, isOwner } from '../utils/capsuleAccess.js';
import { distanceBetween, needsPlace, summarize } from '../utils/capsuleSummary.js';
import { failed, refuse } from '../utils/responses.js';
import { namesOf } from '../utils/users.js';

const MAX_PAGE_SIZE = 50;
const SOON_MS = 3 * 24 * 60 * 60 * 1000;
const NEARBY_KM = 10;
const EARTH_RADIUS_KM = 6371;
/** How close a reader has to be to open a capsule that is tied to a place. */
const PLACE_RADIUS_M = 500;

/** Lists only need these parts. */
const LIST_FIELDS =
  'title content inMaking locked lockDate lockLocation coordinates openedBy isCollab owner createdAt lastEdited';

const positiveInteger = (value, fallback, max = Number.MAX_SAFE_INTEGER) => {
  const number = Number.parseInt(value, 10);
  return Number.isInteger(number) && number > 0 ? Math.min(number, max) : fallback;
};

const toList = async (capsules, userId) => {
  const names = await namesOf(capsules.map((capsule) => capsule.owner));
  return capsules.map((capsule) => summarize(capsule, userId, names.get(capsule.owner)));
};

/** Capsules that were locked and whose date has come. Drafts are never public. */
const opened = (now = new Date()) => ({
  inMaking: false,
  $or: [{ locked: false }, { lockDate: { $lte: now } }],
});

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
  if (capsule.inMaking && !capsule.isCollab && !isOwner(capsule, req.user.id)) {
    refuse(res, 403, 'not-allowed', 'This capsule is still being made. Its maker has not shared it yet.');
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
      if (metres > PLACE_RADIUS_M) {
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

/** Everything the signed-in person made. GET /view/capsule/user */
export const myCapsules = async (req, res) => {
  try {
    const capsules = await Capsule.find({ owner: req.user.id })
      .select(LIST_FIELDS)
      .sort({ lastEdited: -1 })
      .lean();
    res.json(await toList(capsules, req.user.id));
  } catch (error) {
    failed(res, error, 'listing capsules');
  }
};

/** Other people's capsules that the signed-in person has worked on. GET /view/capsule/shared */
export const sharedCapsules = async (req, res) => {
  try {
    const capsules = await Capsule.find({ collaborators: req.user.id, owner: { $ne: req.user.id } })
      .select(LIST_FIELDS)
      .sort({ lastEdited: -1 })
      .lean();
    res.json(await toList(capsules, req.user.id));
  } catch (error) {
    failed(res, error, 'listing shared capsules');
  }
};

/** What the signed-in person bookmarked. GET /view/capsule/bookmarks */
export const bookmarkedCapsules = async (req, res) => {
  try {
    const capsules = await Capsule.find({ bookmarks: req.user.id })
      .select(LIST_FIELDS)
      .sort({ createdAt: -1 })
      .lean();
    res.json(await toList(capsules, req.user.id));
  } catch (error) {
    failed(res, error, 'listing bookmarks');
  }
};

/**
 * Capsules anyone may read, a page at a time.
 * GET /view/capsule?page=1&limit=10
 */
export const exploreCapsules = async (req, res) => {
  try {
    const page = positiveInteger(req.query.page, 1);
    const limit = positiveInteger(req.query.limit, 10, MAX_PAGE_SIZE);
    const skip = (page - 1) * limit;

    const [capsules, total] = await Promise.all([
      Capsule.find(opened()).select(LIST_FIELDS).sort({ createdAt: -1, _id: 1 }).skip(skip).limit(limit).lean(),
      Capsule.countDocuments(opened()),
    ]);

    res.json({
      data: await toList(capsules, req.user.id),
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      hasMore: skip + capsules.length < total,
    });
  } catch (error) {
    failed(res, error, 'listing capsules');
  }
};

/**
 * Locked capsules worth waiting for: those that open within three days, and
 * those close to the reader when a location is given.
 * GET /view/capsule/upcoming?latitude=&longitude=
 */
export const upcomingCapsules = async (req, res) => {
  try {
    const now = new Date();
    const latitude = Number.parseFloat(req.query.latitude);
    const longitude = Number.parseFloat(req.query.longitude);
    const nearby =
      Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180
        ? [{ coordinates: { $geoWithin: { $centerSphere: [[longitude, latitude], NEARBY_KM / EARTH_RADIUS_KM] } } }]
        : [];

    const capsules = await Capsule.find({
      locked: true,
      lockDate: { $gt: now },
      $or: [{ lockDate: { $lte: new Date(now.getTime() + SOON_MS) } }, ...nearby],
    })
      .select(LIST_FIELDS)
      .sort({ lockDate: 1 })
      .limit(MAX_PAGE_SIZE)
      .lean();
    res.json(await toList(capsules, req.user.id));
  } catch (error) {
    failed(res, error, 'listing locked capsules');
  }
};

/**
 * Finds capsules by title among the ones the signed-in person may see.
 * GET /view/capsule/search?q=
 */
export const searchCapsules = async (req, res) => {
  try {
    const words = String(req.query.q ?? '').trim().slice(0, 100);
    if (!words) return res.json([]);

    const title = new RegExp(words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const capsules = await Capsule.find({
      title,
      $or: [{ owner: req.user.id }, { collaborators: req.user.id }, opened()],
    })
      .select(LIST_FIELDS)
      .sort({ lastEdited: -1 })
      .limit(MAX_PAGE_SIZE)
      .lean();
    res.json(await toList(capsules, req.user.id));
  } catch (error) {
    failed(res, error, 'searching capsules');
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
