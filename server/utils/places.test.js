import test from 'node:test';
import assert from 'node:assert/strict';
import { around, cellsOf, distanceBetween, RADIUS_M } from './places.js';

/** A point some metres from another one. */
const move = ([lng, lat], metres, direction) => {
  const degrees = metres / 111195;
  const newLat = lat + degrees * Math.cos(direction);
  const newLng = lng + (degrees * Math.sin(direction)) / Math.cos((newLat * Math.PI) / 180);
  return [((newLng + 540) % 360) - 180, newLat];
};

test('distances are in metres', () => {
  const delhi = [77.209, 28.6139];
  const agra = [78.0081, 27.1767];
  assert.ok(Math.abs(distanceBetween(delhi, agra) - 178000) < 3000);
  assert.equal(distanceBetween(delhi, delhi), 0);
});

test('everything within the distance is in one of the squares, also far north and at the date line', () => {
  for (const level of Object.keys(RADIUS_M)) {
    for (const lat of [-78, -33.9, -0.0001, 0, 12.97, 22.5448, 51.5, 69.6, 84]) {
      for (const lng of [-180, -179.9999, -0.0001, 0, 88.3426, 179.9999]) {
        const cells = around([lng, lat], level).cells.$in;
        assert.ok(cells.length <= 9);
        for (let turn = 0; turn < 32; turn += 1) {
          const other = move([lng, lat], RADIUS_M[level] * 0.999, (turn / 32) * 2 * Math.PI);
          assert.ok(cellsOf(other).some((cell) => cells.includes(cell)), `${level} ${lng},${lat} to ${other}`);
        }
      }
    }
  }
});

test('places far away are in other squares', () => {
  const kolkata = [88.3426, 22.5448];
  const cells = around(kolkata, 'near').cells.$in;
  assert.ok(!cellsOf(move(kolkata, 40000, 1)).some((cell) => cells.includes(cell)));
});
