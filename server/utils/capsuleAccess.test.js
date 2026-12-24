import test from 'node:test';
import assert from 'node:assert/strict';
import { canDelete, canEdit, canKnow, isLocked, isOwner } from './capsuleAccess.js';

const OWNER = 1;
const OTHER = 2;
const DAY = 24 * 60 * 60 * 1000;
const capsule = (props = {}) => ({ owner: OWNER, locked: false, isCollab: false, ...props });
const locked = (offset) => capsule({ locked: true, lockDate: new Date(Date.now() + offset) });

test('only the owner can edit a capsule by default', () => {
  assert.equal(canEdit(capsule(), OWNER), true);
  assert.equal(canEdit(capsule(), OTHER), false);
  assert.equal(isOwner(capsule(), OTHER), false);
});

test('live editing lets other signed-in people edit', () => {
  assert.equal(canEdit(capsule({ isCollab: true }), OTHER), true);
});

test('nobody can edit a locked capsule, not even its owner', () => {
  assert.equal(canEdit(locked(DAY), OWNER), false);
  assert.equal(canEdit({ ...locked(DAY), isCollab: true }, OTHER), false);
});

test('only the owner can delete, and only while the capsule is not locked', () => {
  assert.equal(canDelete(capsule(), OWNER), true);
  assert.equal(canDelete(locked(DAY), OWNER), false);
  assert.equal(canDelete(locked(-1000), OWNER), true);
  assert.equal(canDelete(capsule({ isCollab: true }), OTHER), false);
});

test('a capsule is open again as soon as its date has passed', () => {
  assert.equal(isLocked(locked(DAY)), true);
  assert.equal(isLocked(locked(-1000)), false);
});

test('a locked capsule without a date stays locked', () => {
  assert.equal(isLocked(capsule({ locked: true })), true);
});

test('a private capsule is only known to its owner and the people who worked on it', () => {
  const FRIEND = 3;
  const secret = { ...locked(-1000), audience: 'invited', collaborators: [FRIEND] };
  assert.equal(canKnow(secret, OWNER), true);
  assert.equal(canKnow(secret, FRIEND), true);
  assert.equal(canKnow(secret, OTHER), false);
  assert.equal(canKnow({ ...secret, audience: 'everyone' }, OTHER), true);
  assert.equal(canKnow({ ...secret, audience: undefined }, OTHER), true);
});

test('a draft is only known to others while live editing is on', () => {
  const draft = capsule({ inMaking: true, collaborators: [OTHER] });
  assert.equal(canKnow(draft, OWNER), true);
  assert.equal(canKnow(draft, OTHER), false);
  assert.equal(canKnow({ ...draft, isCollab: true }, OTHER), true);
});
