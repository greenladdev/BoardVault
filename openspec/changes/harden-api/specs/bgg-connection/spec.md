## ADDED Requirements

### Requirement: Owner can connect a BGG account
The system SHALL connect to BGG with the submitted username and password and report success only when BGG returns a session. Credentials MUST NOT be stored. The BGG session SHALL be held in memory only.

#### Scenario: Successful connection
- **WHEN** the owner submits valid BGG credentials
- **THEN** the system reports that BGG is connected and title search becomes available

#### Scenario: Missing credentials
- **WHEN** the username or password is missing
- **THEN** the system responds 400 without contacting BGG

#### Scenario: BGG rejects the credentials
- **WHEN** BGG rejects the submitted credentials
- **THEN** the system responds 400 with a message that BGG did not accept them

#### Scenario: BGG is unavailable
- **WHEN** BGG cannot be reached, returns a server error, or returns no session
- **THEN** the system responds 502 with a message that BGG login is unavailable

### Requirement: BGG session details stay private
API responses, error messages and logs MUST NOT contain BGG cookie values, BGG passwords or BGG login response bodies. Logs may contain the BGG response status and cookie names.

#### Scenario: Login response
- **WHEN** a BGG login succeeds or fails
- **THEN** the API response has no `debug` field, cookie values or BGG response body

#### Scenario: Login logging
- **WHEN** a BGG login succeeds or fails, including automatic login at startup
- **THEN** the log contains no cookie values, passwords or BGG response body

#### Scenario: BGG connection form
- **WHEN** a BGG login fails in the app
- **THEN** the form shows the error message and no debug panel

### Requirement: Owner can check and end the BGG connection
The system SHALL report whether BGG is connected and SHALL discard the in-memory BGG session on disconnect.

#### Scenario: Disconnecting
- **WHEN** a disconnect is requested
- **THEN** the BGG session is discarded and status reports not connected

### Requirement: App remains usable without BGG
The system SHALL keep the stored collection available when BGG is disconnected or unavailable. Games added while BGG is disconnected SHALL be saved with empty rating and complexity.

#### Scenario: Automatic login fails at startup
- **WHEN** the configured BGG credentials fail at startup
- **THEN** the backend still starts and serves the collection

#### Scenario: Adding a game while disconnected
- **WHEN** the owner adds a game by BGG ID while BGG is disconnected and game details are available
- **THEN** the game is saved with null `bgg_rating` and `complexity`

#### Scenario: Searching while disconnected
- **WHEN** the owner searches by title while BGG is disconnected
- **THEN** the system returns an error that BGG login is needed, and the owner stays logged in to BoardVault
