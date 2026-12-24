// services/api.js
import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/';

const api = axios.create({
  baseURL: API_URL,
  // Without a limit, a server that never answers leaves "Saving..." on the screen for good.
  timeout: 30000,
  withCredentials: true
});

const SAFE_METHODS = ['get', 'head', 'options'];

let pendingToken = null;

/** Fetches a CSRF token and stores it; concurrent callers share one request. */
const fetchCsrfToken = () => {
  pendingToken ??= api
    .get('/csrf-token')
    .then(({ data }) => {
      localStorage.setItem('csrf', data.csrfToken);
      return data.csrfToken;
    })
    .finally(() => {
      pendingToken = null;
    });
  return pendingToken;
};

// Google sign-in finishes with a server redirect, so unlike the password login
// it never stores a token. Fetch one on demand before the first write.
api.interceptors.request.use(async (config) => {
  let csrfToken = localStorage.getItem('csrf');
  if (!csrfToken && !SAFE_METHODS.includes((config.method || 'get').toLowerCase())) {
    csrfToken = await fetchCsrfToken();
  }
  if (csrfToken) {
    config.headers['csrf-token'] = csrfToken;
  }
  return config;
});

// A stored token can outlive its cookie. Refresh it and retry once.
api.interceptors.response.use(undefined, async (error) => {
  const { config, response } = error;
  if (
    response?.status === 403 &&
    response.data?.error === 'Invalid CSRF token' &&
    config &&
    !config.csrfRetried
  ) {
    config.csrfRetried = true;
    await fetchCsrfToken();
    return api(config);
  }
  throw error;
});

export default api;
