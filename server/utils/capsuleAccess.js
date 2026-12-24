/**
 * Who may do what with a capsule.
 *
 * - The owner can do everything: edit, lock, and turn live editing on or off.
 * - Anyone else who is signed in can edit only while live editing is on.
 * - Nobody can edit a locked capsule, and nobody sees what is inside it.
 * - A capsule that is still being made can be read by its owner, and by others
 *   only while live editing is on. Once it has opened, anyone signed in can read it.
 */

export const isOwner = (capsule, userId) => String(capsule.owner) === String(userId);

/**
 * A capsule opens the moment its date arrives. The scheduled job clears the
 * stored flag later, so the date is checked here instead of waiting for it.
 */
export const isLocked = (capsule, now = Date.now()) =>
  Boolean(capsule.locked) && !(capsule.lockDate && new Date(capsule.lockDate).getTime() <= now);

export const canEdit = (capsule, userId) =>
  !isLocked(capsule) && (isOwner(capsule, userId) || Boolean(capsule.isCollab));
