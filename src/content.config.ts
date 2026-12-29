// Astro 6+ content collection schemas using the explicit `glob` loader.
// Uten loader bruker Astro implisitt legacy-modus som inferer skjemaet
// fra filer ved første lese, og kan ende opp med å ignorere nye felt
// som ble lagt til etter at skjemaet ble cachet.

import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const drommerSchema = z
  .object({
    tittel: z.string(),
    slug: z.string(),
    kategori: z.string(),
    kortbeskrivelse: z.string(),
    relaterte: z.array(z.string()).optional(),
    tolkninger_kort: z.array(z.string()).optional(),
    bilde: z.string().optional(),
    dato: z.coerce.date().optional(),
    oppdatert: z.coerce.date().optional(),
    sv_slug: z.string().optional(),
    da_slug: z.string().optional(),
    de_slug: z.string().optional(),
    nb_slug: z.string().optional(),
    en_slug: z.string().optional(),
    fr_slug: z.string().optional(),
    nl_slug: z.string().optional(),
    author: z.string().optional(),
    sensitivt: z.boolean().optional(),
    relaterte_sovn: z.array(z.string()).optional(),
    // Slugger til varianter av samme symbol — «Vanlige varianter».
    // Maa staa i skjemaet selv om samlingen er .passthrough(): uten det
    // ville en skrivefeil som `variantar:` passert stille, komponenten bare
    // ikke vist seg, og paa 60 sider merker ingen det. Naa stopper bygget.
    varianter: z.array(z.string()).optional(),
  })
  .passthrough();

const sovnSchema = z
  .object({
    tittel: z.string(),
    slug: z.string(),
    seksjon: z.string().optional(),
    kategori: z.string().optional(),
    kortbeskrivelse: z.string(),
    leseminutter: z.number().optional(),
    dato: z.coerce.date().optional(),
    oppdatert: z.coerce.date().optional(),
    bilde: z.string().optional(),
    sv_slug: z.string().optional(),
    da_slug: z.string().optional(),
    de_slug: z.string().optional(),
    nb_slug: z.string().optional(),
    en_slug: z.string().optional(),
    fr_slug: z.string().optional(),
    nl_slug: z.string().optional(),
    author: z.string().optional(),
    relaterte_sovn: z.array(z.string()).optional(),
    relaterte_drommer: z.array(z.string()).optional(),
    relaterte_guider: z.array(z.string()).optional(),
  })
  .passthrough();

/**
 * Symbolbetydning — hva et symbol har betydd kulturhistorisk, og hva det
 * kan si aa se det i vaaken tilstand. Bevisst en egen samling, ikke en
 * variant av `drommer`: `kategori` finnes ikke her, og `relaterte_drommer`
 * peker motsatt vei av alt annet paa siden.
 */
const symbolerSchema = z
  .object({
    tittel: z.string(),
    slug: z.string(),
    kortbeskrivelse: z.string(),
    tolkninger_kort: z.array(z.string()).optional(),
    relaterte_drommer: z.array(z.string()).optional(),
    bilde: z.string().optional(),
    dato: z.coerce.date().optional(),
    oppdatert: z.coerce.date().optional(),
    sv_slug: z.string().optional(),
    da_slug: z.string().optional(),
    de_slug: z.string().optional(),
    nb_slug: z.string().optional(),
    en_slug: z.string().optional(),
    fr_slug: z.string().optional(),
    nl_slug: z.string().optional(),
    author: z.string().optional(),
    sensitivt: z.boolean().optional(),
  })
  .passthrough();

const looseSchema = z.object({}).passthrough();

export const collections = {
  drommer: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/drommer' }),
    schema: drommerSchema,
  }),
  'drommer-sv': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/drommer-sv' }),
    schema: drommerSchema,
  }),
  sovn: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/sovn' }),
    schema: sovnSchema,
  }),
  'sovn-sv': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/sovn-sv' }),
    schema: sovnSchema,
  }),
  guider: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/guider' }),
    schema: looseSchema,
  }),
  'guider-sv': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/guider-sv' }),
    schema: looseSchema,
  }),
  kategorier: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/kategorier' }),
    schema: looseSchema,
  }),
  'kategorier-sv': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/kategorier-sv' }),
    schema: looseSchema,
  }),
  symboler: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/symboler' }),
    schema: symbolerSchema,
  }),
  'symboler-sv': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/symboler-sv' }),
    schema: symbolerSchema,
  }),
  'symboler-en': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/symboler-en' }),
    schema: symbolerSchema,
  }),
  'drommer-da': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/drommer-da' }),
    schema: drommerSchema,
  }),
  'drommer-de': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/drommer-de' }),
    schema: drommerSchema,
  }),
  'sovn-da': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/sovn-da' }),
    schema: sovnSchema,
  }),
  'sovn-de': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/sovn-de' }),
    schema: sovnSchema,
  }),
  'guider-da': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/guider-da' }),
    schema: looseSchema,
  }),
  'guider-de': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/guider-de' }),
    schema: looseSchema,
  }),
  'kategorier-da': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/kategorier-da' }),
    schema: looseSchema,
  }),
  'kategorier-de': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/kategorier-de' }),
    schema: looseSchema,
  }),
  'symboler-da': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/symboler-da' }),
    schema: symbolerSchema,
  }),
  'symboler-de': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/symboler-de' }),
    schema: symbolerSchema,
  }),
  'drommer-en': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/drommer-en' }),
    schema: drommerSchema,
  }),
  'sovn-en': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/sovn-en' }),
    schema: sovnSchema,
  }),
  'guider-en': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/guider-en' }),
    schema: looseSchema,
  }),
  'kategorier-en': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/kategorier-en' }),
    schema: looseSchema,
  }),
  'drommer-fr': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/drommer-fr' }),
    schema: drommerSchema,
  }),
  'sovn-fr': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/sovn-fr' }),
    schema: sovnSchema,
  }),
  'guider-fr': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/guider-fr' }),
    schema: looseSchema,
  }),
  'kategorier-fr': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/kategorier-fr' }),
    schema: looseSchema,
  }),
  'symboler-fr': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/symboler-fr' }),
    schema: symbolerSchema,
  }),
  'drommer-nl': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/drommer-nl' }),
    schema: drommerSchema,
  }),
  'sovn-nl': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/sovn-nl' }),
    schema: sovnSchema,
  }),
  'guider-nl': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/guider-nl' }),
    schema: looseSchema,
  }),
  'kategorier-nl': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/kategorier-nl' }),
    schema: looseSchema,
  }),
  'symboler-nl': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/symboler-nl' }),
    schema: symbolerSchema,
  }),
  'drommer-it': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/drommer-it' }),
    schema: drommerSchema,
  }),
  'sovn-it': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/sovn-it' }),
    schema: sovnSchema,
  }),
  'guider-it': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/guider-it' }),
    schema: looseSchema,
  }),
  'kategorier-it': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/kategorier-it' }),
    schema: looseSchema,
  }),
  'symboler-it': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/symboler-it' }),
    schema: symbolerSchema,
  }),
};
