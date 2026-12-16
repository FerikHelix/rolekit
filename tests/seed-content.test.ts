import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '@/data/categories';
import { validateBehaviourEntries, type RawBehaviourEntry } from '@/lib/content';

const promptsDir = join(process.cwd(), 'src', 'content', 'prompts');

function collectMarkdown(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) files.push(...collectMarkdown(full));
    else if (full.endsWith('.md')) files.push(full);
  }
  return files;
}

function loadSeedEntries(): RawBehaviourEntry[] {
  return collectMarkdown(promptsDir).map((filePath) => {
    const raw = readFileSync(filePath, 'utf8');
    const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
    if (!match) throw new Error(`Missing frontmatter in ${filePath}`);
    const id = relative(promptsDir, filePath).split(sep).join('/').replace(/\.md$/, '');
    return { id, body: match[2], data: parse(match[1]) ?? {}, filePath };
  });
}

describe('seed behaviour library', () => {
  const behaviours = validateBehaviourEntries(loadSeedEntries());

  it('has at least one valid behaviour in every category', () => {
    for (const category of CATEGORIES) {
      const count = behaviours.filter((behaviour) => behaviour.category === category.slug).length;
      expect(count, `${category.slug} should have a seed behaviour`).toBeGreaterThan(0);
    }
  });

  it('includes the named example behaviours', () => {
    const titles = behaviours.map((behaviour) => behaviour.title);
    expect(titles).toEqual(
      expect.arrayContaining([
        'SMC Trading Consultant',
        'Gaming Guide',
        'Music Recommender',
        'Programming Mentor',
        'Research Assistant',
      ]),
    );
  });

  it('provides complete structured content and metadata for every seed entry', () => {
    for (const behaviour of behaviours) {
      expect(behaviour.description.length).toBeGreaterThan(20);
      expect(behaviour.prompt.length).toBeGreaterThan(400);
      expect(behaviour.whatItDoes.length).toBeGreaterThanOrEqual(3);
      expect(behaviour.capabilities.length).toBeGreaterThanOrEqual(3);
      expect(behaviour.useCases.length).toBeGreaterThanOrEqual(3);
      expect(behaviour.installationNotes).toBeTruthy();
      expect(behaviour.addedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(['universal', 'platform-specific']).toContain(behaviour.compatibility.mode);
    }
  });

  it('marks some seed behaviours as featured and popular for discovery sections', () => {
    expect(behaviours.some((behaviour) => behaviour.featured)).toBe(true);
    expect(behaviours.some((behaviour) => behaviour.popular)).toBe(true);
  });
});
