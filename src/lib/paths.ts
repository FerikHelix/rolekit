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

export type NavSection = 'explore' | 'categories' | 'about';

/** Remove the configured base path from a pathname so route comparisons work for root and subpath builds. */
export function stripBasePath(pathname: string, base: string = getBasePath()): string {
  const normalizedBase = normalizeBasePath(base);
  const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  if (normalizedBase === '/') return normalizedPath;
  if (normalizedPath === normalizedBase.slice(0, -1)) return '/';
  if (normalizedPath.startsWith(normalizedBase)) {
    return `/${normalizedPath.slice(normalizedBase.length).replace(/^\/+/, '')}`;
  }
  return normalizedPath;
}

/** Determine which primary navigation area the current pathname belongs to. */
export function getActiveNavSection(pathname: string, base: string = getBasePath()): NavSection | null {
  const path = stripBasePath(pathname || '/', base);
  if (path === '/' || path === '/index.html') return 'explore';
  if (path === '/categories' || path.startsWith('/categories/')) return 'categories';
  if (path === '/about' || path.startsWith('/about/')) return 'about';
  return null;
}
