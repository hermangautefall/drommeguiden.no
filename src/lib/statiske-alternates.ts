import { existsSync } from 'node:fs';
import { supportedLangs, type Lang, pathSegments } from '../i18n/config';
import { pathFor, homePath } from '../i18n/utils';
import { seksjonerMedInnhold, type Seksjoner } from './sections';
import { stiFor } from './kalkulatorer';

/**
 * Fullt sett hreflang-alternativer for en statisk side.
 *
 * Hver side i et hreflang-sett ma liste alle versjoner, ogsa seg selv.
 * Sidene vedlikeholdt listene for hand, og de fleste oppga bare den
 * svenske — uten selvreferanse, uten engelsk og uten x-default. Google
 * ignorerer ensidige annoteringer, sa settene virket ikke.
 *
 * Her utledes settet i stedet fra hvilke sidefiler som faktisk finnes,
 * slik at et nytt sprak kommer med av seg selv.
 */
const SIDEFILER: Record<string, Record<Lang, string>> = {
  omOss:      { nb: 'src/pages/om-oss.astro',     sv: 'src/pages/sv/om-oss.astro',     da: 'src/pages/da/om-os.astro', de: 'src/pages/de/ueber-uns.astro', en: 'src/pages/en/about.astro', fr: 'src/pages/fr/a-propos.astro' , nl: 'src/pages/nl/over-ons.astro', it: 'src/pages/it/chi-siamo.astro' },
  kontakt:    { nb: 'src/pages/kontakt.astro',    sv: 'src/pages/sv/kontakt.astro',    da: 'src/pages/da/kontakt.astro', de: 'src/pages/de/kontakt.astro', en: 'src/pages/en/contact.astro', fr: 'src/pages/fr/contact.astro' , nl: 'src/pages/nl/contact.astro', it: 'src/pages/it/contatti.astro' },
  personvern: { nb: 'src/pages/personvern.astro', sv: 'src/pages/sv/integritet.astro', da: 'src/pages/da/privatliv.astro', de: 'src/pages/de/datenschutz.astro', en: 'src/pages/en/privacy.astro', fr: 'src/pages/fr/confidentialite.astro' , nl: 'src/pages/nl/privacy.astro', it: 'src/pages/it/privacy.astro' },
  cookies:    { nb: 'src/pages/cookies.astro',    sv: 'src/pages/sv/cookies.astro',    da: 'src/pages/da/cookies.astro', de: 'src/pages/de/cookies.astro', en: 'src/pages/en/cookies.astro', fr: 'src/pages/fr/cookies.astro' , nl: 'src/pages/nl/cookies.astro', it: 'src/pages/it/cookie.astro' },
  vilkar:     { nb: 'src/pages/vilkar.astro',     sv: 'src/pages/sv/villkor.astro',    da: 'src/pages/da/vilkar.astro', de: 'src/pages/de/nutzungsbedingungen.astro', en: 'src/pages/en/terms.astro', fr: 'src/pages/fr/conditions.astro' , nl: 'src/pages/nl/voorwaarden.astro', it: 'src/pages/it/termini.astro' },
  forside:    { nb: 'src/pages/index.astro',      sv: 'src/pages/sv/index.astro',      da: 'src/pages/da/index.astro', de: 'src/pages/de/index.astro', en: 'src/pages/en/index.astro', fr: 'src/pages/fr/index.astro' , nl: 'src/pages/nl/index.astro', it: 'src/pages/it/index.astro' },
  journal:    { nb: 'src/pages/journal.astro',    sv: 'src/pages/sv/journal.astro',    da: 'src/pages/da/journal.astro', de: 'src/pages/de/traumtagebuch.astro', en: 'src/pages/en/journal.astro', fr: 'src/pages/fr/journal.astro' , nl: 'src/pages/nl/droomdagboek.astro', it: 'src/pages/it/diario-dei-sogni.astro' },
  // Seksjonsforsidene vedlikeholdt settene sine for hand og oppga bare nb+sv.
  // Samme feil som de statiske sidene hadde, og samme rettelse.
  drommerIndex:  { nb: 'src/pages/drommer/index.astro',   sv: 'src/pages/sv/drommar/index.astro',  da: 'src/pages/da/dromme/index.astro',   de: 'src/pages/de/traeume/index.astro', en: 'src/pages/en/dreams/index.astro', fr: 'src/pages/fr/reves/index.astro' , nl: 'src/pages/nl/dromen/index.astro', it: 'src/pages/it/sogni/index.astro' },
  sovnIndex:     { nb: 'src/pages/sovn/index.astro',      sv: 'src/pages/sv/somn/index.astro',     da: 'src/pages/da/sovn/index.astro',     de: 'src/pages/de/schlaf/index.astro', en: 'src/pages/en/sleep/index.astro', fr: 'src/pages/fr/sommeil/index.astro' , nl: 'src/pages/nl/slaap/index.astro', it: 'src/pages/it/sonno/index.astro' },
  guiderIndex:   { nb: 'src/pages/guider/index.astro',    sv: 'src/pages/sv/guider/index.astro',   da: 'src/pages/da/guider/index.astro',   de: 'src/pages/de/ratgeber/index.astro', en: 'src/pages/en/guides/index.astro', fr: 'src/pages/fr/guides/index.astro' , nl: 'src/pages/nl/gidsen/index.astro', it: 'src/pages/it/guide/index.astro' },
  kategoriIndex: { nb: 'src/pages/kategori/index.astro',  sv: 'src/pages/sv/kategori/index.astro', da: 'src/pages/da/kategori/index.astro', de: 'src/pages/de/kategorie/index.astro', en: 'src/pages/en/category/index.astro', fr: 'src/pages/fr/categorie/index.astro' , nl: 'src/pages/nl/categorie/index.astro', it: 'src/pages/it/categoria/index.astro' },
  bigThree:      { nb: 'src/pages/kalkulator/sol-mane-ascendant.astro', sv: 'src/pages/sv/kalkylator/sol-mane-ascendent.astro', da: 'src/pages/da/beregner/sol-maane-ascendant.astro', de: 'src/pages/de/rechner/sonne-mond-aszendent.astro', en: 'src/pages/en/calculator/sun-moon-rising.astro', fr: 'src/pages/fr/calculateur/soleil-lune-ascendant.astro' , nl: 'src/pages/nl/calculator/zon-maan-ascendant.astro', it: 'src/pages/it/calcolatore/sole-luna-ascendente.astro' },
  aTilAa:        { nb: 'src/pages/drommer/a-til-aa.astro', sv: 'src/pages/sv/drommar/a-till-o.astro', da: 'src/pages/da/dromme/a-til-aa.astro', de: 'src/pages/de/traeume/a-bis-z.astro', en: 'src/pages/en/dreams/a-to-z.astro', fr: 'src/pages/fr/reves/a-z.astro' , nl: 'src/pages/nl/dromen/a-tot-z.astro', it: 'src/pages/it/sogni/dalla-a-alla-z.astro' },
};

/**
 * Seksjoner som kan staa tomme paa et spraak.
 *
 * Sidefilen finnes for alle fem spraak, men dansk og tysk har verken guider
 * eller soevnartikler ennaa, saa de to indekssidene rendres tomme og settes
 * til noindex. Likevel listet hreflang dem: den norske guide-siden erklaerte
 * hreflang="da" mot en side den samtidig ba Google om ikke aa indeksere.
 *
 * Google ignorerer en hreflang-klynge der et ledd er noindex — saa feilen
 * rammet ikke bare de tomme sidene, men koblingen mellom nb, sv og en ogsaa.
 * Search Console meldte «Ekskludert med en noindex-tag», og det var symptomet.
 *
 * Et spraak faller naa ut av settet til seksjonen har innhold, og kommer inn
 * igjen av seg selv naar den foerste artikkelen er skrevet.
 */
const KREVER_INNHOLD: Partial<Record<keyof typeof SIDEFILER, keyof Seksjoner>> = {
  sovnIndex: 'sovn',
  guiderIndex: 'guider',
};

/** Seksjonsforsider: hvilken pathSegments-noekkel URL-en bygges av. */
const SEKSJON: Partial<Record<keyof typeof SIDEFILER, keyof typeof pathSegments.nb>> = {
  drommerIndex: 'drommer',
  sovnIndex: 'sovn',
  guiderIndex: 'guider',
  kategoriIndex: 'kategori',
};

/** A-til-AA har eget sistesegment per spraak og foelger ingen felles noekkel. */
/**
 * Big 3 har ogsaa eget sistesegment per spraak, men stiene staar i
 * lib/kalkulatorer.ts. Menyene leser det samme registeret, saa en kalkulator
 * som flytter, flytter ett sted.
 */

const A_TIL_AA: Record<Lang, string> = {
  nb: '/drommer/a-til-aa/', sv: '/sv/drommar/a-till-o/', da: '/da/dromme/a-til-aa/',
  de: '/de/traeume/a-bis-z/', en: '/en/dreams/a-to-z/', fr: '/fr/reves/a-z/',
  nl: '/nl/dromen/a-tot-z/',
  it: '/it/sogni/dalla-a-alla-z/',
};

const BASE = 'https://drommeguiden.no';

export interface Alternate {
  lang: Lang;
  url: string;
}

export function alternatesFor(side: keyof typeof SIDEFILER): Alternate[] {
  const filer = SIDEFILER[side];
  const sett = supportedLangs
    .filter((l) => existsSync(filer[l]))
    .filter((l) => {
      const seksjon = KREVER_INNHOLD[side];
      return !seksjon || seksjonerMedInnhold(l)[seksjon];
    })
    .map((l) => ({
      lang: l,
      url:
        side === 'forside'
          ? `${BASE}${homePath(l)}`
          : side === 'bigThree'
            ? `${BASE}${stiFor('bigThree', l) ?? ''}`
          : side === 'aTilAa'
            ? `${BASE}${A_TIL_AA[l]}`
            : `${BASE}${pathFor(l, SEKSJON[side] ?? (side as keyof typeof pathSegments.nb))}`,
    }));
  // En klynge med ett ledd er bare siden som peker paa seg selv. Den sier
  // ingenting, og kalkulatoren finnes foreloepig bare paa norsk.
  return sett.length > 1 ? sett : [];
}
