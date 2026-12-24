import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { isCurrent, needsRenewal, readSession, startSession } from './session.js';

process.env.JWT_SECRET = 'test-only';

const fakeResponse = () => {
  const cookies = {};
  return { cookies, cookie: (name, value) => { cookies[name] = value; } };
};

const sessionOf = (account) => {
  const res = fakeResponse();
  startSession(res, account);
  return readSession(res.cookies.token);
};

test('a session that was started can be read back', () => {
  assert.equal(sessionOf({ id: 7, email: 'ada@example.test', password: 'hash' }).id, 7);
});

test('a session ends when the password of its account is changed or removed', () => {
  const account = { id: 7, email: 'ada@example.test', password: 'hash' };
  const session = sessionOf(account);
  assert.equal(isCurrent(session, account), true);
  assert.equal(isCurrent(session, { ...account, password: 'other hash' }), false);
  assert.equal(isCurrent(session, { ...account, password: null }), false);

  const withoutPassword = { ...account, password: null };
  assert.equal(isCurrent(sessionOf(withoutPassword), withoutPassword), true);
  assert.equal(isCurrent(sessionOf(withoutPassword), account), false);
});

test('a session from before sessions had a key does not count', () => {
  const token = jwt.sign({ id: 7 }, process.env.JWT_SECRET);
  assert.equal(isCurrent(readSession(token), { id: 7, password: null }), false);
});

test('a session does not show anything about the password', () => {
  assert.equal(JSON.stringify(sessionOf({ id: 7, password: 'hash' })).includes('hash'), false);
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
