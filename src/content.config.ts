import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const postSchema = z.object({
    id: z.string(),
    format: z.enum(['tutorial', 'article']),
    basic: z.boolean().default(false),
    cheatsheet: z.boolean().default(false),
    thumbnail: z.object({ src: z.string(), alt: z.string() }).optional(),
    author: z.object({
      name: z.string().trim().min(1),
      url: z.url({ protocol: /^https$/ }).refine(url => /^https:\/\//i.test(url)).optional(),
      avatar: z.string().regex(/^media\/[a-f0-9]{64}\.(png|jpg|webp)$/).optional(),
    }).optional(),
    category: z.array(z.string().min(1)).min(1).refine(items => new Set(items).size === items.length),
    section: z.array(z.string().regex(/^[a-z0-9][a-z0-9-]*$/)).default([])
      .refine(items => new Set(items).size === items.length),
    title: z.string(),
    summary: z.string(),
    published: z.union([z.iso.date(), z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/)]),
    level: z.string(),
    keywords: z.string(),
    goal: z.string(),
    steps: z.array(z.string()),
    result: z.string(),
  });

function posts(folder: string, format: 'tutorial' | 'article') {
  return defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/' + folder }),
    schema: postSchema.refine(post => post.format === format, {
      message: 'Post format must match its collection folder',
    }).refine(post => !post.cheatsheet || format === 'article', {
      message: 'Only articles can be bookmarked as Cheat Sheet',
    }).refine(post => format !== 'tutorial' || post.section.length > 0, {
      message: 'Tutorials must appear in at least one tutorial section',
    }),
  });
}

export const collections = {
  tutorials: posts('tutorials', 'tutorial'),
  articles: posts('articles', 'article'),
  productSettings: defineCollection({
    loader: glob({ pattern: 'products.md', base: './src/data' }),
    schema: z.object({
      products: z.array(z.object({
        name: z.string().trim().min(1),
        background: z.string().regex(/^#[0-9a-fA-F]{6}$/),
        text: z.string().regex(/^#[0-9a-fA-F]{6}$/),
        border: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#D7DADE'),
      })).min(1).refine(items => new Set(items.map(item => item.name.toLowerCase())).size === items.length, {
        message: 'Product names must be unique',
      }),
    }),
  }),
};
