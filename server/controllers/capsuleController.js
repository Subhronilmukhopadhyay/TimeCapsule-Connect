import Capsule from '../models/capsule.js';
import Activity from '../models/activity.js';
import LiveDoc from '../models/liveDoc.js';
import { CLOSE } from '../live/closeCodes.js';
import { liveSession, rooms } from '../live/index.js';
import { cleanEntries, listActivity, recordActivity } from '../utils/activityLog.js';
import { AUDIENCES, canDelete, canEdit, isOwner, notLocked } from '../utils/capsuleAccess.js';
import { factsOf } from '../utils/capsuleFacts.js';
import { needsPlace } from '../utils/capsuleSummary.js';
import { generateTimeCapsuleId } from '../utils/idGenerator.js';
import { media } from '../utils/media.js';
import { failed, refuse } from '../utils/responses.js';
import { findUser } from '../utils/users.js';

const DEFAULT_TITLE = 'Untitled Capsule';

const cleanTitle = (title) => (typeof title === 'string' ? title.trim().slice(0, 200) : '') || DEFAULT_TITLE;

const lockDetails = (capsule) => ({
  title: capsule.title,
  unlockDate: capsule.lockDate ?? null,
  unlockLocation: capsule.lockLocation || null,
});

/**
 * Finds the capsule named in the address and checks that the signed-in person
 * may edit it. Answers the request itself, and returns null, when they may not.
 */
const findEditable = async (req, res, { ownerOnly = false } = {}) => {
  const capsule = await Capsule.findById(req.params.id);

  if (!capsule) {
    refuse(res, 404, 'not-found', 'This capsule does not exist');
    return null;
  }

  const owner = isOwner(capsule, req.user.id);
  if (ownerOnly ? !owner : !owner && !capsule.isCollab) {
    refuse(
      res,
      403,
      'not-allowed',
      ownerOnly
        ? 'Only the person who made this capsule can do that'
        : 'Only the person who made this capsule can change it. They can turn on live editing to let you in.'
    );
    return null;
  }

  if (!canEdit(capsule, req.user.id)) {
    refuse(res, 423, 'locked', 'This capsule is locked and cannot be changed', lockDetails(capsule));
    return null;
  }

  // The editor shows what is inside, so it asks for the same as the reading page.
  if (!capsule.inMaking && needsPlace(capsule, req.user.id)) {
    refuse(res, 403, 'place', 'Open this capsule at its place first', lockDetails(capsule));
    return null;
  }

  return capsule;
};

/** Notes something the server knows happened. A problem here never fails the request. */
const note = async (capsuleId, userId, entry) => {
  try {
    const user = await findUser(userId);
    await recordActivity(capsuleId, user, [{ count: 1, ...entry }]);
    await rooms.announceActivity(capsuleId);
  } catch (error) {
    console.error('Could not note activity:', error);
  }
};

/**
 * Everything the editor needs to open a capsule.
 * GET /create/capsule/:id
 */
export const getCapsule = async (req, res) => {
  try {
    let capsule = await findEditable(req, res);
    if (!capsule) return;

    if (capsule.isCollab) {
      // Live editing saves with a short delay, so make sure this is the latest version.
      await rooms.save(capsule._id);
      capsule = await Capsule.findById(capsule._id);
    }

    res.json({
      id: capsule._id,
      title: capsule.title,
      content: capsule.content,
      revision: capsule.revision,
      lastEdited: capsule.lastEdited,
      isOwner: isOwner(capsule, req.user.id),
      isCollab: capsule.isCollab,
      liveSession: capsule.isCollab ? (await liveSession(capsule._id)).session : null,
    });
  } catch (error) {
    failed(res, error, 'loading capsule');
  }
};

/**
 * POST /create/capsule
 */
export const createCapsule = async (req, res) => {
  try {
    const { title, content } = req.body ?? {};
    if (!Array.isArray(content)) return refuse(res, 400, 'invalid', 'The capsule has no content');

    const draft = { _id: await generateTimeCapsuleId(), title: cleanTitle(title), content, inMaking: true };
    const capsule = await Capsule.create({ ...draft, ...factsOf(draft), owner: req.user.id });
    media.contentChanged([], capsule.content);
    await note(capsule._id, req.user.id, { kind: 'created' });
    res.status(201).json({ id: capsule._id, revision: capsule.revision });
  } catch (error) {
    if (error.name === 'ValidationError') return refuse(res, 400, 'invalid', 'The capsule could not be read');
    failed(res, error, 'creating capsule');
  }
};

/**
 * Saves a new version.
 *
 * `revision` says which version the changes were made to. If a newer one has
 * been saved in the meantime, from another tab or device, nothing is
 * overwritten and the browser asks what to do.
 *
 * PATCH /create/capsule/:id
 */
export const updateCapsule = async (req, res) => {
  try {
    const { title, content, revision } = req.body ?? {};
    if (content !== undefined && !Array.isArray(content)) {
      return refuse(res, 400, 'invalid', 'The capsule has no content');
    }

    const capsule = await findEditable(req, res);
    if (!capsule) return;

    if (capsule.isCollab) {
      return refuse(res, 409, 'live', 'This capsule is now being edited live. Open it again to join.');
    }

    // Capsules saved before revisions existed have none, which counts as 0.
    const sameVersion = Number.isInteger(revision) ? { revision: revision === 0 ? { $in: [0, null] } : revision } : {};
    const changes = {
      ...(title !== undefined ? { title: cleanTitle(title) } : {}),
      ...(content !== undefined ? { content } : {}),
    };
    const saved = await Capsule.findOneAndUpdate(
      { _id: capsule._id, ...sameVersion },
      {
        $set: {
          ...changes,
          ...factsOf({ ...capsule.toObject(), ...changes }),
          lastEdited: new Date(),
        },
        $inc: { revision: 1 },
      },
      { returnDocument: 'after' }
    );
    if (!saved) {
      return refuse(res, 409, 'conflict', 'This capsule was changed in another tab or on another device.');
    }

    if (content !== undefined) media.contentChanged(capsule.content, saved.content);
    res.json({ id: saved._id, revision: saved.revision, lastEdited: saved.lastEdited });
  } catch (error) {
    if (error.name === 'CastError' || error.name === 'ValidationError') {
      return refuse(res, 400, 'invalid', 'The capsule could not be read');
    }
    failed(res, error, 'saving capsule');
  }
};

/**
 * Turns live editing on or off. Only the owner can.
 * POST /create/capsule/capsules/:id/collab
 */
export const setCapsuleCollab = async (req, res) => {
  try {
    const { isCollab } = req.body ?? {};
    if (typeof isCollab !== 'boolean') return refuse(res, 400, 'invalid', 'Say whether live editing is on or off');

    const capsule = await findEditable(req, res, { ownerOnly: true });
    if (!capsule) return;

    if (capsule.isCollab !== isCollab) {
      if (!isCollab) await rooms.close(capsule._id, CLOSE.ended, 'live editing was turned off');
      // Every live session starts from the saved capsule, never from an older shared document.
      await LiveDoc.deleteOne({ _id: capsule._id });
      await Capsule.updateOne({ _id: capsule._id }, { $set: { isCollab } });
      await note(capsule._id, req.user.id, { kind: isCollab ? 'live-on' : 'live-off' });
    }

    res.json({
      isCollab,
      liveSession: isCollab ? (await liveSession(capsule._id)).session : null,
    });
  } catch (error) {
    failed(res, error, 'changing live editing');
  }
};

/**
 * Locks a capsule until a date and, if given, to a place, for everyone or only
 * for the people who worked on it. Only the owner can.
 * PATCH /create/capsule/:id/lock
 */
export const lockCapsule = async (req, res) => {
  try {
    // Only these four are read. The browser cannot change anything else about
    // the capsule here, such as who owns it or when it was made.
    const { lockDate, lockLocation, coordinates, audience } = req.body?.lockSettings ?? {};

    const opensAt = new Date(lockDate);
    if (!lockDate || Number.isNaN(opensAt.getTime())) {
      return refuse(res, 400, 'invalid', 'Choose the day the capsule should open');
    }
    if (opensAt.getTime() <= Date.now()) {
      return refuse(res, 400, 'invalid', 'The opening day has to be in the future');
    }
    // Never guessed, because locking cannot be undone.
    if (!AUDIENCES.includes(audience)) {
      return refuse(res, 400, 'invalid', 'Choose who can open the capsule');
    }

    const capsule = await findEditable(req, res, { ownerOnly: true });
    if (!capsule) return;

    if (capsule.isCollab) {
      await rooms.close(capsule._id, CLOSE.locked, 'the capsule was locked');
      await LiveDoc.deleteOne({ _id: capsule._id });
    }

    const [lng, lat] = coordinates?.coordinates ?? [];
    const hasPlace = Number.isFinite(lng) && Number.isFinite(lat);
    const settings = {
      audience,
      inMaking: false,
      locked: true,
      lockDate: opensAt,
      lockLocation: typeof lockLocation === 'string' ? lockLocation.trim().slice(0, 300) : '',
      ...(hasPlace ? { coordinates: { type: 'Point', coordinates: [lng, lat] } } : {}),
    };
    // Read again, because closing the live room saved the last changes.
    const { title, content } = await Capsule.findById(capsule._id).select('title content').lean();
    const locked = await Capsule.findByIdAndUpdate(
      capsule._id,
      {
        $set: {
          ...settings,
          ...factsOf({ _id: capsule._id, title, content, ...settings }),
          isCollab: false,
          openedBy: [],
        },
        ...(hasPlace ? {} : { $unset: { coordinates: 1, cells: 1 } }),
      },
      { returnDocument: 'after', runValidators: true }
    );
    await note(capsule._id, req.user.id, { kind: 'locked', detail: opensAt.toISOString() });

    res.json({ success: true, id: locked._id, ...lockDetails(locked) });
  } catch (error) {
    if (error.name === 'ValidationError') return refuse(res, 400, 'invalid', 'That place is not valid');
    failed(res, error, 'locking capsule');
  }
};

/**
 * Deletes a draft or a capsule that has unlocked. Only the owner can, and a
 * locked capsule stays until its date.
 * DELETE /create/capsule/:id
 */
export const deleteCapsule = async (req, res) => {
  try {
    const { id } = req.params;
    const capsule = await Capsule.findById(id).select('title owner locked lockDate lockLocation').lean();
    if (!capsule) return refuse(res, 404, 'not-found', 'This capsule does not exist');
    if (!isOwner(capsule, req.user.id)) {
      return refuse(res, 403, 'not-allowed', 'Only the person who made this capsule can delete it');
    }

    const refuseLocked = () =>
      refuse(res, 423, 'locked', 'This capsule is locked and cannot be deleted before it opens', lockDetails(capsule));
    if (!canDelete(capsule, req.user.id)) return refuseLocked();

    // First, so that the last live changes are saved and their files are cleaned up too.
    await rooms.close(id, CLOSE.notFound, 'the capsule was deleted');
    // Checked again while deleting, because it may have been locked in another tab just now.
    const deleted = await Capsule.findOneAndDelete({ _id: id, owner: req.user.id, ...notLocked() }).lean();
    if (!deleted) {
      if (await Capsule.exists({ _id: id })) return refuseLocked();
      return refuse(res, 404, 'not-found', 'This capsule does not exist');
    }

    media.contentChanged(deleted.content, []);
    // The capsule is gone by now, so a problem with what is left over is not the person's problem.
    await Promise.all([LiveDoc.deleteOne({ _id: id }), Activity.deleteMany({ capsule: id })]).catch((error) =>
      console.error(`Could not clean up after capsule ${id}:`, error)
    );
    res.json({ id });
  } catch (error) {
    failed(res, error, 'deleting capsule');
  }
};

/**
 * Who did what, newest first. The owner can read it even while the capsule is locked.
 * GET /create/capsule/:id/activity
 */
export const getActivity = async (req, res) => {
  try {
    const capsule = await Capsule.findById(req.params.id).select('owner isCollab locked lockDate').lean();
    if (!capsule) return refuse(res, 404, 'not-found', 'This capsule does not exist');
    if (!isOwner(capsule, req.user.id) && !canEdit(capsule, req.user.id)) {
      return refuse(res, 403, 'not-allowed', 'You cannot see the activity of this capsule');
    }
    res.json(await listActivity(req.params.id));
  } catch (error) {
    failed(res, error, 'loading activity');
  }
};

/**
 * Notes what the signed-in person just did in the editor.
 * POST /create/capsule/:id/activity
 */
export const addActivity = async (req, res) => {
  try {
    const capsule = await findEditable(req, res);
    if (!capsule) return;

    const entries = cleanEntries(req.body?.entries);
    if (entries.length > 0) {
      await recordActivity(capsule._id, await findUser(req.user.id), entries);
      await rooms.announceActivity(capsule._id);
    }
    res.json(await listActivity(capsule._id));
  } catch (error) {
    failed(res, error, 'saving activity');
  }
};
