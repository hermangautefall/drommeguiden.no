/**
 * De tolv tegnene, med norske navn og de egenskapene kalkulatoren viser.
 *
 * `fra`/`til` er de omtrentlige datoene folk kjenner fra magasinhoroskoper.
 * De brukes BARE til å vise et spenn i oversikten — aldri til å regne ut
 * hvilket tegn noen har. Solens inngang i et tegn forskyver seg med opptil
 * et døgn fra år til år, og det er nettopp den feilen denne kalkulatoren
 * finnes for å unngå.
 */
export type Element = 'ild' | 'jord' | 'luft' | 'vann';
export type Kvalitet = 'kardinal' | 'fast' | 'bevegelig';

export interface Tegn {
  /** Stabil nøkkel, brukt i URLer og oppslag. */
  id: string;
  navn: string;
  /** Formen som brukes etter «i»: «Sol i Skorpionen». */
  iForm: string;
  glyf: string;
  element: Element;
  kvalitet: Kvalitet;
  hersker: string;
  /** Omtrentlig, kun til visning. Se merknaden over. */
  fra: string;
  til: string;
  stikkord: [string, string, string];
}

export const TEGN: Tegn[] = [
  { id: 'vaeren', navn: 'Væren', iForm: 'Væren', glyf: '♈',
    element: 'ild', kvalitet: 'kardinal', hersker: 'Mars',
    fra: '21. mars', til: '19. april',
    stikkord: ['direkte', 'utålmodig', 'initiativrik'] },

  { id: 'tyren', navn: 'Tyren', iForm: 'Tyren', glyf: '♉',
    element: 'jord', kvalitet: 'fast', hersker: 'Venus',
    fra: '20. april', til: '20. mai',
    stikkord: ['sanselig', 'standhaftig', 'tålmodig'] },

  { id: 'tvillingene', navn: 'Tvillingene', iForm: 'Tvillingene', glyf: '♊',
    element: 'luft', kvalitet: 'bevegelig', hersker: 'Merkur',
    fra: '21. mai', til: '20. juni',
    stikkord: ['nysgjerrig', 'rastløs', 'språklig'] },

  { id: 'krepsen', navn: 'Krepsen', iForm: 'Krepsen', glyf: '♋',
    element: 'vann', kvalitet: 'kardinal', hersker: 'Månen',
    fra: '21. juni', til: '22. juli',
    stikkord: ['beskyttende', 'minnesterk', 'nærtagende'] },

  { id: 'loeven', navn: 'Løven', iForm: 'Løven', glyf: '♌',
    element: 'ild', kvalitet: 'fast', hersker: 'Solen',
    fra: '23. juli', til: '22. august',
    stikkord: ['varm', 'stolt', 'raus'] },

  { id: 'jomfruen', navn: 'Jomfruen', iForm: 'Jomfruen', glyf: '♍',
    element: 'jord', kvalitet: 'bevegelig', hersker: 'Merkur',
    fra: '23. august', til: '22. september',
    stikkord: ['presis', 'hjelpsom', 'selvkritisk'] },

  { id: 'vekten', navn: 'Vekten', iForm: 'Vekten', glyf: '♎',
    element: 'luft', kvalitet: 'kardinal', hersker: 'Venus',
    fra: '23. september', til: '22. oktober',
    stikkord: ['avveiende', 'sosial', 'konfliktsky'] },

  { id: 'skorpionen', navn: 'Skorpionen', iForm: 'Skorpionen', glyf: '♏',
    element: 'vann', kvalitet: 'fast', hersker: 'Pluto',
    fra: '23. oktober', til: '21. november',
    stikkord: ['intens', 'gjennomtrengende', 'lojal'] },

  { id: 'skytten', navn: 'Skytten', iForm: 'Skytten', glyf: '♐',
    element: 'ild', kvalitet: 'bevegelig', hersker: 'Jupiter',
    fra: '22. november', til: '21. desember',
    stikkord: ['utforskende', 'ærlig', 'frihetstrengende'] },

  { id: 'steinbukken', navn: 'Steinbukken', iForm: 'Steinbukken', glyf: '♑',
    element: 'jord', kvalitet: 'kardinal', hersker: 'Saturn',
    fra: '22. desember', til: '19. januar',
    stikkord: ['utholdende', 'ansvarlig', 'reservert'] },

  { id: 'vannmannen', navn: 'Vannmannen', iForm: 'Vannmannen', glyf: '♒',
    element: 'luft', kvalitet: 'fast', hersker: 'Uranus',
    fra: '20. januar', til: '18. februar',
    stikkord: ['egenrådig', 'prinsippfast', 'distansert'] },

  { id: 'fiskene', navn: 'Fiskene', iForm: 'Fiskene', glyf: '♓',
    element: 'vann', kvalitet: 'bevegelig', hersker: 'Neptun',
    fra: '19. februar', til: '20. mars',
    stikkord: ['mottakelig', 'drømmende', 'grenseløs'] },
];

export const ELEMENT_NAVN: Record<Element, string> = {
  ild: 'Ild', jord: 'Jord', luft: 'Luft', vann: 'Vann',
};

export const KVALITET_NAVN: Record<Kvalitet, string> = {
  kardinal: 'Kardinal', fast: 'Fast', bevegelig: 'Bevegelig',
};

/** Tegnet en ekliptisk lengdegrad faller i. 0° = 0° Væren. */
export function tegnForGrad(lengdegrad: number): Tegn {
  const l = ((lengdegrad % 360) + 360) % 360;
  return TEGN[Math.floor(l / 30)];
}

/** Grader og bueminutter inn i tegnet, for visning: «10°46′». */
export function gradITegn(lengdegrad: number): { grader: number; minutter: number } {
  const l = ((lengdegrad % 360) + 360) % 360;
  const inn = l - Math.floor(l / 30) * 30;
  const grader = Math.floor(inn);
  const minutter = Math.round((inn - grader) * 60);
  // 59,7′ runder til 60 — flytt det opp til neste hele grad i stedet.
  return minutter === 60 ? { grader: grader + 1, minutter: 0 } : { grader, minutter };
}

export function formaterGrad(lengdegrad: number): string {
  const { grader, minutter } = gradITegn(lengdegrad);
  return `${grader}°${String(minutter).padStart(2, '0')}′`;
}

export function tegnMedId(id: string): Tegn | undefined {
  return TEGN.find((t) => t.id === id);
}
