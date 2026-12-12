import type { KalkulatorLang } from '../kalkulatorer';
import type { Element, Kvalitet, Planet, Tegn } from './tegn';

/**
 * Navnene på tegn, planeter, elementer og kvaliteter — ett sett per språk.
 *
 * Strukturen ligger i tegn.ts og er den samme overalt; bare ordene er
 * forskjellige. Delingen gjør at motoren og hjulet kan regne og tegne uten
 * å vite hvilket språk siden står på.
 *
 * Datospennene skrives ikke ut for hånd på fem språk. De ligger som
 * [måned, dag] i tegn.ts og formateres med Intl, som gir «21. mars»,
 * «21 mars» og «21. März» fra samme tall.
 */

export const TEGN_NAVN: Record<KalkulatorLang, Record<string, string>> = {
  nb: {
    vaeren: 'Væren', tyren: 'Tyren', tvillingene: 'Tvillingene', krepsen: 'Krepsen',
    loeven: 'Løven', jomfruen: 'Jomfruen', vekten: 'Vekten', skorpionen: 'Skorpionen',
    skytten: 'Skytten', steinbukken: 'Steinbukken', vannmannen: 'Vannmannen', fiskene: 'Fiskene',
  },
  sv: {
    vaeren: 'Väduren', tyren: 'Oxen', tvillingene: 'Tvillingarna', krepsen: 'Kräftan',
    loeven: 'Lejonet', jomfruen: 'Jungfrun', vekten: 'Vågen', skorpionen: 'Skorpionen',
    skytten: 'Skytten', steinbukken: 'Stenbocken', vannmannen: 'Vattumannen', fiskene: 'Fiskarna',
  },
  da: {
    vaeren: 'Vædderen', tyren: 'Tyren', tvillingene: 'Tvillingerne', krepsen: 'Krebsen',
    loeven: 'Løven', jomfruen: 'Jomfruen', vekten: 'Vægten', skorpionen: 'Skorpionen',
    skytten: 'Skytten', steinbukken: 'Stenbukken', vannmannen: 'Vandmanden', fiskene: 'Fiskene',
  },
  de: {
    vaeren: 'Widder', tyren: 'Stier', tvillingene: 'Zwillinge', krepsen: 'Krebs',
    loeven: 'Löwe', jomfruen: 'Jungfrau', vekten: 'Waage', skorpionen: 'Skorpion',
    skytten: 'Schütze', steinbukken: 'Steinbock', vannmannen: 'Wassermann', fiskene: 'Fische',
  },
  en: {
    vaeren: 'Aries', tyren: 'Taurus', tvillingene: 'Gemini', krepsen: 'Cancer',
    loeven: 'Leo', jomfruen: 'Virgo', vekten: 'Libra', skorpionen: 'Scorpio',
    skytten: 'Sagittarius', steinbukken: 'Capricorn', vannmannen: 'Aquarius', fiskene: 'Pisces',
  },
};

export const PLANET_NAVN: Record<KalkulatorLang, Record<Planet, string>> = {
  nb: { mars: 'Mars', venus: 'Venus', merkur: 'Merkur', maanen: 'Månen', solen: 'Solen',
        pluto: 'Pluto', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptun: 'Neptun' },
  sv: { mars: 'Mars', venus: 'Venus', merkur: 'Merkurius', maanen: 'Månen', solen: 'Solen',
        pluto: 'Pluto', jupiter: 'Jupiter', saturn: 'Saturnus', uranus: 'Uranus', neptun: 'Neptunus' },
  da: { mars: 'Mars', venus: 'Venus', merkur: 'Merkur', maanen: 'Månen', solen: 'Solen',
        pluto: 'Pluto', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptun: 'Neptun' },
  de: { mars: 'Mars', venus: 'Venus', merkur: 'Merkur', maanen: 'Mond', solen: 'Sonne',
        pluto: 'Pluto', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptun: 'Neptun' },
  en: { mars: 'Mars', venus: 'Venus', merkur: 'Mercury', maanen: 'Moon', solen: 'Sun',
        pluto: 'Pluto', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptun: 'Neptune' },
};

export const ELEMENT_NAVN: Record<KalkulatorLang, Record<Element, string>> = {
  nb: { ild: 'Ild',   jord: 'Jord', luft: 'Luft', vann: 'Vann' },
  sv: { ild: 'Eld',   jord: 'Jord', luft: 'Luft', vann: 'Vatten' },
  da: { ild: 'Ild',   jord: 'Jord', luft: 'Luft', vann: 'Vand' },
  de: { ild: 'Feuer', jord: 'Erde', luft: 'Luft', vann: 'Wasser' },
  en: { ild: 'Fire',  jord: 'Earth', luft: 'Air', vann: 'Water' },
};

export const KVALITET_NAVN: Record<KalkulatorLang, Record<Kvalitet, string>> = {
  nb: { kardinal: 'Kardinal', fast: 'Fast',  bevegelig: 'Bevegelig' },
  sv: { kardinal: 'Kardinal', fast: 'Fast',  bevegelig: 'Rörlig' },
  da: { kardinal: 'Kardinal', fast: 'Fast',  bevegelig: 'Bevægelig' },
  de: { kardinal: 'Kardinal', fast: 'Fix',   bevegelig: 'Veränderlich' },
  en: { kardinal: 'Cardinal', fast: 'Fixed', bevegelig: 'Mutable' },
};

/**
 * Locale for datoformatering.
 *
 * Engelsk bruker en-GB: resten av det engelske innholdet på nettstedet er
 * konsekvent britisk, og «21 March» hører til der «March 21» ikke gjør det.
 */
const DATO_LOCALE: Record<KalkulatorLang, string> = {
  nb: 'nb-NO', sv: 'sv-SE', da: 'da-DK', de: 'de-DE', en: 'en-GB',
};

function datoOrd(lang: KalkulatorLang, [maaned, dag]: [number, number]): string {
  // Året er vilkårlig; bare måned og dag vises. 2001 er ikke skuddår, så
  // 29. februar kan ikke oppstå ved et uhell.
  return new Intl.DateTimeFormat(DATO_LOCALE[lang], { day: 'numeric', month: 'long' })
    .format(new Date(Date.UTC(2001, maaned - 1, dag)));
}

/** «21. mars – 19. april», på riktig språk. */
export function datoSpenn(lang: KalkulatorLang, tegn: Tegn): string {
  return `${datoOrd(lang, tegn.fra)} – ${datoOrd(lang, tegn.til)}`;
}

/** Tegnnavnene som ett oppslag id → navn, til bruk i nettleseren. */
export function tegnNavn(lang: KalkulatorLang): Record<string, string> {
  return TEGN_NAVN[lang];
}
