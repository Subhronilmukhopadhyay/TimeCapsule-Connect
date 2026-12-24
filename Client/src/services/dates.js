/** "Friday, 1 January 2027", in the reader's own language and time zone. */
export const formatOpeningDay = (date) =>
  new Date(date).toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

export const formatDay = (date) =>
  new Date(date).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });

export const formatTime = (date) =>
  new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const pad = (number) => String(number).padStart(2, '0');

/** Tomorrow as "2026-12-25", the form date boxes use, in the local time zone. */
export const tomorrow = (now = new Date()) => {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
};

/**
 * The moment a chosen day starts for the person who chose it. `new Date(text)`
 * would mean midnight in London, which is 05:30 in the morning in India.
 */
export const startOfDay = (text) => {
  const [year, month, day] = text.split('-').map(Number);
  return new Date(year, month - 1, day);
};

/** "just now", "5 min ago", "14:05" */
export const formatAgo = (date, now = Date.now()) => {
  const minutes = Math.floor((now - new Date(date)) / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  return formatTime(date);
};

/** "Today", "Yesterday" or the date. */
export const dayLabel = (date, now = new Date()) => {
  const startOf = (value) => new Date(value.getFullYear(), value.getMonth(), value.getDate());
  const days = Math.round((startOf(now) - startOf(new Date(date))) / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return formatDay(date);
};
