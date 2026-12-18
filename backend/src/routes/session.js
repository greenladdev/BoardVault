import { Router } from 'express';
import { appPassword, isProduction } from '../config.js';
import { HttpError } from '../lib/errors.js';
import { createLoginLimit, createSessions, SESSION_MS } from '../lib/session.js';

const COOKIE = 'boardvault_session';
const cookieOptions = { httpOnly: true, sameSite: 'strict', secure: isProduction, path: '/' };

const sessions = appPassword ? createSessions(appPassword) : null;
const loginLimit = createLoginLimit();

function readCookie(req) {
  for (const part of (req.headers.cookie ?? '').split(';')) {
    const [name, ...value] = part.trim().split('=');
    if (name === COOKIE) return value.join('=');
  }
  return null;
}

/** Without a password (local development only) everyone is let in. */
const isAllowed = (req) => !sessions || sessions.isValid(readCookie(req));

export function requireSession(req, res, next) {
  if (isAllowed(req)) return next();
  next(new HttpError(401, 'Log in to BoardVault to continue', 'SESSION_REQUIRED'));
}

const router = Router();

// GET /api/session — whether a login is needed, and whether this browser has one
router.get('/', (req, res) => {
  res.json({ required: Boolean(sessions), authenticated: isAllowed(req) });
});

// POST /api/session — log in
router.post('/', (req, res) => {
  if (!sessions) return res.json({ required: false, authenticated: true });

  const retryAfter = loginLimit.retryAfter();
  if (retryAfter) {
    res.set('Retry-After', String(retryAfter));
    const minutes = Math.ceil(retryAfter / 60);
    throw new HttpError(429, `Too many failed attempts. Try again in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`);
  }

  const password = req.body?.password;
  if (typeof password !== 'string' || !password) throw new HttpError(400, 'Enter the password');
  if (!sessions.checkPassword(password)) {
    loginLimit.recordFailure();
    throw new HttpError(401, 'That password isn’t right');
  }

  res.cookie(COOKIE, sessions.createToken(), { ...cookieOptions, maxAge: SESSION_MS });
  res.json({ required: true, authenticated: true });
});

// DELETE /api/session — log out of this browser
router.delete('/', (_req, res) => {
  res.clearCookie(COOKIE, cookieOptions);
  res.status(204).end();
});

export default router;
