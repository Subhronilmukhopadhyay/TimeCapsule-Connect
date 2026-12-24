/** One entry per person, however many tabs or devices they have open. */
export const peopleFrom = (states) => {
  const people = new Map();
  states.forEach(({ user, writing, away }) => {
    if (!user?.id) return;
    const person = people.get(user.id) ?? { ...user, writing: false, away: true };
    people.set(user.id, {
      ...person,
      writing: person.writing || Boolean(writing),
      away: person.away && Boolean(away),
    });
  });
  return [...people.values()];
};

/** "Ada Lovelace" -> "AL" */
export const initialsOf = (name) => {
  const parts = String(name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const letters = parts.length === 1 ? parts[0].slice(0, 2) : parts[0][0] + parts.at(-1)[0];
  return letters.toUpperCase();
};

/** The same id always gets the same item of a list. */
export const pickFor = (id, list) => {
  let hash = 0;
  for (const letter of String(id ?? '')) hash = (hash * 31 + letter.charCodeAt(0)) % 997;
  return list[hash % list.length];
};

/** All dark enough for white text. */
const COLORS = ['#2a62f5', '#b93a12', '#00716a', '#7b3ff2', '#c0135a', '#8f5300'];

/** The same person has the same colour everywhere. */
export const colorOf = (id) => pickFor(id, COLORS);
