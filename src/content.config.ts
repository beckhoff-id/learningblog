import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const material = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/material' }),
  schema: z.object({
    id: z.string(),
    format: z.enum(['course', 'tutorial', 'article']),
    kind: z.string(),
    category: z.enum(['plc', 'hmi', 'motion', 'connectivity', 'editorial', 'benchmark', 'ipc']).optional(),
    title: z.string(),
    summary: z.string(),
    published: z.string(),
    duration: z.string(),
    level: z.string(),
    products: z.array(z.string()),
    keywords: z.string(),
    goal: z.string(),
    steps: z.array(z.string()),
  }).passthrough(),
});
export const collections = { material };
