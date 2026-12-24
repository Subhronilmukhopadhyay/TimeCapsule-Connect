import { isLocked } from './capsuleAccess.js';
import { driveId } from './mediaCleanup.js';
import { cellsOf } from './places.js';

/**
 * What lists and search need to know about a capsule. It is worked out when the
 * capsule is saved and kept with it, so that a list never has to open whole
 * capsules, and a search never has to look at all of them.
 *
 * Whoever saves a capsule has to save `factsOf` the result along with it.
 */

const EXCERPT_LENGTH = 140;
/** Longer words are found by their first letters. */
const WORD_LENGTH = 12;
const MAX_WORDS = 60;
const MAX_SEARCH_WORDS = 8;
/** Shorter parts of an address are words like "file" or "view", never the name of a file. */
const FILE_ID_LENGTH = 10;

/** Text of a block. The parts of a list are blocks too, so they get a space between them. */
const textOf = (node) => {
  if (!Array.isArray(node?.children)) return node?.text ?? '';
  return node.children.map((child) => (child?.type === 'list-item' ? `${textOf(child)} ` : textOf(child))).join('');
};

/** The first words of a capsule, without its headings. */
export const excerptOf = (content) => {
  const text = (content ?? [])
    .filter((block) => !String(block?.type).startsWith('heading'))
    .map(textOf)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > EXCERPT_LENGTH ? `${text.slice(0, EXCERPT_LENGTH).trimEnd()}…` : text;
};

export const cardOf = (content) => ({
  excerpt: excerptOf(content),
  imageUrl: (content ?? []).find((block) => block?.type === 'image' && block.url)?.url ?? null,
});

/** The ids of all files a capsule shows or links to, however their address is written. */
export const filesIn = (content) => {
  const ids = new Set();
  const visit = (nodes) =>
    nodes?.forEach?.((node) => {
      if (typeof node?.url === 'string') {
        for (const [, part] of node.url.matchAll(/[/=]([\w-]+)/g)) if (part.length >= FILE_ID_LENGTH) ids.add(part);
        const id = driveId(node.url);
        if (id) ids.add(id);
      }
      visit(node?.children);
    });
  visit(content);
  return [...ids];
};

/** Lower-case words, with é the same as e. Marks of other scripts belong to the word. */
const wordsIn = (text) =>
  String(text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC')
    .toLowerCase()
    .split(/[^\p{L}\p{N}\p{M}]+/u)
    .filter(Boolean)
    .map((word) => [...word].slice(0, WORD_LENGTH));

/** Every beginning of every word, so that "birth" finds "Birthday" with an exact lookup. */
export const searchKeysOf = (title, place) => {
  const keys = new Set();
  for (const letters of wordsIn(`${title} ${place ?? ''}`).slice(0, MAX_WORDS)) {
    for (let end = Math.min(2, letters.length); end <= letters.length; end += 1) keys.add(letters.slice(0, end).join(''));
  }
  return [...keys];
};

/** What somebody typed, as the keys a capsule needs to have. A last word of one letter is still being typed. */
export const searchWords = (text) => {
  const words = [...new Set(wordsIn(text).map((letters) => letters.join('')))].slice(0, MAX_SEARCH_WORDS);
  const longer = words.filter((word) => [...word].length > 1);
  return longer.length > 0 ? longer : words;
};

/**
 * A date and an id as one text that sorts by date. Dates alone are not enough
 * to continue a list from, because thousands of capsules open at the same midnight.
 */
export const sortKey = (date, id) => `${String(new Date(date).getTime()).padStart(15, '0')}_${id}`;

/** Comes after everything that has happened up to `now`, and before everything later. */
export const keyAfter = (now = Date.now()) => `${String(now).padStart(15, '0')}~`;

/** An open capsule without a date, or with one that is still to come, opened when it was made. */
const opensOn = (capsule, now) => {
  const isPast = capsule.lockDate && new Date(capsule.lockDate).getTime() <= now;
  return isPast || isLocked(capsule, now) ? capsule.lockDate : capsule.createdAt;
};

/** @param {object} capsule - as it is going to be saved */
export const factsOf = (capsule, now = Date.now()) => {
  const { _id, title, content, inMaking, lockLocation, coordinates, audience } = capsule;
  const facts = {
    card: cardOf(content),
    files: filesIn(content),
    searchKeys: searchKeysOf(title, lockLocation),
  };
  if (inMaking) return facts;

  const date = opensOn(capsule, now);
  return {
    ...facts,
    // Capsules without one were locked when every capsule was for everyone.
    audience: audience ?? 'everyone',
    ...(date ? { opens: sortKey(date, _id) } : {}),
    ...(coordinates?.coordinates?.length === 2 ? { cells: cellsOf(coordinates.coordinates) } : {}),
  };
};

/** The fields `factsOf` reads besides the title and the content. */
export const FACT_FIELDS = 'inMaking locked lockDate lockLocation coordinates createdAt audience';
