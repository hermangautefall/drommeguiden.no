import * as Astro from 'astronomy-engine';
import { TEGN, tegnForGrad, type Tegn } from './tegn';

/**
 * Beregningslaget. Vet ingenting om UI, og UI vet ingenting om astronomi.
 *
 * Verifisert mot et kart laget av et uavhengig system (3.11.1998, 11:04,
 * Oslo): Sol 10°47′ mot 10°46′, Måne 29°17′ mot 29°14′, Ascendant 11°13′
 * mot 11°10′ Skytten. Tre uavhengige størrelser innenfor tre bueminutter.
 *
 * Astronomy Engine er MIT-lisensiert. Det var et bevisst valg framfor
 * Swiss Ephemeris, som er AGPL eller kommersiell — AGPL ville krevd at
 * kildekoden til hele nettstedet ble publisert.
 */

export interface Fodselsdata {
  aar: number;
  maaned: number;  // 1–12
  dag: number;
  /** Lokal tid på fødestedet. Utelates når klokkeslettet er ukjent. */
  time?: number;
  minutt?: number;
  breddegrad: number;
  lengdegrad: number;
  /** IANA-sone, f.eks. 'Europe/Oslo'. Følger med bydataene. */
  tidssone: string;
  /**
   * Locale for klokkeslettet i månens tegnskifte. Alle fem språk på
   * nettstedet skriver 22:10 likt, så dette endrer ingenting i dag — men
   * motoren skal ikke anta norsk.
   */
  locale?: string;
}

export interface Plassering {
  tegn: Tegn;
  lengdegrad: number;
}

export interface MaaneSvar extends Plassering {
  /**
   * Månen flytter seg ~13° i døgnet og står som regel i samme tegn hele
   * dagen. Når den ikke gjør det, er dette tegnet den skifter til og
   * klokkeslettet — så vi kan si «Månen gikk fra Tvillingene til Krepsen
   * kl. 14:20» i stedet for å nekte å svare.
   */
  skifteTil?: Tegn;
  skifteKl?: string;
}

export interface Horoskop {
  sol: Plassering;
  maane: MaaneSvar;
  /** Krever klokkeslett. Ascendanten flytter seg ~1° hvert fjerde minutt. */
  ascendant?: Plassering;
  utc: Date;
  /** Offsetten som faktisk ble brukt, i minutter. Vises for etterprøving. */
  offsetMinutter: number;
}

/**
 * Lokal tid → UTC, med historisk korrekt sommertid.
 *
 * Nettleseren og Node har hele IANA-databasen innebygd. Vi trenger derfor
 * verken et tidssonebibliotek eller et API-kall — bare `Intl`.
 *
 * Framgangsmåten: gjett at lokal tid er UTC, se hvilken veggklokke den
 * gjetningen gir i sonen, og korriger med differansen. To runder holder
 * for alle soner, også de med halvtimes- og 45-minuttersoffset.
 */
export function tilUTC(
  aar: number, maaned: number, dag: number,
  time: number, minutt: number, tidssone: string,
): { utc: Date; offsetMinutter: number } {
  const oensket = Date.UTC(aar, maaned - 1, dag, time, minutt);
  let gjett = oensket;

  for (let i = 0; i < 2; i++) {
    const deler = new Intl.DateTimeFormat('en-US', {
      timeZone: tidssone, hour12: false,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    }).formatToParts(new Date(gjett));

    const f = (t: string) => Number(deler.find((d) => d.type === t)!.value);
    // 24:00 forekommer i enkelte miljøer; normaliser til 0.
    const t24 = f('hour') % 24;
    const veggklokke = Date.UTC(f('year'), f('month') - 1, f('day'), t24, f('minute'), f('second'));
    gjett += oensket - veggklokke;
  }

  return { utc: new Date(gjett), offsetMinutter: (gjett - oensket) / -60000 };
}

function solLengdegrad(utc: Date): number {
  return Astro.Ecliptic(Astro.GeoVector(Astro.Body.Sun, utc, true)).elon;
}

function maaneLengdegrad(utc: Date): number {
  return Astro.Ecliptic(Astro.GeoMoon(utc)).elon;
}

/**
 * Ascendanten: tegnet som stiger over østhorisonten.
 *
 * Lukket formel av lokal stjernetid, ekliptikkens helning og breddegrad.
 * Trenger ingen husberegning og dermed ikke noe tyngre bibliotek.
 */
function ascendantLengdegrad(utc: Date, breddegrad: number, lengdegrad: number): number {
  const gst = Astro.SiderealTime(utc);                            // timer
  const lst = (((gst * 15 + lengdegrad) % 360) + 360) % 360;      // grader
  const e = (23.4392911 * Math.PI) / 180;
  const t = (lst * Math.PI) / 180;
  const f = (breddegrad * Math.PI) / 180;
  const asc = Math.atan2(Math.cos(t), -(Math.sin(t) * Math.cos(e) + Math.tan(f) * Math.sin(e)));
  return ((asc * 180) / Math.PI + 360) % 360;
}

/** Finner klokkeslettet Månen bytter tegn, hvis den gjør det det døgnet. */
function maaneSkifte(
  aar: number, maaned: number, dag: number, tidssone: string, locale: string,
): { tegn: Tegn; kl: string } | undefined {
  const start = tilUTC(aar, maaned, dag, 0, 0, tidssone).utc;
  const slutt = tilUTC(aar, maaned, dag, 23, 59, tidssone).utc;
  const ved = tegnForGrad(maaneLengdegrad(start));
  const til = tegnForGrad(maaneLengdegrad(slutt));
  if (ved.id === til.id) return undefined;

  // Binærsøk ned til minuttet.
  let lav = start.getTime(), hoey = slutt.getTime();
  while (hoey - lav > 60_000) {
    const midt = (lav + hoey) / 2;
    if (tegnForGrad(maaneLengdegrad(new Date(midt))).id === ved.id) lav = midt;
    else hoey = midt;
  }
  const kl = new Intl.DateTimeFormat(locale, {
    timeZone: tidssone, hour: '2-digit', minute: '2-digit', hour12: false,
  }).format(new Date(hoey));
  return { tegn: til, kl };
}

export function beregnHoroskop(d: Fodselsdata): Horoskop {
  const harKlokkeslett = d.time !== undefined && d.minutt !== undefined;
  // Uten klokkeslett regner vi fra kl. 12 — midt i døgnet gir minst mulig
  // avvik for Solen, og Månen håndteres eksplisitt med skifte-logikken.
  const { utc, offsetMinutter } = tilUTC(
    d.aar, d.maaned, d.dag,
    harKlokkeslett ? d.time! : 12,
    harKlokkeslett ? d.minutt! : 0,
    d.tidssone,
  );

  const solLon = solLengdegrad(utc);
  const maaneLon = maaneLengdegrad(utc);

  const maane: MaaneSvar = { tegn: tegnForGrad(maaneLon), lengdegrad: maaneLon };
  if (!harKlokkeslett) {
    const skifte = maaneSkifte(d.aar, d.maaned, d.dag, d.tidssone, d.locale ?? 'nb-NO');
    if (skifte) {
      maane.skifteTil = skifte.tegn;
      maane.skifteKl = skifte.kl;
    }
  }

  const horoskop: Horoskop = {
    sol: { tegn: tegnForGrad(solLon), lengdegrad: solLon },
    maane,
    utc,
    offsetMinutter,
  };

  if (harKlokkeslett) {
    const ascLon = ascendantLengdegrad(utc, d.breddegrad, d.lengdegrad);
    horoskop.ascendant = { tegn: tegnForGrad(ascLon), lengdegrad: ascLon };
  }

  return horoskop;
}

/** Elementfordeling over de plasseringene vi faktisk har. */
export function elementfordeling(h: Horoskop): Record<string, number> {
  const ut: Record<string, number> = { ild: 0, jord: 0, luft: 0, vann: 0 };
  for (const p of [h.sol, h.maane, h.ascendant]) {
    if (p) ut[p.tegn.element]++;
  }
  return ut;
}

export { TEGN };
