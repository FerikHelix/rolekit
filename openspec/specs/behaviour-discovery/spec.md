# behaviour-discovery Specification

## Purpose
Covers how users explore the library: the home/explore experience, search, category browsing, filtering, and discovery sections for featured, popular, and recently added behaviours.

## Requirements

### Requirement: Home / Explore page prioritizes discovery
The homepage SHALL present search, the selected platform indicator, featured behaviours, category browsing, popular behaviours, and recently added behaviours rather than lengthy marketing content.

#### Scenario: Homepage discovery sections
- **WHEN** a user visits the homepage
- **THEN** the page shows a search control, selected platform indicator, featured behaviours, category cards, popular behaviours, and recently added behaviours

#### Scenario: Empty discovery section handling
- **WHEN** no behaviours are marked featured or popular
- **THEN** those sections are either omitted or clearly show an empty state instead of fabricated items

### Requirement: Category browsing
The system SHALL display visually consistent category cards for all categories and provide a category listing page for each category.

#### Scenario: Category cards list categories
- **WHEN** the user views the homepage or category index
- **THEN** each category is shown as a card with its name and description

#### Scenario: Category listing page
- **WHEN** the user opens a category listing page
- **THEN** the page shows only behaviours belonging to that category with their prompt cards, and remains accessible by a stable URL

### Requirement: Search behaviours
Users SHALL be able to search behaviours by name, description, tags, and category, with case-insensitive matching and a clear no-results state.

#### Scenario: Matching search
- **WHEN** the user types a query matching a behaviour's name, description, tag, or category
- **THEN** the matching behaviours remain visible in the results

#### Scenario: No matching results
- **WHEN** the user's query matches no behaviours
- **THEN** the interface shows a clear empty state with a way to clear the search or filters

#### Scenario: Clearing search
- **WHEN** the user clears the search query
- **THEN** the unfiltered behaviour results are restored

### Requirement: Category filtering
Users SHALL be able to filter behaviours by category, and combine category filtering with search.

#### Scenario: Filter by category
- **WHEN** the user selects a category filter
- **THEN** only behaviours in that category are shown

#### Scenario: Combine search and category
- **WHEN** the user has both a search query and a category filter active
- **THEN** results must match both the query and the selected category

### Requirement: Selected platform awareness in discovery
Discovery SHALL reflect the user's selected platform without preventing access to behaviours, indicating compatibility and allowing the user to narrow results to behaviours compatible with that platform.

#### Scenario: Compatibility indicator shown
- **WHEN** a platform is selected and the user views behaviour cards
- **THEN** cards indicate whether each behaviour is compatible with the selected platform

#### Scenario: Filter by selected platform
- **WHEN** the user chooses to show only behaviours compatible with the selected platform
- **THEN** only behaviours supporting that platform or declaring universal compatibility are shown
- **AND** the user can turn this filter off to see all behaviours again

### Requirement: Behaviour cards
Each behaviour card SHALL display the behaviour name, short description, category, tags, supported platforms, difficulty or intended audience when relevant, and a featured indicator when featured.

#### Scenario: Complete behaviour card
- **WHEN** a behaviour with tags, platforms, difficulty, and featured flag is displayed as a card
- **THEN** the card shows its name, short description, category, tags, supported platforms, difficulty or audience, and featured indicator

#### Scenario: Card navigation
- **WHEN** the user activates a behaviour card
- **THEN** the user is taken to that behaviour's detail page

### Requirement: Discovery ordering sections
Popular and recently added behaviours SHALL be derived from explicit editorial/ordering metadata in content rather than from backend analytics.

#### Scenario: Recently added ordering
- **WHEN** the homepage renders recently added behaviours
- **THEN** it lists behaviours according to their declared added/order metadata

#### Scenario: Popular behaviours are editorial
- **WHEN** the homepage renders popular behaviours
- **THEN** it lists behaviours explicitly marked as popular in content, with no user tracking or backend analytics
