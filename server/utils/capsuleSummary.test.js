import test from 'node:test';
import assert from 'node:assert/strict';
import { distanceBetween, excerptOf, needsPlace, summarize } from './capsuleSummary.js';

const OWNER = 1;
const READER = 2;
const DAY = 24 * 60 * 60 * 1000;
const content = [
  { type: 'heading-one', children: [{ text: 'Trip' }] },
  { type: 'paragraph', children: [{ text: 'We drove ' }, { type: 'link', url: 'u', children: [{ text: 'south' }] }] },
  { type: 'image', url: 'https://x/1', children: [{ text: '' }] },
];
const capsule = (props = {}) => ({ _id: 'c', title: 'Trip', owner: OWNER, inMaking: true, locked: false, content, ...props });
const place = { coordinates: { type: 'Point', coordinates: [77.59, 12.97] } };

test('a list shows the first words and a picture, never the whole capsule', () => {
  const summary = summarize(capsule(), OWNER, 'Ada');
  assert.equal(summary.excerpt, 'We drove south');
  assert.equal(summary.imageUrl, 'https://x/1');
  assert.equal(summary.content, undefined);
});

test('long text is cut short', () => {
  const long = excerptOf([{ type: 'paragraph', children: [{ text: 'word '.repeat(100) }] }]);
  assert.ok(long.length <= 141 && long.endsWith('…'));
});

test('a list shows nothing from inside a locked capsule, not even to its owner', () => {
  const summary = summarize(capsule({ inMaking: false, locked: true, lockDate: new Date(Date.now() + DAY) }), OWNER);
  assert.equal(summary.locked, true);
  assert.equal(summary.excerpt, '');
  assert.equal(summary.imageUrl, null);
});

test('a capsule tied to a place stays closed after its date for people who have not been there', () => {
  const opened = capsule({ inMaking: false, locked: false, lockDate: new Date(Date.now() - DAY), ...place, openedBy: [READER] });
  assert.equal(needsPlace(opened, OWNER), true);
  assert.equal(summarize(opened, OWNER).excerpt, '');
  assert.equal(summarize(opened, OWNER).needsPlace, true);
  assert.equal(needsPlace(opened, READER), false);
  assert.equal(summarize(opened, READER).excerpt, 'We drove south');
});

test('distances are in metres', () => {
  const delhi = [77.209, 28.6139];
  const agra = [78.0081, 27.1767];
  assert.ok(Math.abs(distanceBetween(delhi, agra) - 178000) < 3000);
  assert.equal(distanceBetween(delhi, delhi), 0);
});
