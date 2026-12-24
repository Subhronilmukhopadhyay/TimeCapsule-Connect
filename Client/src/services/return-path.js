/** Where people go after signing in when they were not on their way to another page. */
const HOME = '/dashboard';

/** Only for reading addresses; nothing is ever loaded from it. */
const BASE = 'http://this-site.invalid';

/**
 * The page somebody wanted when they were asked to sign in, taken from the
 * address of the sign-in page. Anyone can write such an address, so only pages of
 * this site count. It is read the way browsers read it, because they accept many
 * spellings of "another site", such as `//`, `/\` or a tab between two slashes.
 *
 * @param {string|URLSearchParams} search
 */
export const returnPath = (search) => {
  const wanted = new URLSearchParams(search).get('next');
  if (!wanted?.startsWith('/')) return HOME;
  try {
    const url = new URL(wanted, BASE);
    const path = url.pathname + url.search + url.hash;
    return url.origin === BASE && !path.startsWith('//') ? path : HOME;
  } catch {
    return HOME;
  }
};

/** The query that makes a sign-in page, or the server's Google sign-in, lead back to `path`. */
export const returnQuery = (path) => (path === HOME ? '' : `?next=${encodeURIComponent(path)}`);
