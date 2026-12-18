/** An error whose message is safe to show to the client. */
export class HttpError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/** A BoardGameGeek failure with a message that is safe to show. */
export class BggError extends HttpError {
  constructor(message, { status = 502, code } = {}) {
    super(status, message, code);
  }
}

/** Express 4 ignores rejected promises, so pass them to the error handler. */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const MAX_ID = 2 ** 31 - 1;

export function parseId(value, name) {
  const text = String(value ?? '');
  if (!/^[1-9]\d{0,9}$/.test(text) || Number(text) > MAX_ID) {
    throw new HttpError(400, `${name} must be a positive whole number`);
  }
  return Number(text);
}

// Express recognizes error handlers by their four parameters.
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, code: err.code });
  }
  // Malformed JSON, oversized bodies and bad URLs. These can carry the request body, so don't log them.
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: 'The request could not be read' });
  }
  console.error(`${req.method} ${req.path} failed:`, err);
  res.status(500).json({ error: 'Something went wrong on the server' });
}
