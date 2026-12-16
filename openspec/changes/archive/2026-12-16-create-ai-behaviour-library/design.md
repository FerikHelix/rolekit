# Design

## Context

The repository currently contains only OpenSpec files and agent skills — there is no application code, `package.json`, or build configuration yet. This change bootstraps the site from scratch. Product motivation and scope are in `proposal.md`; observable behavior for each capability is in `specs/` (platform-catalog, behaviour-content, behaviour-discovery, behaviour-detail, site-experience, static-deployment).

Fixed stack decisions: Astro, TypeScript, Tailwind CSS, original shadcn/ui, React only for interactive components, Astro Content Collections for prompt content, GitHub Pages hosting, GitHub Actions deployment.

## Goals / Non-Goals

**Goals:**
- A static, content-driven site where adding a behaviour or platform is a data/content edit.
- Correct behavior under a GitHub Pages repository base path as well as a root domain.
- Minimal client-side JavaScript; only genuinely interactive surfaces are React islands.
- Accessible, responsive, dark-first UI with light mode.

**Non-Goals:**
- Backend, APIs, database, auth, analytics, or user accounts (all MVP exclusions).
- Prompt generation, community submissions, ratings, subscriptions, cloud sync.
- Verifying live configuration details for every platform — unknown details stay explicitly marked pending verification.

## Decisions

### 1. Project scaffold: Astro + Tailwind v4 + React integration, original shadcn/ui
- Create `package.json` with `astro`, `@astrojs/react`, `@astrojs/tailwind` (or Tailwind v4 via `@tailwindcss/vite` depending on the Astro version installed at implementation time), `react`, `react-dom`, `tailwindcss`, and shadcn/ui dependencies (`class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, and Radix primitives only for components actually used).
- Use the original shadcn/ui components (copied into `src/components/ui/`) configured with the project's dark-first token palette; do not pull a third-party component kit.
- `astro.config.mjs` sets `site` from `SITE_URL` env or config default and `base` from `BASE_PATH` env (default `/`), and `output: 'static'` (default).
- **Alternatives considered**: a docs/content framework or Next.js — rejected per fixed stack; a prebuilt library template — rejected to keep dependencies minimal and match the design direction.

### 2. Directory layout
```
astro.config.mjs, tsconfig.json, components.json
public/
  favicon.svg, .nojekyll
src/
  content.config.ts                 # content collection + Zod schemas
  content/
    prompts/
      trading/ gaming/ music/ programming/ learning/ research/
      productivity/ writing/ creative/ business/ lifestyle/ general/
      <slug>.md
  data/
    platforms.ts                    # typed platform catalog
    categories.ts                   # typed category catalog
  lib/
    types.ts                        # shared platform types, instruction methods, verification
    content.ts                      # getBehaviours, getCategories, lookup/validation helpers
    platform-store.ts               # localStorage read/write + change event
    paths.ts                        # withBase() helper for base-aware URLs
    seo.ts                          # title/description/canonical/OG builders
    cn.ts                           # shadcn class merge helper
  components/
    ui/                             # original shadcn/ui primitives
    astro/                          # Header, Footer, BehaviourCard, CategoryCard, PromptPreview...
    react/                          # interactive islands (see below)
  layouts/
    BaseLayout.astro
  pages/
    index.astro
    behaviours/[slug].astro
    categories/index.astro
    categories/[slug].astro
    about.astro
    404.astro
  styles/global.css
.github/workflows/deploy.yml
```

### 3. Content Collections schema (`src/content.config.ts`)
Use Astro's Content Collections with the `glob` loader over `src/content/prompts/**/*.md` and a Zod schema encoded in the collection definition so invalid entries fail `astro build` (and `astro check`/sync).

Frontmatter fields:

| Field | Type | Required | Notes |
|---|---|---|---|
| `title` | string | yes | display name |
| `description` | string | yes | short summary, used in cards/meta |
| `category` | enum of category slugs | yes | must match `src/data/categories.ts` |
| `tags` | string[] | yes (may be empty) | searchable |
| `platforms` | string[] or `'universal'` | yes | validated against platform ids |
| `compatibility` | `{ mode: 'universal' }` or `{ mode: 'platform-specific', notes?: string }` | yes | explains variation needs |
| `difficulty` | enum (`beginner`,`intermediate`,`advanced`) optional | no | shown when present |
| `audience` | string | no | shown when present |
| `featured` | boolean | default false | homepage section / badge |
| `popular` | boolean | default false | editorial homepage section |
| `addedAt` | date string | yes | drives "recently added" ordering |
| `version` | string | yes | prompt version, e.g. `1.0.0` |
| `whatItDoes` | string[] | yes | bullet points |
| `capabilities` | string[] | yes | key capabilities |
| `useCases` | string[] | yes | example use cases |
| `installationNotes` | string | no | behaviour-specific note shown alongside platform guidance |
| `variations` | array of `{ platform: platformId, label: string, prompt: string }` | no | genuinely necessary platform-specific prompt variants |

The Markdown body is the universal prompt. `id`/slug comes from the file path (folder = category grouping, filename = slug). Uniqueness of slugs is checked in `src/lib/content.ts` and fails the build on duplicates. Zod `superRefine` (or post-parse validation in `content.ts`) validates category slugs and platform ids against the data catalogs, since those live outside the collection schema.

Categories live in `src/data/categories.ts` as typed entries `{ slug, name, description, icon }`. Platforms live in `src/data/platforms.ts`.

### 4. Platform catalog model (`src/data/platforms.ts`)
```ts
type PlatformType =
  | 'general-assistant' | 'search-research' | 'multi-model'
  | 'companion-roleplay' | 'coding-assistant' | 'local-chat';

type InstructionMethod =
  | 'custom-instructions' | 'project-instructions'
  | 'custom-bots-assistants' | 'personalised-configuration'
  | 'first-message-instructions' | 'unknown';

type VerificationStatus = 'verified' | 'pending' | 'unknown';

interface Platform {
  id: string; name: string; provider: string; website: string;
  type: PlatformType;
  group: string;                 // display group label for selection UI
  instructionMethods: InstructionMethod[];
  installationGuidance: string;  // plain-language manual steps or explanation
  documentationUrl?: string;
  verificationStatus: VerificationStatus;
}
```
- All 28 platforms are declared with accurate `type` and group. Ollama is intentionally omitted (runtime, not a chatbot app).
- Since current configuration details are not verified in this proposal, entries default to `verificationStatus: 'pending'` or `'unknown'` with `instructionMethods: ['unknown']` where no method is confirmed; guidance for unverified platforms is generic manual text plus a "not documented yet" notice. Verified values are added only from actual documentation later.
- "Other" and "Not sure" are selection options of type `{ kind: 'other' | 'unsure' }`, not catalog platforms, stored in the same local preference slot.

### 5. Platform selection & theme state: tiny localStorage module, no state library
- `src/lib/platform-store.ts` stores the selection under a namespaced key (e.g. `rolekit:platform`) and dispatches a custom window event on change. React islands subscribe via `useSyncExternalStore`; Astro header indicator can use a small client script reading the same store.
- The store returns `null` when no selection exists, so all pages render fully without a selection. UI never redirects or blocks based on platform state.
- Platform selection is an interactive island (searchable combobox/dialog built from shadcn/ui `Dialog`/`Command` or a simple input + list). It is reachable from the header and homepage.
- Theme: class-based `dark` on `<html>`, dark by default, light toggle persisted under a second key; a tiny inline head script applies the saved theme before paint to avoid flash.

### 6. Discovery architecture
- Build-time: `getCollection('prompts')` plus data lookups produce a serializable behaviour index (`slug, title, description, category, tags, platforms, difficulty, audience, featured, popular, addedAt`).
- `/` and `/categories/[slug]` are Astro pages. Static sections (featured, category cards, recently added) render at build time; the interactive search/filter explorer is a single React island receiving the serialized index as props. The island handles query, category multi/single filter, platform-compatible toggle, and combined filtering; results are computed in memory (small catalog). An empty state with reset controls is part of the island.
- Category index `/categories` is purely static Astro.
- Behaviour cards are a shared presentational component used by static sections; the explorer renders the same visual card shape in React. To avoid duplicated markup, the card can live in React and be used by Astro via a client-less (SSR) render for static lists, or keep a shared Tailwind class recipe and two thin templates. Prefer one React card component rendered server-side for static lists and hydrated inside the explorer island; no `client:only` needed.

### 7. Detail page, prompt preview, copy, installation guidance
- `/behaviours/[slug].astro` uses `getStaticPaths()` over the collection and renders static content with `BaseLayout` SEO metadata.
- Prompt preview: render the Markdown body to safe HTML (Astro's `<Content />` or a markdown renderer) inside a bordered, scrollable, selectable panel. The copy action uses the raw Markdown/plain prompt text (not HTML). If a platform variation applies to the active selected platform, the preview/copy switches to that variation and labels it; otherwise universal.
- Copy button is a React island (`CopyButton`) receiving the universal prompt and variations; it resolves the active platform from the store, calls `navigator.clipboard.writeText`, shows "Copied" feedback with `aria-live`, and on failure shows an error and leaves the text selectable.
- Installation guidance is a React island (`InstallationGuide`) or a server-rendered block enhanced by the store: reads selected platform → renders that platform's methods, guidance, verification status, documentation link; when none selected → generic guidance + "Choose your AI" trigger; when unknown/pending → explicit "not documented yet" notice + generic steps. `installationNotes` from the behaviour is appended when present.
- All wording avoids claiming automatic system-prompt changes.

### 8. Site shell, styling, accessibility
- `BaseLayout.astro` includes head metadata, theme script, skip link, `Header` (logo/name, Explore, Categories, About, platform selector trigger, active platform indicator, theme toggle), slot, `Footer`.
- Tailwind theme tokens defined in `global.css` for dark/light via CSS variables (`--background`, `--foreground`, `--card`, `--border`, `--accent`, `--muted`, etc.) aligned with shadcn/ui conventions. Single restrained accent.
- Use semantic landmarks, focus-visible rings, labelled controls, `prefers-reduced-motion` handling, responsive grid breakpoints.
- Static routes are generated into directories with `trailingSlash` behavior chosen consistently (set `trailingSlash: 'always'` or GitHub Pages-friendly output) so deep links work on Pages.

### 9. Base-path correctness
- Configure `site` and `base` in `astro.config.mjs` from env (`SITE_URL`, `BASE_PATH`) with safe defaults for local dev.
- Use a `withBase(path)` helper for all hand-written internal links/assets/API routes, or Astro's URL helpers; verify no root-relative `/...` links bypass `base`.
- Build and smoke-test both `BASE_PATH=/` and a subpath (e.g. `/rolekit/`).

### 10. Deployment and verification
- `.github/workflows/deploy.yml`: triggers on push to `main` and `workflow_dispatch`; permissions `contents: read`, `pages: write`, `id-token: write`; `concurrency` group `pages`; steps: checkout, setup Node (LTS with npm cache), `npm ci`, `npm run validate` (content/type check), `npm run build` with `SITE_URL`/`BASE_PATH` from repo settings (`actions/configure-pages` can derive base path), `actions/upload-pages-artifact` uploading `dist`, `actions/deploy-pages`.
- `public/.nojekyll` ensures `_astro` assets are served. Astro's `404.astro` emits `dist/404.html`.
- Verification strategy:
  - `astro check` / TypeScript checks and content schema validation in CI.
  - Build twice (root base and subpath base) and assert generated HTML links/assets contain the base path and that `404.html`, detail pages, and category pages exist.
  - Automated tests where practical (Vitest) for pure logic: filtering/search, platform lookup, compatibility resolution, path helper, schema rejection of unknown platform/category.
  - Manual/browser checks: keyboard navigation, dark/light persistence, platform selection persistence and clearing, copy success/failure, empty states, unknown-platform guidance wording, responsive viewports.

## Risks / Trade-offs

- **Platform configuration data accuracy** → Initial entries stay `pending`/`unknown` with generic guidance; add verified details later from documentation only. This satisfies the spec's honesty requirement without researching all platforms now.
- **Base path regressions** → Centralize URL construction in `paths.ts` and add a build/test check for subpath builds; CI builds with the Pages base path.
- **Duplicate card markup between Astro and React** → Use a single React card component rendered server-side in static sections and within the hydrated explorer; verify no unnecessary hydration on static pages.
- **shadcn/ui setup drift with Astro** → Copy only the primitives actually used (button, card, badge, input, dialog/command if needed) and keep Tailwind token mapping simple; avoid pulling Radix components that aren't needed.
- **Clipboard API availability** → Provide failure feedback and selectable prompt text fallback; `navigator.clipboard` requires secure context, which GitHub Pages provides.
- **Initial seed content effort** → 12+ categories need at least one prompt each; author concise, genuinely useful prompts and validate via schema build; content can grow without code changes after launch.
- **Client JS weight** → Keep islands scoped: platform selector, explorer/filtering, copy/installation interactivity, theme toggle; static content pages ship no interactive JS beyond shared header controls.

## Migration Plan

Greenfield: no existing data or users to migrate. Rollback is reverting the change; deployment can be disabled by reverting the workflow or not enabling GitHub Pages. Seed content and platform entries are ordinary files in git.

## Open Questions

- Exact verified instruction methods and step-by-step configuration guidance for each of the 28 platforms — deferrable; represented as pending/unknown until verified against official documentation.
- Final accent color and typography selection — implementation-level visual choice within the stated design direction; does not affect specs or tasks.
