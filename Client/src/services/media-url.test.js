import test from 'node:test';
import assert from 'node:assert/strict';
import { mediaSrc, rememberLocalCopy } from './media-url.js';

const stored = 'https://drive.google.com/uc?id=abc123&export=download';

test('pictures on Drive are shown through the thumbnail address', () => {
  assert.equal(mediaSrc({ type: 'image', url: stored }), 'https://drive.google.com/thumbnail?id=abc123&sz=w1600');
});

test('videos, audio and files use the file itself, even if a thumbnail address was stored', () => {
  for (const type of ['video', 'audio', 'file']) {
    assert.equal(mediaSrc({ type, url: stored }), stored);
    assert.equal(mediaSrc({ type, url: 'https://drive.google.com/thumbnail?id=abc123&sz=w1600' }), stored);
  }
});

test('other addresses are used as they are', () => {
  assert.equal(mediaSrc({ type: 'image', url: 'https://example.com/a.png?id=5' }), 'https://example.com/a.png?id=5');
  assert.equal(mediaSrc({ type: 'image', url: undefined }), undefined);
});

test('a file uploaded from this page is shown from the computer', () => {
  const url = 'https://drive.google.com/uc?id=mine&export=download';
  rememberLocalCopy(url, 'blob:local');
  assert.equal(mediaSrc({ type: 'image', url }), 'blob:local');
});
