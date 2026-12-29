import { getCollection } from 'astro:content';
import { supportedLangs, type Lang } from '../i18n/config';
import { pathFor } from '../i18n/utils';

/**
 * Fullt hreflang-sett for en kategoriside, utledet fra `nb_slug`.
 *
 * Kategorisidene var de siste som vedlikeholdt settene sine for haand, og de
 * hadde drevet langt fra hverandre. Den norske oppga `nb` og `sv`. Den
 * engelske oppga `nb`, `sv` og `en`. Den danske og den tyske slo opp sluggen
 * sin i `svToNo` — en tabell fra svenske til norske slugger. `svToNo['tiere']`
 * og `svToNo['dyr']` finnes ikke, saa `nbSlug` ble `undefined`, og de to
 * spraakene satt igjen med en klynge som bare pekte paa seg selv. Google
 * ignorerer ensidige annoteringer, saa kategoriklyngen virket ikke i det hele
 * tatt.
 *
 * Her slaas motparten opp paa `nb_slug`, slik `symbol-alternates.ts` og
 * `seksjons-alternates.ts` alt gjoer. Det er den eneste koblingen som finnes i
 * alle kategorifilene, og et nytt spraak kommer med av seg selv.
 *
 * `data/categoryMapping.ts` blir staaende: sitemap-generatoren leser de samme
 * parene derfra, og de to tabellene er riktige — det var oppslaget i
 * sidefilene som var feil.
 */
const SAMLING: Record<Lang, string> = {
  nb: 'kategorier',
  sv: 'kategorier-sv',
  da: 'kategorier-da',
  de: 'kategorier-de',
  en: 'kategorier-en',
  fr: 'kategorier-fr',
  nl: 'kategorier-nl',
  it: 'kategorier-it',
};

const BASE = 'https://drommeguiden.no';

export interface Alternate {
  lang: Lang;
  url: string;
}

// Samlingene leses én gang per bygg, ikke én gang per side — samme grunn som i
// seksjons-alternates.ts: uten cachen kalles getCollection seks ganger for hver
// kategoriside, og hver tom samling logger en advarsel hver gang.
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

/**
 * @param nbSlug Den norske sluggen kategorien henger paa. Norske filer har
 *   ikke `nb_slug` selv, saa der sendes `slug` inn.
 */
export async function kategoriAlternates(nbSlug: string): Promise<Alternate[]> {
  const ut: Alternate[] = [];
  for (const lang of supportedLangs) {
    const kategorier = await hent(SAMLING[lang]);
    const treff = kategorier.find((k) => (k.data.nb_slug ?? k.data.slug) === nbSlug);
    if (treff) ut.push({ lang, url: `${BASE}${pathFor(lang, 'kategori', treff.data.slug)}` });
  }
  // En klynge med ett ledd er bare siden som peker paa seg selv, og sier
  // ingenting. Det var nettopp det dansk og tysk sto igjen med.
  return ut.length > 1 ? ut : [];
}
