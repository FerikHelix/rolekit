import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { parse } from 'yaml';
import { validateBehaviourEntries, type RawBehaviourEntry } from '../src/lib/content';

const promptsDir = join(process.cwd(), 'src', 'content', 'prompts');

function collectMarkdownFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      files.push(...collectMarkdownFiles(fullPath));
    } else if (fullPath.endsWith('.md')) {
      files.push(fullPath);
    }
  }
  return files;
}

function parseMarkdownFile(filePath: string): RawBehaviourEntry {
  const raw = readFileSync(filePath, 'utf8');
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    const id = relative(promptsDir, filePath).split(sep).join('/').replace(/\.md$/, '');
    throw new Error(`Invalid behaviour entry "${id}": missing YAML frontmatter delimited by ---.`);
  }
  const [, frontmatter, body] = match;
  const id = relative(promptsDir, filePath).split(sep).join('/').replace(/\.md$/, '');
  return {
    id,
    body,
    data: parse(frontmatter) ?? {},
    filePath,
  };
}

try {
  if (!statSync(promptsDir).isDirectory()) {
    throw new Error(`Content directory not found: ${promptsDir}`);
  }
  const files = collectMarkdownFiles(promptsDir);
  const entries = files.map(parseMarkdownFile);
  const behaviours = validateBehaviourEntries(entries);

  const categoryCounts = new Map<string, number>();
  for (const behaviour of behaviours) {
    categoryCounts.set(behaviour.category, (categoryCounts.get(behaviour.category) ?? 0) + 1);
  }

  console.log(`Validated ${behaviours.length} behaviour entries across ${categoryCounts.size} categories.`);
  if (behaviours.length === 0) {
    console.log('No behaviours found yet.');
  }
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Content validation failed: ${message}`);
  process.exit(1);
}
