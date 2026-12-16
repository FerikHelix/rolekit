# Design

## Context

See `proposal.md` for motivation and the delta specs (`site-experience`, `behaviour-discovery`, `behaviour-detail`) for the behavioral contract.

The current implementation is a static Astro site with a shared `BaseLayout`, `Header`/`Footer`, server-rendered React card components, and selective hydrated islands (`PlatformSelector`, `Explorer`, `PromptPanel`, `InstallationGuide`). Internal URLs are built with `withBase` or precomputed in the behaviour index, and static cards receive compatibility updates through `[data-compat-badge]` attributes.

The main structural problems are visual density and hierarchy rather than missing features: every homepage discovery section uses the same large three-column card grid, category cards are oversized for a directory, the homepage platform selector is a full-width block disconnected from discovery, and the detail page stacks installation guidance inside an already tall sticky prompt column.

## Goals / Non-Goals

**Goals:**
- Make the primary task on each page obvious: search/browse behaviours on the homepage, copy and understand a behaviour on detail pages.
- Reduce homepage repetition and length by introducing compact card presentation for supporting sections while keeping every required field and section.
- Make page framing, section headings, spacing, and navigation state consistent across all routes.
- Preserve static rendering, existing URL structure, accessibility, base-path correctness, and honest platform/copy wording.

**Non-Goals:**
- No content, schema, catalog, or seed-library changes.
- No new dependencies, routes, state, analytics, or client-side islands.
- No redesign of the visual identity (still dark-first shadcn/ui tokens, neutral surfaces, restrained accent).
- No changes to search/filter semantics, copy text behavior, or platform guidance data.

## Decisions

### 1. Shared page framing components
Add small Astro layout primitives under `src/components/astro/`:
- `PageContainer.astro`: consistent `max-w-6xl` width, horizontal padding, and vertical page rhythm.
- `PageHeader.astro`: consistent breadcrumb/eyebrow, title, description, and optional actions slot.
- `SectionHeader.astro`: consistent heading row with title, description, and optional base-aware action link.

Use these on the homepage, Categories index, Category detail, About, 404, and behaviour detail pages. This replaces repeated one-off wrapper/header markup and gives every route the same alignment and type scale.

Alternatives considered: keep page-specific markup and tune spacing manually — rejected because it caused the inconsistency in the first place. Building a full layout framework — rejected as unnecessary for six routes.

### 2. Card variants over new components
Extend the existing shared components instead of creating parallel card types:
- `BehaviourCard` gets `variant: 'default' | 'compact'` (default unchanged). The compact variant uses a tighter two-column/single-column responsive layout and smaller spacing, but still renders name, description, category, tags, supported platforms, difficulty/audience when present, featured indicator, compatibility badge, and the same base-aware detail link. It keeps `data-behaviour-slug` and the static `[data-compat-badge]` attributes so the existing compatibility script continues to update server-rendered cards.
- `CategoryCard` gets `variant: 'default' | 'compact'`. The compact variant is a horizontal directory card with icon, name, count, and clamped description used on both the homepage and Categories index so the category system stays visually consistent.
- `Explorer` continues to use the default card variant inside its hydrated island.
- Static supporting homepage sections use the compact variant; category detail pages keep default cards for the category's primary listing.

Alternatives considered: cap or hide duplicate homepage sections — rejected because the specs require featured, popular, and recently added behaviours to be present; compact cards solve the density issue without dropping required content. Rendering compact cards with vanilla Astro markup — rejected because it duplicates card logic and compatibility behavior.

### 3. Homepage information architecture
Use a clear top-to-bottom hierarchy:
1. Compact intro block: product eyebrow, tagline heading, one-line description, and derived counts (behaviours, categories, platforms) beside a constrained `PlatformSelector` panel on desktop; stacked on mobile.
2. Primary `#explore` region: section header plus `Explorer` toolbar and default card grid.
3. Supporting sections separated by consistent spacing/borders and `SectionHeader`s:
   - Featured behaviours: compact cards in a two-column desktop grid.
   - Browse by category: compact category directory grid.
   - Popular behaviours and Recently added: two supporting columns on wide screens, stacked on narrow screens, using compact cards or compact rows.
4. Empty featured/popular sections stay omitted; empty recently added keeps its empty-state message.

The platform panel variant of `PlatformSelector` is restyled as a compact status/action card (smaller padding, tighter explanatory text, width constrained) and placed in the intro grid. Its dialog, storage behavior, open-selector listener behavior, and accessible labels remain unchanged.

Alternatives considered: move featured/categories above the full explorer — rejected because search/filter is the primary discovery task and the specs prioritize discovery controls. Adding tabs or collapsing sections — rejected because it would require new client state and hide content from static HTML.

### 4. Detail page reading order
Restructure `/behaviours/[slug]`:
- Page header keeps breadcrumb, category/featured/version/difficulty badges, title, description, and metadata, aligned with `PageHeader`.
- Two-column layout on wide screens: overview sections in the main column (what it does, key capabilities, example use cases, supported platforms, tags); `PromptPanel` alone in a dedicated sticky side column with a sensible top offset.
- Move `InstallationGuide` below the two-column grid as its own full-width section. Inside the guide, arrange the selected-platform card and generic manual steps in a two-column layout on medium+ screens where appropriate, stacking on mobile.
- On narrow screens, DOM/visual order is header → prompt preview/copy → overview sections → installation guidance, with no horizontal overflow.
- `PromptPanel` and `InstallationGuide` keep their existing props, store subscriptions, copy/preview equality, data attributes, and accessible status messaging; only surrounding layout and internal spacing/grouping change.

Alternatives considered: keep installation guidance in the sticky column — rejected because it makes the column taller than the main content and blurs the primary copy action. Hiding installation guidance behind a disclosure — rejected because the guidance must be visible and static without requiring interaction.

### 5. Header active navigation
Compute the current path in `Header.astro` from `Astro.url.pathname`, strip the configured base path, and mark Explore/Categories/About links with `aria-current="page"` and a subtle active style. Keep all hrefs base-aware via `withBase`. Do not add query/hash-sensitive client logic; Explore is active on the homepage, Categories on `/categories` and category routes, About on `/about`.

### 6. Base-path correctness and minimal JavaScript preservation
- Every new or moved link uses `withBase` or the precomputed `BehaviourIndexItem.href`; no literal root-relative links are added.
- No new React islands or hydration directives are introduced. Header active state is server-rendered; cards remain server-rendered React components; the existing `[data-compat-badge]` script updates both card variants because the same data attributes are rendered.
- Explorer remains the only hydrated homepage island beyond the shared platform selector; detail pages keep `PromptPanel` and `InstallationGuide` islands in the same scopes.
- Verification includes root and `/rolekit/` builds, `npm run check:dist`, and subpath browser navigation to confirm links, canonicals, and assets stay base-prefixed.

### 7. Copy and platform-guidance wording risks
This change is layout-focused, but moving installation guidance and adding headings could tempt copy edits around "installing" or "applying" prompts. Preserve existing wording semantics:
- Keep explicit manual-install wording, "not documented yet" notices, `pending` verification labels, `unknown` instruction methods, and copy confirmation text that only reports clipboard success.
- Do not introduce headings or button labels implying the app configures a chatbot automatically (for example avoid "Apply to my AI" or "Auto-install").
- Keep existing automated copy audit and update/add assertions for new visible headings if needed. Audit all new copy before completion.

## Risks / Trade-offs

- Compact cards could hide required metadata or hurt readability → Keep every required field rendered in the compact variant, use wrapped/clamped text with accessible labels, and cover both card variants in component tests and browser screenshots.
- Moving installation guidance changes DOM order/selectors used by tests → Preserve existing heading names, `aria-labelledby` ids, `data-*` hooks, and component props; update browser/keyboard verification to match the new reading order.
- Sticky prompt panel can overlap content or feel cramped on short viewports → Apply sticky positioning only at `lg+`, keep the preview's own scroll container, and check desktop/mobile no-overflow and keyboard focus.
- Compact cards still duplicate behaviours across homepage sections → Accepted because specs require each section; visual weight and reduced height resolve the unstructured feel without removing required content.
- Base-path regressions from new links/framing → Route all links through `withBase`, keep existing subpath checks, and run root/subpath `build` + `check:dist` + browser verification before completion.
- Layout work could introduce prohibited copy claims → Preserve existing wording and run the copy audit test/source grep.

## Migration Plan

Code-only layout rollout. No data or content migration. Deploy through the existing GitHub Actions Pages workflow; rollback is reverting the UI commit(s). Existing URLs, local preferences, and content remain compatible.

## Open Questions

None.
