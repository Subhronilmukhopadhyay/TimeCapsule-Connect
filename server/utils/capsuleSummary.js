import { isLocked, isOwner } from './capsuleAccess.js';

const EXCERPT_LENGTH = 140;

/** Text of a block. The parts of a list are blocks too, so they get a space between them. */
const textOf = (node) => {
  if (!Array.isArray(node.children)) return node.text ?? '';
  return node.children.map((child) => (child.type === 'list-item' ? `${textOf(child)} ` : textOf(child))).join('');
};

/** The first words of a capsule, without its headings. */
export const excerptOf = (content) => {
  const text = (content ?? [])
    .filter((block) => !String(block.type).startsWith('heading'))
    .map(textOf)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > EXCERPT_LENGTH ? `${text.slice(0, EXCERPT_LENGTH).trimEnd()}…` : text;
};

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
  const closed = locked || (!capsule.inMaking && needsPlace(capsule, userId));
  const picture = (capsule.content ?? []).find((block) => block.type === 'image' && block.url);

  return {
    id: capsule._id,
    title: capsule.title,
    excerpt: closed ? '' : excerptOf(capsule.content),
    imageUrl: closed ? null : (picture?.url ?? null),
    inMaking: capsule.inMaking && !locked,
    locked,
    needsPlace: closed && !locked,
    unlockDate: capsule.lockDate ?? null,
    unlockLocation: capsule.lockLocation || null,
    isCollab: Boolean(capsule.isCollab),
    isOwner: isOwner(capsule, userId),
    owner: ownerName ?? null,
    createdAt: capsule.createdAt,
    lastEdited: capsule.lastEdited,
  };
};

const EARTH_RADIUS_M = 6371000;
const radians = (degrees) => (degrees * Math.PI) / 180;

/** Distance in metres between two [longitude, latitude] points. */
export const distanceBetween = ([lng1, lat1], [lng2, lat2]) => {
  const a =
    Math.sin(radians(lat2 - lat1) / 2) ** 2 +
    Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(radians(lng2 - lng1) / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(a)));
};
