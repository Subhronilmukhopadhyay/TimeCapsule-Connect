// service/authenticatedLoader.js
import { redirect } from 'react-router-dom';
import api from './api';
import store from '../store/store';
import { login as authLogin } from '../store/slices/authSlice';
import { returnPath, returnQuery } from './return-path';

/**
 * Pushes the profile returned by /me into the auth store.
 *
 * The password login dispatches this itself, but Google sign-in finishes with a
 * server-side redirect, so no client code runs to populate the store and the
 * dashboard would show 'Guest'. Hydrating here covers both paths, and also
 * restores the name after a hard refresh.
 */
const hydrateAuthState = (user) => {
  if (!user?.id) return;

  const current = store.getState().auth.userData;
  // Avoid a pointless dispatch (and localStorage write) on every navigation.
  if (current && Object.keys(user).every((key) => current[key] === user[key])) return;

  store.dispatch(authLogin({ userData: user }));
};

export function authenticatedLoader(loader) {
  return async (args) => {
    try {
      const { data } = await api.get('/me');
      hydrateAuthState(data);
      return loader ? loader(args) : null;
    } catch (err) {
      // Only a missing sign-in leads to the login page. When the server is busy
      // or out of reach, the error page offers to try again.
      if (err.response?.status === 401) {
        const { pathname, search } = new URL(args.request.url);
        throw redirect(`/login${returnQuery(pathname + search)}`);
      }
      throw err;
    }
  };
}

/**
 * How long a public page waits to learn if someone is signed in. The server can
 * take a minute to wake up, and until then visitors and search engines would
 * only see an empty page.
 */
const SIGNED_IN_CHECK_MS = 4000;

export function redirectIfAuthenticatedLoader() {
  return async ({ request }) => {
    try {
      const { data } = await api.get('/me', { timeout: SIGNED_IN_CHECK_MS }); // If authenticated
      hydrateAuthState(data);
      return redirect(returnPath(new URL(request.url).search));
    } catch {
      return null; // Not authenticated, or no answer in time: proceed to route
    }
  };
}
