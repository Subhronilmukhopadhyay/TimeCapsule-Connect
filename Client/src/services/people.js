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

const COLORS = ['#4a6ef5', '#c2501f', '#0b7aa8', '#1a8450', '#7c4fe0', '#c0397b'];

/** The same person has the same colour everywhere. */
export const colorOf = (id) => {
  const key = String(id ?? '');
  let hash = 0;
  for (const letter of key) hash = (hash * 31 + letter.charCodeAt(0)) % 997;
  return COLORS[hash % COLORS.length];
};
