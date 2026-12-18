## Why

BoardVault is configured for deployment on Railway, but its API has no access control: anyone who can reach the URL can add or delete games, and can use or replace the owner's BoardGameGeek (BGG) session. The API also returns and logs fragments of BGG session cookies, and a single failed database query or malformed ID can crash the backend.

## What Changes

**Access control**
- Add a single owner password, set by environment variable, with a login screen, a persistent session and a way to log out.
- **BREAKING**: Every `/api` route requires a valid session, except the health check and the login/session endpoints. This covers reads as well as writes.
- **BREAKING**: In production the backend refuses to start if the password is not configured, so a deploy cannot be left open by accident. In local development the password is optional; without it there is no login, and the backend accepts connections only from the same computer.
- Limit repeated failed login attempts.
- Show the login screen when the session is missing or expired. A failed BGG login must not be mistaken for an expired BoardVault session, since both would otherwise be reported as 401.

**BGG session details**
- **BREAKING**: Remove the `debug` field from `/api/bgg/auth` responses, and remove the "Debug info" panel that displays it.
- Stop including cookie values or BGG response bodies in logs and error messages. Status codes and cookie names may still be logged for troubleshooting.

**Error handling**
- Return a JSON error for any failed request instead of crashing the process or leaving the request hanging.
- Reject malformed game IDs with 400 before they reach the database.
- Return a JSON 404 for unknown `/api` paths, instead of the frontend page.
- Return a generic message for unexpected errors and keep the details in the server log.
- Keep the server running if an idle database connection drops.

**Configuration**
- Update `.env.example`: replace the obsolete `DB_PATH` with `DATABASE_URL` and document the new settings.

## Non-goals

- User accounts, roles, registration or password reset. One owner, one password.
- Public or read-only sharing of the collection.
- Storing BGG credentials or keeping the BGG session across restarts.
- Fixing the mismatch between the picker and the collection filter for games with no player data. That is a separate change.
- General rate limiting beyond login attempts.
- Adding a test framework or CI.

## Capabilities

### New Capabilities
- `owner-access`: Owner login, logout and session behavior; which routes are protected; startup rules when the password is missing; limits on failed logins.
- `bgg-connection`: Connecting to, checking and disconnecting from a BGG account, including what may be exposed in responses and logs.
- `api-error-handling`: Consistent JSON errors, input validation for game IDs, and staying available after request or database failures.

### Modified Capabilities

None. There are no existing specs.

## Impact

- **Backend**: `index.js`, `db.js`, `routes/games.js`, `routes/bgg.js`, `services/bggAuth.js`, plus new code for owner login and sessions.
- **Frontend**: `App.jsx`, `api/client.js`, `AddGameModal`, `BGGConnectForm`, a new `LoginScreen`, and a new `Collection` holding what was in `App.jsx`.
- **API**: Any script that calls the API directly will need to log in first. The health check stays open so Railway deploys keep working.
- **Deployment**: The new password variable must be set in Railway *before* this is deployed, or the new version will not start.
- **Database**: No change to the `games` table. Whether sessions need storage is a design decision.
- **Dependencies**: None assumed; any addition must be justified in the design.
