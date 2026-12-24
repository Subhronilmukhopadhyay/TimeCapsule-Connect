import test from 'node:test';
import assert from 'node:assert/strict';
import { canEdit, isLocked, isOwner } from './capsuleAccess.js';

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

test('a capsule is open again as soon as its date has passed', () => {
  assert.equal(isLocked(locked(DAY)), true);
  assert.equal(isLocked(locked(-1000)), false);
});

test('a locked capsule without a date stays locked', () => {
  assert.equal(isLocked(capsule({ locked: true })), true);
});
