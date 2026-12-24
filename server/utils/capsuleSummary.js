import { canEdit, canKnow, isLocked, isOwner, isPrivate } from './capsuleAccess.js';
import { cardOf } from './capsuleFacts.js';

/** A locked capsule can also be tied to a place. Each reader has to go there once. */
export const needsPlace = (capsule, userId) =>
  Boolean(capsule.lockDate) &&
  capsule.coordinates?.coordinates?.length === 2 &&
  !(capsule.openedBy ?? []).map(String).includes(String(userId));

/**
 * What a list shows about a capsule. Lists never contain the capsule itself,
 * and nothing at all of what is inside one that is still closed for this reader.
 */
export const summarize = (capsule, userId, ownerName) => {
  const locked = isLocked(capsule);
  const waitsForPlace = !capsule.inMaking && needsPlace(capsule, userId);
  const closed = locked || waitsForPlace || !canKnow(capsule, userId);
  const { excerpt, imageUrl } = closed ? { excerpt: '', imageUrl: null } : (capsule.card ?? cardOf(capsule.content));

  return {
    id: capsule._id,
    title: capsule.title,
    excerpt,
    imageUrl: imageUrl ?? null,
    inMaking: capsule.inMaking && !locked,
    locked,
    needsPlace: waitsForPlace && !locked,
    unlockDate: capsule.lockDate ?? null,
    unlockLocation: capsule.lockLocation || null,
    isCollab: Boolean(capsule.isCollab),
    isPrivate: isPrivate(capsule),
    isOwner: isOwner(capsule, userId),
    canEdit: !closed && canEdit(capsule, userId),
    owner: ownerName ?? null,
    createdAt: capsule.createdAt,
    lastEdited: capsule.lastEdited,
  };
};
