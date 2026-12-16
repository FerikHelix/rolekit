import { z } from 'zod';
import { CATEGORY_SLUG_SET } from '@/data/categories';
import { PLATFORM_ID_SET } from '@/data/platforms';

export const DIFFICULTIES = ['beginner', 'intermediate', 'advanced'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export class ContentValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ContentValidationError';
  }
}

export const platformIdSchema = z.string().superRefine((value, ctx) => {
  if (!PLATFORM_ID_SET.has(value)) {
    ctx.addIssue({
      code: 'custom',
      message: `Unknown platform id "${value}". Add it to src/data/platforms.ts or use "universal".`,
    });
  }
});

export const platformSupportSchema = z.union([
  z.literal('universal'),
  z.array(platformIdSchema).min(1, 'platforms must list at least one platform id or be "universal".'),
]);

export const compatibilitySchema = z.discriminatedUnion('mode', [
  z.object({
    mode: z.literal('universal'),
    notes: z.string().min(1).optional(),
  }),
  z.object({
    mode: z.literal('platform-specific'),
    notes: z.string().min(1).optional(),
  }),
]);

export const variationSchema = z.object({
  platform: platformIdSchema,
  label: z.string().trim().min(1, 'variation label is required.'),
  prompt: z.string().min(1, 'variation prompt is required.'),
});

const addedAtSchema = z.preprocess(
  (value) => (value instanceof Date ? value.toISOString().slice(0, 10) : value),
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'addedAt must be a date string in YYYY-MM-DD format.')
    .refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)), 'addedAt must be a valid calendar date.'),
);

const nonEmptyStringList = (field: string) =>
  z.array(z.string().trim().min(1, `${field} items must be non-empty strings.`)).min(1, `${field} must contain at least one item.`);

export const promptFrontmatterSchema = z.object({
  title: z.string({ error: 'title is required.' }).trim().min(1, 'title is required.'),
  description: z.string({ error: 'description is required.' }).trim().min(1, 'description is required.'),
  category: z.string({ error: 'category is required.' }).superRefine((value, ctx) => {
    if (!CATEGORY_SLUG_SET.has(value)) {
      ctx.addIssue({
        code: 'custom',
        message: `Unknown category "${value}". Add it to src/data/categories.ts and use one of the defined slugs.`,
      });
    }
  }),
  tags: z.array(z.string().trim().min(1, 'tag values must be non-empty.')),
  platforms: platformSupportSchema,
  compatibility: compatibilitySchema,
  difficulty: z.enum(DIFFICULTIES).optional(),
  audience: z.string().trim().min(1, 'audience must not be empty when provided.').optional(),
  featured: z.boolean().default(false),
  popular: z.boolean().default(false),
  addedAt: addedAtSchema,
  version: z.string({ error: 'version is required.' }).trim().min(1, 'version is required.'),
  whatItDoes: nonEmptyStringList('whatItDoes'),
  capabilities: nonEmptyStringList('capabilities'),
  useCases: nonEmptyStringList('useCases'),
  installationNotes: z.string().trim().min(1, 'installationNotes must not be empty when provided.').optional(),
  variations: z.array(variationSchema).optional(),
});

export type PromptFrontmatter = z.output<typeof promptFrontmatterSchema>;
export type PromptVariation = z.output<typeof variationSchema>;

export function formatValidationIssues(issues: z.core.$ZodIssue[]): string {
  return issues
    .map((issue) => {
      const field = issue.path.length > 0 ? issue.path.join('.') : 'frontmatter';
      return `${field}: ${issue.message}`;
    })
    .join('; ');
}

/** Parse and validate behaviour frontmatter, throwing an actionable error identifying the entry and field. */
export function parsePromptFrontmatter(input: unknown, entryLabel?: string): PromptFrontmatter {
  const result = promptFrontmatterSchema.safeParse(input);
  if (!result.success) {
    const prefix = entryLabel ? `Invalid behaviour entry "${entryLabel}"` : 'Invalid behaviour entry';
    throw new ContentValidationError(`${prefix}: ${formatValidationIssues(result.error.issues)}`);
  }
  return result.data;
}
