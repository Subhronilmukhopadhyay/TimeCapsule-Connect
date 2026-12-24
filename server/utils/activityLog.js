import Activity from '../models/activity.js';

/** The same thing done again within this time updates the line instead of adding one. */
const MERGE_MS = 10 * 60 * 1000;
const MAX_NAMES = 3;

const MEDIA = ['image', 'video', 'audio', 'file'];

/** What a browser may report about its own user. Everything else is logged by the server itself. */
const REPORTED_KINDS = ['wrote', 'erased', 'styled', 'title', 'added', 'removed', 'moved', 'resized', 'captioned'];
/** Kinds where doing it again adds up ("wrote 12 words", then 5 more). */
const COUNTED_KINDS = ['wrote', 'erased', 'added', 'removed'];
/** Kinds about one particular thing, named in `detail`. */
const NAMED_KINDS = ['moved', 'resized', 'captioned'];

/** Keeps only well-formed entries, so a browser cannot fill the log with anything it likes. */
export const cleanEntries = (entries) =>
  (Array.isArray(entries) ? entries : [])
    .slice(0, 50)
    .filter((entry) => entry && REPORTED_KINDS.includes(entry.kind))
    .map(({ kind, what, detail, count }) => ({
      kind,
      ...(MEDIA.includes(what) ? { what } : {}),
      ...(typeof detail === 'string' && detail.trim() ? { detail: detail.trim().slice(0, 120) } : {}),
      count: Number.isInteger(count) && count > 0 ? Math.min(count, 100000) : 1,
    }));

/** How an earlier line changes when the same person does the same thing again. */
export const mergeEntry = (earlier, entry, now) => {
  const merged = { at: now, count: earlier.count, detail: entry.detail ?? earlier.detail };
  if (COUNTED_KINDS.includes(entry.kind)) merged.count = earlier.count + entry.count;

  if (entry.kind === 'added' || entry.kind === 'removed') {
    const names = [earlier.detail, entry.detail].filter(Boolean).join(', ').split(', ');
    merged.detail = names.slice(0, MAX_NAMES).join(', ') || undefined;
  }
  return merged;
};

/**
 * Adds to a capsule's activity.
 *
 * @param {string} capsuleId
 * @param {{id: number, name: string}} user - taken from the session, never from the browser
 * @param {Array<{kind: string, what?: string, detail?: string, count?: number}>} entries
 */
export const recordActivity = async (capsuleId, user, entries) => {
  for (const entry of entries) {
    const now = new Date();
    const same = {
      capsule: capsuleId,
      user: user.id,
      kind: entry.kind,
      what: entry.what ?? null,
      at: { $gte: new Date(now - MERGE_MS) },
      ...(NAMED_KINDS.includes(entry.kind) ? { detail: entry.detail ?? null } : {}),
    };
    const earlier = await Activity.findOne(same).sort({ at: -1 });

    if (earlier) {
      await Activity.updateOne({ _id: earlier._id }, { $set: mergeEntry(earlier, entry, now) });
    } else {
      await Activity.create({ capsule: capsuleId, user: user.id, name: user.name, at: now, ...entry });
    }
  }
};

/** The newest lines first. */
export const listActivity = async (capsuleId, limit = 100) => {
  const lines = await Activity.find({ capsule: capsuleId }).sort({ at: -1 }).limit(limit).lean();
  return lines.map(({ _id, user, name, kind, what, detail, count, at }) => ({
    id: String(_id),
    user: { id: String(user), name },
    kind,
    what,
    detail,
    count,
    at,
  }));
};
