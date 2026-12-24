import { pickFor } from './people.js';

/**
 * Colours for a capsule that has no picture to show. `sky` is what is behind it,
 * `body` its solid half, `glass` the half you can look into.
 */
const LOOKS = [
  { name: 'sunrise', sky: ['#ffc24d', '#ff6a3d', '#f02d7d'], body: ['#8d55ff', '#4a1fb0'], glass: '#ffe3b0' },
  { name: 'dusk', sky: ['#5b7bff', '#7b3ff2', '#c02fb0'], body: ['#ffbe45', '#ff6a3d'], glass: '#dcd0ff' },
  { name: 'lagoon', sky: ['#3fe0c4', '#00a7b5', '#2f6bff'], body: ['#ff5c9c', '#c0135a'], glass: '#d3fff6' },
  { name: 'berry', sky: ['#ff7a9c', '#f02d7d', '#7b3ff2'], body: ['#25d3b8', '#007f7a'], glass: '#ffd9e8' },
  { name: 'ember', sky: ['#ffb14a', '#ff5b45', '#c0135a'], body: ['#5b8cff', '#1b46c9'], glass: '#ffe0cf' },
  { name: 'garden', sky: ['#ffd76a', '#5fcf8a', '#00a596'], body: ['#ff5c9c', '#b0127e'], glass: '#f1ffe0' },
];

/** The same capsule looks the same everywhere. */
export const lookOf = (id) => pickFor(id, LOOKS);

/** A look by its name, for drawings that have to go with what is around them. */
export const lookNamed = (name) => LOOKS.find((look) => look.name === name);

export const skyOf = ({ sky }) => `linear-gradient(135deg, ${sky.join(', ')})`;

/** Which of the five states a capsule from a list is in. */
export const stateOf = ({ inMaking, locked, needsPlace, isCollab }) => {
  if (inMaking) return isCollab ? 'live' : 'making';
  if (locked) return 'sealed';
  return needsPlace ? 'place' : 'open';
};
