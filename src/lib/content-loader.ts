import { getCollection } from 'astro:content';
import { CATEGORIES, type Category } from '@/data/categories';
import { type Behaviour, toBehaviourIndex, validateBehaviourEntries, type BehaviourIndexItem } from '@/lib/content';

export async function getBehaviours(): Promise<Behaviour[]> {
  const entries = await getCollection('prompts');
  return validateBehaviourEntries(
    entries.map((entry) => ({
      id: entry.id,
      body: entry.body,
      data: entry.data,
      filePath: entry.filePath,
    })),
  );
}

export async function getBehaviourBySlug(slug: string): Promise<Behaviour | undefined> {
  const behaviours = await getBehaviours();
  return behaviours.find((behaviour) => behaviour.slug === slug);
}

export async function getBehavioursByCategory(categorySlug: string): Promise<Behaviour[]> {
  const behaviours = await getBehaviours();
  return behaviours.filter((behaviour) => behaviour.category === categorySlug);
}

export async function getBehaviourIndex(): Promise<BehaviourIndexItem[]> {
  return toBehaviourIndex(await getBehaviours());
}

export async function getCategoriesWithCounts(): Promise<Array<Category & { count: number }>> {
  const behaviours = await getBehaviours();
  return CATEGORIES.map((category) => ({
    ...category,
    count: behaviours.filter((behaviour) => behaviour.category === category.slug).length,
  }));
}
