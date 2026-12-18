## Context

The frontend is React 18 with plain CSS and no router or state library. All games are already loaded in `App.jsx`, so filtering happens in the browser. The current picker instead asks the server, using slightly different rules for games with missing data.

The agreed reference is the "Night" look in the [interactive mockup](https://claude.ai/artifact/EbWnxr8XgzN6Nqoe7JQc9m) (private to the owner). An earlier version with teal and a drawn wooden shelf was rejected: do not reintroduce either. The mockup's "Compare looks" bar is not part of the app.

## Goals / Non-Goals

**Goals:**
- Make box art the main thing on screen, with browsing and picking as one flow.
- Use one set of filter rules everywhere.
- Keep the existing frontend conventions.

**Non-Goals:**
- New state management, routing or a component library.
- Backend changes beyond removing the unused pick route.

## Decisions

### 1. Night look

| Token | Value | Use |
|---|---|---|
| `--bg` | `#19191c` | Page and header |
| `--surface` | `#242428` | Dialogs |
| `--field` | `#2c2c31` | Inputs and filter controls |
| `--line` | `#4a4a51` | Dividers and quiet borders |
| `--text` | `#f4f3f1` | Text, selected player count, secondary solid buttons |
| `--text-muted` | `#b3b1b6` | Supporting text |
| `--accent` | `#f3b23f` | The logo's gold; pick button and result banner only |
| `--focus` | `#ffe0a3` | Keyboard focus outline |
| `--danger` | `#ff9d94` | Removal and errors |

Text on the accent is `#1a1a1c`. Rubik is used throughout at weights 400, 500 and 700. Labels use sentence case and there are no emoji icons. Boxes in a row align along their bottom edges, with nothing drawn beneath them.

The header keeps the supplied BoardVault logo (`src/assets/logo.svg`) at every width. With the view navigation gone, it fits on phones.

### 2. Self-host Rubik
Add `@fontsource-variable/rubik`. It is static font files with no runtime code, and it avoids a request to Google on every visit. Loading from Google Fonts needs no package but adds a third party to a private app.

### 3. Filtering, sorting and picking as plain functions
`src/lib/games.js` holds the filter, sort, category count, complexity level, formatting and random pick functions. Components only render the results. These functions can be tested with Node's built-in `node --test`, without adding a test framework.

### 4. Pick in the browser
Picking from the list already on screen guarantees that the result matches what is showing, and ends the disagreement with the server over missing data. Keeping the route would leave two sets of rules to maintain, so it is removed.

### 5. Delay deletion to support Undo
The delete request is sent when the Undo time ends. Deleting at once and adding the game back would refetch it from BGG, which could fail or lose its rating and complexity. If the tab closes early, the game is kept, which is the safer outcome.

### 6. Decode descriptions when displaying them
Existing rows already contain HTML character codes. Decoding in the browser fixes old and new games without a data migration. The text is decoded through a detached `textarea` and rendered by React as plain text, so markup never runs.

### 7. Components

| Component | Change |
|---|---|
| `App` | Owns games, filters, sort, pending removal and open dialog |
| `FilterBar` | Rewritten as the compact bar with a collapsible section on phones |
| `GameCard` | Rewritten as a button with box art and caption |
| `GameDetail` | New; also used for the pick result |
| `AddGameModal` | Rewritten around one field |
| `BGGConnectForm` | Replaces `BGGAuthBanner`, used inside the add dialog |
| `Toasts` | New; confirmation, Undo and errors |
| `Dialog`, `BoxArt` | New; shared dialog behavior and box art with its placeholder |
| `GameNightPicker` | Removed |

Dialogs use the native `<dialog>` element for focus handling and Escape.

### 8. Search BGG on submit
The mockup searches as you type. The app waits for Enter or the button, because BGG is slow and may ask the server to retry.

## Risks / Trade-offs

- [BGG thumbnails are about 246px wide and can look soft on high-resolution screens] → Accept for now; check on a real phone before considering larger images.
- [Box art loads from BGG's servers and may be slow or missing] → Lazy loading, reserved space and the title placeholder.
- [Very large collections draw many images] → Lazy loading is enough for a personal collection.
- [`harden-api` edits the same files] → Build one at a time and rebase the second.

## Migration Plan

No data migration. Deploy normally; roll back by redeploying the previous version.

## Open Questions

None blocking.
