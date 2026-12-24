/** Why a browser was sent away from live editing. The browser has the same list, see live-session.js. */
export const CLOSE = {
  signedOut: 4401,
  notAllowed: 4403,
  notFound: 4404,
  /** Live editing was turned off, or restarted since the browser opened the capsule. */
  ended: 4409,
  locked: 4423,
  /** The server is restarting, or a password was changed; browsers reconnect by themselves. */
  restarting: 1012,
};
