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
const MAPPE: Record<Lang, string> = { nb: 'drommer', sv: 'drommer-sv', da: 'drommer-da', de: 'drommer-de', en: 'drommer-en', fr: 'drommer-fr', nl: 'drommer-nl', it: 'drommer-it' };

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
  // Fransk setter et ikke-brytende mellomrom foran spoersmaalstegnet. Klassen
  // tar baade det og et vanlig, slik at halen kuttes uansett hvilket som sto der.
  fr: / — [^—]*[?]$/,
  nl: / — [^—]*\?$/,
  it: / — [^—]*\?$/,
};

const HODE: Record<Lang, RegExp> = {
  nb: /^Drømmer om |^Drømme om |^Drømt om /i,
  sv: /^Drömmar om |^Drömma om |^Drömt om /i,
  da: /^Drømme om |^Drømmer om |^Drømt om /i,
  // Tysk: «Träume von» styrer dativ, «Träumen von» og «Vom … träumen» finnes ogsaa.
  de: /^Träume vom |^Träumen vom |^Träume von |^Träumen von |^Vom |^Von /i,
  en: /^Dreaming (?:of|about) |^Dream about |^Dreams about /i,
  // Reserve for franske titler som ikke foelger moensteret. Hovedregelen er
  // FR_HODE under — fransk kan ikke bare stryke hodet.
  fr: /^Rêver |^Rêves? /i,
  // Nederlandsk foelger de germanske: hodet kan strykes rent, og
  // «slangen» staar igjen som en etikett som passer i en setning.
  nl: /^Dromen over |^Dromen van |^Gedroomd over /i,
  // Italiensk: «Sognare X» er grunnformen. «Sognare di» tar infinitiv
  // («sognare di volare»), «Sogni di» staar i noen titler som begynner med
  // substantivet. Alle tre kuttes, slik at etiketten blir selve symbolet.
  it: /^Sognare di |^Sognare |^Sogni di |^Sognato /i,
};

/**
 * Fransk hode: preposisjonen vekk, artikkelen tilbake.
 *
 * «Rêver du feu» er «rêver» + «de» + «le feu». Stryker man hele «Rêver du »,
 * slik de fire andre spraakene kan stryke sitt hode, staar «feu» igjen uten
 * artikkel — og da kan etiketten ikke settes tilbake i en setning, for
 * «rêver de feu» er ikke fransk. Sammentrekningene loeses derfor opp:
 * du→le, des→les, de l’→l’, de la→la. Etter «d’» staar artikkelen allerede
 * i etiketten («d’un serpent» gir «un serpent»), og etter «de» staar det et
 * substantiv uten artikkel («de serpents» gir «serpents»).
 *
 * Rekkefoelgen er ikke vilkaarlig: «de la » og «de l’» maa proeves foer
 * «de », ellers spiser den korte varianten forbokstaven i artikkelen.
 * `deFr` lenger ned er veien tilbake.
 */
const FR_HODE: [RegExp, string][] = [
  [/^Rêver du /i, 'le '],
  [/^Rêver des /i, 'les '],
  [/^Rêver de la /i, 'la '],
  [/^Rêver de l['\u2019]/i, 'l\u2019'],
  [/^Rêver d['\u2019]/i, ''],
  [/^Rêver de /i, ''],
  [/^Rêves? du /i, 'le '],
  [/^Rêves? des /i, 'les '],
  [/^Rêves? de la /i, 'la '],
  [/^Rêves? de l['\u2019]/i, 'l\u2019'],
  [/^Rêves? d['\u2019]/i, ''],
  [/^Rêves? de /i, ''],
];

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
  fr: / en rêve$| dans un rêve$| dans les rêves$| dans le rêve$/i,
  nl: / in dromen$| in een droom$| in de droom$/i,
  it: / nei sogni$| in sogno$| nel sogno$| in un sogno$/i,
};

/**
 * Engelsk trenger ett steg til. Titlene heter «Dreaming of a beach», og naar
 * bare «Dreaming of » fjernes blir etiketten «A beach». 95 av 215 engelske
 * symboler starter slik, saa bade brikkene og enhver alfabetisk liste klumper
 * seg under A. Artikkelen sier ingenting i en etikett, og fjernes.
 */
const ARTIKKEL_EN = /^(?:a|an|the) (?=\S)/i;

/**
 * Fransk, som engelsk: etter at preposisjonen er strippet staar artikkelen
 * igjen — «Rêver d’un serpent» gir «un serpent». Den fjernes bare der den
 * klumper en liste sammen, slik ARTIKKEL_EN brukes. «l’» har ingen
 * mellomrom etter seg og maa derfor ha sitt eget alternativ.
 *
 * `votre` staar med, og det er ikke en artikkel. Fransk uttrykker flere av
 * disse droemmene med eieform der de andre spraakene har artikkel: «Rêver de
 * votre ex», «Rêver de votre père décédé». Uten den ville tre oppslag havnet
 * under V i den alfabetiske listen, og «Votre ex» hoerer under E.
 *
 * «son», «sa» og «ses» staar der av samme grunn: «Rêver de ses oreilles»
 * hoerer under O, ikke under S. At «son» ogsaa er substantivet «lyd» gjoer
 * ikke noe: moensteret river bare av eieformen med etterfoelgende mellomrom
 * i begynnelsen av etiketten, saa «Le son» blir «son», ikke tomt.
 */
const ARTIKKEL_FR = /^(?:un|une|des|le|la|les|du|votre|vos|son|sa|ses)\s+|^l['\u2019]/i;

/**
 * Nederlandsk har tre artikler: ubestemt «een», bestemt «de» og «het».
 *
 * Uten dette havnet sju av de foerste 24 symbolsidene under E i A-Z-registeret
 * — «een auto», «een beer», «een hond», «een huis», «een kat», «een kind» og
 * «een kraai» — i stedet for under A, B, H og K. Registeret er en av de mest
 * lenkerike sidene paa hvert spraak, saa feilen rammer bredt.
 *
 * `een` boeyes ikke etter kjoenn slik franske `un/une` gjoer, saa listen er
 * kort. «Het» maa staa foer «de» i alternativene bare av lesbarhetshensyn;
 * de kan ikke overlappe.
 */
const ARTIKKEL_NL = /^(?:een|het|de)\s+(?=\S)/i;

/**
 * Italiensk har flest artikler av alle spraakene her: bestemt «il», «lo»,
 * «la», «i», «gli», «le», ubestemt «un», «uno», «una», pluss de elliderte
 * «l'» og «un'» som ikke har mellomrom etter seg og derfor maa ha egne
 * alternativer, slik «l'» har det i ARTIKKEL_FR.
 *
 * Uten dette klumpet hele registeret seg under tre bokstaver: «Un gatto»,
 * «Un koala», «Una casa» og «Uno xilofono» under U, «Il mare», «I jeans» og
 * «Il whisky» under I, «La morte» og «Lo yoga» under L. Verre: de fem
 * laanebokstavene J, K, W, X og Y ville aldri blitt tatt i bruk, fordi ordet
 * som avgjoer bokstaven aldri staar foerst. Det er nettopp de bokstavene den
 * italienske A-Z-siden holder av plass til.
 *
 * At «la», «le» og «i» ogsaa er pronomen gjoer ikke noe: moensteret river
 * bare av et ord med etterfoelgende mellomrom heilt i starten av etiketten.
 */
const ARTIKKEL_IT = /^(?:un|uno|una|il|lo|la|i|gli|le)\s+(?=\S)|^(?:un|l)['\u2019]/i;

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
  fr: {},
  // Fylles naar de nederlandske titlene finnes. Tom er riktigere enn
  // gjettede unntak: et unntak som ikke treffer, skjuler at det mangler.
  nl: {},
  it: {},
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
 * «rêver» + en fransk etikett: preposisjonen `de` satt riktig sammen.
 *
 * Motsatt vei av FR_HODE. Brukes der en mal setter symbolnavnet inn i en
 * setning — i praksis FAQPage-schemaet paa symbolsidene, som Google leser.
 * «rêver de un serpent» er ikke fransk, og en mal med `de ${navn}` gir
 * nettopp det paa hver side der etiketten har artikkel.
 *
 * Etiketten er smaa bokstaver der den brukes, saa `de l’eau` og `de la mort`
 * treffer paa små `l` og `la`.
 */
export function deFr(etikett: string): string {
  const e = etikett.trim();
  if (/^les /i.test(e)) return `des ${e.slice(4)}`;
  if (/^le /i.test(e)) return `du ${e.slice(3)}`;
  if (/^la /i.test(e)) return `de la ${e.slice(3)}`;
  if (/^l['\u2019]/i.test(e)) return `de ${e}`;
  // Elisjon foran vokal. `h` staar utenfor med vilje: fransk har baade stum
  // og aspirert h («d’un hibou», men «de la hache»), og de kan ikke skilles
  // mekanisk. Etikettene i korpuset har artikkel der substantivet trenger en,
  // saa `h` uten artikkel er sjeldent nok til aa la staa.
  if (/^[aàâeéèêëiîïoôuùûy]/i.test(e)) return `d\u2019${e}`;
  return `de ${e}`;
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
    .replace(STED[lang], '');
  if (lang === 'fr') {
    const treff = FR_HODE.find(([m]) => m.test(s));
    s = treff ? s.replace(treff[0], treff[1]) : s.replace(HODE.fr, '');
  } else {
    s = s.replace(HODE[lang], '');
  }
  // Tysk artikkel er dativrest etter «von» og skal alltid vekk: «von einer
  // Schlange» gir «einer Schlange». Engelsk artikkel er en del av navnet
  // («A beach») og fjernes bare der den klumper en liste sammen.
  if (lang === 'de') s = s.replace(ARTIKKEL_DE, '');
  if (lang === 'en' && utenArtikkel) s = s.replace(ARTIKKEL_EN, '');
  if (lang === 'fr' && utenArtikkel) s = s.replace(ARTIKKEL_FR, '');
  if (lang === 'nl' && utenArtikkel) s = s.replace(ARTIKKEL_NL, '');
  if (lang === 'it' && utenArtikkel) s = s.replace(ARTIKKEL_IT, '');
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
