import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import * as Y from 'yjs';
import * as syncProtocol from 'y-protocols/sync';
import * as encoding from 'lib0/encoding';
import { createRooms } from './rooms.js';

const GRACE_MS = 20;
const ada = { id: 1, name: 'Ada' };
const bob = { id: 2, name: 'Bob' };

/** Like a real connection, it stays half open for a moment after the server closes it. */
class FakeSocket extends EventEmitter {
  readyState = 1;
  close(code) {
    this.readyState = 2;
    this.code = code;
  }
  send() {}
  gone() {
    this.emit('close');
    return this;
  }
}

const setup = async (t) => {
  const presence = [];
  const rooms = createRooms({
    store: {
      load: async () => ({ session: 's', state: null, title: 'Trip', content: [] }),
      keepState: async () => {},
      save: async () => {},
    },
    onPresence: async (_capsule, user, kind) => presence.push(`${user.name} ${kind}`),
    leaveGraceMs: GRACE_MS,
  });
  t.after(() => rooms.closeAll(1012));
  const room = await rooms.open('capsule');
  const enter = (user) => {
    const socket = new FakeSocket();
    rooms.join(room, socket, user);
    return socket;
  };
  return { rooms, room, enter, presence };
};

/** What a browser that has the document sends when somebody changes the title. */
const titleChange = (room, title) => {
  const doc = new Y.Doc();
  Y.applyUpdate(doc, Y.encodeStateAsUpdate(room.doc));
  doc.getMap('meta').set('title', title);
  const encoder = encoding.createEncoder();
  encoding.writeVarUint(encoder, 0);
  syncProtocol.writeUpdate(encoder, Y.encodeStateAsUpdate(doc));
  return encoding.toUint8Array(encoder);
};

test('sending one person away closes all their tabs and nobody else’s', async (t) => {
  const { rooms, room, enter } = await setup(t);
  const [tab, phone, other] = [enter(ada), enter(ada), enter(bob)];

  await rooms.dismiss(ada.id, 1012, 'the password was changed');

  assert.deepEqual([tab.code, phone.code, other.code], [1012, 1012, undefined]);
  assert.equal(room.isHere(ada.id), false);
  assert.equal(room.isHere(bob.id), true);
});

test('someone who was sent away cannot write any more, even before the connection is gone', async (t) => {
  const { rooms, room, enter } = await setup(t);
  const [stranger, other] = [enter(ada), enter(bob)];
  await rooms.dismiss(ada.id, 1012);

  stranger.emit('message', titleChange(room, 'by a stranger'));
  assert.equal(room.doc.getMap('meta').get('title'), 'Trip');

  other.emit('message', titleChange(room, 'by Bob'));
  assert.equal(room.doc.getMap('meta').get('title'), 'by Bob');
});

test('who comes straight back is not noted as having left, who stays away is', async (t) => {
  const { rooms, enter, presence } = await setup(t);
  const sockets = [enter(ada), enter(bob)];
  await rooms.dismiss(ada.id, 1012);
  await rooms.dismiss(bob.id, 1012);
  sockets.forEach((socket) => socket.gone());
  enter(ada);

  await new Promise((resolve) => setTimeout(resolve, GRACE_MS * 3));
  assert.deepEqual(presence, ['Ada joined', 'Bob joined', 'Bob left']);
});
