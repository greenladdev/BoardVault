## ADDED Requirements

### Requirement: Pick from the games showing
The app SHALL choose a game at random, with equal chance, from the games that match the current filters. The pick button SHALL say how many games it will choose from when filters are active, and SHALL remain reachable without scrolling on phones.

#### Scenario: Picking with filters
- **WHEN** filters leave 7 games and the owner presses the pick button
- **THEN** one of those 7 games is chosen

#### Scenario: Games with missing data
- **WHEN** a game is showing because it lacks data for an active filter
- **THEN** it can be picked

#### Scenario: Nothing to pick
- **WHEN** no games are showing
- **THEN** the pick button is disabled

### Requirement: The pick is revealed
The app SHALL briefly highlight games among those showing, settle on the chosen one, then open its details marked as tonight's game. The reveal SHALL finish within 3 seconds. Filters and the pick button SHALL be inactive during the reveal.

#### Scenario: Normal reveal
- **WHEN** the owner presses the pick button with several games showing
- **THEN** the highlight moves between games and settles on the chosen game before its details open

#### Scenario: Reduced motion
- **WHEN** the device requests reduced motion
- **THEN** the chosen game's details open immediately

### Requirement: Owner can pick again
The result SHALL offer "Pick again" when more than one game is showing, and SHALL NOT choose the same game twice in a row.

#### Scenario: Picking again
- **WHEN** the owner chooses "Pick again"
- **THEN** a different game from those showing is chosen

#### Scenario: Only one game fits
- **WHEN** one game is showing and the owner presses the pick button
- **THEN** that game's details open without "Pick again"
