import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';

function normalizeBase(value) {
  const trimmed = (value ?? '').trim();
  if (!trimmed || trimmed === '/') return '/';
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

function walkFiles(dir, extension) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) files.push(...walkFiles(full, extension));
    else if (full.endsWith(extension)) files.push(full);
  }
  return files;
}

export function checkDist({ distDir = join(process.cwd(), 'dist'), base = process.env.BASE_PATH ?? '/' } = {}) {
  const errors = [];
  const normalizedBase = normalizeBase(base);

  if (!existsSync(distDir) || !statSync(distDir).isDirectory()) {
    return [`dist directory not found at ${distDir}. Run npm run build first.`];
  }

  if (!existsSync(join(distDir, '404.html'))) {
    errors.push('Missing dist/404.html for the custom GitHub Pages not-found page.');
  }
  if (!existsSync(join(distDir, '.nojekyll'))) {
    errors.push('Missing dist/.nojekyll so underscore-prefixed assets such as _astro are served by GitHub Pages.');
  }

  const astroAssetsDir = join(distDir, '_astro');
  if (!existsSync(astroAssetsDir) || !statSync(astroAssetsDir).isDirectory()) {
    errors.push('Missing dist/_astro build assets directory.');
  } else if (readdirSync(astroAssetsDir).length === 0) {
    errors.push('dist/_astro exists but contains no assets.');
  }

  for (const required of ['index.html', join('categories', 'index.html'), join('behaviours')]) {
    if (!existsSync(join(distDir, required))) {
      errors.push(`Missing expected static output: dist/${required}`);
    }
  }

  const htmlFiles = walkFiles(distDir, '.html');
  if (htmlFiles.length === 0) errors.push('No HTML files found in dist.');

  for (const file of htmlFiles) {
    const html = readFileSync(file, 'utf8');
    const relativeFile = relative(distDir, file);
    const referenceRegex = /\b(?:href|src)\s*=\s*["']([^"']+)["']/g;
    let match;
    while ((match = referenceRegex.exec(html)) !== null) {
      const rawUrl = match[1].trim();
      if (!rawUrl) continue;
      if (
        rawUrl.startsWith('#') ||
        rawUrl.startsWith('//') ||
        /^(?:[a-z][a-z0-9+.-]*:)/i.test(rawUrl)
      ) {
        continue;
      }
      if (rawUrl.startsWith('/') && normalizedBase !== '/' && !rawUrl.startsWith(normalizedBase)) {
        errors.push(`Root-relative URL bypasses base path "${normalizedBase}" in ${relativeFile}: ${rawUrl}`);
      }
    }

    if (normalizedBase !== '/') {
      const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
      if (canonicalMatch && !canonicalMatch[1].includes(normalizedBase)) {
        errors.push(`Canonical URL does not include base path "${normalizedBase}" in ${relativeFile}: ${canonicalMatch[1]}`);
      }
    }
  }

  return errors;
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isDirectRun) {
  const errors = checkDist();
  if (errors.length > 0) {
    console.error('Built output check failed:');
    for (const error of errors) console.error(` - ${error}`);
    process.exit(1);
  }
  console.log(`Built output check passed for base path ${normalizeBase(process.env.BASE_PATH ?? '/')}.`);
}
