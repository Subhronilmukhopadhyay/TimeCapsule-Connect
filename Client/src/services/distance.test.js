import test from 'node:test';
import assert from 'node:assert/strict';
import { formatDistance } from './distance.js';

test('distances are rounded to what a phone can really measure', () => {
  assert.equal(formatDistance(3), 'Right here');
  assert.equal(formatDistance(118), '120 m away');
  assert.equal(formatDistance(994), '990 m away');
  assert.equal(formatDistance(999), '1.0 km away');
  assert.equal(formatDistance(9960), '10 km away');
});
