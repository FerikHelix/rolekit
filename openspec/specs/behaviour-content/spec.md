# behaviour-content Specification

## Purpose
Defines the validated, content-driven data model for behaviours, categories, prompt bodies, compatibility metadata, and the seed library, kept independent of UI components.

## Requirements

### Requirement: Validated behaviour content schema
Each behaviour SHALL be stored as a content entry with validated frontmatter metadata and a Markdown prompt body, and the build SHALL fail when an entry violates the schema.

#### Scenario: Complete behaviour metadata
- **WHEN** a behaviour entry is defined
- **THEN** it includes slug/id, title, description, category, tags, supported platforms, difficulty or intended audience when relevant, featured flag, version, compatibility metadata, prompt body, and installation guidance

#### Scenario: Invalid entry is rejected
- **WHEN** a behaviour entry is missing a required field, references a category that does not exist, or references an unknown platform id
- **THEN** content validation fails the build with an actionable error identifying the entry and field

#### Scenario: Adding a behaviour does not require UI changes
- **WHEN** a new valid behaviour entry is added in an existing category
- **THEN** it appears in discovery, category listings, search, and has a generated detail page without modifying UI components

### Requirement: Category catalog
The system SHALL maintain a data-driven category catalog with the 12 initial categories and allow future categories to be added as data and content.

#### Scenario: Initial categories exist
- **WHEN** the category catalog is loaded
- **THEN** it contains Trading & Finance, Gaming, Music & Audio, Programming & Development, Learning & Education, Research & Analysis, Productivity, Writing & Communication, Creative & Design, Business & Career, Lifestyle, and General Assistants, each with a stable slug and display name

#### Scenario: New category expands the library
- **WHEN** a new category entry is added with a slug, name, and description
- **THEN** it can be referenced by behaviour entries and gets a category listing page without UI code changes

### Requirement: Universal prompts by default
Behaviour prompts SHALL be platform-independent and universal by default, with platform-specific variations allowed only when genuinely necessary and never duplicated for every platform.

#### Scenario: Universal behaviour
- **WHEN** a behaviour declares universal compatibility
- **THEN** a single prompt body is available for copy and install guidance works for any supported platform

#### Scenario: Platform-specific variation
- **WHEN** a behaviour requires a platform-specific variant for a particular platform
- **THEN** the variant is stored as optional supplementary metadata or content alongside the universal prompt rather than as a separate duplicated behaviour entry

### Requirement: Compatibility metadata
Each behaviour SHALL declare compatibility metadata describing whether it is universal and which platform ids it supports, independently of platform entries.

#### Scenario: Supported platforms declared
- **WHEN** a behaviour declares multiple supported platform ids
- **THEN** it can be discovered and installed for each of those platforms

#### Scenario: Compatibility is not limited by category
- **WHEN** a platform is associated with behaviours from different categories
- **THEN** the behaviour content model permits those associations without modification

### Requirement: Structured detail content
Each behaviour SHALL provide structured content sections for what the AI will do, key capabilities, and example use cases, plus installation notes where relevant.

#### Scenario: Detail sections render
- **WHEN** a behaviour with what-it-does, key capabilities, and example use cases is rendered
- **THEN** each section appears on its detail page in a readable structure

#### Scenario: Optional fields omitted
- **WHEN** an optional field such as intended audience, difficulty, featured flag, or platform-specific variation is not provided
- **THEN** the content validates using sensible defaults and unspecified fields are not shown as fabricated data

### Requirement: Seed behaviour library
The initial library SHALL include at least one valid, useful behaviour in each of the 12 initial categories, including examples such as an SMC Trading Consultant, Gaming Guide, Music Recommender, Programming Mentor, and Research Assistant.

#### Scenario: Seed content covers all categories
- **WHEN** the initial site is built
- **THEN** every initial category has at least one published behaviour and every behaviour passes schema validation

#### Scenario: Seed prompts are complete
- **WHEN** a user opens any seed behaviour
- **THEN** it has a complete, readable prompt body, description, capabilities, use cases, and installation guidance that never claims copying a prompt automatically changes a chatbot's system prompt

### Requirement: Prompt bodies are plain readable text
Prompt bodies SHALL be stored as Markdown or another native content format and SHALL be displayable and copyable as clean text without broken formatting.

#### Scenario: Formatting preserved in preview and copy
- **WHEN** a prompt body contains headings, lists, or paragraphs
- **THEN** the preview renders it readably and the copy action yields the prompt text with its intended structure preserved
