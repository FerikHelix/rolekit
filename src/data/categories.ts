export type CategoryIconKey =
  | 'trending-up'
  | 'gamepad'
  | 'music'
  | 'code'
  | 'graduation-cap'
  | 'flask'
  | 'list-checks'
  | 'pen-line'
  | 'palette'
  | 'briefcase'
  | 'heart-pulse'
  | 'sparkles';

export interface Category {
  slug: string;
  name: string;
  description: string;
  icon: CategoryIconKey;
}

export const CATEGORIES: readonly Category[] = [
  {
    slug: 'trading',
    name: 'Trading & Finance',
    description: 'Market analysis, risk framing, and trading discipline.',
    icon: 'trending-up',
  },
  {
    slug: 'gaming',
    name: 'Gaming',
    description: 'Game coaching, strategy, lore, and play sessions.',
    icon: 'gamepad',
  },
  {
    slug: 'music',
    name: 'Music & Audio',
    description: 'Playlists, listening guides, and audio inspiration.',
    icon: 'music',
  },
  {
    slug: 'programming',
    name: 'Programming & Development',
    description: 'Code reviews, debugging, architecture, and learning.',
    icon: 'code',
  },
  {
    slug: 'learning',
    name: 'Learning & Education',
    description: 'Tutors, study plans, and patient explainers.',
    icon: 'graduation-cap',
  },
  {
    slug: 'research',
    name: 'Research & Analysis',
    description: 'Literature reviews, source evaluation, and synthesis.',
    icon: 'flask',
  },
  {
    slug: 'productivity',
    name: 'Productivity',
    description: 'Planning, prioritisation, and day-to-day execution.',
    icon: 'list-checks',
  },
  {
    slug: 'writing',
    name: 'Writing & Communication',
    description: 'Drafting, editing, and clear communication.',
    icon: 'pen-line',
  },
  {
    slug: 'creative',
    name: 'Creative & Design',
    description: 'Brainstorming, critique, and design direction.',
    icon: 'palette',
  },
  {
    slug: 'business',
    name: 'Business & Career',
    description: 'Strategy, operations, and career growth.',
    icon: 'briefcase',
  },
  {
    slug: 'lifestyle',
    name: 'Lifestyle',
    description: 'Habits, home, wellbeing, and everyday decisions.',
    icon: 'heart-pulse',
  },
  {
    slug: 'general',
    name: 'General Assistants',
    description: 'Everyday helpers for thinking, planning, and getting things done.',
    icon: 'sparkles',
  },
] as const;

export const CATEGORY_SLUGS: readonly string[] = CATEGORIES.map((category) => category.slug);
export const CATEGORY_SLUG_SET: ReadonlySet<string> = new Set(CATEGORY_SLUGS);

const categoryBySlug = new Map(CATEGORIES.map((category) => [category.slug, category]));

export function getCategoryBySlug(slug: string): Category | undefined {
  return categoryBySlug.get(slug);
}

export function getCategoryName(slug: string): string {
  return categoryBySlug.get(slug)?.name ?? slug;
}
