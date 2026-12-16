# Proposal

## Why

RoleKit has the required content and interactions, but the current pages feel unstructured and hard to scan. The homepage repeats the full behaviour card grid across four large sections, category cards and the platform picker compete with discovery controls, and the detail page mixes the prompt action with a tall installation column. Users have to scroll through repeated, similarly weighted blocks instead of immediately seeing where to search, browse, copy, and install a behaviour.

## What Changes

- Establish a clear visual hierarchy across pages with shared page framing, page headers, section headers, and consistent spacing.
- Restructure the homepage into a compact intro and platform indicator, a primary search/explore region, and lighter supporting sections for featured behaviours, categories, popular behaviours, and recently added behaviours.
- Add a compact presentation for behaviour cards and category cards used in supporting sections while keeping every required card field visible and preserving static rendering.
- Integrate the homepage platform selector more lightly into the page header/toolbar area instead of a detached full-width form block.
- Reorganize behaviour detail pages so the prompt preview and copy action have a focused sticky column on desktop, supporting overview sections are clearly grouped, and installation guidance becomes its own full-width section below. On narrow screens, keep a single readable order with the prompt action near the top.
- Add active navigation context in the shared header and align Categories, Category detail, About, and 404 pages with the same framing system.
- Keep existing content, counts, search/filter behaviour, platform guidance states, honest manual-install wording, theming, accessibility, base-path handling, and static delivery unchanged.

Out of scope: accounts, authentication, databases, backend APIs, AI generation, community submissions, ratings/reviews, cloud sync, subscriptions, advanced personalization, new dependencies, new content entries, or new interactive client islands.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `site-experience`: Add a structured page hierarchy requirement for consistent framing, headings, and primary-versus-supporting content density.
- `behaviour-discovery`: Clarify the homepage hierarchy and allow compact behaviour cards in supporting discovery sections while preserving all required card information.
- `behaviour-detail`: Add a structured detail layout requirement separating the primary prompt action, supporting overview content, and installation guidance.

## Impact

- UI components and pages under `src/components/`, `src/pages/`, and possibly small shared style utilities in `src/styles/global.css`.
- Shared card components (`BehaviourCard`, `CategoryCard`) gain compact presentation variants; Explorer and static sections keep server-rendered cards and base-aware hrefs.
- Detail page layout and installation guidance presentation; no content schema, platform catalog, data, dependency, or deployment workflow changes.
- Tests and browser verification updated to cover the new hierarchy, compact cards, responsive layouts, keyboard/accessibility, and base-path builds.
