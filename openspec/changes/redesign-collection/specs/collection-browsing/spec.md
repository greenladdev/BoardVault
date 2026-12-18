## ADDED Requirements

### Requirement: Games are shown as box art
The app SHALL show each game as uncropped box art with its title, player range, play time and complexity level beneath. Missing facts SHALL be left out of this view. Complexity levels SHALL be Light (up to 2), Medium (above 2, up to 3) and Heavy (above 3).

#### Scenario: Game with complete data
- **WHEN** a game has player, time and complexity data
- **THEN** its box art is shown at its original proportions with those facts beneath

#### Scenario: Game without complexity
- **WHEN** a game was added while BGG was disconnected and has no complexity
- **THEN** the game is shown without a complexity level

#### Scenario: Missing or broken box art
- **WHEN** a game has no image or its image fails to load
- **THEN** a plain box showing the game's title appears in its place

### Requirement: Games can be filtered
The app SHALL filter by title text, player count, time, complexity and category, and SHALL combine all active filters. Games missing the data for a filter SHALL remain visible. The time filter SHALL match games whose minimum play time is within the limit.

#### Scenario: Player count
- **WHEN** the owner selects 5 players
- **THEN** only games that support 5 players, or have no player data, are shown

#### Scenario: Six or more players
- **WHEN** the owner selects 6+
- **THEN** only games that support at least 6 players, or have no maximum, are shown

#### Scenario: Combined filters
- **WHEN** several filters are active
- **THEN** only games matching all of them are shown, along with how many of the collection fit

#### Scenario: Category menu
- **WHEN** the owner opens the category menu
- **THEN** categories are listed with the number of games matching the other filters, most common first

#### Scenario: Clearing filters
- **WHEN** any filter is active and the owner chooses "Clear filters"
- **THEN** every filter is reset and the whole collection is shown

### Requirement: Games can be sorted
The app SHALL sort by title (the default), highest rating, shortest time or lowest complexity. Games missing the sorted value SHALL come last, and ties SHALL be ordered by title.

#### Scenario: Sorting with missing ratings
- **WHEN** the owner sorts by highest rating and some games have no rating
- **THEN** rated games come first in descending order, followed by unrated games by title

### Requirement: Game details open on selection
Selecting a game SHALL open a dialog with its box art, year, players, time, complexity, BGG rating, description and categories. Unavailable facts SHALL be labelled "Not available". HTML character codes in descriptions SHALL be shown as the characters they represent.

#### Scenario: Opening details
- **WHEN** the owner selects a game
- **THEN** its details open, and closing them returns focus to that game

#### Scenario: Description with character codes
- **WHEN** a stored description contains `&nbsp;` or `&eacute;`
- **THEN** a space or "é" is shown, and no markup in the description is executed

### Requirement: Loading, empty and error states give direction
The app SHALL distinguish between loading, an empty collection, no matching games and a failed load, and SHALL offer the relevant next action.

#### Scenario: Empty collection
- **WHEN** the collection has no games
- **THEN** the app explains how to add one and offers "Add game"

#### Scenario: No matches
- **WHEN** no games match the filters
- **THEN** the app says so and offers "Clear filters"

#### Scenario: Collection fails to load
- **WHEN** the collection cannot be loaded
- **THEN** the app shows an error with "Try again", not the empty collection message

### Requirement: The app works on small screens and with assistive input
The app SHALL work without horizontal scrolling from 360px wide. On phones, time, complexity and category SHALL be collapsed behind a "Filters" button that shows how many of them are active. All actions SHALL be usable by keyboard with visible focus, and text SHALL have a contrast ratio of at least 4.5:1.

#### Scenario: Opening on a phone
- **WHEN** the collection opens on a 390 by 844 screen
- **THEN** the first row of box art is visible without scrolling

#### Scenario: Keyboard use
- **WHEN** the owner uses only a keyboard
- **THEN** they can filter, sort, open a game, pick, add and remove, and can close any dialog with Escape
