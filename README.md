# RoleKit

RoleKit is a static library of ready-made AI behaviours. You can search by what you want the AI to do, browse categories, preview and copy a prompt, and follow platform-aware guidance to set it up manually in your chosen AI app.

Live: https://ferikhelix.github.io/rolekit/

## What is included

- 12 categories with seed behaviours, including an SMC Trading Consultant, Gaming Guide, Music Recommender, Programming Mentor, and Research Assistant.
- A catalog of 28 AI platforms: 14 general assistants, 3 search/research tools, 1 multi-model platform, 2 companions, 4 coding assistants, and 4 local chat interfaces. Ollama is intentionally omitted because it is a model runtime, not a chatbot application.
- Search over names, descriptions, tags, and categories; category filtering; combined filters; and an optional compatibility filter for a selected platform.
- Behaviour detail pages with a selectable prompt preview, one-click copy with success and failure feedback, optional platform-specific prompt variations, and installation guidance.
- Dark-first theme with a persistent light mode. Platform selection is stored in `localStorage`, is optional, and never blocks browsing.
- Static output only. There is no backend, database, authentication, analytics, community submission, ratings, subscriptions, or prompt generation.

Platform configuration data is deliberately honest: entries stay at `pending` verification with an `unknown` instruction method until checked against official documentation, and show a "not documented yet" notice. Copying a prompt never claims to change a chatbot's system prompt or settings automatically.

## Stack

- Astro 7 with static output
- TypeScript in strict mode
- Tailwind CSS v4
- Original shadcn/ui primitives (`Button`, `Card`, `Badge`, `Input`, `Dialog`)
- React islands for dark mode-independent interactivity: platform selection, explorer, prompt detail controls, and installation guidance
- Vitest with jsdom and Testing Library

## Requirements

- Node.js 24 (or any version `>=22.23.4`, as required by Astro 7)
- npm

## Local development

```bash
npm install
npm run dev
```

The dev server prints its local URL, by default `http://localhost:4321/`.

```bash
npm run build
npm run preview
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Astro development server. |
| `npm run build` | Build the static site into `dist/`. |
| `npm run preview` | Preview the production build locally. |
| `npm run check` | Run Astro and TypeScript diagnostics. |
| `npm run validate` | Type-check and validate all behaviour content entries. |
| `npm run test` | Run the Vitest suite once. |
| `npm run check:dist` | Verify GitHub Pages output: `404.html`, `.nojekyll`, `_astro`, and base-path-safe links and canonicals. Requires a prior build. |

Run `npm run check:dist` with the same `BASE_PATH` used for the build.

## Environment variables

Both values are read at build time by `astro.config.mjs`.

| Variable | Default | Description |
| --- | --- | --- |
| `SITE_URL` | `http://localhost:4321` | Site origin used for canonical URLs and Open Graph metadata. |
| `BASE_PATH` | `/` | Deployment base path. Normalized to always start and end with `/`. |

Examples:

```bash
# Root deployment
SITE_URL=https://rolekit.example.com BASE_PATH=/ npm run build
BASE_PATH=/ npm run check:dist

# GitHub Pages subpath deployment
SITE_URL=https://ferikhelix.github.io BASE_PATH=/rolekit/ npm run build
BASE_PATH=/rolekit/ npm run check:dist
```

## Content

- Behaviours are Markdown files in `src/content/prompts/<category>/<slug>.md`. The filename becomes the URL slug, the `category` frontmatter field must match a category in `src/data/categories.ts`, and the Markdown body is the universal prompt.
- Categories live in `src/data/categories.ts`.
- Platforms live in `src/data/platforms.ts`. Keep unverified configuration details as `pending`/`unknown` and document them in `docs/content.md`.
- Platform-specific prompt variations are optional and stored on the behaviour entry under `variations`.

See [`docs/content.md`](docs/content.md) for the complete field reference, validation rules, and authoring rules.

## Deployment

The workflow at `.github/workflows/deploy.yml` runs on pushes to `main` and on `workflow_dispatch`:

1. Installs dependencies with `npm ci`.
2. Runs `npm run validate` and `npm run test`.
3. Configures GitHub Pages and builds with `SITE_URL` and `BASE_PATH` derived from the repository's Pages settings.
4. Runs `npm run check:dist`, uploads `dist/` as the Pages artifact, and deploys in a separate job.

The workflow uses the `pages` concurrency group and Pages permissions. A validation, test, or build failure stops before upload, so broken content is never published. Set **Settings → Pages → Build and deployment → Source** to **GitHub Actions** for the repository.

## Project structure

```text
src/
  components/astro/     Header and Footer
  components/react/     React islands and shared cards
  components/ui/        shadcn/ui primitives
  content/prompts/      Markdown behaviour entries
  data/                 Platform and category catalogs
  layouts/              BaseLayout.astro
  lib/                  Content, schema, paths, SEO, filter, store, and theme helpers
  pages/                Home, categories, behaviours, about, and 404 routes
  styles/global.css     Tailwind v4 tokens and dark/light variables
public/                 favicon.svg and .nojekyll
scripts/                Content validation and built-output checks
tests/                  Vitest test suite
docs/content.md         Content authoring guide
openspec/specs/         Current behavior specifications
```
