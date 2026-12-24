import test from 'node:test';
import assert from 'node:assert/strict';
import {
  dockedPosition,
  dockedSize,
  freePosition,
  isFloatingMedia,
  resizeRect,
  resolveMediaPlacement,
} from './media-layout.js';

const start = { left: 100, top: 0, width: 400, height: 200 };
const limits = { minLeft: 0, maxRight: 692 };
const resize = (handle, dx, dy = 0, more = {}) => resizeRect(start, handle, { dx, dy, ...limits, ...more });

test('dragging the right side moves only the right side', () => {
  assert.deepEqual(resize('right', 60), { left: 100, top: 0, width: 460, height: 200 });
});

test('dragging the left side moves only the left side', () => {
  assert.deepEqual(resize('left', -60), { left: 40, top: 0, width: 460, height: 200 });
});

test('dragging the bottom changes only the height', () => {
  assert.deepEqual(resize('bottom', 30, 50), { left: 100, top: 0, width: 400, height: 250 });
});

test('corners keep the shape, and the opposite corner stays where it is', () => {
  assert.deepEqual(resize('bottom-right', 100), { left: 100, top: 0, width: 500, height: 250 });
  assert.deepEqual(resize('bottom-left', -100), { left: 0, top: 0, width: 500, height: 250 });
  assert.deepEqual(resize('top-left', 100), { left: 200, top: 50, width: 300, height: 150 });
});

test('a corner can break the shape on request', () => {
  assert.deepEqual(resize('bottom-right', 100, 10, { keepShape: false }), { left: 100, top: 0, width: 500, height: 210 });
});

test('media cannot grow past the column or shrink to nothing', () => {
  assert.equal(resize('right', 5000).width, 592);
  assert.equal(resize('left', -5000).left, 0);
  assert.equal(resize('left', 5000).left, 460);
  const small = resize('bottom-right', -5000);
  assert.equal(small.width, 80);
  assert.equal(small.height, 40);
});

test('the stored size gives back the same outline', () => {
  const stored = dockedSize({ left: 173, width: 346, height: 173 }, 692);
  assert.deepEqual(stored, { width: 50, offset: 25, ratio: 2, h: undefined });
  const { media } = resolveMediaPlacement({ type: 'image', ...stored });
  assert.equal(media.width, '50%');
  assert.equal(media.marginLeft, '25%');
  assert.equal(media.marginRight, 0);
  assert.equal(media.aspectRatio, 2);
});

test('dropping media near an edge or the middle lines it up', () => {
  assert.deepEqual(dockedPosition(4, 200, 692), { align: 'left', offset: undefined });
  assert.deepEqual(dockedPosition(250, 200, 692), { align: 'center', offset: undefined });
  assert.deepEqual(dockedPosition(900, 200, 692), { align: 'right', offset: undefined });
  assert.deepEqual(dockedPosition(69.2, 200, 692), { offset: 10 });
});

test('free media is placed from its own block and scales with the page', () => {
  const stored = freePosition({ left: 100, top: -30, width: 200, height: 100 }, 692);
  assert.deepEqual(stored, { x: 164, dy: -30, w: 200, h: 100, y: undefined });
  assert.equal(isFloatingMedia(stored), true);
  const { floating, block, media } = resolveMediaPlacement(stored);
  assert.equal(floating, true);
  assert.equal(block.position, 'relative');
  assert.equal(media.top, '-30px');
  assert.equal(media.left, '14.451%');
  // On a page half as wide, the same picture is stored the same way.
  assert.deepEqual(freePosition({ left: 50, top: -30, width: 100, height: 50 }, 346), stored);
});

test('a height from an older capsule keeps its shape on any screen', () => {
  const { media, hasShape } = resolveMediaPlacement({ type: 'image', width: 50, h: 173 });
  assert.equal(media.aspectRatio, 2);
  assert.equal(hasShape, true);
});
