# site-experience Specification

## Purpose
Defines the shared site shell, visual and interaction standards, theming, responsiveness, accessibility, About page, and static route structure that frame the library experience.

## Requirements

### Requirement: Static route structure
The site SHALL provide a home/explore route at `/`, behaviour detail pages at `/behaviours/<slug>`, category browsing at `/categories` and `/categories/<slug>`, an About page at `/about`, and a custom not-found page.

#### Scenario: Required pages exist
- **WHEN** the site is built
- **THEN** the home/explore, behaviour detail, category listing, category detail, About, and 404 pages are all generated as static pages

#### Scenario: Navigation reaches main areas
- **WHEN** a user uses the site navigation
- **THEN** they can reach Explore, Categories, About, platform selection, and theme controls from the shared header

### Requirement: Dark-first theme with light mode
The site SHALL default to a polished dark theme and provide a light theme toggle, persisting the user's theme preference locally.

#### Scenario: Default dark experience
- **WHEN** a first-time user opens the site
- **THEN** the site renders in the dark theme with a neutral, low-chrome visual style

#### Scenario: Theme toggle persists
- **WHEN** the user switches to light theme and reloads the page
- **THEN** the light theme remains active

### Requirement: Design direction
The UI SHALL follow a curated digital library aesthetic with clean typography, comfortable spacing, neutral surfaces, subtle borders, a restrained accent color, simple icons, and consistent cards, avoiding excessive gradients, glassmorphism, unnecessary animation, and generic AI landing-page visuals.

#### Scenario: Consistent card system
- **WHEN** behaviour cards, platform options, and category cards are displayed
- **THEN** they share consistent typography, spacing, borders, and interactive states derived from the customized shadcn/ui component system

#### Scenario: No generic AI landing page styling
- **WHEN** the homepage is reviewed
- **THEN** discovery controls and cards are the primary focus rather than a marketing hero, and no decorative gradient or glass effects dominate the interface

### Requirement: Responsive layout
All required pages and interactive controls SHALL be usable across mobile, tablet, and desktop viewport sizes without horizontal overflow.

#### Scenario: Mobile layout
- **WHEN** a page is viewed on a narrow mobile viewport
- **THEN** navigation, search, filters, cards, prompt preview, and copy action remain usable and content does not overflow horizontally

### Requirement: Accessibility
The site SHALL meet accessible interaction and content standards, including keyboard-navigable controls, visible focus states, semantic headings and landmarks, labelled form controls, sufficient color contrast, and reduced-motion respect.

#### Scenario: Keyboard-only use
- **WHEN** a user navigates discovery, platform selection, theme toggle, filters, and copy actions using only a keyboard
- **THEN** all interactive controls are reachable, operable, and show visible focus

#### Scenario: Screen reader labels
- **WHEN** a screen reader inspects interactive controls
- **THEN** search, platform selector, filters, theme toggle, and copy button expose meaningful labels and states

#### Scenario: Reduced motion
- **WHEN** the user's system prefers reduced motion
- **THEN** non-essential animations are disabled or reduced

### Requirement: About page explains the product
The About page SHALL explain that the site is a curated library of ready-made AI behaviours, describe the philosophy of not needing prompt engineering knowledge, explain how copying and installing works manually, and state what the site does not do.

#### Scenario: About page content
- **WHEN** a user visits the About page
- **THEN** the page explains the library purpose, the tagline "Find the AI you want. Pick the behaviour you need. Make it yours.", and that users configure prompts manually in their chosen chatbot

### Requirement: Selective interactivity and static delivery
Pages SHALL be statically generated and interactive behaviour SHALL be limited to components that genuinely need client-side interactivity, with no backend, authentication, or database.

#### Scenario: Static page without interactive needs
- **WHEN** a content-only page such as a category listing or About page is served
- **THEN** its primary content is available as static HTML without requiring client-side JavaScript

#### Scenario: Client-side state scope
- **WHEN** the user refreshes or opens a new tab
- **THEN** only the documented local preferences (selected platform and theme) are expected to persist, with no server-side user state

### Requirement: Brand and product voice
The site SHALL present the product name "RoleKit" and tagline "Find the AI you want. Pick the behaviour you need. Make it yours." and use behaviour-oriented language rather than prompt-engineering jargon in primary user-facing copy.

#### Scenario: Branding visible
- **WHEN** a user visits the homepage and shared header
- **THEN** the product name is visible and the tagline appears on the homepage

#### Scenario: Non-technical discovery language
- **WHEN** a user browses categories and behaviour cards
- **THEN** primary copy describes what the AI will do in plain language rather than requiring prompt-engineering knowledge
