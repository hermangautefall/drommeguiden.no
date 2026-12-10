import { readdirSync, readFileSync } from 'node:fs';
import type { Lang } from '../i18n/config';

/**
 * Kort, lesbar etikett per symbol-slug — til «Relaterte drømmesymboler».
 *
 * Boksen skrev tidligere ut sluggen direkte (`slug.replace(/-/g, ' ')`), og
 * siden slugger er transkribert uten norske tegn, sto det «avdod person»,
 * «oyne», «saar» og «morkt rom» på hver eneste side. Kombinert med
 * `text-transform: capitalize` ble det «Avdod Person». Etiketten utledes nå
 * fra artikkelens egen tittel.
 */
const MAPPE: Record<Lang, string> = { nb: 'drommer', sv: 'drommer-sv', da: 'drommer-da', de: 'drommer-de', en: 'drommer-en' };

/**
 * Halen er en spoersmaalsformulering etter tankestrek. Moenstret er generisk
 * fordi titler naa kan ha egne spoersmaal — «Droemma om ormar — varning eller
 * foervandling?» — og en fast streng ville latt hele halen bli staaende i
 * brikke-etiketten. Testet mot alle 723 titler: ingen etikett endrer seg.
 */
const HALE: Record<Lang, RegExp> = {
  nb: / — [^—]*\?$/,
  sv: / — [^—]*\?$/,
  da: / — [^—]*\?$/,
  de: / — [^—]*\?$/,
  en: / — [^—]*\?$/,
};

const HODE: Record<Lang, RegExp> = {
  nb: /^Drømmer om |^Drømme om |^Drømt om /i,
  sv: /^Drömmar om |^Drömma om |^Drömt om /i,
  da: /^Drømme om |^Drømmer om |^Drømt om /i,
  // Tysk: «Träume von» styrer dativ, «Träumen von» og «Vom … träumen» finnes ogsaa.
  de: /^Träume vom |^Träumen vom |^Träume von |^Träumen von |^Vom |^Von /i,
  en: /^Dreaming (?:of|about) |^Dream about |^Dreams about /i,
};

/**
 * Alt etter kolon.
 *
 * Fra desember 2026 har testsidene titler som «Cats in dreams: black cats,
 * strays and what they mean» og «Hund im Traum: weggelaufen, gebissen oder
 * zutraulich». Halen er varianter skrevet for soekeresultatet, ikke en del av
 * symbolets navn. Uten denne regelen ble hele tittelen staaende som etikett i
 * «Relaterte droemmesymboler» og i broedsmulen.
 *
 * Trygt fordi ingen tittel hadde kolon foer de 45 ble skrevet om: kontrollert
 * mot alle 1 205 symboltitler i de fem samlingene.
 */
const KOLON = /:.*$/s;

/**
 * «… in dreams», «… im Traum», «Vom Ex träumen».
 *
 * Stedsangivelsen er ikke symbolet. Staar etter KOLON fordi den nye tittelformen
 * er «Cats in dreams: …» — kolonhalen maa vekk foerst for at dette skal treffe.
 */
const STED: Record<Lang, RegExp> = {
  nb: / i drømme$| i drømmen$/i,
  sv: / i drömmen$| i drömmar$/i,
  da: / i drømme$| i drømmen$/i,
  de: / im Traum$| träumen$/i,
  en: / in dreams$| in a dream$| in the dream$/i,
};

/**
 * Engelsk trenger ett steg til. Titlene heter «Dreaming of a beach», og naar
 * bare «Dreaming of » fjernes blir etiketten «A beach». 95 av 215 engelske
 * symboler starter slik, saa bade brikkene og enhver alfabetisk liste klumper
 * seg under A. Artikkelen sier ingenting i en etikett, og fjernes.
 */
const ARTIKKEL_EN = /^(?:a|an|the) (?=\S)/i;

/** Tysk boeyer artikkelen etter kasus: «Traeume von einer …» gir «einer …». */
const ARTIKKEL_DE = /^(?:der|die|das|den|dem|des|ein|eine|einer|einem|einen|eines) (?=\S)/i;

/** Titler som ikke følger standardmønsteret, og som blir klumpete uten hjelp. */
const OVERSTYR: Record<Lang, Record<string, string>> = {
  nb: {
    'vaere-gravid-mann': 'gravid mann',
    'baby-gutt': 'gutt eller jente',
    'utroskap-partner': 'partneren er utro',
    'fremmed-sex': 'sex med fremmed',
    'drukne-barn': 'barn som drukner',
    'fremmed': 'en fremmed',
  },
  sv: {
    'vara-gravid-man': 'gravid man',
    'baby-pojke': 'pojke eller flicka',
    'otrohet-partner': 'partnern är otrogen',
    'gravid': 'gravid',
    'drunkna-barn': 'barn som drunknar',
    'forlora-barn': 'förlora ett barn',
    'frammande-sex': 'sex med främling',
    'frammande': 'en främling',
  },
  da: {},
  de: {
    // Tysk boeyer etter «von», saa dativen henger igjen naar preposisjonen
    // fjernes: «Traeume von Haaren» gir «Haaren», «von Voegeln» gir «Voegeln».
    // En etikett som staar for seg selv skal vaere nominativ. Dativ flertall
    // paa -n kan ikke strippes mekanisk — «Schlangen» er korrekt nominativ.
    'verstorbene-person': 'verstorbene Person',
    'haare': 'Haare',
    'vogel': 'Vögel',
    // Verbfraser blir hele setninger uten hjelp.
    'jemanden-toeten': 'jemanden töten',
  },
  en: {},
};

function storForbokstav(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/**
 * Tysk dativ → nominativ for etiketter som staar for seg selv.
 *
 * «Traeume von Haaren» gir «Haaren» naar preposisjonen fjernes, men en etikett
 * i en broedsmule eller paa et kort skal vaere nominativ. Dativ flertall paa -n
 * kan ikke strippes mekanisk — «Schlangen» og «Voegeln» ser like ut, men bare
 * den andre er boeyd. Derfor en liste.
 *
 * Ligger her fordi tre steder trenger den: symbolEtiketter, displayTitle i
 * Symbol.astro og kortNavn i DagensSymbol.astro.
 */
const DE_NOMINATIV: Record<string, string> = {
  'Haaren': 'Haare',
  'Vögeln': 'Vögel',
  'Verstorbenen Person': 'Verstorbene Person',
  'Verstorbenen person': 'Verstorbene Person',
};

/** Tyske titler som er verbfraser og trenger et eget, kort navn. */
const DE_KORTFORM: Record<string, string> = {
  'Träume davon, jemanden zu töten': 'jemanden töten',
};

export function deNominativ(s: string): string {
  return DE_KORTFORM[s] ?? DE_NOMINATIV[s] ?? s;
}

/**
 * Symbolets korte navn, utledet av artikkelens tittel.
 *
 * Tre steder trengte dette og hadde hver sin kopi av reglene: denne filen,
 * `displayTitle` i Symbol.astro og `kortNavn` i DagensSymbol.astro. Kopiene
 * hadde drevet fra hverandre — én kjente «Dreams about», en annen «Vom», en
 * tredje bare «vad betyder det?» og ikke det generiske spoersmaalsmoenstret.
 * Da de 45 testsidene fikk kolontitler i desember 2026, brakk alle tre paa
 * hver sin maate. Reglene bor her naa, og er unionen av det de tre kunne.
 */
export function kortTittel(
  tittel: string,
  lang: Lang,
  { utenArtikkel = false }: { utenArtikkel?: boolean } = {},
): string {
  let s = tittel
    .replace(HALE[lang], '')
    .replace(KOLON, '')
    .replace(STED[lang], '')
    .replace(HODE[lang], '');
  // Tysk artikkel er dativrest etter «von» og skal alltid vekk: «von einer
  // Schlange» gir «einer Schlange». Engelsk artikkel er en del av navnet
  // («A beach») og fjernes bare der den klumper en liste sammen.
  if (lang === 'de') s = s.replace(ARTIKKEL_DE, '');
  if (lang === 'en' && utenArtikkel) s = s.replace(ARTIKKEL_EN, '');
  const stor = storForbokstav(s.trim());
  return lang === 'de' ? deNominativ(stor) : stor;
}

const cache = new Map<Lang, Map<string, string>>();

export function symbolEtiketter(lang: Lang): Map<string, string> {
  let m = cache.get(lang);
  if (m) return m;
  m = new Map<string, string>();
  try {
    for (const fil of readdirSync(`./src/content/${MAPPE[lang]}`)) {
      if (!fil.endsWith('.md')) continue;
      const slug = fil.slice(0, -3);
      const overstyrt = OVERSTYR[lang][slug];
      if (overstyrt) {
        m.set(slug, storForbokstav(overstyrt));
        continue;
      }
      const rå = readFileSync(`./src/content/${MAPPE[lang]}/${fil}`, 'utf8');
      const t = rå.match(/^tittel: *"(.+)"$/m)?.[1];
      // Brikkene og alfabetiske lister klumper seg under A uten dette: 95 av
      // 215 engelske symboler het «Dreaming of a …». Broedsmulen beholder
      // artikkelen, slik den alltid har gjort.
      m.set(slug, t ? kortTittel(t, lang, { utenArtikkel: true }) : storForbokstav(slug.replace(/-/g, ' ')));
    }
  } catch {
    /* tom samling — boksen filtrerer uansett bort ukjente slugger */
  }
  cache.set(lang, m);
  return m;
}
