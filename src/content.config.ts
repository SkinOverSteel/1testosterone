import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

const text = z.string().trim().min(1);
const id = z.string().regex(/^[a-z][a-z0-9-]*$/);
const chapters = defineCollection({
  loader: file('src/data/chapters.json'),
  schema: z.object({
    order: z.number().int().positive(),
    title: text, question: text, summary: text, published: z.iso.date(),
    sections: z.array(z.object({
      heading: text, text, refs: z.array(id).min(1),
    })).min(1),
  }),
});
const sources = defineCollection({
  loader: file('src/data/sources.json'),
  schema: z.object({
    kind: z.enum(['Chemical record', 'Chemical standard', 'Textbook', 'Product label', 'Human study', 'Review', 'Regulatory guidance', 'Historical record']),
    publisher: text, title: text, url: z.url({ protocol: /^https$/ }),
    scope: text, checked: z.iso.date(),
    molecule: z.object({
      formula: z.string().regex(/^C\d+H\d+O\d+$/),
      mass: z.number().positive(),
      key: z.string().regex(/^[A-Z]{14}-[A-Z]{10}-[A-Z]$/),
    }).optional(),
  }),
});
export const collections = { chapters, sources };
