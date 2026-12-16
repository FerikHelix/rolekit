import { getCategoryName } from '@/data/categories';
import { getPlatformName } from '@/data/platforms';
import { withBase } from '@/lib/paths';
import {
  ContentValidationError,
  parsePromptFrontmatter,
  type Difficulty,
  type PromptFrontmatter,
  type PromptVariation,
} from '@/lib/schema';
import type { PlatformSelection } from '@/lib/types';

export interface Behaviour {
  slug: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  platforms: 'universal' | string[];
  compatibility: PromptFrontmatter['compatibility'];
  difficulty?: Difficulty;
  audience?: string;
  featured: boolean;
  popular: boolean;
  addedAt: string;
  version: string;
  whatItDoes: string[];
  capabilities: string[];
  useCases: string[];
  installationNotes?: string;
  variations: PromptVariation[];
  prompt: string;
  sourceId: string;
  sourceFilePath?: string;
}

export interface RawBehaviourEntry {
  id: string;
  body?: string;
  data: unknown;
  filePath?: string;
}

export interface BehaviourIndexItem {
  slug: string;
  title: string;
  description: string;
  categorySlug: string;
  categoryName: string;
  tags: string[];
  universal: boolean;
  supportedPlatformIds: string[];
  supportedPlatformNames: string[];
  difficulty: Difficulty | null;
  audience: string | null;
  featured: boolean;
  popular: boolean;
  addedAt: string;
  version: string;
  compatibilityMode: 'universal' | 'platform-specific';
  compatibilityNotes: string | null;
  href: string;
}

/** Derive the stable slug from an entry id such as "trading/smc-trading-consultant". */
export function slugFromEntryId(id: string): string {
  const parts = id.split('/').filter(Boolean);
  const filename = parts[parts.length - 1] ?? '';
  return filename.replace(/\.mdx?$/i, '');
}

/** Fail with an actionable error when two entries resolve to the same slug. */
export function assertUniqueSlugs(entries: Array<{ id: string; filePath?: string }>): void {
  const seen = new Map<string, string>();
  for (const entry of entries) {
    const slug = slugFromEntryId(entry.id);
    if (!slug) {
      throw new ContentValidationError(`Invalid behaviour entry "${entry.id}": could not derive a slug from the file name.`);
    }
    const previous = seen.get(slug);
    if (previous) {
      throw new ContentValidationError(
        `Duplicate behaviour slug "${slug}" found in "${previous}" and "${entry.id}". Rename one file so every behaviour has a unique slug.`,
      );
    }
    seen.set(slug, entry.id);
  }
}

/**
 * Validate raw content entries (frontmatter, category, platform ids, duplicate slugs, non-empty prompt body)
 * and return normalized behaviours sorted by most recently added first.
 */
export function validateBehaviourEntries(entries: RawBehaviourEntry[]): Behaviour[] {
  assertUniqueSlugs(entries.map((entry) => ({ id: entry.id, filePath: entry.filePath })));

  const behaviours: Behaviour[] = entries.map((entry) => {
    const slug = slugFromEntryId(entry.id);
    const data = parsePromptFrontmatter(entry.data, entry.id);
    const prompt = (entry.body ?? '').trim();
    if (!prompt) {
      throw new ContentValidationError(
        `Invalid behaviour entry "${entry.id}": prompt body is empty. Add the prompt text as the Markdown body of the file.`,
      );
    }
    return {
      slug,
      title: data.title,
      description: data.description,
      category: data.category,
      tags: data.tags,
      platforms: data.platforms,
      compatibility: data.compatibility,
      difficulty: data.difficulty,
      audience: data.audience,
      featured: data.featured,
      popular: data.popular,
      addedAt: data.addedAt,
      version: data.version,
      whatItDoes: data.whatItDoes,
      capabilities: data.capabilities,
      useCases: data.useCases,
      installationNotes: data.installationNotes,
      variations: data.variations ?? [],
      prompt,
      sourceId: entry.id,
      sourceFilePath: entry.filePath,
    };
  });

  return sortBehaviours(behaviours);
}

export function sortBehaviours(behaviours: Behaviour[]): Behaviour[] {
  return [...behaviours].sort((a, b) => {
    const dateOrder = b.addedAt.localeCompare(a.addedAt);
    return dateOrder !== 0 ? dateOrder : a.title.localeCompare(b.title);
  });
}

export function toBehaviourIndex(behaviours: Behaviour[], base?: string): BehaviourIndexItem[] {
  return behaviours.map((behaviour) => {
    const universal = behaviour.platforms === 'universal';
    const supportedPlatformIds = universal ? [] : [...behaviour.platforms];
    return {
      slug: behaviour.slug,
      title: behaviour.title,
      description: behaviour.description,
      categorySlug: behaviour.category,
      categoryName: getCategoryName(behaviour.category),
      tags: [...behaviour.tags],
      universal,
      supportedPlatformIds,
      supportedPlatformNames: supportedPlatformIds.map(getPlatformName),
      difficulty: behaviour.difficulty ?? null,
      audience: behaviour.audience ?? null,
      featured: behaviour.featured,
      popular: behaviour.popular,
      addedAt: behaviour.addedAt,
      version: behaviour.version,
      compatibilityMode: behaviour.compatibility.mode,
      compatibilityNotes: behaviour.compatibility.notes ?? null,
      href: withBase(`/behaviours/${behaviour.slug}/`, base),
    };
  });
}

/** Resolve the active prompt for a platform selection, preferring a matching variation when one exists. */
export function resolveActivePrompt(
  behaviour: Pick<Behaviour, 'prompt' | 'variations'>,
  selection: PlatformSelection | null,
): { text: string; kind: 'universal' | 'variation'; label: string; variationPlatformId?: string } {
  if (selection?.kind === 'platform') {
    const variation = behaviour.variations.find((item) => item.platform === selection.platformId);
    if (variation) {
      return {
        text: variation.prompt,
        kind: 'variation',
        label: variation.label,
        variationPlatformId: variation.platform,
      };
    }
  }
  return { text: behaviour.prompt, kind: 'universal', label: 'Universal prompt' };
}
