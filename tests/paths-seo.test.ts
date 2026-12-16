import { describe, expect, it } from 'vitest';
import { absoluteUrl, getActiveNavSection, normalizeBasePath, stripBasePath, withBase } from '@/lib/paths';
import { buildPageTitle, buildSeo, DEFAULT_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from '@/lib/seo';

describe('base-aware paths', () => {
  it('normalizes base paths', () => {
    expect(normalizeBasePath('/')).toBe('/');
    expect(normalizeBasePath('')).toBe('/');
    expect(normalizeBasePath('rolekit')).toBe('/rolekit/');
    expect(normalizeBasePath('/rolekit')).toBe('/rolekit/');
    expect(normalizeBasePath('/rolekit/')).toBe('/rolekit/');
  });

  it('prefixes internal paths for the root base', () => {
    expect(withBase('/', '/')).toBe('/');
    expect(withBase('/about/', '/')).toBe('/about/');
    expect(withBase('/behaviours/programming-mentor/', '/')).toBe('/behaviours/programming-mentor/');
    expect(withBase('/#explore', '/')).toBe('/#explore');
  });

  it('prefixes internal paths for a subpath base without double slashes', () => {
    expect(withBase('/', '/rolekit/')).toBe('/rolekit/');
    expect(withBase('/about/', '/rolekit/')).toBe('/rolekit/about/');
    expect(withBase('behaviours/test/', '/rolekit/')).toBe('/rolekit/behaviours/test/');
    expect(withBase('/#explore', '/rolekit/')).toBe('/rolekit/#explore');
    expect(withBase('/categories/?ref=nav', '/rolekit/')).toBe('/rolekit/categories/?ref=nav');
  });

  it('leaves external and hash-only links untouched', () => {
    expect(withBase('https://example.com/docs', '/rolekit/')).toBe('https://example.com/docs');
    expect(withBase('mailto:hello@example.com', '/rolekit/')).toBe('mailto:hello@example.com');
    expect(withBase('#main-content', '/rolekit/')).toBe('#main-content');
  });

  it('builds absolute URLs using site origin and base path', () => {
    expect(absoluteUrl('/behaviours/test/', 'https://example.github.io', '/rolekit/')).toBe(
      'https://example.github.io/rolekit/behaviours/test/',
    );
    expect(absoluteUrl('/about/', 'https://rolekit.example.com/', '/')).toBe('https://rolekit.example.com/about/');
  });
});

describe('active navigation detection', () => {
  it('strips root and subpath bases from pathnames', () => {
    expect(stripBasePath('/', '/')).toBe('/');
    expect(stripBasePath('/categories/programming/', '/')).toBe('/categories/programming/');
    expect(stripBasePath('/rolekit/', '/rolekit/')).toBe('/');
    expect(stripBasePath('/rolekit', '/rolekit/')).toBe('/');
    expect(stripBasePath('/rolekit/categories/', '/rolekit/')).toBe('/categories/');
    expect(stripBasePath('/rolekit/about/', '/rolekit/')).toBe('/about/');
  });

  it('detects Explore, Categories, and About sections for root paths', () => {
    expect(getActiveNavSection('/', '/')).toBe('explore');
    expect(getActiveNavSection('/index.html', '/')).toBe('explore');
    expect(getActiveNavSection('/categories/', '/')).toBe('categories');
    expect(getActiveNavSection('/categories/programming/', '/')).toBe('categories');
    expect(getActiveNavSection('/about/', '/')).toBe('about');
    expect(getActiveNavSection('/behaviours/programming-mentor/', '/')).toBeNull();
  });

  it('detects Explore, Categories, and About sections under a subpath base', () => {
    expect(getActiveNavSection('/rolekit/', '/rolekit/')).toBe('explore');
    expect(getActiveNavSection('/rolekit/categories/', '/rolekit/')).toBe('categories');
    expect(getActiveNavSection('/rolekit/categories/programming/', '/rolekit/')).toBe('categories');
    expect(getActiveNavSection('/rolekit/about/', '/rolekit/')).toBe('about');
    expect(getActiveNavSection('/rolekit/behaviours/programming-mentor/', '/rolekit/')).toBeNull();
  });
});

describe('SEO metadata', () => {
  it('builds the branded homepage title and tagline', () => {
    expect(buildPageTitle()).toBe(`${SITE_NAME} — ${SITE_TAGLINE}`);
    expect(buildPageTitle(SITE_NAME)).toBe(`${SITE_NAME} — ${SITE_TAGLINE}`);
    expect(buildPageTitle('About')).toBe('About — RoleKit');
  });

  it('creates canonical and Open Graph metadata for a subpath deployment', () => {
    const seo = buildSeo({
      title: 'Programming Mentor',
      description: 'A patient coding mentor.',
      path: '/behaviours/programming-mentor/',
      type: 'article',
      site: 'https://example.github.io',
      base: '/rolekit/',
    });
    expect(seo.title).toBe('Programming Mentor — RoleKit');
    expect(seo.description).toBe('A patient coding mentor.');
    expect(seo.canonical).toBe('https://example.github.io/rolekit/behaviours/programming-mentor/');
    expect(seo.ogTitle).toBe(seo.title);
    expect(seo.ogDescription).toBe('A patient coding mentor.');
    expect(seo.type).toBe('article');
    expect(seo.siteName).toBe('RoleKit');
  });

  it('uses root paths and default description for homepage metadata', () => {
    const seo = buildSeo({ site: 'https://rolekit.example.com', base: '/' });
    expect(seo.title).toBe(`${SITE_NAME} — ${SITE_TAGLINE}`);
    expect(seo.description).toBe(DEFAULT_DESCRIPTION);
    expect(seo.canonical).toBe('https://rolekit.example.com/');
    expect(buildSeo({ path: '/about/', site: 'https://rolekit.example.com', base: '/' }).canonical).toBe(
      'https://rolekit.example.com/about/',
    );
  });
});
