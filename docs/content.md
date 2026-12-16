# Adding content to RoleKit

RoleKit is content-driven: you can add a behaviour or update the platform catalog by editing data and Markdown files, without changing UI components. Run `npm run validate`, `npm run test`, and `npm run build` after any content change.

## Adding a behaviour

1. Choose an existing category slug from `src/data/categories.ts` (for example `trading`, `gaming`, `music`, `programming`, `learning`, `research`, `productivity`, `writing`, `creative`, `business`, `lifestyle`, or `general`).
2. Create a Markdown file at `src/content/prompts/<category>/<slug>.md`.
   - The **file name** (without `.md`) becomes the behaviour's URL slug: `/behaviours/<slug>/`.
   - Slugs must be **globally unique** across all folders. The build fails if two files resolve to the same slug.
   - The folder is only for organisation; the frontmatter `category` field is what places the behaviour in a category and must match a defined category slug.
3. Add YAML frontmatter and a Markdown prompt body. The body is the **universal prompt** shown in the preview and copied to the clipboard.

### Frontmatter fields

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `title` | string | yes | Display name shown on cards and detail pages. |
| `description` | string | yes | Short summary used on cards and in meta descriptions. |
| `category` | string | yes | Must match a slug in `src/data/categories.ts`. Unknown slugs fail validation. |
| `tags` | string[] | yes | Searchable tags. May be an empty list. |
| `platforms` | `"universal"` or string[] | yes | Either `"universal"` or a non-empty list of platform ids from `src/data/platforms.ts`. Unknown ids fail validation. |
| `compatibility` | object | yes | `{ mode: "universal" }` or `{ mode: "platform-specific", notes?: "..." }`. |
| `difficulty` | `beginner` \| `intermediate` \| `advanced` | no | Shown on the card only when provided. |
| `audience` | string | no | Intended audience, shown on the card only when provided. |
| `featured` | boolean | no | Defaults to `false`. Drives the homepage Featured section and badge. |
| `popular` | boolean | no | Defaults to `false`. Editorial flag for the Popular section; no analytics are involved. |
| `addedAt` | string | yes | `YYYY-MM-DD` date string. Drives "Recently added" ordering. |
| `version` | string | yes | Prompt version, for example `1.0.0`. |
| `whatItDoes` | string[] | yes | At least one plain-language bullet for the detail page. |
| `capabilities` | string[] | yes | At least one key capability. |
| `useCases` | string[] | yes | At least one example use case. |
| `installationNotes` | string | no | Behaviour-specific manual note shown alongside platform guidance. |
| `variations` | array | no | Optional entries of `{ platform, label, prompt }`. `platform` must be a catalog platform id (not `"universal"`). |

### Universal prompts by default

Prompts must be platform-independent by default: write one universal Markdown body that works in any AI chat. Add a `variations` entry only when a behaviour genuinely needs a different prompt for a specific platform (for example, a coding assistant that needs a file-oriented checklist). A variation stores the platform id, a human-readable label, and the replacement prompt text; do not duplicate the whole behaviour entry for another platform.

### Copy and wording rules

- Write the prompt body as readable Markdown; it is displayed and copied as plain text with its structure preserved.
- Installation notes and prompts must never claim or imply that copying a prompt automatically changes a chatbot's system prompt or configuration. Users configure prompts manually.
- Do not invent platform limitations or configuration steps.

### Validation

`npm run validate` (and `astro build` via Astro content collections) rejects:

- missing required fields
- unknown category slugs
- unknown platform ids
- duplicate slugs
- empty prompt bodies
- malformed `addedAt` dates

Errors identify the entry id and field, for example:

```text
Content validation failed: Invalid behaviour entry "misc/example": category: Unknown category "cooking". Add it to src/data/categories.ts and use one of the defined slugs.
```

### Example entry

Create `src/content/prompts/productivity/meeting-prep-coach.md`:

```markdown
---
title: "Meeting Prep Coach"
description: "Turns a calendar invite and rough notes into a short, useful meeting brief."
category: "productivity"
tags:
  - "meetings"
  - "planning"
platforms: "universal"
compatibility:
  mode: "universal"
difficulty: "beginner"
featured: false
popular: false
addedAt: "2026-12-15"
version: "1.0.0"
whatItDoes:
  - "Summarises the purpose and desired outcome of a meeting."
capabilities:
  - "Agenda and question preparation"
useCases:
  - "Preparing for a project kickoff."
installationNotes: "Copy this prompt manually into your AI chat; RoleKit does not change your calendar or AI settings."
---

# Role: Meeting Prep Coach

Help me prepare for a meeting. Ask for the attendees, goal, and my rough notes, then produce a one-page brief with an agenda, key questions, and a follow-up list.
```

Run `npm run validate` to confirm it is accepted. The behaviour then appears automatically on discovery pages, in search, and at `/behaviours/meeting-prep-coach/` on the next build.

## Adding or updating a platform

Platforms live in `src/data/platforms.ts` as typed entries (`Platform` in `src/lib/types.ts`). Each entry needs:

- `id` (stable kebab-case identifier used in behaviour `platforms` and `variations`), `name`, `provider`, `website`, `type`, and `documentationUrl`
- `instructionMethods` from the conceptual set in `src/lib/types.ts`
- `installationGuidance` in plain language
- `verificationStatus` (`verified`, `pending`, or `unknown`)

`group` is derived from the platform `type` using `PLATFORM_TYPE_GROUPS`, and the selection UI groups platforms by that type automatically. Add the entry inside `PLATFORMS`; the rest of the site (selector, compatibility, guidance) picks it up without UI changes. Runtimes such as Ollama are not chatbot applications and stay out of the catalog.

### Verification honesty rule

**Never present unverified configuration details as confirmed.**

- Until you have checked a platform's current official documentation, keep `verificationStatus` as `pending` or `unknown` and include `unknown` in `instructionMethods`.
- Use the `platform({...})` helper default pending guidance, or write equally generic manual guidance; do not invent menu names or steps.
- Only set `verificationStatus: "verified"` and specific `instructionMethods` after verifying them against the official documentation (keep the documentation URL along with the entry).
- Unverified platforms display a clear "not documented yet" notice in the installation guidance UI.
