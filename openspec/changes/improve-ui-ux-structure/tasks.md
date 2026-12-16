# Tasks

## 1. Shared page framing and navigation context

- [x] 1.1 Add `PageContainer`, `PageHeader`, and `SectionHeader` Astro primitives for consistent page width, page headers, and section spacing; add a base-aware active-navigation helper and mark Explore/Categories/About links in `Header.astro` with `aria-current="page"`; verify unit tests cover active-nav detection for root and `/rolekit/` paths and `npm run check` passes.
- [x] 1.2 Apply the framing primitives to About, 404, Categories index, and Category detail pages, preserving existing base-aware links and copy wording; verify `npm run build` succeeds and browser review shows consistent page headers, spacing, and no horizontal overflow on those routes.

## 2. Card and selector presentation

- [x] 2.1 Extend `BehaviourCard` with `default` and `compact` variants that both render name, description, category, tags, supported platforms, difficulty/audience when present, featured indicator, compatibility state, `data-compat-badge` hooks, `data-behaviour-slug`, and base-aware detail navigation; verify component tests cover complete and optional-field-omitted cards in both variants.
- [x] 2.2 Add a compact directory variant to `CategoryCard` and restyle the panel variant of `PlatformSelector` into a compact status/action card without changing its dialog, persistence, open-selector behavior, or accessible labels; verify component tests cover category card content/links and panel selector indicator, selection, change, clear, and search behavior.

## 3. Homepage hierarchy

- [x] 3.1 Rework the homepage intro with compact tagline header, derived behaviour/category/platform counts, and a constrained platform panel beside it on desktop; keep `#explore` as the primary full-size explorer region; verify built HTML retains search/platform indicator/explorer with base-aware links and mobile layout has no horizontal overflow.
- [x] 3.2 Convert Featured, Categories, Popular, and Recently added into compact supporting sections (placing Popular and Recently added side by side on wide screens), preserving empty-state omission/messages and all existing `data-featured-section`, `data-categories-section`, `data-popular-section`, and `data-recent-section` hooks; verify `npm run build` still emits every required section and compact cards retain required fields.

## 4. Detail page reading order

- [x] 4.1 Restructure `/behaviours/[slug]` with shared framing, grouped overview content in the main column, `PromptPanel` alone in a dedicated sticky side column on wide screens, and `InstallationGuide` moved to its own full-width section below; verify `npm run build` generates all detail pages and browser checks show prompt-first mobile order, sticky desktop prompt, and every required section heading/link.
- [x] 4.2 Refine `PromptPanel` and `InstallationGuide` internal grouping and spacing for the new layout while preserving preview/copied text equality, platform variation switching, copy success/failure feedback, installation guidance states, aria labels, and existing data hooks; verify `npm test -- tests/ui-components.test.tsx tests/copy-audit.test.ts` passes.

## 5. Integration verification

- [x] 5.1 Run `npm run check`, `npm run validate`, `npm run test`, root and subpath `npm run build`, and `npm run check:dist` for both bases; verify all pass and no new dependencies, routes, or client islands were added.
- [x] 5.2 Perform desktop/tablet/mobile browser verification for homepage hierarchy, detail page reading order and sticky prompt, Categories/Category/About/404 framing, theme toggle persistence, platform selector states, explorer search/filter/reset, compatibility indicators, copy and installation guidance states, keyboard focus/labels, and no horizontal overflow; verify checks pass at root and under `/rolekit/` subpath.
- [x] 5.3 Audit built pages for minimal client JavaScript scope (shared platform selector only on static content pages, Explorer only on the homepage, prompt/installation islands only on detail pages), run the copy audit, and confirm no MVP-boundary or automatic-system-prompt-claim regressions; verify `tests/copy-audit.test.ts` and `tests/mvp-boundary.test.ts` pass and built script references match the expected scope.

## Workflow follow-up

- Review the UI change with screenshots and browser checks before archiving.
- Archive the change after review and approval, then verify the updated main specs under `openspec/specs/`.
