# platform-catalog Specification

## Purpose
Defines the data-driven catalog of AI platforms, their accurate types and instruction methods, and the user's optional locally remembered platform selection.

## Requirements

### Requirement: Data-driven platform catalog
The system SHALL maintain AI platforms as structured data independent of UI components and of the behaviour catalog, organized into meaningful groups, so platforms can be added or updated without rewriting UI code.

#### Scenario: Platform catalog is separate from prompt content
- **WHEN** a new platform entry is added to platform data
- **THEN** it becomes available to selection, discovery, and detail UIs without changes to prompt content entries

#### Scenario: Platform catalog does not depend on behaviours
- **WHEN** the behaviour catalog is empty or contains no behaviour supported by a given platform
- **THEN** the platform still appears in the platform catalog and selection UI

### Requirement: Platform catalog fields
Each platform entry SHALL define an id, name, provider, website, platform type, supported instruction methods, installation guidance, documentation URL, and verification status.

#### Scenario: Complete platform entry
- **WHEN** a platform entry is defined
- **THEN** it contains id, name, provider, website, type, instruction methods, installation guidance, documentation URL, and verification status

#### Scenario: Unknown configuration details are represented honestly
- **WHEN** a platform's instruction configuration details are not known
- **THEN** its instruction methods include "unknown" and its verification status indicates pending verification rather than an invented capability

### Requirement: Accurate platform types
The platform catalog SHALL represent platform types accurately, distinguishing general-purpose assistants, AI search and research tools, multi-model platforms, AI companions and roleplay, coding assistants, and local AI chat interfaces.

#### Scenario: Initial catalog coverage
- **WHEN** the initial catalog is loaded
- **THEN** it contains the 28 specified platforms in these groups:
  - General-purpose AI assistants: ChatGPT, Claude, Google Gemini, Microsoft Copilot, Grok, Meta AI, DeepSeek, Qwen, Mistral Le Chat, Kimi, Doubao, ERNIE Bot, GLM / Z.ai, MiniMax
  - AI search and research: Perplexity, You.com, NotebookLM
  - Multi-model platforms: Poe
  - AI companions and roleplay: Character.AI, Replika
  - Coding assistants: GitHub Copilot, Cursor, Windsurf, OpenCode
  - Local AI chat interfaces: Open WebUI, LM Studio, Jan, AnythingLLM

#### Scenario: Types are not conflated
- **WHEN** a user views Poe, Cursor, OpenCode, or a local chat interface in the catalog
- **THEN** Poe is shown as a multi-model platform, Cursor and OpenCode as coding assistants, and the local chat interfaces as local AI chat interfaces
- **AND** Ollama is not listed as a general-purpose chatbot application

### Requirement: Conceptual instruction methods
The system SHALL support the instruction methods: Custom Instructions, Project Instructions, Custom Bots / Custom Assistants, Personalised AI configurations, First Message / Conversation Instructions, and Unknown / Not Documented.

#### Scenario: Platform declares instruction methods
- **WHEN** a platform entry is defined
- **THEN** its instruction methods use only the defined conceptual method set and include at least one method

#### Scenario: Unverified platform methods
- **WHEN** no verified configuration method is known for a platform
- **THEN** the platform declares Unknown / Not Documented and its installation guidance does not present unverified steps as confirmed

### Requirement: Searchable platform selection
Users SHALL be able to select their preferred AI platform from a searchable selection of catalog platforms, and selection SHALL never block access to the behaviour library.

#### Scenario: Selecting a platform
- **WHEN** the user searches for a platform by name and selects it
- **THEN** the platform becomes the active selection and is indicated in the site UI

#### Scenario: Browsing without selecting a platform
- **WHEN** the user dismisses, skips, or has never made a platform selection
- **THEN** the user can still browse the homepage, categories, behaviours, and behaviour details

#### Scenario: Choosing Other or Not sure
- **WHEN** the user selects "Other" or "Not sure"
- **THEN** the choice is accepted as a non-catalog selection that does not block browsing and does not attach platform-specific instructions from any catalog platform

### Requirement: Platform selection is remembered and changeable
The system SHALL persist the user's platform choice locally in the browser and allow the user to change or clear it at any time.

#### Scenario: Selection persists across visits
- **WHEN** the user selects a platform and later reloads the site or returns in the same browser
- **THEN** the previously selected platform is restored as the active selection

#### Scenario: Changing the selection
- **WHEN** the user opens the platform selector and chooses a different platform or clears the selection
- **THEN** the active selection updates and the persisted choice is updated accordingly

### Requirement: Platform data drives compatibility and guidance
Platform entries SHALL provide the instruction methods, verification status, and installation guidance used by behaviour compatibility and installation experiences without creating platform-specific duplicates of every behaviour.

#### Scenario: Supported platforms resolve from platform data
- **WHEN** a behaviour lists supported platform ids
- **THEN** its displayed platform names, types, and installation guidance are resolved from the platform catalog

#### Scenario: Platform supports multiple behaviour categories
- **WHEN** a platform is compatible with behaviours in multiple categories
- **THEN** the platform can be associated with all of those behaviours without restriction
