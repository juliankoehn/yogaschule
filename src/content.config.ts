import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const seiten = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/seiten' }),
  schema: ({ image }) =>
    z.object({
      path: z.string().regex(/^\/.*\/$/),
      title: z.string().min(30).max(65),
      description: z.string().min(70).max(160),
      h1: z.string(),
      lead: z.string().optional(),
      bild: image().optional(),
      bildAlt: z.string().optional(),
      breadcrumb: z.array(z.object({ name: z.string(), path: z.string() })).default([]),
      noindex: z.boolean().default(false),
      presse: z.boolean().default(false),
      /** places whose course times are rendered below the text, from src/data/schule.ts */
      /** variant of the contact band at the end of the page */
      kontaktband: z.enum(['probestunde', 'massage']).default('probestunde'),
      kurszeiten: z.array(z.enum(['rabel', 'eckernfoerde-impulse', 'eckernfoerde-tanzschule', 'online'])).optional(),
    }).refine((d) => !d.bild || (d.bildAlt && d.bildAlt.trim().length > 0), { message: 'bild braucht bildAlt', path: ['bildAlt'] }),
});

export const collections = { seiten };
