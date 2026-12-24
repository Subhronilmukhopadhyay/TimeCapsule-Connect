import test from 'node:test';
import assert from 'node:assert/strict';
import { dayLabel, formatAgo, startOfDay, tomorrow } from './dates.js';

test('a chosen day starts at midnight where the person is', () => {
  const day = startOfDay('2027-03-01');
  assert.deepEqual([day.getFullYear(), day.getMonth(), day.getDate(), day.getHours()], [2027, 2, 1, 0]);
});

test('the earliest opening day is tomorrow, also at the end of a year', () => {
  assert.equal(tomorrow(new Date(2026, 11, 31, 23, 50)), '2027-01-01');
  assert.equal(tomorrow(new Date(2026, 4, 5, 0, 10)), '2026-05-06');
});

test('times read naturally', () => {
  const now = new Date(2026, 5, 10, 0, 30);
  assert.equal(formatAgo(now - 20000, +now), 'just now');
  assert.equal(formatAgo(now - 5 * 60000, +now), '5 min ago');
  assert.equal(dayLabel(now - 60000, now), 'Today');
  assert.equal(dayLabel(new Date(2026, 5, 9, 23, 0), now), 'Yesterday');
});
