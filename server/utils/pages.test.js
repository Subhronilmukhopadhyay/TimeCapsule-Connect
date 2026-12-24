import test from 'node:test';
import assert from 'node:assert/strict';
import { keyAfter, sortKey } from './capsuleFacts.js';
import { byDate, byOpening, PAGE_SIZE, readCursor } from './pages.js';

const NOW = Date.UTC(2026, 11, 24);
const now = keyAfter(NOW);

test('only a cursor that a page has given out is accepted', () => {
  const key = sortKey(NOW, '20261224-abcDEF');
  assert.equal(readCursor(key), key);
  for (const wrong of [undefined, '', '12', { $gt: '' }, [key], `${key}$`]) assert.equal(readCursor(wrong), null);
});

test('a cursor made by hand cannot show locked capsules as open', () => {
  assert.equal(byOpening.opened(sortKey(NOW + 1000, 'a'), now).opens.$lt, now);
  assert.equal(byOpening.toOpen(sortKey(NOW - 1000, 'a'), now).opens.$gt, now);
});

test('a page says where the next one starts, and the last page says there is none', () => {
  const found = Array.from({ length: PAGE_SIZE + 1 }, (_, index) => ({ _id: `c${index}`, lastEdited: new Date(NOW - index) }));
  const { capsules, next } = byDate('lastEdited').page(found);
  assert.equal(capsules.length, PAGE_SIZE);
  assert.equal(next, sortKey(capsules.at(-1).lastEdited, capsules.at(-1)._id));
  assert.equal(byDate('lastEdited').page(found.slice(0, PAGE_SIZE)).next, null);
});
