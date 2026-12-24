import test from 'node:test';
import assert from 'node:assert/strict';
import { activityDetail, activitySentence } from './activity-text.js';

test('lines read as sentences, in singular and plural', () => {
  assert.equal(activitySentence({ kind: 'wrote', count: 1 }), 'wrote 1 word');
  assert.equal(activitySentence({ kind: 'wrote', count: 12 }), 'wrote 12 words');
  assert.equal(activitySentence({ kind: 'added', what: 'image', count: 1 }), 'added a picture');
  assert.equal(activitySentence({ kind: 'removed', what: 'video', count: 3 }), 'removed 3 videos');
  assert.equal(activitySentence({ kind: 'something new' }), 'made a change');
});

test('text is quoted, file names are not', () => {
  assert.equal(activityDetail({ kind: 'title', detail: 'Wedding' }), '“Wedding”');
  assert.equal(activityDetail({ kind: 'added', detail: 'a.png' }), 'a.png');
  assert.equal(activityDetail({ kind: 'styled' }), '');
});
