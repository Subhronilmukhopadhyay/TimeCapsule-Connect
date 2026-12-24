const NOUNS = {
  image: ['a picture', 'pictures'],
  video: ['a video', 'videos'],
  audio: ['an audio clip', 'audio clips'],
  file: ['a file', 'files'],
};
const amount = (count, what) => {
  const [one, many] = NOUNS[what] ?? ['something', 'things'];
  return count > 1 ? `${count} ${many}` : one;
};
const words = (count) => `${count} ${count === 1 ? 'word' : 'words'}`;

const SENTENCES = {
  created: () => 'created this capsule',
  joined: () => 'joined live editing',
  left: () => 'left live editing',
  'live-on': () => 'turned on live editing',
  'live-off': () => 'turned off live editing',
  locked: () => 'locked the capsule',
  opened: () => 'opened the capsule',
  wrote: ({ count }) => `wrote ${words(count)}`,
  erased: ({ count }) => `removed ${words(count)}`,
  styled: () => 'changed the formatting',
  title: () => 'changed the title',
  added: ({ count, what }) => `added ${amount(count, what)}`,
  removed: ({ count, what }) => `removed ${amount(count, what)}`,
  moved: ({ what }) => `moved ${amount(1, what)}`,
  resized: ({ what }) => `resized ${amount(1, what)}`,
  captioned: ({ what }) => `wrote a caption for ${amount(1, what)}`,
};

/** The part after the name: "wrote 12 words", "added a picture". */
export const activitySentence = (line) => SENTENCES[line.kind]?.(line) ?? 'made a change';

/** What to show under the sentence: a piece of the text, the title or the file name. */
export const activityDetail = ({ kind, detail }) => {
  if (!detail) return '';
  return ['wrote', 'erased', 'title'].includes(kind) ? `“${detail}”` : detail;
};
