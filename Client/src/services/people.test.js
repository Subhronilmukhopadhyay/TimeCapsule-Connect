import test from 'node:test';
import assert from 'node:assert/strict';
import { initialsOf, peopleFrom } from './people.js';

const ada = { id: '1', name: 'Ada Lovelace' };
const ben = { id: '2', name: 'Ben' };

test('one person with several tabs is counted once', () => {
  const people = peopleFrom([{ user: ada, away: true }, { user: ada, writing: true }, { user: ben, away: true }, { server: {} }]);
  assert.deepEqual(people, [
    { ...ada, writing: true, away: false },
    { ...ben, writing: false, away: true },
  ]);
});

test('initials are never empty', () => {
  assert.equal(initialsOf('Ada Lovelace'), 'AL');
  assert.equal(initialsOf('ben'), 'BE');
  assert.equal(initialsOf(undefined), '?');
});
