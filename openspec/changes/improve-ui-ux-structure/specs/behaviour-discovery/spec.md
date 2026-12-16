# Spec Delta

## MODIFIED Requirements

### Requirement: Home / Explore page prioritizes discovery
The homepage SHALL present search, the selected platform indicator, featured behaviours, category browsing, popular behaviours, and recently added behaviours in a clear hierarchy: a compact intro and platform indicator, a primary search/explore region, and visually lighter supporting sections for categories and editorial collections rather than lengthy marketing content.

#### Scenario: Homepage discovery sections
- **WHEN** a user visits the homepage
- **THEN** the page shows a search control, selected platform indicator, featured behaviours, category cards, popular behaviours, and recently added behaviours

#### Scenario: Homepage sections have distinct weight
- **WHEN** a user views the homepage
- **THEN** the search/explore region is the primary full-size grid while featured, category, popular, and recently added sections use compact supporting presentations

#### Scenario: Empty discovery section handling
- **WHEN** no behaviours are marked featured or popular
- **THEN** those sections are either omitted or clearly show an empty state instead of fabricated items

### Requirement: Behaviour cards
Each behaviour card SHALL display the behaviour name, short description, category, tags, supported platforms, difficulty or intended audience when relevant, and a featured indicator when featured. Supporting discovery sections MAY use a compact card presentation, but SHALL keep every required field visible and navigable.

#### Scenario: Complete behaviour card
- **WHEN** a behaviour with tags, platforms, difficulty, and featured flag is displayed as a card
- **THEN** the card shows its name, short description, category, tags, supported platforms, difficulty or audience, and featured indicator

#### Scenario: Compact supporting card
- **WHEN** a behaviour is displayed in a compact supporting section
- **THEN** the card still shows its name, short description, category, tags, supported platforms, difficulty or audience when present, and featured indicator when applicable

#### Scenario: Card navigation
- **WHEN** the user activates a behaviour card
- **THEN** the user is taken to that behaviour's detail page
