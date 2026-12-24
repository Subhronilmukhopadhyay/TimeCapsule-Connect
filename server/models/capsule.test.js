import test from 'node:test';
import assert from 'node:assert/strict';
import Capsule from './capsule.js';

const blocks = [
  { type: 'paragraph', align: 'center', children: [{ text: 'hi' }] },
  { type: 'image', url: 'u', name: 'n', align: 'left', caption: 'us', width: 50, h: 200, mime: 'image/png', size: 5, children: [{ text: '' }] },
  { type: 'image', url: 'u', name: 'n', x: 0, y: 20, w: 300, h: 200, children: [{ text: '' }] },
  { type: 'image', url: 'u', name: 'n', width: '320px', children: [{ text: '' }] },
  { type: 'image', url: 'u', name: 'n', width: 40, offset: 12.5, ratio: 1.5, children: [{ text: '' }] },
  { type: 'image', url: 'u', name: 'n', x: 64, dy: -30, w: 300, h: 200, space: 220, children: [{ text: '' }] },
];
const plain = (value) => JSON.parse(JSON.stringify(value));

test('creating a capsule keeps every layout field', () => {
  const capsule = new Capsule({ _id: 'x', title: 't', owner: 1, content: blocks });
  assert.equal(capsule.validateSync(), undefined);
  assert.deepEqual(plain(capsule.toObject().content), blocks);
});

test('updating a capsule keeps every layout field', () => {
  const query = Capsule.findByIdAndUpdate('x', { content: blocks });
  const cast = query._castUpdate(query.getUpdate(), false);
  assert.deepEqual(plain(cast.$set?.content ?? cast.content), blocks);
});
