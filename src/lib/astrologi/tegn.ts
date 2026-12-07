/**
 * De tolv tegnene — bare det som er likt på alle språk.
 *
 * Navn på tegn, planeter, elementer og kvaliteter ligger i tekst.ts, én
 * tabell per språk. Her står strukturen: rekkefølgen, glyf-ID-en, hvilket
 * element og hvilken kvalitet tegnet har, og hvem som hersker det.
 *
 * `fra`/`til` er [måned, dag] og ikke ferdig formatert tekst, så datoene
 * kan skrives «21. mars», «21 mars» og «21. März» fra samme kilde. De er
 * de omtrentlige datoene folk kjenner fra magasinhoroskoper, og brukes
 * BARE til å vise et spenn i oversikten — aldri til å regne ut hvilket
 * tegn noen har. Solens inngang i et tegn forskyver seg med opptil et døgn
 * fra år til år, og det er nettopp den feilen denne kalkulatoren finnes
 * for å unngå.
 */
export type Element = 'ild' | 'jord' | 'luft' | 'vann';
export type Kvalitet = 'kardinal' | 'fast' | 'bevegelig';
export type Planet =
  | 'mars' | 'venus' | 'merkur' | 'maanen' | 'solen' | 'pluto'
  | 'jupiter' | 'saturn' | 'uranus' | 'neptun';

export interface Tegn {
  /** Stabil nøkkel. Brukes i oppslag, i glyf-ID-er og på tvers av språk. */
  id: string;
  element: Element;
  kvalitet: Kvalitet;
  hersker: Planet;
  /** [måned, dag]. Omtrentlig, kun til visning. Se merknaden over. */
  fra: [number, number];
  til: [number, number];
}

export const TEGN: Tegn[] = [
  { id: 'vaeren',      element: 'ild',  kvalitet: 'kardinal',  hersker: 'mars',    fra: [3, 21],  til: [4, 19] },
  { id: 'tyren',       element: 'jord', kvalitet: 'fast',      hersker: 'venus',   fra: [4, 20],  til: [5, 20] },
  { id: 'tvillingene', element: 'luft', kvalitet: 'bevegelig', hersker: 'merkur',  fra: [5, 21],  til: [6, 20] },
  { id: 'krepsen',     element: 'vann', kvalitet: 'kardinal',  hersker: 'maanen',  fra: [6, 21],  til: [7, 22] },
  { id: 'loeven',      element: 'ild',  kvalitet: 'fast',      hersker: 'solen',   fra: [7, 23],  til: [8, 22] },
  { id: 'jomfruen',    element: 'jord', kvalitet: 'bevegelig', hersker: 'merkur',  fra: [8, 23],  til: [9, 22] },
  { id: 'vekten',      element: 'luft', kvalitet: 'kardinal',  hersker: 'venus',   fra: [9, 23],  til: [10, 22] },
  { id: 'skorpionen',  element: 'vann', kvalitet: 'fast',      hersker: 'pluto',   fra: [10, 23], til: [11, 21] },
  { id: 'skytten',     element: 'ild',  kvalitet: 'bevegelig', hersker: 'jupiter', fra: [11, 22], til: [12, 21] },
  { id: 'steinbukken', element: 'jord', kvalitet: 'kardinal',  hersker: 'saturn',  fra: [12, 22], til: [1, 19] },
  { id: 'vannmannen',  element: 'luft', kvalitet: 'fast',      hersker: 'uranus',  fra: [1, 20],  til: [2, 18] },
  { id: 'fiskene',     element: 'vann', kvalitet: 'bevegelig', hersker: 'neptun',  fra: [2, 19],  til: [3, 20] },
];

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
