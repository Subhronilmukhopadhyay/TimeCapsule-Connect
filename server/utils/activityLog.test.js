import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanEntries, mergeEntry } from './activityLog.js';

const NOW = new Date('2026-12-24T10:00:00Z');

test('only known kinds of activity are accepted from a browser', () => {
  const kept = cleanEntries([
    { kind: 'wrote', count: 12, detail: ' Diary ' },
    { kind: 'locked' }, // logged by the server itself
    { kind: 'anything', detail: 'x' },
    null,
  ]);
  assert.deepEqual(kept, [{ kind: 'wrote', count: 12, detail: 'Diary' }]);
});

test('strange counts, long texts and unknown media types are brought back in line', () => {
  const [entry] = cleanEntries([{ kind: 'added', what: 'virus', count: -4, detail: 'x'.repeat(500) }]);
  assert.equal(entry.count, 1);
  assert.equal(entry.what, undefined);
  assert.equal(entry.detail.length, 120);
  assert.deepEqual(cleanEntries('not a list'), []);
});

test('writing more adds to the same line and shows the latest text', () => {
  const merged = mergeEntry({ count: 12, detail: 'Diary' }, { kind: 'wrote', count: 5, detail: 'Trip' }, NOW);
  assert.deepEqual(merged, { at: NOW, count: 17, detail: 'Trip' });
});

test('several pictures become one line that names them', () => {
  const merged = mergeEntry({ count: 1, detail: 'a.png' }, { kind: 'added', what: 'image', count: 1, detail: 'b.png' }, NOW);
  assert.equal(merged.count, 2);
  assert.equal(merged.detail, 'a.png, b.png');
});

test('changing the title again keeps one line with the final title', () => {
  const merged = mergeEntry({ count: 1, detail: 'Wed' }, { kind: 'title', count: 1, detail: 'Wedding diary' }, NOW);
  assert.deepEqual(merged, { at: NOW, count: 1, detail: 'Wedding diary' });
});
