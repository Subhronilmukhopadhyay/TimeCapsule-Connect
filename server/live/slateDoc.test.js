import test from 'node:test';
import assert from 'node:assert/strict';
import * as Y from 'yjs';
import { fillDoc, readDoc } from './slateDoc.js';

const content = [
  { type: 'heading-one', children: [{ text: 'Wedding diary' }] },
  { type: 'paragraph', align: 'center', children: [{ text: 'We were ' }, { text: 'so', bold: true }, { text: ' happy' }] },
  { type: 'bulleted-list', children: [{ type: 'list-item', children: [{ text: 'cake' }] }] },
  { type: 'paragraph', children: [{ text: 'see ' }, { type: 'link', url: 'https://example.com', children: [{ text: 'this' }] }] },
  { type: 'image', url: 'https://x/y', name: 'a.png', width: 50, offset: 10, children: [{ text: '' }] },
  { type: 'paragraph', children: [{ text: '' }] },
];

const load = (source) => {
  const doc = new Y.Doc();
  fillDoc(doc, source);
  return doc;
};

test('a capsule is the same after going through live editing', () => {
  assert.deepEqual(readDoc(load({ title: 'Diary', content })), { title: 'Diary', content });
});

test('a stored document opens again without repeating its text', () => {
  const first = load({ title: 'Diary', content });
  const second = new Y.Doc();
  Y.applyUpdate(second, Y.encodeStateAsUpdate(first));
  Y.applyUpdate(second, Y.encodeStateAsUpdate(first)); // a browser that reconnects sends it again
  assert.deepEqual(readDoc(second).content, content);
});

test('a picture that is still uploading is not saved with its temporary address', () => {
  const uploading = { type: 'image', url: 'blob:http://localhost/1', children: [{ text: '' }] };
  const saved = readDoc(load({ title: 't', content: [content[0], uploading] }));
  assert.deepEqual(saved.content, [content[0]]);
});

test('an emptied capsule is saved as one empty paragraph', () => {
  assert.deepEqual(readDoc(load({ title: 't', content: [] })).content, [
    { type: 'paragraph', children: [{ text: '' }] },
  ]);
});
