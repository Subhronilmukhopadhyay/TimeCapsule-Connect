const MEDIA_TYPES = ['image', 'video', 'audio', 'file'];

/** A picture that was uploaded but never saved in a capsule is given up after this long. */
const UNSAVED_MS = 60 * 60 * 1000;
/** More than enough to delete all capsules of one person. */
const DELETING_MS = 5 * 60 * 1000;
const SWEEP_MS = 10 * 60 * 1000;

/** The Google Drive id in the address of an uploaded file, or null for any other address. */
export const driveId = (url) => {
  if (typeof url !== 'string' || !url.startsWith('https://drive.google.com/')) return null;
  return (url.match(/\/d\/([\w-]+)/) || url.match(/[?&]id=([\w-]+)/))?.[1] ?? null;
};

/** The ids of all uploaded files in a capsule. Old capsules can have media inside other blocks. */
export const driveIdsIn = (content) => {
  const ids = new Set();
  const visit = (nodes) =>
    nodes?.forEach?.((node) => {
      const id = MEDIA_TYPES.includes(node?.type) && driveId(node.url);
      if (id) ids.add(id);
      visit(node?.children);
    });
  visit(content);
  return ids;
};

/**
 * Keeps Google Drive in step with the capsules: a file that no capsule uses any
 * more goes to the trash of Drive, and comes back when undo puts it back.
 *
 * Every check looks at what is saved now, so repeating one, or doing them in a
 * different order, always ends in the right state. Checks wait in `queue` until
 * they succeed, so a problem with Drive or a restart only delays them.
 *
 * @param {object} options
 * @param {(id: string) => Promise<boolean>} options.isUsed - whether any saved capsule has this file
 * @param {(id: string, trashed: boolean) => Promise<void>} options.setTrashed
 * @param {{put: Function, remove: Function, due: Function}} options.queue
 */
export const createMediaCleanup = ({ isUsed, setTrashed, queue }) => {
  const running = new Map(); // file id -> the last check of it, so that they run one by one

  const check = async (id) => {
    try {
      await queue.put(id, new Date());
      await setTrashed(id, !(await isUsed(id)));
      await queue.remove(id);
    } catch (error) {
      console.error(`Could not update file ${id} in Google Drive, will try again:`, error.message);
    }
  };

  const settle = (id) => {
    const next = (running.get(id) ?? Promise.resolve()).then(() => check(id));
    running.set(id, next);
    return next.then(() => {
      if (running.get(id) === next) running.delete(id);
    });
  };

  const sweep = async () => {
    try {
      for (const id of await queue.due(new Date())) await settle(id);
    } catch (error) {
      console.error('Error cleaning up media:', error);
    }
  };

  return {
    /** Call after saving. Never throws, and a save does not have to wait for it. */
    async contentChanged(before, after) {
      const old = driveIdsIn(before);
      const now = driveIdsIn(after);
      const changed = [...old].filter((id) => !now.has(id)).concat([...now].filter((id) => !old.has(id)));
      await Promise.all(changed.map(settle));
    },

    /** Call after an upload: the picture may be removed again before it is ever saved. */
    async uploaded(url) {
      const id = driveId(url);
      if (!id) return;
      await queue
        .put(id, new Date(Date.now() + UNSAVED_MS))
        .catch((error) => console.error('Could not note an upload:', error));
    },

    /**
     * Call with the content of a capsule before deleting many of them. Its files
     * are only noted, and compared with what is still there a few minutes later.
     * That way a restart, or a problem halfway, neither forgets nor removes too much.
     */
    async aboutToDelete(content) {
      const dueAt = new Date(Date.now() + DELETING_MS);
      await Promise.all([...driveIdsIn(content)].map((id) => queue.put(id, dueAt)));
    },

    sweep,
    start: () => setInterval(sweep, SWEEP_MS).unref(),
  };
};
