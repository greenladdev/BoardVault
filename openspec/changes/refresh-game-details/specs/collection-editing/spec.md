## MODIFIED Requirements

### Requirement: BGG login appears only when needed
The app SHALL ask for a BGG login only when a title search in the add dialog or an update of game details needs it. The collection SHALL NOT show a BGG login warning. After a successful login, the pending search or update SHALL run without being requested again.

#### Scenario: Title search while disconnected
- **WHEN** BGG is disconnected and the owner submits a title
- **THEN** the dialog offers the BGG login form and explains that pasting a link works without it

#### Scenario: Connecting
- **WHEN** the owner logs in to BGG from the add dialog
- **THEN** the title search runs immediately

#### Scenario: BGG session ended
- **WHEN** a title search fails because the BGG session has ended
- **THEN** the dialog offers the login form and keeps the search text

#### Scenario: Adding while disconnected
- **WHEN** the owner is about to add a game while BGG is disconnected
- **THEN** the dialog notes that its rating and complexity will be missing

#### Scenario: Updating details while disconnected
- **WHEN** BGG is disconnected and the owner chooses "Update game details"
- **THEN** a dialog offers the BGG login form and explains what the login is for
