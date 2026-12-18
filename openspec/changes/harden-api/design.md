## Context

BoardVault is a single-process Express 4 backend that also serves the built React app in production. All `/api` routes are open. The BGG session is one process-wide value in `services/bggAuth.js`, so any caller can use, replace or clear it.

Async route handlers do not forward rejected promises to Express, and the `pg` pool has no `error` listener. Either can end the process. There is no automated test suite.

## Goals / Non-Goals

**Goals:**
- Keep the collection and BGG session private to the owner.
- Make an accidentally open deployment difficult.
- Contain request and database failures.
- Add no dependencies and no database tables.

**Non-Goals:**
- User accounts, per-device session management or general rate limiting.
- Surviving a database outage at startup. The process still exits and Railway's restart policy retries it.

## Decisions

### 1. Load and check configuration first
A new `src/config.js` loads dotenv, reads `APP_PASSWORD`, and exits with a clear message if it is blank in production. `index.js` imports it before anything else, because importing the routes also connects to the database.

Production means `NODE_ENV=production` **or** a Railway environment variable (`RAILWAY_ENVIRONMENT_NAME` or `RAILWAY_ENVIRONMENT`) is present, so the check does not rely on `NODE_ENV` alone. As a second safeguard, without a password the server listens on `localhost` only. On an unrecognized host the deployment would then be unreachable rather than open.

### 2. Stateless signed session cookie
The cookie holds an expiry time and an HMAC-SHA256 signature. The signing key is derived from `APP_PASSWORD` with `crypto.scryptSync` once at startup.

- Sessions survive restarts and need no storage.
- Changing the password invalidates every session.
- The slow key derivation makes guessing the password from a stolen cookie more expensive.

Cookie attributes: `HttpOnly`, `SameSite=Strict`, `Path=/`, 30-day lifetime, and `Secure` in production. `SameSite=Strict` together with JSON request bodies covers cross-site request forgery. Passwords and signatures are compared with `crypto.timingSafeEqual` on equal-length digests.

Alternatives considered:
- **In-memory sessions**: every deploy would log the owner out.
- **Session table**: allows revoking individual sessions, but adds schema and cleanup for little benefit with one owner.
- **`express-session` or a JWT library**: unnecessary for one signed timestamp.
- **HTTP Basic auth**: smallest option, but has no proper logout and a poor mobile experience.

### 3. One gate in front of the API
`index.js` mounts, in order: health check, session routes, the `requireSession` middleware for `/api`, the games and BGG routers, and a JSON 404 for `/api`. New routes are therefore protected by default.

| Endpoint | Purpose |
|---|---|
| `GET /api/session` | Returns `{ required, authenticated }` |
| `POST /api/session` | Logs in with `{ password }` |
| `DELETE /api/session` | Clears the cookie |

### 4. Identify session errors by code, not status
Session failures return 401 with `code: "SESSION_REQUIRED"`. `api/client.js` reacts only to that code. BGG login failures move from 401 to 400 (credentials rejected) or 502 (BGG unavailable).

`AddGameModal` detects a BGG login problem by looking for "authentication" in the message. The BGG message keeps that word and the session message avoids it.

### 5. Global limit on failed logins
An in-memory fixed window counts failures across all clients: 10 per 15 minutes. Counting per IP address would depend on trusting Railway's proxy headers correctly, and getting that wrong would let an attacker bypass the limit.

### 6. Central error handling
A small `asyncHandler` wrapper forwards rejected promises to one error middleware, which maps errors to responses:

| Error | Response |
|---|---|
| Malformed JSON and other client errors | Their 4xx status |
| `BggError` (new, thrown by the BGG services with a safe message) | Its status, 502 by default |
| Anything else | 500 with a generic message; details logged |

Network failures from `fetch` are converted to `BggError` in the services. In the add-game route, Postgres unique violation `23505` becomes 409. `db.js` adds a pool `error` listener that logs and continues.

Upgrading to Express 5 would handle rejected promises natively, but its routing changes (including the `*` route) are unrelated risk for this change.

### 7. Frontend session state in `App.jsx`
`App.jsx` checks the session first, then loads games and BGG status once access is confirmed. `api/client.js` exposes a callback for expired sessions. A new `LoginScreen` component follows the existing `.jsx` and `.css` pairing. Logging out or losing the session clears the loaded games and closes any open modal.

## Risks / Trade-offs

- [A stolen cookie works until it expires, even after logout] → `HttpOnly` and `Secure` reduce exposure; changing the password revokes all sessions.
- [Someone can deliberately trigger the login limit and block the owner from logging in] → Existing sessions keep working; the block ends with the window or a restart.
- [Restarts reset the login limit, and the limit is per process] → Acceptable for one instance; use a long random password.
- [A weak password undermines everything] → `.env.example` recommends a generated password of at least 20 characters.
- [Passwordless development is no longer reachable from other devices] → Set `APP_PASSWORD` locally to allow it.

## Migration Plan

No database migration is needed.

1. Set `APP_PASSWORD` in Railway **before** deploying this version.
2. Deploy, confirm the health check passes, and confirm `GET /api/games` returns 401 without a session.
3. Log in and confirm the existing collection appears.
4. If the Railway URL has been public, change the BGG password as a precaution and delete old logs where possible, since they contain cookie fragments.

**Rollback**: redeploy the previous version. The extra variable is harmless, but the API is open again, so take the public URL offline if the rollback will last.

## Open Questions

None blocking.
