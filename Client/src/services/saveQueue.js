/** Waits between attempts when saving fails for a reason that may pass. */
const RETRY_MS = [2000, 5000, 15000, 30000];

/**
 * Decides when to save, and never claims more than what really was saved.
 *
 * Every change gets a number. A save counts only for the changes made before it
 * started, so typing during a save leads to another save. One save runs at a
 * time, and a failed one is repeated until it works.
 *
 * An error with `final: true` would fail the same way every time (for example
 * when the capsule was locked). Saving then waits until `retry` is called.
 *
 * @param {object} options
 * @param {() => Promise<void>} options.save - reads and stores the current capsule
 * @param {(status: {state: 'unsaved'|'saving'|'saved'|'failed', at?: number, error?: object}) => void} options.onStatus
 */
export const createSaveQueue = ({ save, onStatus, quietMs = 1500, maxMs = 8000, retryMs = RETRY_MS }) => {
  let changes = 0;
  let savedChanges = 0;
  let firstUnsavedAt = 0;
  let failures = 0;
  let blocked = false;
  let running = null;
  let timer;

  const hasUnsaved = () => changes > savedChanges;

  // Typing would otherwise report "unsaved" again for every letter.
  let lastState;
  const report = (status) => {
    if (status.state === 'unsaved' && lastState === 'unsaved') return;
    lastState = status.state;
    onStatus(status);
  };

  const schedule = (delay) => {
    clearTimeout(timer);
    timer = setTimeout(run, delay);
  };

  const attempt = async () => {
    clearTimeout(timer);
    const target = changes;
    report({ state: 'saving' });
    try {
      await save();
    } catch (error) {
      blocked = Boolean(error.final);
      if (!blocked) schedule(retryMs[Math.min(failures, retryMs.length - 1)]);
      failures += 1;
      report({ state: 'failed', error });
      return;
    }
    savedChanges = Math.max(savedChanges, target);
    failures = 0;
    if (hasUnsaved()) {
      firstUnsavedAt = Date.now();
      schedule(quietMs);
      report({ state: 'unsaved' });
    } else {
      report({ state: 'saved', at: Date.now() });
    }
  };

  const run = () => {
    if (!hasUnsaved() || blocked) return Promise.resolve();
    running ??= attempt().finally(() => {
      running = null;
    });
    return running;
  };

  return {
    hasUnsaved,

    /** Something changed that has to be saved. */
    changed() {
      if (!hasUnsaved()) firstUnsavedAt = Date.now();
      changes += 1;
      if (blocked) return;
      if (!running && failures === 0) report({ state: 'unsaved' });
      const waited = Date.now() - firstUnsavedAt;
      if (!running) schedule(Math.max(0, Math.min(quietMs, maxMs - waited)));
    },

    /** Saves now. @returns {Promise<boolean>} whether everything is saved */
    async flush() {
      while (hasUnsaved()) {
        const before = savedChanges;
        await run();
        if (savedChanges === before) return false;
      }
      return true;
    },

    retry() {
      blocked = false;
      failures = 0;
      return this.flush();
    },

    /** Gives up what is not saved yet. */
    discard() {
      clearTimeout(timer);
      savedChanges = changes;
      blocked = false;
      failures = 0;
    },

    stop: () => clearTimeout(timer),
  };
};
