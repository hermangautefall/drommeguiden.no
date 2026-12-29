import type { Lang } from '../i18n/config';

/**
 * Notisen som staar nederst paa sensitive artikler — doedsfall, sorg,
 * selvmord. Settes av `sensitivt: true` i frontmatter.
 *
 * Teksten laa i to identiske kopier, i Symbol.astro og SymbolBetydning.astro.
 * De to layoutene er bevisst egne filer, men denne teksten er ikke layout:
 * det er det samme loeftet til leseren uansett hvilken seksjon artikkelen
 * staar i. Kopiene dreiv fra hverandre med en gang — da tysk fikk numrene
 * for Oesterrike og Sveits, fikk bare den ene filen dem, og tyske
 * symbolbetydning-sider sto igjen med ett nummer av tre. Derfor ett sted.
 *
 * `{lenke}` i teksten markerer hvor lenketeksten skal staa. Grunnen til at
 * hele setningen ligger i én streng, og ikke splittet i foer/etter, er at
 * mellomrommene rundt lenken da blir synlige i strengen i stedet for aa
 * gjemme seg i malen, der de er lette aa miste.
 */
interface Notis {
  label: string;
  tekst: string;
  lenke?: { url: string; tekst: string };
}

const NOTISER: Record<Lang, Notis> = {
  nb: {
    label: 'Til ettertanke',
    tekst:
      'Drømmetolkning er refleksjon, ikke diagnose. Hvis innholdet i drømmen eller artikkelen vekker sterke følelser, snakk med noen du stoler på eller kontakt Mental Helse på 116 123.',
  },
  sv: {
    label: 'Att tänka på',
    tekst:
      'Drömtolkning är reflektion, inte diagnos. Om innehållet i drömmen eller artikeln väcker starka känslor, prata med någon du litar på eller kontakta Mind Självmordslinjen på 90101.',
  },
  da: {
    label: 'Til eftertanke',
    tekst:
      'Drømmetydning er refleksion, ikke diagnose. Hvis indholdet i drømmen eller artiklen vækker stærke følelser, så tal med en du stoler på, eller kontakt Livslinien på 70 201 201.',
  },
  // Tysk er lest i tre land, og de tre har hver sin linje. Telefonseelsorge
  // dekker Tyskland, 142 er Telefonseelsorge i Oesterrike, og i Sveits heter
  // tjenesten Die Dargebotene Hand.
  de: {
    label: 'Zum Nachdenken',
    tekst:
      'Traumdeutung ist Nachdenken, keine Diagnose. Wenn der Inhalt des Traums oder dieses Artikels starke Gefühle auslöst, sprich mit jemandem, dem du vertraust, oder wende dich an die Telefonseelsorge — in Deutschland unter 0800 111 0 111, in Österreich unter 142, in der Schweiz bei der Dargebotenen Hand unter 143.',
  },
  /*
   * Engelsk er det eneste spraaket uten ett land bak seg. De fire andre kan
   * oppgi et nummer som virker der leseren er; en engelsk side leses fra
   * hvor som helst, og et amerikansk nummer er ubrukelig i Nairobi. Derfor
   * en katalog i stedet for et nummer.
   *
   * Find A Helpline er en offentlig tjeneste fra ThroughLine Limited og
   * oppgir selv aa ha «verified helplines in 175+ countries», gratis og
   * fortrolig. Selskapet kaller seg ikke ideelt noe sted paa sidene sine,
   * saa det staar det ikke her heller.
   */
  en: {
    label: 'Something to consider',
    tekst:
      'Dream interpretation is reflection, not diagnosis. If the content of the dream or this article brings up strong feelings, talk to someone you trust. {lenke} lists free, confidential helplines in more than 175 countries.',
    lenke: { url: 'https://findahelpline.com/', tekst: 'Find A Helpline' },
  },
  /*
   * Fransk leses i flere land, som tysk, og foelger samme loesning: én linje
   * per land i stedet for ett nummer. 3114 er Frankrikes nasjonale nummer for
   * selvmordsforebygging, gratis og doegnaapent i hele landet, inkludert
   * oversjoeiske departementer. 0800 32 123 er Centre de Prévention du
   * Suicide i fransktalende Belgia. 143 er La Main Tendue — samme tjeneste
   * som den tyske notisen oppgir som Die Dargebotene Hand.
   */
  fr: {
    label: 'À méditer',
    tekst:
      'L’interprétation des rêves est une réflexion, pas un diagnostic. Si le contenu du rêve ou de cet article réveille des émotions fortes, parlez-en à une personne de confiance ou appelez une ligne d’écoute — en France le 3114, en Belgique le 0800 32 123, en Suisse La Main Tendue au 143.',
  },
  /*
   * 113 Zelfmoordpreventie oppgir selv «Bel gratis 113» med tel:113 paa
   * forsiden. Det eldre 0800-0113 staar ikke der lenger, saa det staar
   * ikke her heller. Flamske lesere faar ikke Zelfmoordlijn 1813: utgaven
   * er skrevet for Nederland, og ett nummer som virker er bedre enn to
   * der leseren maa gjette hvilket som gjelder.
   */
  nl: {
    label: 'Ter overdenking',
    tekst:
      'Droomduiding is reflectie, geen diagnose. Als de inhoud van de droom of dit artikel sterke gevoelens oproept, praat dan met iemand die je vertrouwt of neem contact op met 113 Zelfmoordpreventie — gratis te bereiken op 113.',
  },
  it: {
    label: 'Spunto di riflessione',
    tekst:
      "L'interpretazione dei sogni è riflessione, non diagnosi. Se il contenuto del sogno o questo articolo suscitano emozioni forti, parlane con qualcuno di cui ti fidi oppure contatta Telefono Amico Italia allo 02 2327 2327, attivo tutti i giorni 24 ore su 24.",
  },
};

export interface SensitivtNotis {
  label: string;
  foer: string;
  lenke?: { url: string; tekst: string };
  etter: string;
}

export function sensitivtNotis(lang: Lang): SensitivtNotis {
  const notis = NOTISER[lang] ?? NOTISER.nb;
  const [foer, etter = ''] = notis.tekst.split('{lenke}');

  // Et spraak med lenke, men uten {lenke} i teksten, ville mistet lenken
  // stille. Bedre at bygget stopper enn at krisehjelpen forsvinner.
  if (notis.lenke && foer === notis.tekst) {
    throw new Error(`sensitivt: ${lang} har lenke, men mangler {lenke} i teksten`);
  }

  return { label: notis.label, foer, lenke: notis.lenke, etter };
}
