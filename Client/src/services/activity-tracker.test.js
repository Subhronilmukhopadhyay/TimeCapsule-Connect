import test from 'node:test';
import assert from 'node:assert/strict';
import { createEditor, Editor, Transforms } from 'slate';
import { withHistory } from 'slate-history';
import { createActivityTracker } from './activity-tracker.js';
import { insertMedia, withMedia } from './withMedia.js';

const para = (text = '') => ({ type: 'paragraph', children: [{ text }] });
const image = { type: 'image', name: 'a.png', url: 'u', children: [{ text: '' }] };

const setup = (children) => {
  const editor = withMedia(withHistory(createEditor()));
  editor.children = children;
  const tracker = createActivityTracker();
  const { apply } = editor;
  editor.apply = (op) => {
    tracker.record(editor, op);
    apply(op);
  };
  const type = (text) => [...text].forEach((letter) => Editor.insertText(editor, letter));
  return { editor, tracker, type };
};

test('typing becomes one line with the number of words', () => {
  const { editor, tracker, type } = setup([para('')]);
  Transforms.select(editor, Editor.start(editor, [0]));
  type('We drove to the coast');
  assert.deepEqual(tracker.take(editor), [{ kind: 'wrote', count: 5, detail: 'We drove to the coast' }]);
  assert.deepEqual(tracker.take(editor), []);
});

test('correcting a typo is not reported as erasing', () => {
  const { editor, tracker, type } = setup([para('')]);
  Transforms.select(editor, Editor.start(editor, [0]));
  type('hallo');
  for (let i = 0; i < 4; i += 1) editor.deleteBackward('character');
  type('ello');
  const lines = tracker.take(editor);
  assert.deepEqual(lines.map(({ kind, count }) => [kind, count]), [['wrote', 1]]);
});

test('removing a paragraph is reported', () => {
  const { editor, tracker } = setup([para('one two three four'), para('b')]);
  Transforms.removeNodes(editor, { at: [0] });
  assert.deepEqual(tracker.take(editor), [{ kind: 'erased', count: 4, detail: 'one two three four' }]);
});

test('pictures: added, resized, moved, captioned and removed', () => {
  const { editor, tracker } = setup([para('a'), para('b')]);
  Transforms.select(editor, Editor.end(editor, [0]));
  insertMedia(editor, image);
  Transforms.setNodes(editor, { width: 50, offset: 10, ratio: 2 }, { at: [1] });
  Transforms.setNodes(editor, { width: 60, offset: 10 }, { at: [1] });
  Transforms.setNodes(editor, { offset: 20 }, { at: [1] });
  Transforms.setNodes(editor, { caption: 'us' }, { at: [1] });
  Transforms.setNodes(editor, { url: 'https://uploaded' }, { at: [1] });
  Transforms.removeNodes(editor, { at: [1] });
  assert.deepEqual(
    tracker.take(editor).map(({ kind, what, detail }) => [kind, what, detail]),
    ['added', 'resized', 'moved', 'captioned', 'removed'].map((kind) => [kind, 'image', 'a.png'])
  );
});

test('a new title is one line with the final title', () => {
  const { editor, tracker } = setup([para('')]);
  ['W', 'We', 'Wedding'].forEach((title) => tracker.retitled(title));
  assert.deepEqual(tracker.take(editor), [{ kind: 'title', detail: 'Wedding', count: 1 }]);
});
