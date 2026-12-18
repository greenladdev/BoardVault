## ADDED Requirements

### Requirement: API routes require an owner session
When an owner password is configured, the system SHALL reject every `/api` request that lacks a valid owner session with status 401 and the error code `SESSION_REQUIRED`. The only exceptions are the health check and the endpoints for checking, starting and ending a session. Static frontend files SHALL remain publicly accessible and MUST NOT contain collection data.

#### Scenario: Reading without a session
- **WHEN** a client without a session requests `GET /api/games`
- **THEN** the system responds 401 with code `SESSION_REQUIRED` and returns no game data

#### Scenario: Writing without a session
- **WHEN** a client without a session sends a request to add or delete a game
- **THEN** the system responds 401 and the collection is unchanged

#### Scenario: Using the BGG connection without a session
- **WHEN** a client without a session calls any `/api/bgg` route
- **THEN** the system responds 401 and the BGG connection is unchanged

#### Scenario: Health check without a session
- **WHEN** a client without a session requests `GET /api/health`
- **THEN** the system responds 200

### Requirement: Owner can log in
The system SHALL start a session when the correct owner password is submitted. The session SHALL last 30 days, survive backend restarts, and be held in a cookie that page scripts cannot read, that is not sent with cross-site requests, and that is sent only over HTTPS in production.

#### Scenario: Correct password
- **WHEN** the owner submits the correct password
- **THEN** the system starts a session and the app shows the collection

#### Scenario: Wrong password
- **WHEN** someone submits an incorrect password
- **THEN** the system responds 401, starts no session, and the login screen shows an error

#### Scenario: Backend restarts
- **WHEN** the backend restarts with the same owner password while the owner has an unexpired session
- **THEN** the owner stays logged in

#### Scenario: Altered or expired session
- **WHEN** a request carries a session cookie that has been altered or has expired
- **THEN** the system treats the request as having no session

#### Scenario: Password changed
- **WHEN** the backend restarts with a different owner password
- **THEN** all sessions started with the old password are invalid

### Requirement: Owner can log out
The app SHALL offer a logout action when an owner password is configured. Logging out SHALL remove the session from that browser and clear displayed collection data. Logging out SHALL NOT disconnect the BGG account.

#### Scenario: Logging out
- **WHEN** the owner logs out
- **THEN** the login screen is shown and further API requests from that browser are rejected with 401

### Requirement: App reflects session state
The app SHALL check the session on load and show the login screen when a session is required but missing. It SHALL return to the login screen when any request is rejected with `SESSION_REQUIRED`.

#### Scenario: Opening the app without a session
- **WHEN** someone opens the app without a session
- **THEN** the login screen is shown and no collection data is requested

#### Scenario: Session expires during use
- **WHEN** a request is rejected with `SESSION_REQUIRED` while the app is open
- **THEN** the app shows the login screen

#### Scenario: BGG login fails
- **WHEN** the owner has a valid session and a BGG login attempt fails
- **THEN** the BGG error is shown in the BGG form and the owner stays logged in to BoardVault

#### Scenario: Backend unreachable on load
- **WHEN** the session check fails because the backend cannot be reached
- **THEN** the app shows an error with a way to retry, not the login screen

### Requirement: Failed logins are limited
The system SHALL refuse login attempts with status 429 after 10 failed attempts within 15 minutes, counted across all clients, until that 15-minute window ends. The response SHALL state when to retry. Existing sessions SHALL NOT be affected.

#### Scenario: Too many failures
- **WHEN** a login is attempted after 10 failures within the window
- **THEN** the system responds 429 with a `Retry-After` header, even if the password is correct

#### Scenario: Owner already logged in
- **WHEN** logins are being refused and the owner has a valid session
- **THEN** the owner's requests continue to work

#### Scenario: Window ends
- **WHEN** the 15-minute window has passed
- **THEN** the correct password is accepted again

### Requirement: Missing password never leaves a deployment open
The system SHALL refuse to start in production when the owner password is missing or blank, and SHALL log which variable to set. Outside production, a missing password SHALL disable the login requirement and SHALL restrict the backend to connections from the same computer.

#### Scenario: Production without a password
- **WHEN** the backend starts in production with no owner password
- **THEN** it exits with an error naming the missing variable and serves no requests

#### Scenario: Local development without a password
- **WHEN** the backend starts outside production with no owner password
- **THEN** the app works from the same computer without a login screen or logout action

#### Scenario: Another device connects to a passwordless backend
- **WHEN** another device on the network connects to a backend running without a password
- **THEN** the connection is refused
