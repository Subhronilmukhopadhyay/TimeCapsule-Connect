/**
 * Who may do what with a capsule.
 *
 * - The owner can do everything: edit, lock, delete, and turn live editing on or off.
 * - Anyone else who is signed in can edit only while live editing is on.
 * - Nobody can edit or delete a locked capsule, and nobody sees what is inside it.
 * - A capsule that is still being made can be read by its owner, and by others
 *   only while live editing is on.
 * - Whoever locks a capsule chooses who it is for: everyone who is signed in, or
 *   only its owner and the people who have edited it live. Nobody else gets to
 *   know that a private capsule exists.
 */

/** The values of `audience`. Capsules locked before there was a choice have none, and are for everyone. */
export const AUDIENCES = ['everyone', 'invited'];

export const isOwner = (capsule, userId) => String(capsule.owner) === String(userId);

/**
 * A capsule opens the moment its date arrives. The scheduled job clears the
 * stored flag later, so the date is checked here instead of waiting for it.
 */
export const isLocked = (capsule, now = Date.now()) =>
  Boolean(capsule.locked) && !(capsule.lockDate && new Date(capsule.lockDate).getTime() <= now);

export const canDelete = (capsule, userId) => isOwner(capsule, userId) && !isLocked(capsule);

/** Finds the capsules that `isLocked` calls open, for deciding and changing in one step. */
export const notLocked = (now = new Date()) => ({
  $or: [{ locked: { $ne: true } }, { lockDate: { $lte: now } }],
});

export const canEdit = (capsule, userId) =>
  !isLocked(capsule) && (isOwner(capsule, userId) || Boolean(capsule.isCollab));

export const isPrivate = (capsule) => capsule.audience === 'invited';

const workedOn = (capsule, userId) => (capsule.collaborators ?? []).map(String).includes(String(userId));

/** Whether somebody may know about a capsule. It can still be closed for them. */
export const canKnow = (capsule, userId) =>
  isOwner(capsule, userId) ||
  Boolean(capsule.isCollab) ||
  (!capsule.inMaking && (!isPrivate(capsule) || workedOn(capsule, userId)));

/** Finds the capsules that `canKnow` allows. */
export const knownTo = (userId) => ({
  $or: [
    { owner: userId },
    { isCollab: true },
    { inMaking: false, audience: { $ne: 'invited' } },
    { inMaking: false, collaborators: userId },
  ],
});
