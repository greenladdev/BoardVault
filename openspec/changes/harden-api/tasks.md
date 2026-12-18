## 1. Configuration

- [x] 1.1 Add `backend/src/config.js`: load dotenv, detect production, read `APP_PASSWORD`, and exit with a clear message if it is blank in production
- [x] 1.2 Import it first in `index.js`, and listen on `localhost` only when no password is set
- [x] 1.3 Update `backend/.env.example`: replace `DB_PATH` with `DATABASE_URL`; document `APP_PASSWORD` with a recommendation for a long generated value
- [x] 1.4 Verify: with `NODE_ENV=production`, and separately with only `RAILWAY_ENVIRONMENT_NAME` set, the backend exits before connecting to the database when the password is missing or blank

## 2. Error handling

- [x] 2.1 Add `asyncHandler`, `BggError`, the error middleware and the JSON 404 for `/api`
- [x] 2.2 Add a shared validator for positive 32-bit integer IDs; use it for game deletion, adding a game and BGG details
- [x] 2.3 Wrap all async routes; remove the per-route catches that return raw error messages
- [x] 2.4 Return 409 for unique violations when adding a game
- [x] 2.5 Add the pool `error` listener in `db.js`
- [x] 2.6 Verify with curl against a local test database: `DELETE /api/games/abc` and `/99999999999` return 400, a valid unknown ID returns 404, malformed JSON returns 400, and an unknown `/api` path returns a JSON 404
- [x] 2.7 Verify recovery: stop the test database, confirm requests return a generic 500 and the process stays up, then restart it and confirm requests succeed
- [x] 2.8 Verify two simultaneous adds of the same game give one 201 and one 409

## 3. BGG session privacy

- [x] 3.1 Remove `debug`, cookie values and response bodies from `bggAuth.js` results, errors and logs
- [x] 3.2 Throw `BggError` from the BGG services: 400 for rejected credentials, 502 for network failures, server errors or no session; use the code `BGG_LOGIN_REQUIRED` for disconnected search
- [x] 3.3 Remove `debug` from the `/api/bgg/auth` route, `api/client.js` and `BGGConnectForm.jsx`
- [x] 3.4 Verify with wrong BGG credentials: the response is 400, and neither the response nor the log contains cookie values or a BGG response body
- [x] 3.5 Verify with the BGG login URL temporarily pointed at an unreachable address: the response is 502; restore the URL afterward
- [x] 3.6 Ask the owner to connect their real BGG account and confirm that search works
- [ ] 3.7 Confirm that the production log from that login contains no cookie values

## 4. Owner access: backend

- [x] 4.1 Add a session service: key derivation, cookie signing and verification, and constant-time password check
- [x] 4.2 Add the `GET`, `POST` and `DELETE /api/session` routes with the specified cookie attributes
- [x] 4.3 Add the failed-login limit with 429 and `Retry-After`
- [x] 4.4 Add `requireSession` and mount routes in the order given in the design
- [x] 4.5 Verify without a cookie: health returns 200, and every games and BGG route returns 401 with `SESSION_REQUIRED`
- [x] 4.6 Verify sessions: login works, survives a restart, and fails after the cookie is altered, after it expires, and after the password changes
- [x] 4.7 Verify the limit: the 11th attempt returns 429 even with the correct password, and an existing session still works
- [x] 4.8 Verify production mode sets `Secure`, `HttpOnly` and `SameSite=Strict` on the cookie

## 5. Owner access: frontend

- [x] 5.1 Add session calls and the `SESSION_REQUIRED` callback to `api/client.js`
- [x] 5.2 Add `LoginScreen.jsx` and `LoginScreen.css` using the existing theme variables
- [x] 5.3 Update `App.jsx`: check the session first, load data only after access is confirmed, offer retry if the backend is unreachable, and clear data when the session ends
- [x] 5.4 Add a logout button, shown only when a password is configured
- [x] 5.5 Verify in a browser: wrong password, login, reload, logout, and session expiry with the add-game modal open
- [x] 5.6 Verify a failed BGG login and a disconnected search both leave the owner logged in to BoardVault
- [x] 5.7 Verify that with no password set, there is no login screen or logout button, and another device cannot connect to port 3001

## 6. Final checks

- [x] 6.1 Run `npm run build`, serve the built app from Express, and recheck login, browsing, adding, deleting and the picker
- [x] 6.2 Verify a game added while BGG is disconnected is saved with null rating and complexity and displays correctly
- [x] 6.3 Update `openspec/config.yaml`, which currently says the API has no authentication, and add `APP_PASSWORD` to its environment variables
- [x] 6.4 Give the owner the deployment steps from the design, starting with setting `APP_PASSWORD` in Railway
