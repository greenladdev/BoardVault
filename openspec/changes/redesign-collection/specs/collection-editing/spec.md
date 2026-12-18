## ADDED Requirements

### Requirement: Add a game from one field
The add dialog SHALL accept a title or a BGG link in one field and look it up when submitted. A BGG link SHALL work without a BGG login. A number SHALL be looked up as a BGG ID and, when BGG is connected, also searched as a title.

#### Scenario: Pasting a link
- **WHEN** the owner submits a BGG game link
- **THEN** the matching game is shown with an "Add" action, whether or not BGG is connected

#### Scenario: Searching by title
- **WHEN** BGG is connected and the owner submits a title
- **THEN** matching games are listed, and those already in the collection are marked and cannot be added again

#### Scenario: Numeric title
- **WHEN** BGG is connected and the owner submits "1830"
- **THEN** both the game with that BGG ID, if any, and games with that title are shown

#### Scenario: Adding succeeds
- **WHEN** the owner adds a game
- **THEN** the dialog closes, the game appears in the collection, and a message confirms it, noting if the current filters hide it

#### Scenario: Nothing found
- **WHEN** a lookup finds no games
- **THEN** the dialog suggests checking the spelling or pasting a BGG link

#### Scenario: BGG is unavailable
- **WHEN** a lookup or add fails because BGG is unavailable
- **THEN** the dialog shows the error, keeps what was typed, and allows another attempt

### Requirement: BGG login appears only when needed
The app SHALL ask for a BGG login only inside the add dialog, when a title search needs it. The collection SHALL NOT show a BGG login warning. After a successful login, the pending search SHALL run without being retyped.

#### Scenario: Title search while disconnected
- **WHEN** BGG is disconnected and the owner submits a title
- **THEN** the dialog offers the BGG login form and explains that pasting a link works without it

#### Scenario: Connecting
- **WHEN** the owner logs in to BGG from the dialog
- **THEN** the title search runs immediately

#### Scenario: BGG session ended
- **WHEN** a title search fails because the BGG session has ended
- **THEN** the dialog offers the login form and keeps the search text

#### Scenario: Adding while disconnected
- **WHEN** the owner is about to add a game while BGG is disconnected
- **THEN** the dialog notes that its rating and complexity will be missing

### Requirement: Removal can be undone
Removing a game SHALL hide it immediately and offer Undo for 7 seconds. The game SHALL be deleted from the server only after that time, or when another game is removed. If the app closes first, the game SHALL remain in the collection.

#### Scenario: Undo
- **WHEN** the owner removes a game and chooses Undo in time
- **THEN** the game returns unchanged and nothing is deleted

#### Scenario: Undo time passes
- **WHEN** 7 seconds pass without Undo
- **THEN** the game is deleted from the server

#### Scenario: Deletion fails
- **WHEN** the server cannot delete the game
- **THEN** the game returns to the collection and an error is shown
