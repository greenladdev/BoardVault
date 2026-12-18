# Changelog

Changes to BoardVault, newest first. Commit IDs refer to `main`, which Railway deploys.
The reasoning behind each change is in `openspec/changes/`.

## 2026-12-18

### Update game details (`ac2b9e9`)

**Added**
- An "Update game details" link at the bottom of the page. It fetches complexity and rating from BoardGameGeek (BGG) for every game, which makes the complexity filter and the "Highest rated" and "Lightest" sorts useful for games added without a BGG login.
- `POST /api/games/refresh`, which does the work. It asks BGG for up to 20 games at a time and saves all the values together, so a BGG failure changes nothing. Values BGG doesn't have are kept as they are.

**Changed**
- The BGG login form also appears when an update needs it, not only when searching for a game to add.

### Password protection (`fe6ac74`)

**Added**
- A login screen. One password, set as `APP_PASSWORD`, protects the whole collection. A login lasts 30 days on each device and survives server restarts. Changing the password logs out every device.
- A "Log out" link at the bottom of the page.
- A limit on guessing: 10 failed logins within 15 minutes block new logins until that window ends. Devices already logged in are unaffected.
- Backend tests: `npm test --prefix backend`.

**Changed**
- **Breaking:** every `/api` route needs a login, except `/api/health` and `/api/session`.
- **Breaking:** the server won't start in production without `APP_PASSWORD`. In local development it is optional; without it, the server only accepts connections from the same computer.
- Errors are always JSON with a readable message. Invalid game IDs, duplicate games, BGG outages and dropped database connections no longer risk stopping the server or exposing internal details.
- A rejected BGG login returns 400 instead of 401, so it isn't mistaken for an expired BoardVault login.

**Security**
- BGG cookies and login responses are no longer returned by the API or written to the log.
- Express's dependencies were updated to fix known vulnerabilities, one of them critical.

### Gold accent (`0707397`)

**Changed**
- The coral accent is now the gold from the logo, `#f3b23f`. The keyboard focus outline is a lighter gold.

### Redesign (`1766ca6`)

**Added**
- A dark look built around large, uncropped box art, with the Rubik typeface served by the app itself.
- A details dialog with rating, complexity, description and categories.
- Sorting by title, rating, length and complexity.
- "Pick for me", which chooses from the games showing, with a short reveal and "Pick again".
- Undo for 7 seconds after removing a game.
- Adding a game by title or BGG link from a single field.
- Frontend tests: `npm test --prefix frontend`.

**Changed**
- The filter sidebar is now a compact bar that collapses on phones. Games missing the data for a filter stay visible.
- The app asks for a BGG login only when it is needed, instead of showing a permanent banner.
- Codes such as `&nbsp;` in descriptions appear as normal characters.

**Removed**
- The separate game night picker and `GET /api/games/pick`. Picking now happens in the browser.

### Logo and icons (`c44a5d0`)

**Added**
- The BoardVault logo, and icons for browser tabs and phone home screens.

## Data and setup

- None of these changes altered the database structure. "Update game details" writes to `complexity` and `bgg_rating` only.
- `APP_PASSWORD` is the only new required setting. See `backend/.env.example`.
- `@fontsource-variable/rubik` is the only new package.

## Known issues

- `npm audit` reports a moderate vulnerability in `fast-xml-parser`, which reads BGG's responses. The fix is a major version upgrade and hasn't been tried.
- A BGG login is lost whenever the server restarts, including on each release, unless `BGG_USERNAME` and `BGG_PASSWORD` are set.
- Not yet tested in Safari.
