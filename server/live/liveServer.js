import cookieParser from 'cookie-parser';
import { WebSocketServer } from 'ws';
import Capsule from '../models/capsule.js';
import { allowedOrigins } from '../config/origins.js';
import { findSignedIn } from '../middleware/authMiddleware.js';
import { isLocked, isOwner } from '../utils/capsuleAccess.js';
import { findUser } from '../utils/users.js';
import { CLOSE } from './closeCodes.js';
import { rooms } from './index.js';

const PATH = /^\/collab\/([\w-]+)$/;
const MAX_MESSAGE_BYTES = 20 * 1024 * 1024;
const PING_MS = 25000;

const readCookies = cookieParser();

/** Browsers send cookies along from any website, so the website itself is checked too. */
const isFromOurSite = ({ headers }) => {
  if (!headers.origin) return false;
  if (allowedOrigins().includes(headers.origin)) return true;
  try {
    return new URL(headers.origin).host === headers.host;
  } catch {
    return false;
  }
};

/** Decides whether a connection may join a capsule. */
const admit = async (request, id, session) => {
  if (!isFromOurSite(request)) return { refuse: CLOSE.notAllowed };

  readCookies(request, null, () => {});
  const signedIn = await findSignedIn(request.cookies.token);
  const user = signedIn && (await findUser(signedIn.account.id));
  if (!user) return { refuse: CLOSE.signedOut };

  const capsule = await Capsule.findById(id).select('owner isCollab locked lockDate').lean();
  if (!capsule) return { refuse: CLOSE.notFound };
  if (isLocked(capsule)) return { refuse: CLOSE.locked };
  if (!capsule.isCollab) return { refuse: CLOSE.ended };

  const room = await rooms.open(id);
  if (room.session !== session) {
    rooms.release(room);
    return { refuse: CLOSE.ended };
  }

  if (!isOwner(capsule, user.id)) {
    await Capsule.updateOne({ _id: id }, { $addToSet: { collaborators: user.id } });
  }
  return { room, user };
};

/**
 * Adds live editing to the API server.
 *
 * It shares the server's port and sign-in, so there is nothing extra to run or
 * to deploy: browsers connect to /collab/<capsule id>.
 */
export const startLiveServer = (server) => {
  const sockets = new WebSocketServer({ noServer: true, maxPayload: MAX_MESSAGE_BYTES });

  server.on('upgrade', async (request, socket, head) => {
    socket.on('error', () => socket.destroy());

    const { pathname, searchParams } = new URL(request.url, 'http://localhost');
    const id = PATH.exec(pathname)?.[1];
    if (!id) return socket.end('HTTP/1.1 404 Not Found\r\nConnection: close\r\n\r\n');

    try {
      // Decided, and the document loaded, before the connection opens. The
      // browser therefore never sees an empty capsule first.
      const { refuse, room, user } = await admit(request, id, searchParams.get('session'));
      if (socket.destroyed) return room && rooms.release(room);

      sockets.handleUpgrade(request, socket, head, (ws) => {
        ws.on('error', () => ws.terminate());
        if (refuse) return ws.close(refuse);
        ws.isAlive = true;
        ws.on('pong', () => (ws.isAlive = true));
        rooms.join(room, ws, user);
      });
    } catch (error) {
      console.error(`Live editing: could not open capsule ${id}:`, error);
      socket.end('HTTP/1.1 500 Internal Server Error\r\nConnection: close\r\n\r\n');
    }
  });

  // Finds connections that vanished without saying so, for example a closed laptop.
  const pings = setInterval(() => {
    sockets.clients.forEach((ws) => {
      if (!ws.isAlive) return ws.terminate();
      ws.isAlive = false;
      ws.ping();
    });
  }, PING_MS);

  return {
    /** Saves every open capsule before the server stops. */
    async stop() {
      clearInterval(pings);
      await rooms.closeAll(CLOSE.restarting, 'restarting');
      sockets.close();
    },
  };
};
