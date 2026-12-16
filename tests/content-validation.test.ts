import { describe, expect, it } from 'vitest';
import { validateBehaviourEntries, type RawBehaviourEntry } from '@/lib/content';

function validData(overrides: Record<string, unknown> = {}) {
  return {
    title: 'Test Behaviour',
    description: 'A short description of the test behaviour.',
    category: 'productivity',
    tags: ['focus', 'planning'],
    platforms: 'universal',
    compatibility: { mode: 'universal' },
    addedAt: '2026-01-15',
    version: '1.0.0',
    whatItDoes: ['Helps with one thing.'],
    capabilities: ['Capability one.'],
    useCases: ['Use case one.'],
    ...overrides,
  };
}

function entry(id: string, overrides: Record<string, unknown> = {}, body = '# Prompt\n\nDo the thing well.'): RawBehaviourEntry {
  return { id, body, data: validData(overrides) };
}

describe('behaviour content validation', () => {
  it('accepts a complete entry and applies optional defaults', () => {
    const [behaviour] = validateBehaviourEntries([entry('productivity/test-behaviour')]);
    expect(behaviour.slug).toBe('test-behaviour');
    expect(behaviour.featured).toBe(false);
    expect(behaviour.popular).toBe(false);
    expect(behaviour.difficulty).toBeUndefined();
    expect(behaviour.audience).toBeUndefined();
    expect(behaviour.variations).toEqual([]);
    expect(behaviour.platforms).toBe('universal');
  });

  it('accepts platform id lists and variations', () => {
    const [behaviour] = validateBehaviourEntries([
      entry('programming/paired', {
        platforms: ['cursor', 'opencode'],
        compatibility: { mode: 'platform-specific', notes: 'Needs an editor context.' },
        difficulty: 'advanced',
        audience: 'Developers',
        variations: [{ platform: 'cursor', label: 'Cursor version', prompt: 'Cursor-specific prompt.' }],
      }),
    ]);
    expect(behaviour.platforms).toEqual(['cursor', 'opencode']);
    expect(behaviour.variations).toHaveLength(1);
    expect(behaviour.difficulty).toBe('advanced');
  });

  it('rejects an unknown category with an actionable error', () => {
    expect(() => validateBehaviourEntries([entry('misc/bad-category', { category: 'cooking' })])).toThrow(
      /Invalid behaviour entry "misc\/bad-category": category: Unknown category "cooking"/,
    );
  });

  it('rejects an unknown platform id with an actionable error', () => {
    expect(() => validateBehaviourEntries([entry('misc/bad-platform', { platforms: ['chatgpt', 'not-a-platform'] })])).toThrow(
      /Invalid behaviour entry "misc\/bad-platform": platforms\.1: Unknown platform id "not-a-platform"/,
    );
  });

  it('rejects a missing required field with an actionable error', () => {
    const data = validData();
    delete (data as Record<string, unknown>).title;
    expect(() => validateBehaviourEntries([{ id: 'misc/missing-title', data, body: 'Prompt body.' }])).toThrow(
      /Invalid behaviour entry "misc\/missing-title": title: title is required/,
    );
  });

  it('rejects duplicate slugs across folders', () => {
    expect(() =>
      validateBehaviourEntries([entry('trading/duplicate'), entry('gaming/duplicate')]),
    ).toThrow(/Duplicate behaviour slug "duplicate" found in "trading\/duplicate" and "gaming\/duplicate"/);
  });

  it('rejects an empty prompt body', () => {
    expect(() => validateBehaviourEntries([entry('misc/empty-body', {}, '   ')])).toThrow(
      /Invalid behaviour entry "misc\/empty-body": prompt body is empty/,
    );
  });

  it('rejects malformed addedAt values', () => {
    expect(() => validateBehaviourEntries([entry('misc/bad-date', { addedAt: 'January 1st' })])).toThrow(
      /addedAt must be a date string in YYYY-MM-DD format/,
    );
  });
});
