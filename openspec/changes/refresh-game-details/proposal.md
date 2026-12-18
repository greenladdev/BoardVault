## Why

All 49 games in the live collection lack complexity and rating, so the complexity filter and the "Highest rated" and "Lightest" sorts have no effect. Those values were only ever fetched when a game was added while BoardGameGeek (BGG) was connected.

## What Changes

- Add an "Update game details" link at the bottom of the page. It fetches complexity and rating from BGG for every game and saves them.
- Ask for the BGG login when the update needs it, then start the update without another click.
- Keep the existing value when BGG has none. If any part of the BGG lookup fails, change nothing.

## Non-goals

- Updating anything else, such as titles, player counts, play times, art or descriptions.
- Automatic or scheduled updates, which would need stored BGG credentials.
- Updating a single game, or keeping a history of ratings.

## Capabilities

### New Capabilities
- `game-details-refresh`: Updating complexity and rating from BGG for the whole collection.

### Modified Capabilities
- `collection-editing`: BGG login is no longer offered only inside the add dialog.

`collection-editing` is introduced by `redesign-collection`, so archive that change before this one.

## Impact

- **Backend**: `routes/games.js` (new `POST /api/games/refresh`), `services/bgg.js` (stats for many games at once).
- **Frontend**: `Collection.jsx`, `App.css`, `api/client.js`, `BGGConnectForm`, `AddGameModal`, and a new `RefreshLoginModal`.
- **Database**: No schema change. Existing rows get new `complexity` and `bgg_rating` values when the owner runs the update.
- **Dependencies**: None added.
