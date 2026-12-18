## 1. Backend

- [x] 1.1 Replace the single-game stats lookup in `services/bgg.js` with `getBGGStats`, in batches of 20 and treating 0 as missing
- [x] 1.2 Add `POST /api/games/refresh`, saving all values in one statement and keeping stored values BGG doesn't have
- [x] 1.3 Verify on a throwaway database with simulated BGG responses: 49 games make 3 requests, only the two fields change, and missing values are kept
- [x] 1.4 Verify that a BGG error, an unreadable response and a failure partway each leave every row unchanged
- [x] 1.5 Verify 401 without an owner session, and `BGG_LOGIN_REQUIRED` when BGG is disconnected or its session has ended

## 2. Frontend

- [x] 2.1 Add the footer link, progress text and result messages to `Collection.jsx`
- [x] 2.2 Give `BGGConnectForm` an introduction and button label, and add `RefreshLoginModal`
- [x] 2.3 Verify in a browser: login then update, rejected login, refusal after login, partial and empty results, BGG outage, and a double click sending one request
- [x] 2.4 Verify the footer on a 360px screen, text contrast, and that focus stays on the link

## 3. Release

- [ ] 3.1 Deploy to production, with the owner's approval
- [ ] 3.2 Ask the owner to run the update with their real BGG login, then confirm that sorting by "Highest rated" and "Lightest" works
