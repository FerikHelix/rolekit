# behaviour-detail Specification

## Purpose
Covers individual behaviour pages: shareable detail content, readable prompt preview, one-click copy, platform-aware installation guidance, and honest communication about how instructions reach a chatbot.

## Requirements

### Requirement: Shareable behaviour detail URLs
Every behaviour SHALL have a statically generated detail page at a stable, SEO-friendly URL under `/behaviours/<slug>` with no query parameters required.

#### Scenario: Direct URL access
- **WHEN** a user opens a behaviour's detail URL directly
- **THEN** the full detail page loads with the correct behaviour content

#### Scenario: Slug uniqueness
- **WHEN** two behaviour entries use the same slug
- **THEN** content validation fails the build rather than silently overwriting a page

### Requirement: Behaviour detail content
The detail page SHALL display the behaviour name, description, what this AI will do, key capabilities, example use cases, supported platforms, complete prompt preview, installation instructions, and copy button.

#### Scenario: All detail sections present
- **WHEN** a user views a behaviour detail page
- **THEN** all required content sections, supported platforms, prompt preview, installation instructions, and copy button are present

#### Scenario: Category and tags link back to discovery
- **WHEN** a user views a behaviour detail page
- **THEN** its category links to the category listing and its tags are visible

### Requirement: Readable prompt preview
The detail page SHALL show the complete prompt in a readable, well-formatted, selectable preview that exposes the same text the copy action copies.

#### Scenario: Long prompt preview
- **WHEN** a behaviour prompt is long
- **THEN** the preview remains readable without truncating the content required for copying, and the user can access the complete prompt

#### Scenario: Preview matches copied prompt
- **WHEN** the user copies the prompt
- **THEN** the copied text matches the active prompt shown in the preview

### Requirement: One-click copy with feedback
The system SHALL provide a one-click copy action for the active prompt and show clear success or failure feedback.

#### Scenario: Successful copy
- **WHEN** the user activates the copy button and clipboard writing succeeds
- **THEN** the exact active prompt text is copied and the interface visibly confirms that copying succeeded

#### Scenario: Copy fails
- **WHEN** clipboard writing is unavailable or denied
- **THEN** the interface shows clear failure feedback and keeps the prompt selectable for manual copying

#### Scenario: Copying platform variant
- **WHEN** the active platform has a platform-specific prompt variation for the behaviour and the user activates copy
- **THEN** the variation is copied and the interface indicates which version was copied

### Requirement: Platform-specific installation guidance
The detail page SHALL provide installation instructions based on the active platform's catalog entry, verified information, and instruction methods, with a non-blocking prompt to choose a platform when none is selected.

#### Scenario: Selected platform guidance
- **WHEN** the user has selected a platform and views installation instructions
- **THEN** guidance reflects that platform's instruction methods and verification status from the platform catalog

#### Scenario: No platform selected
- **WHEN** no platform is selected
- **THEN** the page shows general installation guidance and an option to select a platform without blocking copy or preview

#### Scenario: Unverified platform guidance
- **WHEN** the selected platform's configuration details are unknown or pending verification
- **THEN** the page clearly states that platform-specific steps are not documented yet and provides generic manual guidance without inventing steps

### Requirement: No automatic system-prompt claims
The system SHALL NOT claim or imply that copying a prompt automatically changes a chatbot's internal system prompt.

#### Scenario: Copy confirmation wording
- **WHEN** the user copies a prompt
- **THEN** confirmation states that the prompt was copied and does not state or imply automatic configuration of the chatbot

#### Scenario: Installation wording
- **WHEN** installation instructions are displayed
- **THEN** they describe manual steps the user performs in the chatbot and avoid claims of automatic system-prompt modification

### Requirement: Detail page SEO metadata
Each behaviour detail page SHALL include a unique page title, meta description, canonical URL, and social sharing metadata derived from the behaviour content and configured site URL.

#### Scenario: Metadata generated
- **WHEN** a behaviour detail page is statically generated
- **THEN** its HTML head contains a title, description, canonical link, and Open Graph metadata for that behaviour
