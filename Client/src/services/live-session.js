import { YjsEditor } from '@slate-yjs/core';
import { WebsocketProvider } from 'y-websocket';
import * as Y from 'yjs';
import { API_URL } from './api';
import { createLiveEditor } from './create-editor';
import { peopleFrom } from './people';

// The parts of the shared document. The server uses the same names, see live/slateDoc.js.
const CONTENT = 'content';
const META = 'meta';

/** Why the server sent this browser away. The server has the same list, see live/closeCodes.js. */
const CLOSE_REASONS = {
  4401: 'signed-out',
  4403: 'not-allowed',
  4404: 'not-found',
  4409: 'ended',
  4423: 'locked',
};

const FIRST_SYNC_MS = 15000;
/** Someone counts as writing for this long after their last change. */
const WRITING_MS = 4000;

const liveUrl = () => {
  const url = new URL('collab', new URL(API_URL, window.location.href));
  url.protocol = url.protocol.replace('http', 'ws');
  return url.href;
};

/**
 * Joins the live editing of a capsule.
 *
 * Resolves once the shared document has arrived, so the editor never starts
 * empty. Changes made while the connection is down are sent when it is back.
 *
 * @param {object} options
 * @param {string} options.capsuleId
 * @param {string} options.session - from the server; belongs to one period of live editing
 * @param {{id: string, name: string}} options.user
 * @param {(editor, op) => void} options.onOwnChange
 * @param {(online: boolean) => void} options.onConnection
 * @param {(people: Array) => void} options.onPeople
 * @param {(server: {savedAt?: number, saveFailed?: boolean, activityAt?: number}) => void} options.onServer
 * @param {(title: string) => void} options.onTitle
 * @param {(reason: string) => void} options.onSentAway - after joining
 */
export const joinLiveSession = ({
  capsuleId,
  session,
  user,
  onOwnChange,
  onConnection,
  onPeople,
  onServer,
  onTitle,
  onSentAway,
}) => {
  const doc = new Y.Doc();
  // Tabs of one browser talk through the server too. The direct channel between
  // them would let a tab bring in a document from an earlier live session.
  const provider = new WebsocketProvider(liveUrl(), capsuleId, doc, {
    params: { session },
    disableBc: true,
  });
  const { awareness } = provider;
  const meta = doc.getMap(META);
  let editor = null;
  let writingTimer;
  let left = false;

  const say = (field, value) => {
    if (awareness.getLocalState()?.[field] !== value) awareness.setLocalStateField(field, value);
  };
  const onVisibility = () => say('away', document.hidden);

  const leave = () => {
    if (left) return;
    left = true;
    clearTimeout(writingTimer);
    document.removeEventListener('visibilitychange', onVisibility);
    if (editor && YjsEditor.connected(editor)) YjsEditor.disconnect(editor);
    provider.destroy();
    doc.destroy();
  };

  const joined = new Promise((resolve, reject) => {
    const tooLate = setTimeout(() => fail('offline'), FIRST_SYNC_MS);

    const fail = (reason) => {
      clearTimeout(tooLate);
      leave();
      reject(new Error(reason));
    };

    provider.on('connection-close', (event) => {
      const reason = CLOSE_REASONS[event?.code];
      if (!reason || left) return;
      provider.shouldConnect = false;
      if (!editor) fail(reason);
      else onSentAway(reason);
    });

    provider.on('sync', (isSynced) => {
      if (left) return;
      if (isSynced && !editor) {
        clearTimeout(tooLate);
        editor = createLiveEditor(doc.get(CONTENT, Y.XmlText), awareness, (...change) => {
          say('writing', true);
          clearTimeout(writingTimer);
          writingTimer = setTimeout(() => say('writing', false), WRITING_MS);
          onOwnChange(...change);
        });
        YjsEditor.connect(editor);
        meta.observe(({ transaction }) => !transaction.local && onTitle(meta.get('title')));
        awareness.on('change', report);
        document.addEventListener('visibilitychange', onVisibility);
        onVisibility();
        resolve({
          editor,
          awareness,
          title: meta.get('title'),
          setTitle: (title) => meta.set('title', title),
          reconnect: () => provider.connect(),
          leave,
        });
        report();
      }
      onConnection(isSynced);
    });
  });

  const report = () => {
    const states = [...awareness.getStates().values()];
    onPeople(peopleFrom(states));
    const { server } = states.find((state) => state.server) ?? {};
    if (server) onServer(server);
  };

  // Other people see the name the server knows, whatever is sent here.
  awareness.setLocalStateField('user', user);

  return { joined, leave };
};
