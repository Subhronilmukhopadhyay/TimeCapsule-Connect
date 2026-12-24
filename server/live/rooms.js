import { Room, TIMING } from './room.js';

/** Someone who comes back within this time has reloaded the page, not left. */
const LEAVE_GRACE_MS = 10000;

/**
 * Keeps track of every capsule that is being edited live on this server.
 *
 * @param {object} options
 * @param {{load: Function, keepState: Function, save: Function}} options.store
 * @param {(capsuleId: string, user: object, kind: 'joined'|'left') => Promise<void>} options.onPresence
 */
export const createRooms = ({ store, onPresence = async () => {}, timing = TIMING, leaveGraceMs = LEAVE_GRACE_MS }) => {
  const rooms = new Map(); // capsule id -> Promise<Room>
  const leaving = new Map(); // "capsule user" -> timer

  const reportPresence = (capsuleId, user, kind) =>
    onPresence(capsuleId, user, kind).catch((error) =>
      console.error('Live editing: could not note who is here:', error)
    );

  /** Finds the room of a capsule, or starts it. Two people arriving together share one. */
  const open = (id) => {
    if (!rooms.has(id)) {
      const room = new Room(id, {
        store,
        timing,
        onEmpty: () => rooms.delete(id),
      }).load();
      room.catch(() => rooms.delete(id));
      rooms.set(id, room);
    }
    return rooms.get(id);
  };

  const join = (room, socket, user) => {
    const key = `${room.id} ${user.id}`;
    const isNew = !room.isHere(user.id) && !leaving.has(key);
    clearTimeout(leaving.get(key));
    leaving.delete(key);

    room.join(socket, user);
    if (isNew) reportPresence(room.id, user, 'joined');

    socket.on('close', () => {
      if (room.closed || room.isHere(user.id)) return;
      clearTimeout(leaving.get(key));
      leaving.set(
        key,
        setTimeout(() => {
          leaving.delete(key);
          reportPresence(room.id, user, 'left');
        }, leaveGraceMs)
      );
    });
  };

  const withRoom = async (id, action) => {
    if (!rooms.has(id)) return;
    const room = await rooms.get(id).catch(() => null);
    if (room) await action(room);
  };

  const everyRoom = (action) =>
    Promise.all(
      [...rooms.values()].map(async (pending) => {
        const room = await pending.catch(() => null);
        if (room) await action(room);
      })
    );

  return {
    open,
    join,
    /** Saves a capsule now, if it is open. */
    save: (id) => withRoom(id, (room) => room.save()),
    /** Saves a capsule and sends everyone in it away. */
    close: (id, code, reason) =>
      withRoom(id, async (room) => {
        rooms.delete(id);
        await room.close(code, reason);
      }),
    /** Tells the browsers that the activity list has something new. */
    announceActivity: (id) => withRoom(id, (room) => room.announce({ activityAt: Date.now() })),
    /** Sends one person out of every capsule. */
    dismiss: (userId, code, reason) => everyRoom((room) => room.dismiss(userId, code, reason)),
    closeAll: (code, reason) => everyRoom((room) => room.close(code, reason)),
    /** For a room that was opened for someone who was then turned away. */
    release: (room) => room.connections.size === 0 && room.waitForEmpty(),
  };
};
