## Why

BoardVault's layout gets in the way of the games. On a phone, the first game appears more than a full screen down, below 30 or more category buttons, and the header overflows. Cards bury small, cropped box art under pills and text, and the Game Night Picker is cut off from the collection it picks from.

## What Changes

**Browsing**
- Show games as large, uncropped box art with only title, players, time and complexity underneath. Move rating, description, categories and removal into a details dialog.
- Replace the filter sidebar with a compact bar: title, one-tap player counts, time, complexity and category. Categories become a menu ordered by how many games they match.
- Add sorting by title, rating, length and complexity.
- Show descriptions without stray HTML codes such as `&nbsp;`.

**Picking**
- **BREAKING**: Replace the separate Game Night Picker page with a pick button that chooses from the games currently showing. Remove `GET /api/games/pick`, which nothing will use.

**Adding and removing**
- Use one field for a title or a BoardGameGeek (BGG) link, in place of two tabs.
- Ask for BGG login inside the add dialog, only when a title search needs it. Remove the permanent warning from the collection.
- Replace the second confirmation click for removal with an Undo message.

**Look**
- Replace the purple theme with "Night": neutral charcoal, white text and the logo's gold as the single accent, used for picking, set in Rubik.
- Make every screen work from 360px wide, by keyboard, and with reduced motion.

## Non-goals

- A light theme or a theme switcher.
- Play history, wish lists, notes, tags or multiple collections.
- Refreshing rating and complexity for games already added without them.
- Changing what is stored about a game, or the database schema.
- Owner login and API hardening, which are covered by `harden-api`.

## Capabilities

### New Capabilities
- `collection-browsing`: How games are displayed, filtered, sorted and opened for details, including missing data, empty states, small screens and accessibility.
- `game-picker`: Choosing a random game from those showing.
- `collection-editing`: Adding a game by title or link, connecting BGG when needed, and removing a game with undo.

### Modified Capabilities

None. There are no existing specs.

## Impact

- **Frontend**: `App`, `FilterBar`, `GameCard`, `AddGameModal` and global styles are reworked. `GameNightPicker` is removed, and `BGGAuthBanner` becomes a form inside the add dialog.
- **Backend**: `GET /api/games/pick` is removed. Other routes are unchanged.
- **Dependencies**: One font package for self-hosted Rubik.
- **Database**: None.
- **`harden-api`**: Both changes edit `App.jsx`, `api/client.js` and the BGG login form. Whichever is built second must be adjusted to fit; their requirements do not conflict.
