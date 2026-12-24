// services/EditorContext.jsx
import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Transforms } from 'slate';
import { createActivityTracker } from './activity-tracker';
import {
  createCapsule,
  loadActivity,
  loadCapsule,
  reportActivity,
  setCapsuleLive,
  updateCapsule,
} from './capsule-storage';
import { createPlainEditor, withoutUndo } from './create-editor';
import { joinLiveSession } from './live-session';
import { createSaveQueue } from './saveQueue';
import { getUpload, isTemporaryUrl, subscribeToUploads } from './uploads';

export const DEFAULT_TITLE = 'Untitled Capsule';
const ACTIVITY_MS = 4000;

/** What a new capsule starts with. Never used for a capsule that already exists. */
const STARTER_CONTENT = [
  {
    type: 'heading-one',
    children: [{ text: 'My TimeCapsule' }],
  },
  {
    type: 'paragraph',
    children: [{ text: 'Start writing your memories, thoughts, and messages here...' }],
  },
  {
    type: 'paragraph',
    children: [{ text: 'You can add text, images, videos, and more to your time capsule.' }],
  },
  {
    type: 'paragraph',
    children: [{ text: 'This content will be locked until the date or location you specify.' }],
  },
];

const LIVE_PROBLEMS = {
  'signed-out': 'You have been signed out.',
  'not-allowed': 'You can no longer edit this capsule.',
  'not-found': 'This capsule does not exist any more.',
  ended: 'Live editing was turned off.',
  locked: 'This capsule has been locked.',
  offline: 'Live editing could not be reached. Check your internet connection.',
};

const liveProblem = (reason) => ({
  code: reason,
  message: LIVE_PROBLEMS[reason] ?? LIVE_PROBLEMS.offline,
  details: {},
});

const uploadsIn = (editor) =>
  (editor?.children ?? []).filter(({ url }) => isTemporaryUrl(url) && getUpload(url));

/** Leaves out files that are still uploading: their address only works in this tab. */
const contentToSave = (editor) => {
  const uploading = uploadsIn(editor);
  return editor.children.filter((node) => !uploading.includes(node));
};

const EditorContext = createContext();

/**
 * Opens a capsule and keeps it saved.
 *
 * The capsule is loaded once and the editor is built once, after the content is
 * known. Until then `opening` says what to show instead. Normal editing saves
 * through the save queue; in live editing the server saves the shared document.
 *
 * @param {object} props
 * @param {string} [props.initialId] - the capsule to open; without it a new one is started
 * @param {string} [props.initialTitle] - the title a new one starts with
 * @param {{id: string, name: string}} props.currentUser
 * @param {(id: string) => void} props.onCreated - called when a new capsule got its id
 */
export const EditorProvider = ({ children, initialId, initialTitle = DEFAULT_TITLE, currentUser, onCreated }) => {
  // Everything the save queue needs, always up to date and without re-rendering.
  const current = useRef({ id: initialId ?? null, revision: 0, title: initialTitle, editor: null, live: null });
  const [tracker] = useState(createActivityTracker);
  const recordRef = useRef(null);
  const onCreatedRef = useRef(onCreated);
  useEffect(() => {
    onCreatedRef.current = onCreated;
  }, [onCreated]);

  // { state: 'loading' } | { state: 'failed', error } | { state: 'ready' }
  const [opening, setOpening] = useState({ state: initialId ? 'loading' : 'ready' });
  // The open document. A new key makes React build a fresh editor for it. A new
  // capsule has nothing to wait for, so it is there from the start.
  const [doc, setDoc] = useState(() =>
    initialId ? null : { key: 0, editor: createPlainEditor((...change) => recordRef.current(...change)), initialValue: STARTER_CONTENT }
  );
  const [capsuleId, setCapsuleId] = useState(initialId ?? null);
  const [title, setTitleState] = useState(initialTitle);
  const [isOwner, setIsOwner] = useState(true);
  const [isSwitching, setIsSwitching] = useState(false);
  const [saveStatus, setSaveStatus] = useState({ state: 'new' });
  const [isOnline, setIsOnline] = useState(false);
  const [people, setPeople] = useState([]);
  const [activity, setActivity] = useState([]);
  const [uploadCount, setUploadCount] = useState(0);
  // Changes made while live editing was not connected; they are sent later.
  const unsentRef = useRef(false);

  /* ---------------- Activity ---------------- */

  const refreshActivity = useCallback(async () => {
    const { id } = current.current;
    if (!id) return;
    try {
      setActivity(await loadActivity(id));
    } catch {
      // The list is extra information; the next change tries again.
    }
  }, []);

  const sendActivity = useCallback(async () => {
    const { id, editor } = current.current;
    if (!id || !editor) return;
    const entries = tracker.take(editor);
    if (entries.length === 0) return;
    try {
      setActivity(await reportActivity(id, entries));
    } catch {
      // Not worth interrupting anyone for.
    }
  }, [tracker]);

  /* ---------------- Saving ---------------- */

  const [queue] = useState(() =>
    createSaveQueue({
      save: async () => {
        const { id, revision, editor } = current.current;
        const content = contentToSave(editor);
        const title = current.current.title.trim() || DEFAULT_TITLE;
        if (id) {
          const saved = await updateCapsule(id, { title, content, revision });
          current.current.revision = saved.revision;
        } else {
          const created = await createCapsule(title, content);
          Object.assign(current.current, created);
          setCapsuleId(created.id);
          onCreatedRef.current(created.id);
        }
      },
      onStatus: setSaveStatus,
    })
  );

  const markChanged = useCallback(() => {
    if (current.current.live) {
      if (!current.current.isOnline) unsentRef.current = true;
      setSaveStatus((status) => (status.state === 'unsaved' ? status : { state: 'unsaved' }));
    } else {
      queue.changed();
    }
  }, [queue]);

  /** Called before each change made in this editor by this person. */
  const recordChange = useCallback(
    (editor, op) => {
      tracker.record(editor, op);
      // In live editing the content also changes because of others; this is only our own.
      if (current.current.live) markChanged();
    },
    [markChanged, tracker]
  );
  useLayoutEffect(() => {
    recordRef.current = recordChange;
    current.current.editor ??= doc?.editor ?? null;
  }, [doc, recordChange]);

  const setTitle = useCallback(
    (newTitle) => {
      const { live } = current.current;
      current.current.title = newTitle;
      setTitleState(newTitle);
      tracker.retitled(newTitle);
      live?.setTitle(newTitle);
      markChanged();
    },
    [markChanged, tracker]
  );

  /** For the plain editor: its content changed. */
  const handleContentChange = useCallback(() => {
    if (!current.current.live) markChanged();
  }, [markChanged]);

  /* ---------------- Uploads ---------------- */

  useEffect(() => {
    /** Puts the real address of finished uploads into the capsule. */
    const placeUploads = () => {
      const { editor } = current.current;
      if (!editor) return;
      uploadsIn(editor).forEach((node) => {
        const { state, url } = getUpload(node.url);
        if (state !== 'done') return;
        withoutUndo(editor, () =>
          Transforms.setNodes(editor, { url }, { at: [editor.children.indexOf(node)] })
        );
      });
      setUploadCount(uploadsIn(editor).length);
    };
    // Also checked now and then: undo can bring back a picture whose upload has finished.
    const timer = setInterval(placeUploads, 1000);
    const unsubscribe = subscribeToUploads(placeUploads);
    return () => {
      clearInterval(timer);
      unsubscribe();
    };
  }, []);

  /* ---------------- Opening ---------------- */

  const attempt = useRef(0);

  const close = useCallback(() => {
    attempt.current += 1;
    current.current.live?.leave();
    current.current.live = null;
  }, []);

  const show = useCallback((editor, initialValue, isLive = false) => {
    current.current.editor = editor;
    setDoc((previous) => ({ key: (previous?.key ?? 0) + 1, editor, initialValue, isLive }));
    setOpening({ state: 'ready' });
  }, []);

  /**
   * Loads the saved capsule and shows it. Used when the page opens, and when the
   * capsule has to be replaced by its newest version.
   */
  const open = useCallback(
    async (id) => {
      close();
      const mine = attempt.current;
      const isStale = () => mine !== attempt.current;
      let live = null;

      const fail = (error) => {
        if (!isStale()) setOpening({ state: 'failed', error });
      };

      try {
        const capsule = await loadCapsule(id);
        if (isStale()) return;

        Object.assign(current.current, { id, revision: capsule.revision, title: capsule.title });
        unsentRef.current = false;
        setTitleState(capsule.title);
        setIsOwner(capsule.isOwner);

        if (!capsule.isCollab) {
          setPeople([]);
          setSaveStatus({ state: 'saved', at: Date.parse(capsule.lastEdited) });
          show(createPlainEditor(recordChange), capsule.content);
          refreshActivity();
          return;
        }

        let activityAt;
        let savedAt;
        const session = joinLiveSession({
          capsuleId: id,
          session: capsule.liveSession,
          user: currentUser,
          onOwnChange: recordChange,
          onConnection: (online) => {
            current.current.isOnline = online;
            if (online) unsentRef.current = false;
            setIsOnline(online);
          },
          onPeople: setPeople,
          onServer: (server) => {
            if (server.saveFailed) {
              setSaveStatus({ state: 'failed', error: { code: 'failed', message: 'The server could not save. It keeps trying.' } });
            } else if (server.savedAt !== savedAt) {
              savedAt = server.savedAt;
              setSaveStatus({ state: 'saved', at: savedAt });
            }
            if (server.activityAt !== activityAt) {
              activityAt = server.activityAt;
              refreshActivity();
            }
          },
          onTitle: (newTitle) => {
            current.current.title = newTitle;
            setTitleState(newTitle);
          },
          onSentAway: (reason) => {
            if (isStale()) return;
            if (reason === 'ended') open(id);
            else if (reason === 'signed-out') {
              setSaveStatus({ state: 'failed', error: { ...liveProblem(reason), final: true } });
            } else fail(liveProblem(reason));
          },
        });
        live = session;
        current.current.live = session; // so that closing the page stops it

        const joined = await session.joined;
        if (isStale()) return;
        current.current.live = joined;
        current.current.title = joined.title;
        setTitleState(joined.title);
        setSaveStatus({ state: 'saved', at: Date.parse(capsule.lastEdited) });
        show(joined.editor, joined.editor.children, true);
        refreshActivity();
      } catch (error) {
        live?.leave();
        fail(error.code ? error : liveProblem(error.message));
      }
    },
    [close, currentUser, recordChange, refreshActivity, show]
  );

  useEffect(() => {
    if (initialId) open(initialId);
    return () => {
      sendActivity();
      close();
      queue.stop();
    };
    // Only when the page opens. A new capsule that gets its id stays as it is.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reopen = useCallback(() => {
    setOpening({ state: 'loading' });
    return open(current.current.id);
  }, [open]);

  useEffect(() => {
    const timer = setInterval(sendActivity, ACTIVITY_MS);
    return () => clearInterval(timer);
  }, [sendActivity]);

  /* ---------------- Actions ---------------- */

  /** Saves right now. @returns {Promise<string|null>} the capsule's id, or null if it could not be saved */
  const saveNow = useCallback(async () => {
    const { live, id } = current.current;
    if (live) return id;
    if (!id && !queue.hasUnsaved()) queue.changed(); // a new capsule nobody typed in yet
    return (await queue.flush()) ? current.current.id : null;
  }, [queue]);

  const retrySave = useCallback(() => {
    if (current.current.live) current.current.live.reconnect();
    else queue.retry();
  }, [queue]);

  /** After a conflict: drop the changes made here and show the newer version. */
  const loadNewest = useCallback(() => {
    queue.discard();
    return reopen();
  }, [queue, reopen]);

  /** After a conflict: save the version in this tab over the newer one. */
  const keepMine = useCallback(async () => {
    try {
      const newest = await loadCapsule(current.current.id);
      current.current.revision = newest.revision;
      queue.retry();
    } catch (error) {
      setSaveStatus({ state: 'failed', error });
    }
  }, [queue]);

  /** Turns live editing on or off for everyone. Throws an error with a message when it fails. */
  const setLive = useCallback(
    async (on) => {
      setIsSwitching(true);
      try {
        const id = await saveNow();
        if (!id) throw new Error('The capsule has to be saved first. Please try again.');
        try {
          await setCapsuleLive(id, on);
        } finally {
          await open(id);
        }
      } finally {
        setIsSwitching(false);
      }
    },
    [open, saveNow]
  );

  /** Whether leaving now would lose something. */
  const hasUnsaved = useCallback(
    () =>
      uploadsIn(current.current.editor).length > 0 ||
      (current.current.live ? unsentRef.current : queue.hasUnsaved()),
    [queue]
  );

  // Save when the tab goes to the background, and warn before closing it too early.
  useEffect(() => {
    const onHidden = () => {
      if (!document.hidden) return;
      if (!current.current.live) queue.flush();
      sendActivity();
    };
    const onLeave = (event) => {
      if (hasUnsaved()) event.preventDefault();
    };
    document.addEventListener('visibilitychange', onHidden);
    window.addEventListener('beforeunload', onLeave);
    return () => {
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener('beforeunload', onLeave);
    };
  }, [hasUnsaved, queue, sendActivity]);

  const isLive = Boolean(doc?.isLive);
  const value = useMemo(
    () => ({
      opening,
      doc,
      editor: doc?.editor,
      capsuleId,
      title,
      setTitle,
      isOwner,
      isLive,
      isOnline,
      isSwitching,
      people: isLive ? people : [currentUser],
      currentUser,
      activity,
      saveStatus,
      uploadCount,
      handleContentChange,
      reopen,
      saveNow,
      retrySave,
      loadNewest,
      keepMine,
      setLive,
      hasUnsaved,
    }),
    [
      opening, doc, capsuleId, title, setTitle, isOwner, isLive, isOnline, isSwitching, people, currentUser,
      activity, saveStatus, uploadCount, handleContentChange, reopen, saveNow, retrySave, loadNewest, keepMine,
      setLive, hasUnsaved,
    ]
  );

  return <EditorContext.Provider value={value}>{children}</EditorContext.Provider>;
};

/**
 * Hook to access editor context.
 */
export const useEditor = () => {
  const context = useContext(EditorContext);
  if (!context) {
    throw new Error('useEditor must be used within an EditorProvider');
  }
  return context;
};
