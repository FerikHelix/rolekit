import { describe, expect, it } from 'vitest';
import { DEFAULT_FILTER_STATE, filterBehaviours, isFilterActive } from '@/lib/filter';
import type { BehaviourIndexItem } from '@/lib/content';

function item(overrides: Partial<BehaviourIndexItem> & Pick<BehaviourIndexItem, 'slug' | 'title'>): BehaviourIndexItem {
  return {
    description: 'Default description.',
    categorySlug: 'general',
    categoryName: 'General Assistants',
    tags: [],
    universal: true,
    supportedPlatformIds: [],
    supportedPlatformNames: [],
    difficulty: null,
    audience: null,
    featured: false,
    popular: false,
    addedAt: '2026-01-01',
    version: '1.0.0',
    compatibilityMode: 'universal',
    compatibilityNotes: null,
    href: `/behaviours/${overrides.slug}/`,
    ...overrides,
  };
}

const behaviours = [
  item({ slug: 'smc', title: 'SMC Trading Consultant', categorySlug: 'trading', categoryName: 'Trading & Finance', tags: ['market-structure', 'risk'] }),
  item({ slug: 'mentor', title: 'Programming Mentor', categorySlug: 'programming', categoryName: 'Programming & Development', tags: ['code-review', 'debugging'] }),
  item({
    slug: 'cursor-only',
    title: 'Editor Pair',
    categorySlug: 'programming',
    categoryName: 'Programming & Development',
    tags: ['editor'],
    universal: false,
    supportedPlatformIds: ['cursor'],
    supportedPlatformNames: ['Cursor'],
  }),
];

describe('behaviour filtering', () => {
  it('matches search queries case-insensitively across name, description, tags, and category', () => {
    expect(filterBehaviours(behaviours, { ...DEFAULT_FILTER_STATE, query: 'TRADING' }).map((b) => b.slug)).toEqual(['smc']);
    expect(filterBehaviours(behaviours, { ...DEFAULT_FILTER_STATE, query: 'debugging' }).map((b) => b.slug)).toEqual(['mentor']);
    expect(filterBehaviours(behaviours, { ...DEFAULT_FILTER_STATE, query: 'default description' })).toHaveLength(3);
    expect(filterBehaviours(behaviours, { ...DEFAULT_FILTER_STATE, query: 'Programming & Development' }).map((b) => b.slug)).toEqual([
      'mentor',
      'cursor-only',
    ]);
  });

  it('filters by category', () => {
    expect(filterBehaviours(behaviours, { ...DEFAULT_FILTER_STATE, category: 'programming' }).map((b) => b.slug)).toEqual([
      'mentor',
      'cursor-only',
    ]);
  });

  it('combines search and category with AND logic', () => {
    expect(
      filterBehaviours(behaviours, { ...DEFAULT_FILTER_STATE, category: 'programming', query: 'editor' }).map((b) => b.slug),
    ).toEqual(['cursor-only']);
    expect(filterBehaviours(behaviours, { ...DEFAULT_FILTER_STATE, category: 'programming', query: 'trading' })).toEqual([]);
  });

  it('filters by compatibility with the selected platform, keeping universal behaviours', () => {
    expect(
      filterBehaviours(behaviours, { ...DEFAULT_FILTER_STATE, onlyCompatible: true }, 'cursor').map((b) => b.slug),
    ).toEqual(['smc', 'mentor', 'cursor-only']);
    expect(
      filterBehaviours(behaviours, { ...DEFAULT_FILTER_STATE, onlyCompatible: true }, 'claude').map((b) => b.slug),
    ).toEqual(['smc', 'mentor']);
  });

  it('does not filter by compatibility when no catalog platform is selected', () => {
    expect(filterBehaviours(behaviours, { ...DEFAULT_FILTER_STATE, onlyCompatible: true }, null)).toHaveLength(3);
  });

  it('returns all behaviours for the reset/default state and detects active filters', () => {
    expect(filterBehaviours(behaviours, DEFAULT_FILTER_STATE)).toHaveLength(3);
    expect(isFilterActive(DEFAULT_FILTER_STATE)).toBe(false);
    expect(isFilterActive({ ...DEFAULT_FILTER_STATE, query: 'x' })).toBe(true);
    expect(isFilterActive({ ...DEFAULT_FILTER_STATE, category: 'gaming' })).toBe(true);
    expect(isFilterActive({ ...DEFAULT_FILTER_STATE, onlyCompatible: true })).toBe(true);
  });

  it('produces an empty result for unmatched queries so the UI can show the empty state', () => {
    expect(filterBehaviours(behaviours, { ...DEFAULT_FILTER_STATE, query: 'no-such-thing' })).toEqual([]);
  });
});
