# Spec Delta

## ADDED Requirements

### Requirement: Structured detail layout
Behaviour detail pages SHALL separate the prompt action, overview content, and installation guidance into distinct sections. On wide screens, the prompt preview and copy action SHALL occupy a dedicated sticky column while installation guidance appears below the main columns. On narrow screens, sections SHALL stack in a single readable order with the prompt action near the top and no horizontal overflow.

#### Scenario: Wide detail layout
- **WHEN** a user views a behaviour detail page on a wide viewport
- **THEN** the prompt preview and copy action remain visible in a dedicated side column while overview sections sit in the main column and installation guidance appears as its own full-width section below

#### Scenario: Narrow detail layout
- **WHEN** a user views a behaviour detail page on a narrow viewport
- **THEN** the page header, prompt action, overview sections, supported platforms, tags, and installation guidance stack in one column without horizontal overflow

#### Scenario: Copy action remains primary
- **WHEN** a user opens a detail page
- **THEN** the prompt preview and copy button remain visually prominent and all required detail sections are present
