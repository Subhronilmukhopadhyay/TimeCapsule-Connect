import * as Y from 'yjs';
import * as syncProtocol from 'y-protocols/sync';
import * as awarenessProtocol from 'y-protocols/awareness';
import * as encoding from 'lib0/encoding';
import * as decoding from 'lib0/decoding';
import { fillDoc, readDoc } from './slateDoc.js';

// Message types of the y-websocket protocol, which the browser speaks.
const MESSAGE_SYNC = 0;
const MESSAGE_AWARENESS = 1;

const OPEN = 1; // WebSocket.OPEN

export const TIMING = {
  /** Save this long after the last change... */
  saveQuietMs: 1500,
  /** ...but at least this often while people keep typing. */
  saveMaxMs: 8000,
  saveRetryMs: 5000,
  /** Keep an empty room this long, so reloading the page is quick. */
  emptyMs: 5000,
};

const message = (type, write) => {
  const encoder = encoding.createEncoder();
  encoding.writeVarUint(encoder, type);
  write(encoder);
  return encoding.toUint8Array(encoder);
};

/**
 * One capsule that is being edited live.
 *
 * The room owns the shared document. It is filled from the saved capsule before
 * anyone joins, and it alone saves the document afterwards. Browsers only
 * exchange changes with it, so nobody can bring in an empty or older copy.
 */
export class Room {
  constructor(id, { store, onEmpty = () => {}, timing = TIMING }) {
    this.id = id;
    this.store = store;
    this.onEmpty = onEmpty;
    this.timing = timing;
    this.connections = new Set();
    this.unsaved = false;
    this.unsavedSince = 0;
    this.saving = null;
    this.closed = false;
    this.doc = new Y.Doc();
    this.awareness = new awarenessProtocol.Awareness(this.doc);
    // Browsers read when the capsule was last saved, and whether that failed, from here.
    this.awareness.setLocalState({ server: {} });
  }

  async load() {
    const { session, state, title, content } = await this.store.load(this.id);
    this.session = session;

    if (state) {
      Y.applyUpdate(this.doc, state);
    } else {
      fillDoc(this.doc, { title, content });
      // Kept before anyone joins: if the server restarts, the document must
      // not be built a second time, or its text would appear twice.
      await this.store.keepState(this.id, Buffer.from(Y.encodeStateAsUpdate(this.doc)));
    }

    this.doc.on('update', (update, origin) => {
      this.broadcast(
        message(MESSAGE_SYNC, (encoder) => syncProtocol.writeUpdate(encoder, update)),
        origin
      );
      this.scheduleSave();
    });

    this.awareness.on('update', ({ added, updated, removed }, origin) => {
      if (this.connections.has(origin)) {
        added.forEach((client) => origin.clients.add(client));
        removed.forEach((client) => origin.clients.delete(client));
      }
      this.broadcast(this.awarenessMessage([...added, ...updated, ...removed]));
    });

    return this;
  }

  /** @param {{id: number, name: string}} user - from the session, never from the browser */
  join(socket, user) {
    const connection = { socket, user: { id: String(user.id), name: user.name }, clients: new Set() };
    this.connections.add(connection);
    clearTimeout(this.emptyTimer);

    socket.binaryType = 'arraybuffer';
    // Closing takes a moment, and what still arrives from someone who was sent away does not count.
    socket.on('message', (data) => this.connections.has(connection) && this.receive(connection, new Uint8Array(data)));
    socket.on('close', () => this.leave(connection));

    this.send(connection, message(MESSAGE_SYNC, (encoder) => syncProtocol.writeSyncStep1(encoder, this.doc)));
    this.send(connection, this.awarenessMessage([...this.awareness.getStates().keys()]));
    return connection;
  }

  leave(connection) {
    if (!this.connections.delete(connection)) return;
    awarenessProtocol.removeAwarenessStates(this.awareness, [...connection.clients], null);
    // Forgotten completely, so the same browser is accepted again when it reconnects.
    connection.clients.forEach((client) => this.awareness.meta.delete(client));
    if (this.connections.size === 0) this.waitForEmpty();
  }

  /** Sends one person away, from all their tabs and devices. */
  dismiss(userId, code, reason) {
    this.connections.forEach((connection) => {
      if (connection.user.id !== String(userId)) return;
      connection.socket.close(code, reason);
      this.leave(connection);
    });
  }

  /** Lets the room go once nobody has come back for a while. */
  waitForEmpty() {
    clearTimeout(this.emptyTimer);
    this.emptyTimer = setTimeout(async () => {
      await this.save();
      if (this.connections.size === 0 && !this.unsaved) {
        this.destroy();
        this.onEmpty(this);
      }
    }, this.timing.emptyMs);
  }

  receive(connection, data) {
    try {
      const decoder = decoding.createDecoder(data);
      const type = decoding.readVarUint(decoder);

      if (type === MESSAGE_SYNC) {
        const reply = message(MESSAGE_SYNC, (encoder) =>
          syncProtocol.readSyncMessage(decoder, encoder, this.doc, connection)
        );
        // A single byte is only the message type: nothing to answer.
        if (reply.length > 1) this.send(connection, reply);
      } else if (type === MESSAGE_AWARENESS) {
        // Whatever name the browser sent, it appears as the person who signed in.
        const update = awarenessProtocol.modifyAwarenessUpdate(
          decoding.readVarUint8Array(decoder),
          (state) => state && { ...state, user: connection.user }
        );
        awarenessProtocol.applyAwarenessUpdate(this.awareness, update, connection);
      }
    } catch (error) {
      console.error(`Live editing: could not read a message for capsule ${this.id}:`, error);
    }
  }

  awarenessMessage(clients) {
    return message(MESSAGE_AWARENESS, (encoder) =>
      encoding.writeVarUint8Array(encoder, awarenessProtocol.encodeAwarenessUpdate(this.awareness, clients))
    );
  }

  send(connection, data) {
    if (connection.socket.readyState !== OPEN) return;
    connection.socket.send(data, (error) => error && connection.socket.terminate());
  }

  broadcast(data, except) {
    this.connections.forEach((connection) => connection !== except && this.send(connection, data));
  }

  /** Tells everyone in the room something about the server, such as the time of the last save. */
  announce(fields) {
    const { server } = this.awareness.getLocalState() ?? {};
    this.awareness.setLocalStateField('server', { ...server, ...fields });
  }

  isHere(userId) {
    return [...this.connections].some((connection) => connection.user.id === String(userId));
  }

  scheduleSave() {
    if (!this.unsaved) this.unsavedSince = Date.now();
    this.unsaved = true;
    const waited = Date.now() - this.unsavedSince;
    const delay = Math.max(0, Math.min(this.timing.saveQuietMs, this.timing.saveMaxMs - waited));
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => this.save(), delay);
  }

  /** Saves the document if it changed. Never throws; a failed save is tried again. */
  async save() {
    clearTimeout(this.saveTimer);
    if (this.saving) await this.saving;
    if (!this.unsaved || this.closed) return;

    this.saving = (async () => {
      this.unsaved = false;
      try {
        await this.store.save(this.id, {
          ...readDoc(this.doc),
          state: Buffer.from(Y.encodeStateAsUpdate(this.doc)),
        });
        this.announce({ savedAt: Date.now(), saveFailed: false });
      } catch (error) {
        console.error(`Live editing: could not save capsule ${this.id}:`, error);
        this.unsaved = true;
        this.announce({ saveFailed: true });
        this.saveTimer = setTimeout(() => this.save(), this.timing.saveRetryMs);
      }
    })();
    await this.saving;
    this.saving = null;
  }

  /** Saves, then sends everyone away with a code the browser understands. */
  async close(code, reason) {
    await this.save();
    this.connections.forEach(({ socket }) => socket.close(code, reason));
    this.connections.clear();
    this.destroy();
  }

  destroy() {
    this.closed = true;
    clearTimeout(this.saveTimer);
    clearTimeout(this.emptyTimer);
    this.awareness.destroy();
    this.doc.destroy();
  }
}
