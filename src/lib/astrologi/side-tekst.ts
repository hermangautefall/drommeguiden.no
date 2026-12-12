import type { KalkulatorLang } from '../kalkulatorer';

/**
 * Brødteksten på kalkulatorsiden, ett sett per språk.
 *
 * Tekstene er skrevet på hvert språk, ikke oversatt ord for ord. Det
 * merkes særlig på eksemplene: den norske nevner 19. og 20. april fordi
 * det er der overgangen bommer oftest, og den svenske og danske sier det
 * samme med sine egne vendinger.
 *
 * `avsnitt`-feltene er HTML, men bare med <strong>. De settes med
 * set:html, og ingenting her kommer utenfra.
 */
export interface SideTekst {
  tittel: string;
  beskrivelse: string;
  merkelapp: string;
  overskrift: string;
  ingress: string;
  bildeAlt: string;
  /** Underteksten på delingsbildet. Kortere enn ingressen, som må få plass. */
  ogUnder: string;
  h2Datotabeller: string;
  datotabeller: [string, string];
  h2Betyr: string;
  betyr: string;
  h2UtenTid: string;
  utenTid: [string, string];
  h2Tegn: string;
  forbehold: string;
  /** Kredittlinja nederst. {geonames} og {cc} byttes ut med lenker. */
  kreditt: string;
  geonamesLenke: string;
  ccLenke: string;
}

export const SIDE_TEKST: Record<KalkulatorLang, SideTekst> = {
  nb: {
    tittel: 'Sol, måne og ascendant — finn ditt Big 3',
    beskrivelse: 'Regn ut soltegn, månetegn og ascendant fra fødselsdato, klokkeslett og fødested. Ekte planetposisjoner, ikke datotabeller — og riktig for alle som er født på en overgangsdag.',
    merkelapp: 'Kalkulator',
    overskrift: 'Sol, måne og ascendant',
    ingress: 'De tre plasseringene folk kaller Big 3. Soltegnet er det de fleste kjenner, men det er bare det ene av tre. Fyll inn fødselsdato, klokkeslett og fødested, så regnes de ut fra planetenes faktiske posisjoner akkurat da — ikke fra en tabell over datoer.',
    bildeAlt: 'Stjernehimmel med Orion over silhuetten av noen greiner',
    ogUnder: 'Finn ditt Big 3 — regnet ut fra planetenes faktiske posisjoner, ikke fra en tabell over datoer.',
    h2Datotabeller: 'Hvorfor datotabeller bommer',
    datotabeller: [
      'Magasinhoroskoper later som om Solen går inn i et nytt tegn på samme dato hvert år. Det gjør den ikke. Overgangen forskyver seg med opptil et døgn fra år til år, fordi året ikke er nøyaktig 365 dager. Er du født 19. eller 20. april, gjetter en datotabell — og den gjetter feil omtrent annethvert år.',
      'Månen og ascendanten er verre. Månen bytter tegn hver andre til tredje dag, og ascendanten bytter omtrent hver andre time. Det er derfor denne kalkulatoren spør om klokkeslett og sted i stedet for å gjette fra fødselsdatoen alene.',
    ],
    h2Betyr: 'Hva de tre betyr',
    betyr: '<strong>Soltegnet</strong> er den bevisste, villede versjonen av deg — identitet, retning og det du strekker deg mot. <strong>Månetegnet</strong> er følelseslivet, den du er når ingen ser på. <strong>Ascendanten</strong> er tegnet som steg over østhorisonten da du ble født: førsteinntrykket du gjør, og det som bestemmer hvordan resten av horoskopet legger seg.',
    h2UtenTid: 'Hvis du ikke vet klokkeslettet',
    utenTid: [
      'Du får fortsatt soltegn, og som regel også månetegn. Månen flytter seg rundt tretten grader i døgnet, og står derfor oftest i samme tegn hele dagen — da spiller klokkeslettet ingen rolle. De dagene den faktisk bytter, sier kalkulatoren hvilket tegn den gikk til og når.',
      'Ascendanten krever klokkeslett. Den flytter seg ett tegn annenhver time, så uten tidspunkt finnes det ikke noe svar å gi. Står det på fødselsattesten, er det den du skal bruke — familieminner om klokkeslett bommer ofte med timer.',
    ],
    h2Tegn: 'De tolv tegnene',
    forbehold: 'Datoene over er de omtrentlige folk kjenner fra magasiner. De brukes ikke i beregningen — nettopp fordi de bommer på overgangsdager.',
    kreditt: 'Stedsdata fra {geonames}, brukt under {cc}. Planetposisjoner regnes ut med Astronomy Engine. Alt skjer i nettleseren din — fødselsdataene dine sendes ingen steder.',
    geonamesLenke: 'GeoNames',
    ccLenke: 'CC BY 4.0',
  },

  sv: {
    tittel: 'Sol, måne och ascendent — hitta din Big 3',
    beskrivelse: 'Räkna ut soltecken, måntecken och ascendent utifrån födelsedatum, klockslag och födelseort. Verkliga planetpositioner, inte datumtabeller — och rätt även för dig som är född en övergångsdag.',
    merkelapp: 'Kalkylator',
    overskrift: 'Sol, måne och ascendent',
    ingress: 'De tre placeringar folk kallar Big 3. Soltecknet är det de flesta känner till, men det är bara ett av tre. Fyll i födelsedatum, klockslag och födelseort, så räknas de ut från planeternas faktiska lägen just då — inte ur en tabell över datum.',
    bildeAlt: 'Stjärnhimmel med Orion över silhuetten av några grenar',
    ogUnder: 'Hitta din Big 3 — uträknad från planeternas faktiska lägen, inte ur en tabell över datum.',
    h2Datotabeller: 'Varför datumtabeller missar',
    datotabeller: [
      'Tidningshoroskop låtsas att Solen går in i ett nytt tecken samma datum varje år. Det gör den inte. Övergången förskjuts med upp till ett dygn från år till år, eftersom året inte är exakt 365 dagar. Är du född den 19 eller 20 april gissar en datumtabell — och den gissar fel ungefär vartannat år.',
      'Månen och ascendenten är värre. Månen byter tecken varannan till var tredje dag, och ascendenten byter ungefär varannan timme. Det är därför den här kalkylatorn frågar efter klockslag och ort i stället för att gissa utifrån enbart födelsedatumet.',
    ],
    h2Betyr: 'Vad de tre betyder',
    betyr: '<strong>Soltecknet</strong> är den medvetna, viljande versionen av dig — identitet, riktning och det du strävar mot. <strong>Måntecknet</strong> är känslolivet, den du är när ingen ser på. <strong>Ascendenten</strong> är det tecken som steg över östra horisonten när du föddes: det första intryck du gör, och det som avgör hur resten av horoskopet lägger sig.',
    h2UtenTid: 'Om du inte vet klockslaget',
    utenTid: [
      'Du får ändå soltecken, och för det mesta måntecken också. Månen flyttar sig omkring tretton grader per dygn och står därför oftast i samma tecken hela dagen — då spelar klockslaget ingen roll. De dagar den faktiskt byter säger kalkylatorn vilket tecken den gick till och när.',
      'Ascendenten kräver klockslag. Den flyttar sig ett tecken varannan timme, så utan tidpunkt finns det inget svar att ge. Står det i födelseattesten är det det du ska använda — familjens minnen av klockslag missar ofta med timmar.',
    ],
    h2Tegn: 'De tolv tecknen',
    forbehold: 'Datumen ovan är de ungefärliga man känner igen från tidningar. De används inte i uträkningen — just därför att de missar på övergångsdagar.',
    kreditt: 'Ortsdata från {geonames}, använda under {cc}. Planetpositionerna räknas ut med Astronomy Engine. Allt sker i din webbläsare — dina födelseuppgifter skickas ingenstans.',
    geonamesLenke: 'GeoNames',
    ccLenke: 'CC BY 4.0',
  },

  da: {
    tittel: 'Sol, måne og ascendant — find din Big 3',
    beskrivelse: 'Beregn soltegn, månetegn og ascendant ud fra fødselsdato, klokkeslæt og fødested. Rigtige planetpositioner, ikke datotabeller — og korrekt også for dig, der er født på en overgangsdag.',
    merkelapp: 'Beregner',
    overskrift: 'Sol, måne og ascendant',
    ingress: 'De tre placeringer, folk kalder Big 3. Soltegnet er det, de fleste kender, men det er kun det ene af tre. Udfyld fødselsdato, klokkeslæt og fødested, så beregnes de ud fra planeternes faktiske positioner netop da — ikke ud fra en tabel over datoer.',
    bildeAlt: 'Stjernehimmel med Orion over silhuetten af nogle grene',
    ogUnder: 'Find din Big 3 — beregnet ud fra planeternes faktiske positioner, ikke ud fra en tabel over datoer.',
    h2Datotabeller: 'Hvorfor datotabeller rammer ved siden af',
    datotabeller: [
      'Ugebladshoroskoper lader som om, Solen går ind i et nyt tegn på samme dato hvert år. Det gør den ikke. Overgangen forskydes med op til et døgn fra år til år, fordi året ikke er præcis 365 dage. Er du født den 19. eller 20. april, gætter en datotabel — og den gætter forkert omtrent hvert andet år.',
      'Månen og ascendanten er værre. Månen skifter tegn hver anden til tredje dag, og ascendanten skifter cirka hver anden time. Derfor spørger denne beregner om klokkeslæt og sted i stedet for at gætte ud fra fødselsdatoen alene.',
    ],
    h2Betyr: 'Hvad de tre betyder',
    betyr: '<strong>Soltegnet</strong> er den bevidste, villende udgave af dig — identitet, retning og det, du strækker dig efter. <strong>Månetegnet</strong> er følelseslivet, den du er, når ingen ser på. <strong>Ascendanten</strong> er det tegn, der steg op over den østlige horisont, da du blev født: det førstehåndsindtryk, du gør, og det, der afgør, hvordan resten af horoskopet lægger sig.',
    h2UtenTid: 'Hvis du ikke kender klokkeslættet',
    utenTid: [
      'Du får stadig soltegn, og som regel også månetegn. Månen flytter sig omkring tretten grader i døgnet og står derfor oftest i samme tegn hele dagen — så betyder klokkeslættet ingenting. De dage, den faktisk skifter, fortæller beregneren hvilket tegn den gik til, og hvornår.',
      'Ascendanten kræver klokkeslæt. Den flytter sig ét tegn hver anden time, så uden et tidspunkt findes der ikke noget svar at give. Står det på fødselsattesten, er det det, du skal bruge — familiens erindringer om klokkeslæt rammer ofte timer ved siden af.',
    ],
    h2Tegn: 'De tolv tegn',
    forbehold: 'Datoerne ovenfor er de omtrentlige, man kender fra ugeblade. De bruges ikke i beregningen — netop fordi de rammer ved siden af på overgangsdage.',
    kreditt: 'Stedsdata fra {geonames}, brugt under {cc}. Planetpositionerne beregnes med Astronomy Engine. Det hele sker i din browser — dine fødselsoplysninger sendes ingen steder hen.',
    geonamesLenke: 'GeoNames',
    ccLenke: 'CC BY 4.0',
  },

  de: {
    tittel: 'Sonne, Mond und Aszendent — deine Big 3 berechnen',
    beskrivelse: 'Sonnenzeichen, Mondzeichen und Aszendent aus Geburtsdatum, Uhrzeit und Geburtsort berechnen. Echte Planetenstände statt Datumstabellen — und richtig auch für alle, die an einem Wechseltag geboren sind.',
    merkelapp: 'Rechner',
    overskrift: 'Sonne, Mond und Aszendent',
    ingress: 'Die drei Stellungen, die man die Big 3 nennt. Das Sonnenzeichen kennen die meisten, aber es ist nur eines von dreien. Trag Geburtsdatum, Uhrzeit und Geburtsort ein, dann werden sie aus den tatsächlichen Planetenständen genau dieses Augenblicks berechnet — nicht aus einer Datumstabelle.',
    bildeAlt: 'Sternenhimmel mit dem Orion über der Silhouette einiger Zweige',
    ogUnder: 'Deine Big 3 — aus den tatsächlichen Planetenständen berechnet, nicht aus einer Datumstabelle.',
    h2Datotabeller: 'Warum Datumstabellen danebenliegen',
    datotabeller: [
      'Zeitschriftenhoroskope tun so, als träte die Sonne jedes Jahr am selben Datum in ein neues Zeichen. Das tut sie nicht. Der Übergang verschiebt sich von Jahr zu Jahr um bis zu einen Tag, weil das Jahr eben nicht genau 365 Tage hat. Wer am 19. oder 20. April geboren ist, bekommt von einer Datumstabelle eine Vermutung — und die liegt etwa jedes zweite Jahr daneben.',
      'Beim Mond und beim Aszendenten ist es schlimmer. Der Mond wechselt alle zwei bis drei Tage das Zeichen, der Aszendent etwa alle zwei Stunden. Deshalb fragt dieser Rechner nach Uhrzeit und Ort, statt allein aus dem Geburtsdatum zu raten.',
    ],
    h2Betyr: 'Was die drei bedeuten',
    betyr: '<strong>Das Sonnenzeichen</strong> ist die bewusste, wollende Fassung von dir — Identität, Richtung und das, wonach du greifst. <strong>Das Mondzeichen</strong> ist das Gefühlsleben, der Mensch, der du bist, wenn niemand zusieht. <strong>Der Aszendent</strong> ist das Zeichen, das bei deiner Geburt über dem östlichen Horizont aufging: der erste Eindruck, den du machst, und das, was bestimmt, wie sich das übrige Horoskop legt.',
    h2UtenTid: 'Wenn du die Uhrzeit nicht kennst',
    utenTid: [
      'Das Sonnenzeichen bekommst du trotzdem, und meistens auch das Mondzeichen. Der Mond zieht rund dreizehn Grad am Tag weiter und steht deshalb an den meisten Tagen durchgehend im selben Zeichen — dann spielt die Uhrzeit keine Rolle. An den Tagen, an denen er tatsächlich wechselt, sagt der Rechner, in welches Zeichen er ging und wann.',
      'Der Aszendent braucht eine Uhrzeit. Er rückt alle zwei Stunden ein Zeichen weiter, ohne Zeitpunkt gibt es also schlicht keine Antwort. Steht sie in der Geburtsurkunde, dann nimm die — Erinnerungen in der Familie liegen bei Uhrzeiten oft um Stunden daneben.',
    ],
    h2Tegn: 'Die zwölf Zeichen',
    forbehold: 'Die Daten oben sind die ungefähren, die man aus Zeitschriften kennt. In die Berechnung gehen sie nicht ein — gerade weil sie an Wechseltagen danebenliegen.',
    kreditt: 'Ortsdaten von {geonames}, verwendet unter {cc}. Die Planetenstände berechnet Astronomy Engine. Alles läuft in deinem Browser — deine Geburtsdaten werden nirgendwohin gesendet.',
    geonamesLenke: 'GeoNames',
    ccLenke: 'CC BY 4.0',
  },

  en: {
    tittel: 'Sun, moon and rising sign — find your Big 3',
    beskrivelse: 'Work out your sun sign, moon sign and rising sign from your date, time and place of birth. Real planetary positions rather than date tables — and right even if you were born on a cusp.',
    merkelapp: 'Calculator',
    overskrift: 'Sun, moon and rising sign',
    ingress: 'The three placements people call the Big 3. Most of us know our sun sign, but it is only one of the three. Enter your date, time and place of birth, and all three are worked out from where the planets actually stood at that moment — not from a table of dates.',
    bildeAlt: 'A starry sky with Orion above the silhouette of some branches',
    ogUnder: 'Find your Big 3 — worked out from where the planets actually stood, not from a table of dates.',
    h2Datotabeller: 'Why date tables get it wrong',
    datotabeller: [
      'Magazine horoscopes pretend the Sun enters a new sign on the same date every year. It does not. The changeover drifts by up to a day from one year to the next, because the year is not exactly 365 days long. If you were born on the 19th or 20th of April, a date table is guessing — and it guesses wrong roughly every other year.',
      'The moon and the rising sign are worse. The Moon changes sign every two or three days, and the rising sign changes roughly every two hours. That is why this calculator asks for a time and a place instead of guessing from the date alone.',
    ],
    h2Betyr: 'What the three mean',
    betyr: '<strong>The sun sign</strong> is the conscious, willing version of you — identity, direction, and what you reach for. <strong>The moon sign</strong> is the emotional life, who you are when nobody is watching. <strong>The rising sign</strong> is the sign climbing over the eastern horizon at the moment you were born: the first impression you make, and the thing that sets how the rest of the chart falls.',
    h2UtenTid: 'If you do not know the time',
    utenTid: [
      'You still get a sun sign, and usually a moon sign too. The Moon travels about thirteen degrees a day, so most days it stays in one sign from midnight to midnight — and then the time makes no difference. On the days it does change, the calculator tells you which sign it moved into, and when.',
      'The rising sign needs a time. It moves on a sign every two hours, so without one there is simply no answer to give. If it is on your birth certificate, use that — family memories of the hour are often out by several.',
    ],
    h2Tegn: 'The twelve signs',
    forbehold: 'The dates above are the approximate ones you know from magazines. They play no part in the calculation — precisely because they get cusp days wrong.',
    kreditt: 'Place data from {geonames}, used under {cc}. Planetary positions are worked out with Astronomy Engine. It all happens in your browser — your birth details are never sent anywhere.',
    geonamesLenke: 'GeoNames',
    ccLenke: 'CC BY 4.0',
  },
};
