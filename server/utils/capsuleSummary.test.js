import test from 'node:test';
import assert from 'node:assert/strict';
import { needsPlace, summarize } from './capsuleSummary.js';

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

test('the stored card is used, so that a list does not need the content', () => {
  const card = { excerpt: 'Stored', imageUrl: 'https://x/2' };
  const { content: _content, ...light } = capsule({ card });
  assert.equal(summarize(light, OWNER).excerpt, 'Stored');
  assert.equal(summarize(light, OWNER).imageUrl, 'https://x/2');
  const locked = { ...light, inMaking: false, locked: true, lockDate: new Date(Date.now() + DAY) };
  assert.equal(summarize(locked, OWNER).excerpt, '');
});

test('somebody who worked on a draft no longer sees inside once live editing is off', () => {
  assert.equal(summarize(capsule({ collaborators: [READER] }), READER).excerpt, '');
  assert.equal(summarize(capsule({ collaborators: [READER], isCollab: true }), READER).excerpt, 'We drove south');
});

test('only people who may write get the choice, and never in a closed capsule', () => {
  const opened = { inMaking: false, lockDate: new Date(Date.now() - DAY) };
  assert.equal(summarize(capsule(opened), OWNER).canEdit, true);
  assert.equal(summarize(capsule(opened), READER).canEdit, false);
  assert.equal(summarize(capsule({ ...opened, isCollab: true }), READER).canEdit, true);
  assert.equal(summarize(capsule({ ...opened, ...place }), OWNER).canEdit, false);
});
