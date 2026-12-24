import { getClientUrl } from './googleOAuth.js';

const originOf = (url) => {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
};

/** The website addresses that may use this server from a browser. */
export const allowedOrigins = () => {
  const usual =
    process.env.NODE_ENV === 'production'
      ? 'https://timecapsule-connect-1.onrender.com'
      : 'http://localhost:5173';
  return [...new Set([usual, originOf(getClientUrl())])].filter(Boolean);
};
