/** Turns errors from the libraries into answers people can understand. */
const KNOWN = {
  EBADCSRFTOKEN: [403, 'Invalid CSRF token'],
  LIMIT_FILE_SIZE: [413, 'This piece of the file is too large'],
};

const BODY_PROBLEMS = {
  'entity.too.large': [413, 'This is too large to save'],
  'entity.parse.failed': [400, 'The request could not be read'],
};

// Express recognises an error handler by its four arguments.
const errorHandler = (err, req, res, _next) => {
  const [status, message] = KNOWN[err.code] ??
    BODY_PROBLEMS[err.type] ??
    (err.name === 'MulterError' ? [400, 'The file could not be read'] : [500, null]);

  if (status === 500) console.error(`${req.method} ${req.path} failed:`, err);
  if (res.headersSent) return res.end();
  res.status(status).json({
    ...(err.code === 'EBADCSRFTOKEN' ? { code: 'csrf' } : {}),
    error: message ?? 'Something went wrong on the server. Please try again.',
  });
};

export default errorHandler;
