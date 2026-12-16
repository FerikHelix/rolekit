import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const srcDir = join(process.cwd(), 'src');

function walk(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) files.push(...walk(full));
    else if (/\.(?:ts|tsx|astro|md)$/.test(full)) files.push(full);
  }
  return files;
}

const prohibitedClaimPatterns: Array<{ name: string; pattern: RegExp }> = [
  { name: 'automatic system/settings change', pattern: /\bautomatically\s+(?:changes?|updates?|configures?|sets?|installs?|applies?|adds?)\b/i },
  {
    name: 'affirmative system prompt changed claim',
    pattern: /\bsystem prompt\b[^.\n]{0,80}\b(?:has been|was|is now)\s+(?:changed|updated|configured|set|modified)\b/i,
  },
  {
    name: 'RoleKit applied settings claim',
    pattern: /\b(?:we(?:'ve| have)?|RoleKit)\s+(?:changed|updated|configured|set|modified)\s+(?:your|the)\s+(?:chatbot|AI)(?:'s)?\s+(?:system prompt|settings)\b/i,
  },
];

describe('user-facing copy audit', () => {
  const files = walk(srcDir);

  it('contains no prohibited claims about automatic system-prompt or settings changes', () => {
    const violations: string[] = [];
    for (const file of files) {
      const content = readFileSync(file, 'utf8');
      for (const { name, pattern } of prohibitedClaimPatterns) {
        if (pattern.test(content)) {
          violations.push(`${relative(process.cwd(), file)}: ${name}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it('explicitly states the manual, non-automatic nature of installation', () => {
    const about = readFileSync(join(srcDir, 'pages', 'about.astro'), 'utf8');
    const footer = readFileSync(join(srcDir, 'components', 'astro', 'Footer.astro'), 'utf8');
    const guide = readFileSync(join(srcDir, 'components', 'react', 'InstallationGuide.tsx'), 'utf8');
    expect(about).toMatch(/Copying a prompt does not change a chatbot's system prompt or settings automatically/);
    expect(footer).toMatch(/Copying a prompt does not change a chatbot's system prompt or settings/);
    expect(guide).toMatch(/RoleKit does not change a chatbot's system prompt or settings automatically/);
  });
});
