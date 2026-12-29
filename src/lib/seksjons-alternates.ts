import { getCollection } from 'astro:content';
import { supportedLangs, type Lang } from '../i18n/config';
import { pathFor } from '../i18n/utils';

/**
 * Hreflang for soevnartikler og guider.
 *
 * Ti sidefiler bygde hvert sitt sett for haand, av `sv_slug` og `en_slug` i
 * frontmatter. De to feltene er snarveier som bare finnes der noen skrev dem
 * inn — og ingen av de norske kildene har `da_slug` eller `de_slug`. Da de
 * foerste 37 danske guidene og soevnartiklene ble skrevet, pekte derfor ingen
 * norsk, svensk eller engelsk side paa dem. Sidene fantes, men var usynlige
 * for Google utenom sitemap.
 *
 * Her slaas motparten opp paa `nb_slug` i stedet. Det er den eneste koblingen
 * som faktisk finnes i alle filer, og et nytt spraak kommer med av seg selv
 * saa snart den foerste artikkelen er skrevet.
 *
 * Symbolsidene hadde samme feil i en annen form: de fem sidefilene bygde hvert
 * sitt sett for haand, og hver av dem kjente bare nb, en og sitt eget spraak.
 * Den foerste tyske symbolsiden ble derfor ikke pekt paa fra noen av de andre.
 * De bruker denne funksjonen naa de ogsaa.
 */
const SAMLING: Record<Seksjon, Record<Lang, string>> = {
  sovn:   { nb: 'sovn',   sv: 'sovn-sv',   da: 'sovn-da',   de: 'sovn-de',   en: 'sovn-en',   fr: 'sovn-fr', nl: 'sovn-nl', it: 'sovn-it' },
  guider: { nb: 'guider', sv: 'guider-sv', da: 'guider-da', de: 'guider-de', en: 'guider-en', fr: 'guider-fr', nl: 'guider-nl', it: 'guider-it' },
  symboler: { nb: 'symboler', sv: 'symboler-sv', da: 'symboler-da', de: 'symboler-de', en: 'symboler-en', fr: 'symboler-fr', nl: 'symboler-nl', it: 'symboler-it' },
};

export type Seksjon = 'sovn' | 'guider' | 'symboler';

export interface Alternate {
  lang: Lang;
  url: string;
}

// Samlingene leses én gang per bygg, ikke én gang per side. Uten cachen kalles
// getCollection ti ganger for hver av de 1400 sidene, og hver tomme samling
// logger en advarsel hver gang.
const cache = new Map<string, { data: { slug: string; nb_slug?: string } }[]>();

async function hent(navn: string) {
  if (!cache.has(navn)) {
    try {
      cache.set(navn, (await getCollection(navn as never)) as never);
    } catch {
      cache.set(navn, []);
    }
  }
  return cache.get(navn)!;
}

export async function seksjonsAlternates(seksjon: Seksjon, nbSlug: string): Promise<Alternate[]> {
  const ut: Alternate[] = [];
  for (const lang of supportedLangs) {
    const artikler = await hent(SAMLING[seksjon][lang]);
    const treff = artikler.find((a) => (a.data.nb_slug ?? a.data.slug) === nbSlug);
    if (treff) {
      ut.push({ lang, url: `https://drommeguiden.no${pathFor(lang, seksjon, treff.data.slug)}` });
    }
  }
  return ut;
}
