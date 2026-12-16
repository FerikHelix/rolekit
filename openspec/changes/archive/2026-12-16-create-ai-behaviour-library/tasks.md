# Tasks

## 1. Project scaffold and tooling

- [x] 1.1 Create `package.json` with Astro, TypeScript, React integration, Tailwind CSS, and original shadcn/ui dependencies, plus `dev`, `build`, `preview`, `check`, `test`, and `validate` scripts; verify `npm install` and `npm run build` succeed on a placeholder index page.
- [x] 1.2 Configure `astro.config.mjs` with `site` and `base` read from `SITE_URL` and `BASE_PATH` env vars (defaults for local root development), static output, React integration, and Tailwind; verify `BASE_PATH=/rolekit/ npm run build` produces the expected base-prefixed output.
- [x] 1.3 Configure TypeScript strict mode, path aliases, Tailwind theme tokens in `src/styles/global.css` (dark/light CSS variables, dark default), and original shadcn/ui primitives (`Button`, `Card`, `Badge`, `Input`, and any dialog/command primitives used later) with the `cn` helper; verify `npm run check` passes and a sample component renders in both themes.
- [x] 1.4 Add `public/.nojekyll`, favicon, and a project `README.md` documenting local development, environment variables, and deployment; verify the README commands run as written and `.nojekyll` appears in `dist/`.

## 2. Data catalogs and behaviour content model

- [x] 2.1 Implement typed platform catalog data in `src/data/platforms.ts` with all 28 platforms in the six correct groups/types, instruction methods, verification status, installation guidance, and documentation URLs, omitting Ollama; verify a unit test asserts the count, ids, groups/types, and that unverified entries use `unknown`/`pending` honestly.
- [x] 2.2 Implement category catalog data in `src/data/categories.ts` with the 12 initial categories (slug, name, description, icon); verify a unit test asserts all 12 slugs/names and unique slugs.
- [x] 2.3 Define the `prompts` Content Collection in `src/content.config.ts` with the full Zod schema (metadata, compatibility, variations, body) and implement content helpers in `src/lib/content.ts` validating category slugs, platform ids, and duplicate slugs; verify tests show unknown category, unknown platform id, missing required field, and duplicate slug each fail validation with an actionable error.
- [x] 2.4 Author the seed behaviour library with at least one valid prompt in each of the 12 categories (including an SMC Trading Consultant, Gaming Guide, Music Recommender, Programming Mentor, and Research Assistant), each with complete frontmatter, readable Markdown prompt body, what-it-does, key capabilities, use cases, installation notes, and featured/popular/addedAt metadata; verify `npm run validate` and `npm run build` succeed and every category has at least one generated page.
- [x] 2.5 Document how to add a behaviour and a platform (fields, category/platform id validation, universal-default rule, verification honesty rule) in `README.md` or `docs/content.md`; verify the documented steps match the actual schema and a sample new entry passes validation.

## 3. Site shell, theming, and static pages

- [x] 3.1 Build `BaseLayout.astro` with head metadata helpers in `src/lib/seo.ts`, base-aware URL helper `src/lib/paths.ts`, skip link, and pre-paint theme script; verify unit tests cover `withBase` for root and subpath and the built HTML contains correct canonical/title output.
- [x] 3.2 Build shared `Header` and `Footer` with product name, navigation to Explore/Categories/About, platform selector trigger slot, selected-platform indicator slot, and theme toggle; verify navigation works from every page and keyboard focus is visible.
- [x] 3.3 Implement the dark-first/light theme toggle with localStorage persistence and `prefers-reduced-motion` respectful styling; verify toggling persists across reload and the first visit renders dark.
- [x] 3.4 Create `/about` and `/404` pages with required product/philosophy/tagline content and base-aware recovery links, plus `/categories` index page; verify pages generate statically and the 404 wording makes no automatic system-prompt claims.
- [x] 3.5 Create `/categories/[slug].astro` static category listing pages showing only that category's behaviour cards and links; verify each of the 12 category URLs generates and shows only its behaviours.

## 4. Platform selection and local persistence

- [x] 4.1 Implement `src/lib/platform-store.ts` for reading, writing, clearing, and subscribing to the selected platform/other/unsure preference in localStorage; verify unit tests cover persistence, change notification, clearing, and corrupted-value fallback to no selection.
- [x] 4.2 Build the React platform selector island with searchable catalog list grouped by platform type, plus "Other" and "Not sure" options, change and clear actions, and accessible labels/focus handling; verify selecting, changing, clearing, and searching all update the active indicator and persisted value.
- [x] 4.3 Wire the selected-platform indicator into the header and homepage and ensure browsing, search, categories, and detail pages remain fully usable with no selection, with "Other", or with "Not sure"; verify each state by manual browser check and confirm no redirects or blocking UI appear.

## 5. Discovery: home/explore, search, filters

- [x] 5.1 Implement the serializable behaviour index builder and shared `BehaviourCard` component showing name, description, category, tags, supported platforms, difficulty/audience when present, featured indicator, and compatibility state for the selected platform; verify card rendering for a fully populated behaviour and for one with optional fields omitted.
- [x] 5.2 Build the homepage `/` with search, platform indicator, featured behaviours, category cards, popular behaviours, and recently added behaviours, driven by content metadata and omitting/showing empty states for empty sections; verify the homepage renders discovery-first content and category cards link to category pages.
- [x] 5.3 Build the React explorer island with case-insensitive search over name/description/tags/category, category filtering, combined search + category filtering, empty state with clear/reset controls, and optional "compatible with selected platform" toggle; verify unit tests cover matching, combined filters, platform compatibility filtering, and reset behavior.
- [x] 5.4 Ensure category cards and behaviour cards navigate using base-aware URLs on both `/` and category pages; verify in a subpath build that all card links resolve with the base path and open the correct detail/category page.

## 6. Behaviour detail, prompt preview, copy, and installation guidance

- [x] 6.1 Create `/behaviours/[slug].astro` with `getStaticPaths()` and render name, description, what this AI will do, key capabilities, example use cases, supported platforms, category/tag links, prompt preview, copy button, and installation guidance; verify every seed behaviour has a working static detail page and category links use base-aware paths.
- [x] 6.2 Build the readable prompt preview and platform variation resolution: show the universal Markdown prompt in a selectable scrollable panel, switch to a platform-specific variation only when the active platform has one, and expose the same raw text used for copy; verify preview text equals copied text for both universal and variation cases.
- [x] 6.3 Build the one-click `CopyButton` React island using the clipboard API with accessible success feedback (`aria-live`) and failure feedback that leaves the prompt selectable; verify success, failure (clipboard unavailable), and variation-labelled copy states.
- [x] 6.4 Build installation guidance that reads the selected platform's instruction methods/verification status/guidance, shows generic guidance plus a non-blocking platform prompt when none is selected, shows an explicit "not documented yet" notice for unknown/pending platforms, and never claims automatic system-prompt changes; verify all three states and audit all user-facing copy for prohibited claims (including copy confirmation).
- [x] 6.5 Generate per-behaviour SEO metadata (unique title, meta description, canonical URL, Open Graph) using the configured site URL and base path; verify built detail HTML for multiple behaviours contains distinct metadata and subpath builds keep canonical URLs correct.

## 7. Static deployment and build validation

- [x] 7.1 Create `.github/workflows/deploy.yml` triggered on push to `main` and `workflow_dispatch`, with Pages permissions, concurrency, Node setup, `npm ci`, validation/build steps, `actions/configure-pages`, artifact upload of `dist`, and deploy job; verify workflow YAML syntax and that local equivalents of every step pass.
- [x] 7.2 Ensure the deployment build reads the Pages base path/site URL and fails on content validation or build errors so failed builds never deploy; verify a deliberately invalid content entry causes `npm run validate`/build to fail and an invalid-build run is not deployed.
- [x] 7.3 Verify GitHub Pages output compatibility: `dist/404.html` exists, `_astro` assets are present with `.nojekyll`, and running `npm run build` with a subpath base produces no root-relative links bypassing the base; add an automated check script/test for these invariants.

## 8. Integration verification

- [x] 8.1 Run the full automated suite (`npm run check`, `npm run test`, `npm run validate`, `npm run build` at root and subpath base) and confirm all pass, including tests for schemas, filters, store, paths, SEO, and deployment output invariants.
- [x] 8.2 Perform browser verification across desktop and mobile viewports: select/clear platforms (including Other/Not sure), search and filter combinations, open category and detail pages, copy prompts, inspect installation guidance states, toggle theme, navigate by keyboard only, and confirm no horizontal overflow and accessible focus/labels.
- [x] 8.3 Confirm MVP boundary: grep/audit for accounts, auth, backend APIs, database, analytics, submissions, ratings, subscriptions, and prompt generation — verify none are present, and confirm static content pages ship without unnecessary client JavaScript.

## Workflow follow-up

- Archive the change after review and approval, then verify the archived specs under `openspec/specs/`.
