## ADDED Requirements

### Requirement: Failed requests return JSON errors
The system SHALL answer every failed `/api` request with an appropriate status and a JSON body containing an `error` message. A failed request MUST NOT stop the backend or be left without a response.

#### Scenario: Database query fails
- **WHEN** a database query fails while handling a request
- **THEN** the system responds 500 with a JSON error and continues to serve other requests

#### Scenario: Malformed JSON body
- **WHEN** a request body is not valid JSON
- **THEN** the system responds 400 with a JSON error

#### Scenario: Unknown API path
- **WHEN** a logged-in client requests an `/api` path that does not exist
- **THEN** the system responds 404 with a JSON error, not the frontend page

### Requirement: Unexpected errors hide internal details
The system SHALL return a generic message for unexpected errors and record the details in the server log. Known BGG failures SHALL keep a useful message and status 502.

#### Scenario: Unexpected error
- **WHEN** an unexpected error such as a database failure occurs
- **THEN** the response contains no SQL, stack trace or connection details, and the log contains the error

#### Scenario: BGG fails while adding a game
- **WHEN** BGG is unavailable while a game is being added
- **THEN** the system responds 502 with a message about BGG and saves nothing

### Requirement: Game identifiers are validated
The system SHALL reject collection game IDs and BGG IDs that are not positive whole numbers in the 32-bit integer range with status 400, before querying the database or contacting BGG.

#### Scenario: Malformed collection ID
- **WHEN** a client requests `DELETE /api/games/abc`
- **THEN** the system responds 400 and continues running

#### Scenario: Out-of-range ID
- **WHEN** a client requests `DELETE /api/games/99999999999`
- **THEN** the system responds 400

#### Scenario: Malformed BGG ID
- **WHEN** a client adds a game or requests details with a BGG ID that is not a positive whole number
- **THEN** the system responds 400 without contacting BGG

#### Scenario: Valid ID that does not exist
- **WHEN** a client deletes a game using a valid ID that is not in the collection
- **THEN** the system responds 404

### Requirement: Duplicate games are reported consistently
The system SHALL respond 409 when a game is already in the collection, including when two requests add it at the same time.

#### Scenario: Simultaneous adds
- **WHEN** two requests add the same BGG game at the same time
- **THEN** one succeeds, the other receives 409, and the game is stored once

### Requirement: Dropped database connections are survivable
The system SHALL keep running when an idle database connection drops and SHALL use a new connection for later requests.

#### Scenario: Idle connection drops
- **WHEN** the database closes an idle connection
- **THEN** the backend logs it, keeps running, and later requests succeed once the database is available
