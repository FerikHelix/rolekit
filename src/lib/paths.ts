/**
 * Normalize a base path so it always starts and ends with "/".
 * Root stays "/", an empty value becomes "/".
 */
export function normalizeBasePath(value: string | undefined | null): string {
  const trimmed = (value ?? '').trim();
  if (!trimmed || trimmed === '/') return '/';
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

export function getBasePath(): string {
  return normalizeBasePath(import.meta.env.BASE_URL);
}

/**
 * Prefix an internal path with the configured base path.
 * Absolute URLs, protocol-relative URLs, mailto/tel links, and hashes are returned unchanged.
 */
export function withBase(path: string, base: string = getBasePath()): string {
  if (!path) return normalizeBasePath(base);
  if (/^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(path) || /^(?:mailto|tel):/i.test(path) || path.startsWith('#')) {
    return path;
  }

  const normalizedBase = normalizeBasePath(base);
  const suffixIndex = path.search(/[?#]/);
  const pathPart = suffixIndex === -1 ? path : path.slice(0, suffixIndex);
  const suffix = suffixIndex === -1 ? '' : path.slice(suffixIndex);
  const relative = pathPart.replace(/^\/+/, '');

  if (!relative) return normalizedBase === '/' ? `/${suffix}` : `${normalizedBase}${suffix}`;
  return `${normalizedBase}${relative}${suffix}`;
}

/** Build an absolute URL for a site path using the configured site origin and base path. */
export function absoluteUrl(path: string, site: string, base?: string): string {
  const origin = site.endsWith('/') ? site.slice(0, -1) : site;
  return new URL(withBase(path, base), `${origin}/`).href;
}
