## ADDED Requirements

### Requirement: Owner can update complexity and rating for all games
The app SHALL offer "Update game details" whenever the collection has games. It SHALL fetch complexity and rating from BGG for every game with a BGG ID, save them, and show the new values without a reload. No other game data SHALL change. The update SHALL require an owner session like any other collection request.

#### Scenario: All games updated
- **WHEN** BGG is connected, the owner chooses "Update game details", and BGG has values for every game
- **THEN** the new values are saved and shown, sorting and filtering use them, and a message says all games were updated

#### Scenario: Collection larger than one BGG request
- **WHEN** the collection has more than 20 games
- **THEN** the system asks BGG for at most 20 games per request until all are covered

#### Scenario: Update already running
- **WHEN** the owner chooses the link again while an update is running
- **THEN** no second update starts, and the link shows that one is in progress

#### Scenario: Empty collection
- **WHEN** the collection has no games
- **THEN** the link is not shown

### Requirement: Missing BGG values never erase existing ones
The system SHALL treat a BGG value of 0 as missing. When BGG has no value for a game, or does not return the game, the stored value SHALL be kept.

#### Scenario: Game without votes
- **WHEN** BGG reports 0 for a game's complexity and the game has a stored complexity
- **THEN** the stored complexity is kept

#### Scenario: Some games not updated
- **WHEN** BGG has no values for some of the games
- **THEN** the others are updated, and the message gives the number updated out of the total

#### Scenario: No values at all
- **WHEN** BGG has no values for any game
- **THEN** nothing changes and the message says so

### Requirement: A failed update changes nothing
The system SHALL save new values only after every BGG request has succeeded, and SHALL save them together.

#### Scenario: BGG fails partway
- **WHEN** BGG answers the first request but fails on a later one
- **THEN** no game is changed, and the app says the details weren't updated and why

### Requirement: The update asks for a BGG login when needed
When the update needs a BGG login, the app SHALL offer the login form and SHALL start the update after a successful login.

#### Scenario: BGG not connected
- **WHEN** the owner chooses "Update game details" while BGG is disconnected or its session has ended
- **THEN** a dialog offers the BGG login, and logging in starts the update

#### Scenario: Login rejected
- **WHEN** BGG rejects the login
- **THEN** the dialog shows the error and allows another attempt

#### Scenario: BGG refuses the update after login
- **WHEN** the BGG login succeeds but BGG still refuses the update
- **THEN** the app shows a message and does not ask for the login again
