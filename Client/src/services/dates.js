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

/** The time for today, "Yesterday", or the date. */
export const formatWhen = (date, now = new Date()) => {
  const label = dayLabel(date, now);
  return label === 'Today' ? formatAgo(date, +now) : label;
};

export const greeting = (now = new Date()) => {
  const hour = now.getHours();
  if (hour >= 4 && hour < 12) return 'Good morning';
  return hour >= 12 && hour < 17 ? 'Good afternoon' : 'Good evening';
};

/** What is left until a moment, in whole years, days, hours, minutes and seconds. */
export const timeLeft = (date, now = Date.now()) => {
  const start = new Date(now);
  const end = new Date(date);
  if (!(end > start)) return { done: true, years: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };

  const yearsOn = (years) => {
    const day = new Date(start);
    day.setFullYear(start.getFullYear() + years);
    return day;
  };
  let years = end.getFullYear() - start.getFullYear();
  if (yearsOn(years) > end) years -= 1;

  const rest = Math.floor((end - yearsOn(years)) / 1000);
  return {
    done: false,
    years,
    days: Math.floor(rest / 86400),
    hours: Math.floor(rest / 3600) % 24,
    minutes: Math.floor(rest / 60) % 60,
    seconds: rest % 60,
  };
};

const count = (number, unit) => `${number} ${unit}${number === 1 ? '' : 's'}`;

/** Whole months from one day to another, the way a calendar counts them. */
const monthsBetween = (from, to) =>
  (to.getFullYear() - from.getFullYear()) * 12 +
  to.getMonth() - from.getMonth() -
  (to.getDate() < from.getDate() ? 1 : 0);

/**
 * "5 years", "3 months", "12 days", "4 hours": the time left in one glance.
 * From a day on it counts in calendar days, so that a capsule that opens on this
 * date in five years says "5 years", although a few hours are missing.
 */
export const describeTimeLeft = (date, now = Date.now()) => {
  const { done, years, days, hours, minutes } = timeLeft(date, now);
  if (done) return 'now';
  if (years === 0 && days === 0) {
    if (hours > 0) return count(hours, 'hour');
    return minutes > 0 ? count(minutes, 'minute') : 'less than a minute';
  }

  const [today, end] = [new Date(now), new Date(date)];
  const months = monthsBetween(today, end);
  if (months < 2) {
    const midnight = (day) => new Date(day.getFullYear(), day.getMonth(), day.getDate());
    return count(Math.round((midnight(end) - midnight(today)) / 86400000), 'day');
  }
  if (months < 12) return count(months, 'month');
  const [wholeYears, rest] = [Math.floor(months / 12), months % 12];
  return wholeYears < 10 && rest > 0
    ? `${count(wholeYears, 'year')} and ${count(rest, 'month')}`
    : count(wholeYears, 'year');
};

/** The date itself while it is ahead, afterwards the next time that day comes round. */
export const nextYearly = (date, now = Date.now()) => {
  const first = new Date(date);
  const next = new Date(first);
  for (let years = 1; next <= now; years += 1) {
    next.setTime(+first);
    next.setFullYear(first.getFullYear() + years);
  }
  return next;
};

/** The same day some years on, as "2036-12-24", for the form date boxes. */
export const yearsFromNow = (years, now = new Date()) => {
  const day = new Date(now.getFullYear() + years, now.getMonth(), now.getDate());
  return `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
};
