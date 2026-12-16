import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const srcDir = join(root, 'src');

function walk(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) files.push(...walk(full));
    else files.push(full);
  }
  return files;
}

describe('MVP boundary', () => {
  it('has no API routes or server endpoints', () => {
    expect(existsSync(join(srcDir, 'pages', 'api'))).toBe(false);
    const routeFiles = walk(join(srcDir, 'pages')).map((file) => file.replace(/\\/g, '/'));
    expect(routeFiles.some((file) => /\.(?:ts|js)$/.test(file))).toBe(false);
  });

  it('has no backend, auth, database, analytics, or AI-generation dependencies', () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
      dependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    const allNames = [...Object.keys(pkg.dependencies), ...Object.keys(pkg.devDependencies)].map((name) => name.toLowerCase());
    const forbidden = [
      /(?:^|-)auth(?:-|$)|oauth/,
      /passport/,
      /supabase/,
      /firebase/,
      /prisma/,
      /mongoose/,
      /sqlite/,
      /postgres/,
      /mysql/,
      /express/,
      /fastify/,
      /koa/,
      /hono/,
      /analytics/,
      /segment/,
      /mixpanel/,
      /stripe/,
      /openai/,
      /anthropic/,
      /ai-sdk/,
      /langchain/,
    ];
    const matches = allNames.filter((name) => forbidden.some((pattern) => pattern.test(name)));
    expect(matches).toEqual([]);
  });

  it('ships static output and makes no network requests from application code', () => {
    const astroConfig = readFileSync(join(root, 'astro.config.mjs'), 'utf8');
    expect(astroConfig).toMatch(/output:\s*'static'/);
    const sourceFiles = walk(srcDir).filter((file) => /\.(?:ts|tsx|astro)$/.test(file));
    const networkUsage = sourceFiles.filter((file) => /\bfetch\s*\(|XMLHttpRequest|axios/.test(readFileSync(file, 'utf8')));
    expect(networkUsage).toEqual([]);
  });

  it('uses the documented local preferences as the only persistent client state', () => {
    const sourceFiles = walk(srcDir).filter((file) => /\.(?:ts|tsx|astro)$/.test(file));
    const storageKeys = new Set<string>();
    for (const file of sourceFiles) {
      const content = readFileSync(file, 'utf8');
      for (const line of content.split('\n')) {
        if (!line.includes('localStorage.') && !line.includes('STORAGE_KEY =')) continue;
        for (const match of line.matchAll(/['"](rolekit:[a-z-]+)['"]/g)) {
          storageKeys.add(match[1]);
        }
      }
    }
    expect([...storageKeys].sort()).toEqual(['rolekit:platform', 'rolekit:theme']);
  });
});
