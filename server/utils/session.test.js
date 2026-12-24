import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { needsRenewal, readSession, startSession } from './session.js';

process.env.JWT_SECRET = 'test-only';

const fakeResponse = () => {
  const cookies = {};
  return { cookies, cookie: (name, value) => { cookies[name] = value; } };
};

test('a session that was started can be read back', () => {
  const res = fakeResponse();
  startSession(res, { id: 7, email: 'ada@example.test' });
  assert.equal(readSession(res.cookies.token).id, 7);
});

test('a missing, damaged or expired session reads as signed out, not as an error', () => {
  const expired = jwt.sign({ id: 7 }, process.env.JWT_SECRET, { expiresIn: -10 });
  for (const token of [undefined, '', 'garbage', `${expired}x`, expired]) {
    assert.equal(readSession(token), null);
  }
});

test('an active session is renewed after a while, but not on every request', () => {
  const now = Date.now();
  const startedMinutesAgo = (minutes) => ({ iat: Math.floor((now - minutes * 60000) / 1000) });
  assert.equal(needsRenewal(startedMinutesAgo(5), now), false);
  assert.equal(needsRenewal(startedMinutesAgo(20), now), true);
});
