import { sortKey } from './capsuleFacts.js';

/**
 * Long lists are loaded a page at a time. Each page says where the next one
 * starts: after its last capsule. Counting from the beginning instead would make
 * the database walk past everything already shown, and repeat or skip capsules
 * when something is added in the meantime.
 */

export const PAGE_SIZE = 12;

const CURSOR = /^(\d{15})_([\w-]+)$/;

/** Where a page starts, as sent by the browser. Null for the first page. */
export const readCursor = (value) => (typeof value === 'string' && CURSOR.test(value) ? value : null);

/** Turns what was found, one more than fits, into a page. */
const toPage = (found, keyOf) => {
  const capsules = found.slice(0, PAGE_SIZE);
  return { capsules, next: found.length > PAGE_SIZE ? keyOf(capsules.at(-1)) : null };
};

/** Pages by the moment capsules opened, latest first, or for those still to open, soonest first. */
export const byOpening = {
  /** @param {string} now - what `keyAfter` answers; an address made by hand cannot get past it */
  opened: (cursor, now) => ({ opens: { $lt: cursor && cursor < now ? cursor : now } }),
  toOpen: (cursor, now) => ({ opens: { $gt: cursor && cursor > now ? cursor : now } }),
  sort: (isOpen) => ({ opens: isOpen ? -1 : 1 }),
  page: (found) => toPage(found, (capsule) => capsule.opens),
};

/** Pages of a person's own lists, by a date field, latest first. */
export const byDate = (field) => ({
  after(cursor) {
    if (!cursor) return {};
    const [, time, id] = CURSOR.exec(cursor);
    const date = new Date(Number(time));
    return { $or: [{ [field]: { $lt: date } }, { [field]: date, _id: { $lt: id } }] };
  },
  sort: { [field]: -1, _id: -1 },
  page: (found) => toPage(found, (capsule) => sortKey(capsule[field], capsule._id)),
});
