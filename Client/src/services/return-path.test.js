import test from 'node:test';
import assert from 'node:assert/strict';
import { returnPath, returnQuery } from './return-path.js';

test('signing in leads back to the page somebody wanted', () => {
  for (const path of ['/view-capsule/20261224-abc', '/create-capsule/20261224-abc', '/dashboard/search?q=a b&x=1#top']) {
    assert.equal(returnPath(returnQuery(path)), path.replace(' ', '%20'));
  }
});

test('without a page to go back to, it leads to the dashboard and the address stays short', () => {
  assert.equal(returnPath(''), '/dashboard');
  assert.equal(returnPath('?error=cancelled'), '/dashboard');
  assert.equal(returnQuery('/dashboard'), '');
});

test('it never leads to another site', () => {
  const elsewhere = [
    'https://evil.example',
    '//evil.example',
    '/\\evil.example',
    '/\t/evil.example',
    '/.//evil.example',
    '/a/..//evil.example',
    '//[',
    'javascript:alert(1)',
    'evil.example',
    '@evil.example',
    '',
  ];
  for (const address of elsewhere) {
    assert.equal(returnPath(`?next=${encodeURIComponent(address)}`), '/dashboard', JSON.stringify(address));
  }
});
