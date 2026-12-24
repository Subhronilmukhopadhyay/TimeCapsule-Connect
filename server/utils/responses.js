/** Turns a request down. `code` lets the browser react to it; `error` is what people read. */
export const refuse = (res, status, code, error, extra = {}) =>
  res.status(status).json({ code, error, ...extra });

/** Answers a request that broke, without telling the browser any internals. */
export const failed = (res, error, doing) => {
  console.error(`Error ${doing}:`, error);
  res.status(500).json({ error: 'Something went wrong on the server. Please try again.' });
};
