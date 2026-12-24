import test from 'node:test';
import assert from 'node:assert/strict';
import { lookOf, skyOf, stateOf } from './capsule-look.js';

test('a capsule keeps its look, and different capsules differ', () => {
  assert.equal(lookOf('68a1'), lookOf('68a1'));
  const names = new Set(Array.from({ length: 40 }, (_, number) => lookOf(`capsule-${number}`).name));
  assert.ok(names.size > 3);
  assert.match(skyOf(lookOf(undefined)), /^linear-gradient\(/);
});

test('every capsule is in exactly one state', () => {
  assert.equal(stateOf({ inMaking: true }), 'making');
  assert.equal(stateOf({ inMaking: true, isCollab: true }), 'live');
  // Live editing says nothing any more once a capsule is locked.
  assert.equal(stateOf({ locked: true, isCollab: true }), 'sealed');
  assert.equal(stateOf({ needsPlace: true }), 'place');
  assert.equal(stateOf({ unlockDate: '2020-01-01' }), 'open');
});
