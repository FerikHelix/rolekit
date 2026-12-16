# Proposal

## Why

People want their AI chatbots to behave in useful, specific ways — a trading consultant, a coding mentor, a music recommender — but they should not need to understand prompt engineering to get there. Today those instructions are scattered, inconsistent, and tied to one chatbot's setup. **RoleKit** gives users a curated, searchable catalog of ready-made AI behaviours with one-click copy and platform-aware installation guidance.

## What Changes

- Create a new static website, **RoleKit**, built with Astro, TypeScript, Tailwind CSS, original shadcn/ui, and selective React islands.
- Add a data-driven **platform catalog** covering the 28 initial AI applications (general assistants, research, multi-model, companions, coding, local chat), with accurate platform types, instruction methods, verification status, and optional locally remembered platform selection.
- Add **prompt/behaviour content** managed via Astro Content Collections with a validated schema, categories data, and a seed set of universal, platform-independent prompt behaviours across the initial categories.
- Add **discovery**: homepage/explore with search, category filtering, featured/popular/recent sections, category listing pages, and behaviour cards.
- Add **behaviour detail pages** with shareable SEO-friendly URLs, readable prompt preview, one-click copy with feedback, and platform-specific installation guidance that never claims copying changes a system prompt automatically.
- Add **site experience**: dark-first Linear/Raycast-inspired design, light/dark themes, responsive layout, accessibility, About page, and clear navigation.
- Add **static deployment** to GitHub Pages via GitHub Actions, honoring configurable base paths.
- Explicitly out of scope for the MVP: accounts, authentication, databases, backend APIs, AI generation, community submissions, ratings/reviews, cloud sync, subscriptions, advanced personalization.

## Capabilities

### New Capabilities

- `platform-catalog`: Data-driven catalog of AI platforms, platform types, instruction methods, verification status, and locally persisted platform selection without gating library access.
- `behaviour-content`: Content-collection schema and data model for behaviours, categories, prompt bodies, compatibility metadata, and platform-independent installation guidance.
- `behaviour-discovery`: Homepage/explore, search, category browsing, filtering, featured/recent/popular surfacing, and category listing pages.
- `behaviour-detail`: Shareable behaviour detail pages, readable prompt preview, copy-to-clipboard interaction, platform-specific installation guidance, and SEO metadata.
- `site-experience`: Shared site shell, dark/light theming, responsive and accessible UX, About page, and static route structure.
- `static-deployment`: Static Astro output and GitHub Pages deployment workflow with base-path support.

### Modified Capabilities

None — this is a greenfield project with no existing specs.

## Impact

- New Astro project structure under `src/` (pages, layouts, components, content, data, lib) and `public/`.
- New dependencies: Astro, TypeScript, Tailwind CSS, React integration, original shadcn/ui primitives, and minimal icon/copy utilities.
- New GitHub Actions workflow for build and GitHub Pages deployment; no backend infrastructure or runtime services.
- Static routing and generated assets must work under a non-root GitHub Pages base path.
