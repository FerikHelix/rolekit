import { absoluteUrl, getBasePath } from '@/lib/paths';

export const SITE_NAME = 'RoleKit';
export const SITE_TAGLINE = 'Find the AI you want. Pick the behaviour you need. Make it yours.';
export const DEFAULT_DESCRIPTION =
  'RoleKit is a curated library of ready-made AI behaviours. Browse, search, preview, and copy prompts with honest platform-aware installation guidance.';

export interface SeoOptions {
  title?: string;
  description?: string;
  path?: string;
  type?: 'website' | 'article';
  site?: string;
  base?: string;
  noindex?: boolean;
}

export interface SeoMetadata {
  title: string;
  description: string;
  canonical: string;
  type: 'website' | 'article';
  siteName: string;
  ogTitle: string;
  ogDescription: string;
  twitterCard: 'summary';
  noindex: boolean;
}

export function getConfiguredSite(): string {
  const configured = import.meta.env.SITE;
  return typeof configured === 'string' && configured.length > 0 ? configured : 'http://localhost:4321';
}

export function buildPageTitle(title?: string): string {
  const trimmed = title?.trim();
  if (!trimmed || trimmed === SITE_NAME) return `${SITE_NAME} — ${SITE_TAGLINE}`;
  return `${trimmed} — ${SITE_NAME}`;
}

export function buildSeo(options: SeoOptions = {}): SeoMetadata {
  const description = options.description?.trim() || DEFAULT_DESCRIPTION;
  const title = buildPageTitle(options.title);
  const canonical = absoluteUrl(options.path ?? '/', options.site ?? getConfiguredSite(), options.base ?? getBasePath());
  return {
    title,
    description,
    canonical,
    type: options.type ?? 'website',
    siteName: SITE_NAME,
    ogTitle: title,
    ogDescription: description,
    twitterCard: 'summary',
    noindex: options.noindex ?? false,
  };
}
