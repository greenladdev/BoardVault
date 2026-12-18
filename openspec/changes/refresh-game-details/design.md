## Context

BGG only gives complexity and rating to logged-in users, and the BGG session lives in backend memory. The update therefore has to run inside the app, started by the owner.

## Goals / Non-Goals

**Goals:**
- Fill in and refresh two fields for the whole collection, with no risk to other data.

**Non-Goals:**
- Background jobs, progress tracking or stored BGG credentials.

## Decisions

### 1. One request for the whole collection
`POST /api/games/refresh` takes no body and returns `{ total, games }`, where `games` holds `id`, `complexity` and `bgg_rating` for each updated row. The app merges these into the games it already has. Looping over games in the browser would mean 49 BGG requests instead of 3.

### 2. Ask BGG in batches
`getBGGStats(ids)` in `services/bgg.js` requests up to 20 games at a time, BGG's limit, one request after another. Adding a single game uses the same function. Existing handling of 202 responses, timeouts and ended sessions applies.

### 3. Save everything in one statement
All BGG requests finish before anything is written. One `UPDATE ... FROM unnest(...)` then saves every row, so there is no partial result and no transaction to manage. `COALESCE` keeps stored values where BGG has none.

### 4. Reuse the BGG login form
`BGGConnectForm` takes its introduction and button label as props. `RefreshLoginModal` shows it for the update and `AddGameModal` for a search. The app opens it on the `BGG_LOGIN_REQUIRED` code, but not twice in a row, to avoid a login loop.

### 5. A quiet link in the footer
The update is rarely needed, so it sits beside "Log out" rather than in the header.

## Risks / Trade-offs

- [The real BGG stats request is untested with the owner's account; tests use simulated responses] → A refusal shows a message and changes nothing. Confirm after release.
- [BGG may be slow, with several retries per batch] → The link shows progress and the rest of the app stays usable.

## Migration Plan

No schema change. Deploy normally, then the owner runs the update once. Rolling back the code keeps the saved values, which earlier versions already display.

## Open Questions

None blocking.
