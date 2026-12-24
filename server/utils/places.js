/**
 * Finding capsules around a point without looking at every capsule.
 *
 * The map is divided into squares. A capsule keeps the name of the square it is
 * in, once for each distance people can look around in. Everything within that
 * distance is then in the same square or in one of the eight around it.
 */

/** `here` is also how close a reader has to be to open a capsule that is tied to a place. */
export const RADIUS_M = { here: 500, near: 10000 };

const EARTH_RADIUS_M = 6371000;
const METRES_PER_DEGREE = (EARTH_RADIUS_M * Math.PI) / 180;
const radians = (degrees) => (degrees * Math.PI) / 180;

/** Height of a square in degrees, slightly more than the distance so that rounding never matters. */
const heightOf = (level) => (RADIUS_M[level] * 1.01) / METRES_PER_DEGREE;

/** Degrees of longitude get narrower towards the poles, so rows there have fewer squares. */
const squaresInRow = (row, height) => {
  const edge = Math.min(90, Math.max(Math.abs(row), Math.abs(row + 1)) * height);
  return Math.max(1, Math.floor((360 * Math.cos(radians(edge))) / height));
};

const squareAt = (level, row, longitude, shift = 0) => {
  const count = squaresInRow(row, heightOf(level));
  const column = Math.floor(((longitude + 180) / 360) * count) + shift;
  return `${level}:${row}:${((column % count) + count) % count}`;
};

const rowOf = (level, latitude) => Math.floor(latitude / heightOf(level));

/** The squares a [longitude, latitude] point is in, to keep with a capsule. */
export const cellsOf = ([longitude, latitude]) =>
  Object.keys(RADIUS_M).map((level) => squareAt(level, rowOf(level, latitude), longitude));

/** Finds the capsules within a distance of a point. */
export const around = (point, level) => {
  const [longitude, latitude] = point;
  const steps = [-1, 0, 1];
  const cells = steps.flatMap((up) =>
    steps.map((right) => squareAt(level, rowOf(level, latitude) + up, longitude, right))
  );
  return {
    cells: { $in: [...new Set(cells)] },
    // The squares reach a little further than the circle.
    coordinates: { $geoWithin: { $centerSphere: [point, RADIUS_M[level] / EARTH_RADIUS_M] } },
  };
};

/** Distance in metres between two [longitude, latitude] points. */
export const distanceBetween = ([lng1, lat1], [lng2, lat2]) => {
  const a =
    Math.sin(radians(lat2 - lat1) / 2) ** 2 +
    Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(radians(lng2 - lng1) / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(a)));
};
