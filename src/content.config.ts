import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { promptFrontmatterSchema } from './lib/schema';

const prompts = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/prompts',
    retainBody: true,
  }),
  schema: promptFrontmatterSchema,
});

export const collections = { prompts };
