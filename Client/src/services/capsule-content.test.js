import test from 'node:test';
import assert from 'node:assert/strict';
import { Node } from 'slate';
import { cleanContent } from './capsule-content.js';

const isSafeUrl = (url) => /^https?:/.test(url || '');
const clean = (content) => cleanContent(content, isSafeUrl);

const list = {
  type: 'bulleted-list',
  children: [{ type: 'list-item', children: [{ text: 'milk', bold: true }] }],
};
const linked = {
  type: 'paragraph',
  align: 'center',
  children: [
    { text: 'see ' },
    { type: 'link', url: 'https://example.com', children: [{ text: 'this' }] },
    { text: '' },
  ],
};

test('lists and links are unchanged by a save', () => {
  assert.deepEqual(clean([list, linked]), [list, linked]);
});

test('capsules damaged by earlier saves get their lists and links back', () => {
  const damaged = [
    { ...list, children: [{ ...list.children[0], text: '' }] },
    { ...linked, children: linked.children.map((c) => ({ ...c, text: c.text ?? '' })) },
  ];
  assert.equal(Node.string(damaged[0]), '');
  assert.deepEqual(clean(damaged), [list, linked]);
});

test('text is stored exactly as typed', () => {
  const typed = [{ type: 'paragraph', children: [{ text: 'I <3 you & <notes>' }] }];
  assert.deepEqual(clean(typed), typed);
});

test('an unsafe link loses its address but keeps its text', () => {
  const [block] = clean([
    { type: 'paragraph', children: [{ type: 'link', url: 'javascript:alert(1)', children: [{ text: 'hi' }] }] },
  ]);
  assert.equal(block.children[0].url, '');
  assert.equal(Node.string(block), 'hi');
});
