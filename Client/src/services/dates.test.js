import test from 'node:test';
import assert from 'node:assert/strict';
import {
  dayLabel, describeTimeLeft, formatAgo, formatWhen, greeting, nextYearly, startOfDay, timeLeft, tomorrow, yearsFromNow,
} from './dates.js';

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
  assert.equal(formatWhen(now - 5 * 60000, now), '5 min ago');
  assert.equal(formatWhen(new Date(2026, 5, 9, 23, 0), now), 'Yesterday');
});

test('the greeting follows the clock, also after midnight', () => {
  const at = (hour) => greeting(new Date(2026, 5, 10, hour, 0));
  assert.deepEqual([4, 11, 12, 16, 17, 23, 2].map(at), [
    'Good morning', 'Good morning', 'Good afternoon', 'Good afternoon', 'Good evening', 'Good evening', 'Good evening',
  ]);
});

test('the time left counts whole years first, then days', () => {
  const now = new Date(2026, 11, 24, 10, 0, 0);
  assert.deepEqual(timeLeft(new Date(2031, 11, 26, 13, 4, 5), now), {
    done: false, years: 5, days: 2, hours: 3, minutes: 4, seconds: 5,
  });
  // One day short of a year is not a year.
  assert.equal(timeLeft(new Date(2027, 11, 23, 10, 0, 0), now).years, 0);
  assert.equal(timeLeft(new Date(2027, 11, 23, 10, 0, 0), now).days, 364);
});

test('nothing is left once the moment has come', () => {
  const now = new Date(2026, 5, 10, 12, 0, 0);
  assert.equal(timeLeft(now, now).done, true);
  assert.equal(timeLeft(new Date(2020, 0, 1), now).done, true);
  assert.equal(describeTimeLeft(new Date(2020, 0, 1), now), 'now');
});

test('the time left reads naturally', () => {
  const now = new Date(2026, 0, 10, 12, 0, 0);
  assert.equal(describeTimeLeft(new Date(2036, 0, 10, 13), now), '10 years');
  assert.equal(describeTimeLeft(new Date(2027, 2, 15, 12), now), '1 year and 2 months');
  assert.equal(describeTimeLeft(new Date(2026, 4, 1, 12), now), '3 months');
  assert.equal(describeTimeLeft(new Date(2026, 0, 11, 13), now), '1 day');
  assert.equal(describeTimeLeft(new Date(2026, 0, 10, 17), now), '5 hours');
  assert.equal(describeTimeLeft(new Date(2026, 0, 10, 12, 0, 20), now), 'less than a minute');
});

test('the time left counts calendar days, because capsules open at midnight', () => {
  const now = new Date(2026, 11, 24, 14, 0, 0);
  assert.equal(describeTimeLeft(startOfDay(yearsFromNow(5, now)), now), '5 years');
  assert.equal(describeTimeLeft(startOfDay(yearsFromNow(1, now)), now), '1 year');
  assert.equal(describeTimeLeft(new Date(2027, 2, 24), now), '3 months');
  assert.equal(describeTimeLeft(new Date(2031, 10, 30), now), '4 years and 11 months');
  assert.equal(describeTimeLeft(new Date(2026, 11, 26), now), '2 days');
  assert.equal(describeTimeLeft(new Date(2026, 11, 25), now), '10 hours');
});

test('a date some years on, also from a leap day', () => {
  assert.equal(yearsFromNow(10, new Date(2026, 11, 24)), '2036-12-24');
  assert.equal(yearsFromNow(1, new Date(2028, 1, 29)), '2029-03-01');
});

test('a yearly date moves on once it has come, never to a moment that has passed', () => {
  const day = '2030-09-09T00:00:00';
  const next = (...now) => +nextYearly(day, +new Date(...now));
  assert.equal(next(2026, 11, 24), +new Date(2030, 8, 9));
  assert.equal(next(2030, 8, 8, 23, 59, 59), +new Date(2030, 8, 9));
  assert.equal(next(2030, 8, 9), +new Date(2031, 8, 9));
  assert.equal(next(2034, 0, 1), +new Date(2034, 8, 9));
});
