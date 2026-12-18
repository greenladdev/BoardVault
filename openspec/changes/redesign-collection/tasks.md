## 1. Foundations

- [x] 1.1 Add `@fontsource-variable/rubik` and replace the theme variables and base styles in `index.css`
- [x] 1.2 Add `src/lib/games.js` with filter, sort, category count, complexity level, formatting, description decoding and pick functions
- [x] 1.3 Add `node --test` checks for the filter, sort, count and pick rules in the specs, including missing data, and a `test` script; confirm they pass

## 2. Browsing

- [x] 2.1 Rewrite `GameCard` with uncropped box art, caption and the title placeholder for missing or broken images
- [x] 2.2 Rewrite `FilterBar` with player buttons, menus, category counts and the collapsible phone section
- [x] 2.3 Add sorting, the result count and "Clear filters"
- [x] 2.4 Add `GameDetail` using `<dialog>`
- [x] 2.5 Add loading, empty, no-match and failed-load states
- [x] 2.6 Verify in a browser against a mock API with sample games: filters, sorting, details, a broken image, a game with null data, and a failed load followed by "Try again"

## 3. Picking

- [x] 3.1 Add the pick button, reveal, result banner and "Pick again" to the collection
- [x] 3.2 Remove `GameNightPicker`, the view navigation, `api.games.pick` and the `GET /api/games/pick` route
- [x] 3.3 Verify with several games, one game and no games showing, and with reduced motion on

## 4. Adding and removing

- [x] 4.1 Rewrite `AddGameModal` around one field, covering links, titles and numbers
- [x] 4.2 Replace `BGGAuthBanner` with `BGGConnectForm` inside the dialog, and run the pending search after login
- [x] 4.3 Add `Toast` and delayed removal with Undo
- [x] 4.4 Verify against the mock API: link while disconnected, title while disconnected then connected, ended BGG session, duplicate, nothing found, and BGG unavailable
- [x] 4.5 Verify removal: Undo, time passing, two removals in a row, a failed delete, and closing the tab before the time ends

## 5. Final checks

- [x] 5.1 Check 360, 390, 768 and 1440px widths for horizontal scrolling and clipped text, and compare with the mockup
- [x] 5.2 Check keyboard-only use, focus return after closing dialogs, and text contrast
- [x] 5.3 Remove unused styles and components, then run `npm run build`
- [x] 5.4 Run the built app against a local test database, never the configured `DATABASE_URL` without the owner's approval, and recheck adding, removing and picking
- [x] 5.5 Ask the owner to try it with their real BGG login
- [ ] 5.6 Ask the owner to try it on their phone
- [x] 5.6 Update `openspec/config.yaml`: picker description, visual conventions and the `node --test` checks
