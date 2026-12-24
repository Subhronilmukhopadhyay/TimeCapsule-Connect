import Capsule, { HERE_INDEX } from '../models/capsule.js';
import { knownTo, notLocked } from '../utils/capsuleAccess.js';
import { keyAfter, searchWords } from '../utils/capsuleFacts.js';
import { summarize } from '../utils/capsuleSummary.js';
import { byDate, byOpening, PAGE_SIZE, readCursor } from '../utils/pages.js';
import { around, distanceBetween, RADIUS_M } from '../utils/places.js';
import { failed, refuse } from '../utils/responses.js';
import { findPeople, findUser, namesOf } from '../utils/users.js';

const SOON_MS = 3 * 24 * 60 * 60 * 1000;
const MAX_PEOPLE = 8;
/** A search that takes longer than this is given up, so that it cannot slow down everyone else. */
const SEARCH_MS = 2000;
const TOO_SLOW = 50; // the code MongoDB answers with when that happens

const PUBLIC = { audience: 'everyone' };

/** Lists only need these parts. Of the long lists of people, only whether the reader is in them. */
const listFields = (userId) => ({
  ...Object.fromEntries(
    ['title', 'card', 'inMaking', 'locked', 'lockDate', 'lockLocation', 'coordinates', 'isCollab', 'owner',
      'audience', 'opens', 'createdAt', 'lastEdited'].map((field) => [field, 1])
  ),
  openedBy: { $elemMatch: { $eq: userId } },
  collaborators: { $elemMatch: { $eq: userId } },
});

/** One more than fits on a page, to know whether there is another one. */
const find = (filter, sort, userId) =>
  Capsule.find(filter, listFields(userId)).sort(sort).limit(PAGE_SIZE + 1).lean();

const toCards = async (capsules, userId) => {
  const names = await namesOf(capsules.map((capsule) => capsule.owner));
  return capsules.map((capsule) => summarize(capsule, userId, names.get(capsule.owner)));
};

const send = async (res, { capsules, next }, userId) => res.json({ data: await toCards(capsules, userId), next });

const mine = (userId) => ({ owner: userId });
const sharedWith = (userId) => ({ collaborators: userId, owner: { $ne: userId } });

const STATES = {
  making: () => ({ inMaking: true }),
  locked: () => ({ inMaking: false, locked: true, lockDate: { $not: { $lte: new Date() } } }),
  open: () => ({ inMaking: false, ...notLocked() }),
};

const countStates = async (filter) =>
  Object.fromEntries(
    await Promise.all(
      Object.entries(STATES).map(async ([name, state]) => [name, await Capsule.countDocuments({ $and: [filter, state()] })])
    )
  );

/** A page of one person's list, all of it or only the capsules in one state: ?state=&cursor= */
const personalList = (filterFor, field) => async (req, res) => {
  try {
    const order = byDate(field);
    const state = Object.hasOwn(STATES, req.query.state ?? '') ? STATES[req.query.state]() : {};
    const filter = { $and: [filterFor(req.user.id), state, order.after(readCursor(req.query.cursor))] };
    await send(res, order.page(await find(filter, order.sort, req.user.id)), req.user.id);
  } catch (error) {
    failed(res, error, 'listing capsules');
  }
};

/** Everything the signed-in person made. GET /view/capsule/user */
export const myCapsules = personalList(mine, 'lastEdited');

/** Other people's capsules that the signed-in person has worked on. GET /view/capsule/shared */
export const sharedCapsules = personalList(sharedWith, 'lastEdited');

/** What the signed-in person bookmarked and may still know about. GET /view/capsule/bookmarks */
export const bookmarkedCapsules = personalList(
  (userId) => ({ $and: [{ bookmarks: userId }, knownTo(userId)] }),
  'createdAt'
);

/**
 * What the dashboard starts with: how many capsules there are in each state, the
 * one that opens next, and the draft that was left last.
 * GET /view/capsule/user/overview
 */
export const myOverview = async (req, res) => {
  try {
    const userId = req.user.id;
    const [counts, [next], [draft]] = await Promise.all([
      countStates(mine(userId)),
      find({ ...mine(userId), ...STATES.locked() }, { lockDate: 1 }, userId).limit(1),
      find({ ...mine(userId), ...STATES.making() }, { lastEdited: -1 }, userId).limit(1),
    ]);
    const cards = await toCards([next, draft].filter(Boolean), userId);
    const cardOf = (capsule) => cards.find(({ id }) => id === capsule?._id) ?? null;
    res.json({ counts, next: cardOf(next), draft: cardOf(draft) });
  } catch (error) {
    failed(res, error, 'loading the overview');
  }
};

/** GET /view/capsule/shared/overview */
export const sharedOverview = async (req, res) => {
  try {
    res.json({ counts: await countStates(sharedWith(req.user.id)) });
  } catch (error) {
    failed(res, error, 'counting shared capsules');
  }
};

/** Capsules that have opened for everyone, the latest first. GET /view/capsule?cursor= */
export const exploreCapsules = async (req, res) => {
  try {
    const filter = { ...PUBLIC, ...byOpening.opened(readCursor(req.query.cursor), keyAfter()) };
    await send(res, byOpening.page(await find(filter, byOpening.sort(true), req.user.id)), req.user.id);
  } catch (error) {
    failed(res, error, 'listing capsules');
  }
};

/** Locked capsules that open for everyone within three days. GET /view/capsule/upcoming?cursor= */
export const upcomingCapsules = async (req, res) => {
  try {
    const { opens } = byOpening.toOpen(readCursor(req.query.cursor), keyAfter());
    const filter = { ...PUBLIC, opens: { ...opens, $lt: keyAfter(Date.now() + SOON_MS) } };
    await send(res, byOpening.page(await find(filter, byOpening.sort(false), req.user.id)), req.user.id);
  } catch (error) {
    failed(res, error, 'listing locked capsules');
  }
};

/**
 * Capsules tied to a place around the reader: everyone's, and the private ones
 * the reader may know about. The location comes in the body, because addresses
 * end up in the logs of servers.
 * POST /view/capsule/here { latitude, longitude, within: 'here'|'near', state: 'open'|'locked', cursor }
 */
export const capsulesHere = async (req, res) => {
  try {
    const { latitude, longitude, within, state, cursor } = req.body ?? {};
    const isPoint =
      Number.isFinite(latitude) && Number.isFinite(longitude) && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
    if (!isPoint) return refuse(res, 400, 'invalid', 'Your location could not be read');

    const userId = req.user.id;
    const point = [longitude, latitude];
    const isOpen = state !== 'locked';
    const range = isOpen ? byOpening.opened : byOpening.toOpen;
    const filter = {
      ...around(point, Object.hasOwn(RADIUS_M, within ?? '') ? within : 'here'),
      ...range(readCursor(cursor), keyAfter()),
    };
    const sort = byOpening.sort(isOpen);

    const lists = await Promise.all([
      find({ ...PUBLIC, ...filter }, sort, userId).hint(HERE_INDEX),
      find({ ...filter, audience: 'invited', $or: [mine(userId), { collaborators: userId }] }, sort, userId),
    ]);
    const found = lists.flat().sort((a, b) => (a.opens < b.opens ? -1 : 1) * (isOpen ? -1 : 1));
    const { capsules, next } = byOpening.page(found);

    const cards = await toCards(capsules, userId);
    res.json({
      data: cards.map((card, index) => ({
        ...card,
        metres: Math.round(distanceBetween(point, capsules[index].coordinates.coordinates)),
      })),
      next,
    });
  } catch (error) {
    failed(res, error, 'listing capsules around a place');
  }
};

/**
 * Finds capsules by the beginnings of the words in their title and place.
 * GET /view/capsule/search?q=&whose=mine|everyone&cursor=
 */
export const searchCapsules = async (req, res) => {
  try {
    const userId = req.user.id;
    const words = searchWords(String(req.query.q ?? '').slice(0, 200));
    if (words.length === 0) return res.json({ data: [], next: null });

    const cursor = readCursor(req.query.cursor);
    const hasWords = { searchKeys: { $all: words } };
    if (req.query.whose === 'mine') {
      const order = byDate('lastEdited');
      const filter = { $and: [{ $or: [mine(userId), { collaborators: userId }] }, hasWords, order.after(cursor)] };
      return await send(res, order.page(await find(filter, order.sort, userId)), userId);
    }

    const filter = {
      ...PUBLIC,
      ...hasWords,
      ...byOpening.opened(cursor, keyAfter()),
      owner: { $ne: userId },
      collaborators: { $ne: userId },
    };
    const found = await find(filter, byOpening.sort(true), userId).maxTimeMS(SEARCH_MS);
    await send(res, byOpening.page(found), userId);
  } catch (error) {
    if (error.code === TOO_SLOW) {
      return refuse(res, 503, 'too-broad', 'Too many capsules have these words. Add another word and search again.');
    }
    failed(res, error, 'searching capsules');
  }
};

/**
 * Finds people by name. Only those who have opened a capsule for everyone, whose
 * name can be seen there anyway: this must not be a list of who has an account.
 * GET /view/capsule/people?q=
 */
export const searchPeople = async (req, res) => {
  try {
    const people = await findPeople(String(req.query.q ?? '').slice(0, 100));
    const known = new Set(
      people.length === 0
        ? []
        : await Capsule.distinct('owner', {
            ...PUBLIC,
            owner: { $in: people.map(({ id }) => id) },
            ...byOpening.opened(null, keyAfter()),
          })
    );
    res.json(people.filter(({ id }) => known.has(id)).slice(0, MAX_PEOPLE));
  } catch (error) {
    failed(res, error, 'searching people');
  }
};

/** What one person has opened for everyone. GET /view/capsule/people/:id?cursor= */
export const capsulesOfPerson = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const cursor = readCursor(req.query.cursor);
    const filter = { ...PUBLIC, owner: id, ...byOpening.opened(cursor, keyAfter()) };
    const found = Number.isInteger(id) ? await find(filter, byOpening.sort(true), req.user.id) : [];
    if (found.length === 0 && !cursor) {
      return refuse(res, 404, 'not-found', 'This person has not opened a capsule for everyone');
    }
    const { capsules, next } = byOpening.page(found);
    res.json({ person: await findUser(id), data: await toCards(capsules, req.user.id), next });
  } catch (error) {
    failed(res, error, 'listing the capsules of a person');
  }
};
