import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(
  value => { const parsed = new Date(value); return !Number.isNaN(+parsed) && parsed.toISOString().slice(0, 10) === value; },
  'Use a real YYYY-MM-DD date',
);
const photo = z.object({
  path: z.string().regex(/^\/images\/[a-z0-9/-]+\.(webp|jpg|jpeg|png)$/),
  alt: z.string().min(1),
  caption: z.string().min(1),
  credit: z.string().min(1),
  sourceUrl: z.string().url(),
  license: z.string().min(1),
  licenseUrl: z.string().url(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});
const seo = z.object({
  title: z.string().min(10).max(75),
  description: z.string().min(60).max(180),
  primaryKeyword: z.string().min(3),
  relatedKeywords: z.array(z.string().min(2)).min(1),
  questions: z.array(z.object({ question: z.string().min(8).endsWith('?'), answer: z.string().min(40) })).min(2).max(8),
});
const base = z.object({
  recordId: z.string().regex(/^[A-Z]+-\d{6}$/),
  slug,
  title: z.string().min(1),
  summary: z.string().min(1),
  status: z.enum(['draft', 'in_review', 'published', 'withdrawn']).default('draft'),
  publishedAt: date.optional(),
  reviewedAt: date.optional(),
  updatedAt: date.optional(),
  sourceIds: z.array(slug).default([]),
  relatedIds: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  limitations: z.string().default(''),
  humanStakes: z.string().optional(),
  photo: photo.optional(),
  seo: seo.optional(),
});
const anomaly = base.extend({
  category: z.string(),
  evidenceType: z.enum(['controlled-experiment', 'deployment-incident', 'allegation', 'other']),
  eventDate: date.optional(),
  model: z.string().optional(),
  observedBehavior: z.string(),
  context: z.string(),
  alternativeExplanations: z.string().default(''),
});
const profession = base.extend({
  geography: z.string().default('Not specified'),
  taxonomyCode: z.string().optional(),
  affectedTasks: z.array(z.string()).default([]),
  employmentEvidence: z.string(),
  adaptation: z.array(z.string()).default([]),
});
export const collections = {
  anomalies: defineCollection({ loader: glob({ pattern: '**/*.json', base: './src/content/anomalies' }), schema: anomaly }),
  professions: defineCollection({ loader: glob({ pattern: '**/*.json', base: './src/content/professions' }), schema: profession }),
  transmissions: defineCollection({ loader: glob({ pattern: '**/*.md', base: './src/content/transmissions' }), schema: base }),
  'power-and-wealth': defineCollection({ loader: glob({ pattern: '**/*.md', base: './src/content/power-and-wealth' }), schema: base }),
  'force-and-autonomy': defineCollection({ loader: glob({ pattern: '**/*.md', base: './src/content/force-and-autonomy' }), schema: base }),
};
