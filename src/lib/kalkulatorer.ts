import { supportedLangs, type Lang } from '../i18n/config';

/**
 * Spraakene kalkulatortekstene faktisk er skrevet for.
 *
 * `sti` under er Partial fordi en sidefil kan mangle paa et spraak. Tekstene i
 * lib/astrologi er en annen sak: de er ikke skrevet paa fransk, og typen deres
 * skal ikke late som det. Et `Record<Lang, …>` der ville gitt `undefined` ved
 * oppslag paa fransk — og siden prosjektet verken har `tsc` eller
 * `astro check`, uten at noe sa fra foer siden var tom. Naar fransk engang
 * faar kalkulator, er det denne typen som skal utvides, og da peker den paa
 * alt som maa fylles.
 */
// Fransk og nederlandsk har ingen kalkulatorsider. De staar utenfor her i
// stedet for aa faa tomme oppfoeringer i hvert eneste kalkulatorkart:
// `Exclude` gjoer at spraakdekning.py krever dem der de hoerer hjemme, og
// ikke der de ikke gjoer det. Tas et av dem inn, maa alle kartene fylles.
export type KalkulatorLang = Exclude<Lang, 'fr' | 'nl'>;

/**
 * Registeret over kalkulatorer.
 *
 * Header-menyen, footer-kolonnen og hreflang-settet leser herfra, saa en ny
 * kalkulator skal vaere én oppfoering i KALKULATORER og ingenting mer. Sidefilen
 * maa fortsatt lages, men ingen meny trenger aa roeres.
 *
 * `sti` er Partial med vilje: en kalkulator kan finnes paa norsk lenge foer den
 * finnes paa tysk, og da skal den tyske menyen ikke vise en lenke til en side
 * som ikke er bygd. Mangler spraaket, faller oppfoeringen ut av menyen der.
 */
export interface Kalkulator {
  /** Intern noekkel. Brukes av statiske-alternates for hreflang. */
  id: string;
  /** URL per spraak, med skraastrek i begge ender. Spraak som mangler, utelates. */
  sti: Partial<Record<Lang, string>>;
  /** Navnet i menyen. */
  navn: Partial<Record<Lang, string>>;
  /** Én linje under navnet i nedtrekksmenyen. */
  undertekst: Partial<Record<Lang, string>>;
}

export const KALKULATORER: Kalkulator[] = [
  {
    id: 'bigThree',
    sti: {
      nb: '/kalkulator/sol-mane-ascendant/',
      sv: '/sv/kalkylator/sol-mane-ascendent/',
      da: '/da/beregner/sol-maane-ascendant/',
      de: '/de/rechner/sonne-mond-aszendent/',
      en: '/en/calculator/sun-moon-rising/',
    },
    navn: {
      nb: 'Sol, måne og ascendant',
      sv: 'Sol, måne och ascendent',
      da: 'Sol, måne og ascendant',
      de: 'Sonne, Mond und Aszendent',
      en: 'Sun, moon and rising sign',
    },
    undertekst: {
      nb: 'Finn ditt Big 3',
      sv: 'Hitta din Big 3',
      da: 'Find din Big 3',
      de: 'Deine Big 3 berechnen',
      en: 'Find your Big 3',
    },
  },
];

export interface KalkulatorLenke {
  id: string;
  href: string;
  navn: string;
  undertekst: string;
}

/** Kalkulatorene som finnes paa dette spraaket, i registerets rekkefoelge. */
export function kalkulatorerFor(lang: Lang): KalkulatorLenke[] {
  return KALKULATORER.flatMap((k) => {
    const href = k.sti[lang];
    const navn = k.navn[lang];
    if (!href || !navn) return [];
    return [{ id: k.id, href, navn, undertekst: k.undertekst[lang] ?? '' }];
  });
}

/** Spraakene en gitt kalkulator finnes paa. Brukes til hreflang. */
export function spraakFor(id: string): Lang[] {
  const k = KALKULATORER.find((x) => x.id === id);
  if (!k) return [];
  return supportedLangs.filter((l) => Boolean(k.sti[l]));
}

/** URL-en til en kalkulator paa et spraak, eller undefined om den ikke finnes der. */
export function stiFor(id: string, lang: Lang): string | undefined {
  return KALKULATORER.find((x) => x.id === id)?.sti[lang];
}
