# Inntektsplan for drommeguiden.no – arbeidsinstruks for Claude Code

Laget 8. desember 2026. Revidert samme dag etter teknisk gjennomgang mot repoet.
Les filen før hver fase.

Planen har fem faser. Herman starter hver fase med «kjør fase N». Gjør én fase om gangen, i rekkefølge. Avslutt hver fase med en kort rapport (se «Rapport etter hver fase») og én commit per fase.

---

## Endringer etter gjennomgangen 8. desember

Premissene i planen ble kontrollert mot koden. Disse holdt: forsidene har bare merkenavnet som `<title>`, Ezoic er kun en utkommentert placeholder, AdSense `ca-pub-6512975307570989` er den levende kontoen, `ads.txt` har begge kontoene, og `public/_redirects` finnes.

Dette er endret:

| # | Hva | Hvorfor |
| --- | --- | --- |
| 1 | CSV-en i 2.2 fikk «etter»-kolonner | Fase 5.1 ba om tall det ikke fantes kolonner til |
| 2 | Testgruppen i fase 2 er delt i to armer | Tittel og ny seksjon kunne ikke skilles fra hverandre |
| 3 | Plassering måles også etter | Plassering driver klikkrate sterkere enn tittel |
| 4 | Regel 8 peker på Claude in Chrome-prosedyren | Det finnes ikke noe Search Console-skript i repoet, men en bevist metode finnes |
| 5 | Ny regel 9 om `sensitivt`-sider | 10 av de 25 navngitte engelske testsidene er sensitive |
| 6 | 1.2 krever ClickBank-tall først | Planen fjernet en inntektskilde uten å vite hva den gir |
| 7 | 1.2 rydder død kode | Fjernes annonsene, blir `sensitivt`-porten meningsløs |
| 8 | Ny 1.6: CLAUDE.md og verktøy | CLAUDE.md sier Ezoic/Mediavine og blir feil etter 1.3 |
| 9 | 3.1 legger `varianter:` i skjemaet | `.passthrough()` lar en skrivefeil passere stille |
| 10 | 4.3 sin hreflang-sjekk er utført | `symbol-alternates.ts` håndterer det allerede |
| 11 | Ny 5.0: grunnlinjen settes på nytt | Bot-sperren fjerner 14 % av brukerne midt i planen |
| 12 | 5.1 sjekker hva Google faktisk viser | Google skriver ofte om titler |
| 13 | Testgruppen velges blant ikke-sensitive sider | Ni av 15 tyske toppsider er `sensitivt`. Regel 9 ville latt tysk stå igjen med tre målbare sider per arm. |
| 14 | Ny kolonne `fremmedsprak_i_sok_pct`, og fase 5 leser delt på den | Hindi- og indonesisksøk står for mesteparten av visningene på sju engelske testsider |
| 15 | 3.2 fyller `varianter:` på 42 sider, ikke 60 | Bare 42 av de 60 toppsidene har en variantside som faktisk finnes å lenke til. Resten er hull, og de ligger i `variant-gap.md`. |
| 16 | 3.3 gjelder 7 sider, ikke 60 | 53 av de 60 hadde allerede 3+ lenker i brødteksten fra `remark-auto-link-symbols`. Flere lenker ville bare fortrengt hverandre. |

---

## Hvorfor planen ser slik ut

Tallene under er hentet fra AdSense, Search Console og GA4 den 8. desember 2026. Du har ikke tilgang til disse kontoene. Bruk tallene som bakgrunn, og ikke prøv å hente dem selv med mindre en fase ber om det.

**Inntekt (AdSense):** 567 kr i september, 705 kr i oktober, 1 015 kr i november. 17 153 sidevisninger i november, 59 kr per 1 000 sidevisninger, 5,9 annonser per sidevisning.

**Google-søk siste 28 dager (9. nov.–6. des.):**

| Språk | Klikk | Visninger | Klikkrate | Snittplassering | Endring i klikk mot forrige 28 dager |
| --- | --- | --- | --- | --- | --- |
| Engelsk | 4 648 | 848 718 | 0,55 % | 7,5 | +15 % |
| Svensk | 3 271 | 119 408 | 2,74 % | 5,2 | −13 % |
| Tysk | 1 639 | 210 240 | 0,78 % | 6,6 | +27 % |
| Norsk | 1 439 | 48 084 | 2,99 % | 5,8 | 0 % |
| Dansk | 336 | 21 915 | 1,53 % | 6,3 | −6 % |

Engelsk og tysk har 85 % av visningene, men lav klikkrate. På plass 5–8 klikker 1,8 % av svenske søkere, men bare 0,6 % av engelske. Ingen engelske sider ligger blant de tre øverste treffene.

**Atferd (GA4):** 1,14 sidevisninger per økt. Big 3-kalkulatoren og drømmejournalen brukes nesten ikke og får ingen trafikk fra Google. 14 % av brukerne er roboter fra Kina og Singapore.

**Teknisk:** 1 450 sider er indeksert. 18 sider gir 404. Ingen manuelle tiltak i Search Console.

**Konklusjon:** Øk klikkraten på engelsk og tysk, få leserne til å åpne flere sider per besøk, og skriv nytt innhold bare der søkedataene viser at folk leter. Ikke legg til nye språk, nye verktøy eller flere annonser.

**Regnestykket går opp.** Lander alle tre delmålene — engelsk 0,55→0,8 %, tysk 0,78→1,1 %, svensk tilbake til 3 771, og 1,14→1,35 sidevisninger per økt — gir det omtrent 26 200 sidevisninger i måneden. Med 59 kr per 1 000 blir det rundt 1 546 kr. Målet på 1 500 kr henger altså sammen med tiltakene, forutsatt at annonseprisen holder seg.

---

## Regler som gjelder i alle faser

1. Følg `_prosjekt/skrivestil.md` og `_prosjekt/kilder.md` for all tekst. H2-unikhetsregelen gjelder.
2. Ikke endre slugs eller URL-er. Hreflang utledes fra `nb_slug` og skal fortsatt peke på sider som finnes.
3. Sider med `sensitivt: true` beholder krisenotisen for sitt land. De får ingen affiliate-annonser.
4. Ikke legg til annonseenheter, og ikke endre AdSense-koden. Siden bruker `ca-pub-6512975307570989`.
5. Ikke endre `ads.txt` før Herman sier fra. Den gamle kontoen (`pub-6610380824794050`) skal stå i filen til saldoen er utbetalt.
6. Kjør `npm run build` før hver commit. Bygget skal gå uten feil, og sitemaps og hreflang skal være gyldige.
7. Fra fase 2 starter til testen er lest av 12. januar 2027: ikke endre tittel, metabeskrivelse eller innhold på engelske og tyske sider utenfor testgruppen. De er kontrollgruppe.

8. **Når du trenger data fra Search Console:** det finnes ikke noe skript i repoet. Bruk i stedet prosedyren i `_prosjekt/analyse/klynge/PROMPT-claude-in-chrome.md`, tilpasset sidene og datoene fasen gjelder. Den henter spørringsdata per side gjennom Claude in Chrome med Herman innlogget, og ga sist 548 rader med null avvik mellom `klikkrate` og `klikk/visninger`.

   Det som gjør prosedyren riktig, og som må beholdes: filtrer på **Side → Nøyaktig URL**, én URL om gangen, aldri «Inneholder». Sorter på **Visninger, synkende** før eksport — standardsorteringen på klikk fyller de 1 000 radene med toppen du allerede kjenner, og det er halen du er ute etter.

   Får du ikke kjørt prosedyren, be Herman om CSV-eksport og stopp til den foreligger. Ikke gjett tall.

9. **`sensitivt`-sider optimaliseres ikke for klikk.** Omtrent halvparten av de engelske sidene med mest trafikk handler om død, vold, sykdom eller selvmord. På disse sidene skrives tittelen nøktern og beskrivende, og klikkrate er ikke målet. En tittel som ville fungert på `/en/dreams/cat/` kan være uforsvarlig på `/en/dreams/child-drowning/`. Er du i tvil om en formulering på en slik side, velg den nøkterne og noter valget i rapporten.

---

## Fase 1 – opprydding

**Mål:** fjerne lekkasjer og feil som ikke krever nytt innhold.

### 1.1 Titler på forsidene

Alle fem forsidene har i dag bare merkenavnet som `<title>`. Dette er bekreftet i bygget. Sett `<title>` og `og:title` til nøyaktig dette:

```
/      Drømmetydning A–Å: hva betyr drømmen din? | Drømmeguiden
/sv/   Drömtydning A–Ö: vad betyder din dröm? | Drömguiden
/da/   Drømmetydning A–Å: hvad betyder din drøm? | Drømmeguiden
/de/   Traumdeutung von A bis Z: Was bedeutet dein Traum? | Der Traumdeuter
/en/   Dream meanings A–Z: what does your dream mean? | The Dream Guide
```

Skriv en ny metabeskrivelse per forside, høyst 155 tegn, med hovedsøkeordet tidlig: drømmetydning, drömtydning, drømmetydning, Traumdeutung og dream meaning. De nåværende beskrivelsene er 127–138 tegn og ikke ødelagte — dette er en forbedring, ikke en retting.

**Merk for fase 5:** den engelske og tyske forsiden endres her, før testen starter. Forsider er holdt utenfor test- og kontrollgruppen, så sammenligningen i 5.1 er ren. Men det samlede klikkratetallet for `/en/` i måltabellen inneholder forsiden. Mål derfor det samlede tallet uten forsidene, eller noter at det er påvirket.

### 1.2 Fjern ClickBank-annonsene

**Før du fjerner noe:** be Herman om hva de to annonsene faktisk har tjent de siste tre månedene. Er beløpet null eller nær null, fjern dem som beskrevet. Er det et beløp som teller mot målet på 1 500 kr, stopp og legg fram tallet — da er dette en avveining Herman skal ta, ikke en opprydding.

Når tallet er avklart og fjerning er bestemt, fjern begge affiliate-annonsene fra alle maler og alle fem språk:

- `bilder/annonser/soulmate.jpg` med lenke til `hop.clickbank.net`
- `bilder/annonser/yusleep.jpg` med lenke til `hop.clickbank.net`

Søk etter `clickbank`, `soulmate` og `yusleep` i hele repoet. Fjern komponenten, bildene og eventuelle frontmatter-felt eller konfigurasjon som bare finnes for disse annonsene. Krisenotisen på `sensitivt`-sider skal stå urørt.

**Rydd død kode i samme commit.** Uten affiliate-annonser er disse meningsløse:

- `{!sensitivt && (...)}` rundt `AffiliateSlot` i `src/layouts/Symbol.astro` og `src/layouts/SymbolBetydning.astro`
- sensitivitetsporten øverst i `src/lib/remark-affiliate.mjs`
- `src/components/AffiliateSlot.astro` og `src/lib/affiliate-html.mjs`
- de fire filene i `public/bilder/annonser/`

Krisenotisen selv ligger i `src/lib/sensitivt.ts` og skal ikke røres. Den har ingenting med annonsene å gjøre.

### 1.3 Fjern Ezoic-rester

`<head>` i `src/layouts/Base.astro` har en utkommentert linje med `ezojs.com/ezoic/sa.min.js` og kommentaren «Ezoic head script placeholder» på linje 192–193. Begge er døde. Fjern dem.

### 1.4 Rett 404-sidene

Search Console viser 18 sider som gir 404.

Start med det du kan finne selv: kjør en lenkesjekk over innholdet og rett interne lenker som peker på adresser som ikke finnes. Det dekker ikke alt, men krever ingen data utenfra.

Be så Herman om listen fra Search Console (Sider → «Ikke funnet (404)» → Eksporter), som fanger de historiske og eksterne adressene. For hver adresse:

1. Finn ut hvor den lenkes fra i repoet.
2. Rett lenken hvis siden finnes under en annen adresse.
3. Hvis lenken kommer utenfra eller fra en gammel adresse, legg inn en 301 i `public/_redirects` til den nærmeste riktige siden.

### 1.5 Rett kjente innholdsfeil

- Dansk `melatonin.md` påstår noe feil om norske regler. Rett påstanden etter `kilder.md`, og sjekk den samme passasjen på de andre fire språkene.
- Fire danske symbolartikler viser til feil guidetittel. Finn dem ved å sammenligne lenketekst mot den faktiske tittelen på guiden lenken går til, og rett lenketeksten.

### 1.6 Rett dokumentasjonen og sikre verktøyene

- **CLAUDE.md sier at siden monetiseres med Ezoic/Mediavine**, og instruerer framtidige økter om å legge Ezoic-scriptet i `Base.astro`. Etter 1.3 er det direkte villedende. Rett avsnittet om annonser til å beskrive AdSense, og fjern Ezoic-plasseringene som ikke finnes.
- **Lenkesjekkeren ligger ikke i repoet.** Den har vært kjørt fra en midlertidig mappe som tømmes. Fasene 1.4, 1.5, 3.3 og 4.3 rører alle lenker, så legg skriptet i `_prosjekt/verktoy/` og commit det.

### Herman gjør selv (ikke kode)

- Bekrefter i AdSense at `pub-6512975307570989` er bedriftskontoen, og at drommeguiden.no er lagt til og godkjent der.
- Legger inn en Cloudflare WAF-regel: «Managed Challenge» for land CN og SG.
- Oppgir hva ClickBank-annonsene har tjent (se 1.2).

**Ferdig når:** bygget går gjennom, `clickbank` og `ezoic` gir null treff i repoet utenom `_prosjekt/`, de fem forsidene har nye titler og metabeskrivelser, 404-adressene er rettet eller viderekoblet, CLAUDE.md beskriver AdSense, og lenkesjekkeren ligger i `_prosjekt/verktoy/`.

---

## Fase 2 – klikkratetest på engelsk og tysk

**Mål:** finne ut om nye titler og en ny toppseksjon løfter klikkraten. Mål: engelsk fra 0,55 % til 0,8 %, tysk fra 0,78 % til 1,1 %.

### 2.1 Velg testgruppen, og del den i to

Hent sidedata fra Search Console for perioden 7. september–6. desember 2026. Testgruppen består av:

- de 30 engelske sidene (`/en/`) med flest visninger **som ikke er `sensitivt`**
- de 15 tyske sidene (`/de/`) med flest visninger **som ikke er `sensitivt`**

Forsider og kategorisider holdes utenfor.

**Endret 10. desember 2026.** Opprinnelig sto det bare «med flest visninger».
Dataene viste at ni av de femten største tyske sidene er `sensitivt`, og
tretten av de tretti engelske. Siden regel 9 sier at sensitive sider ikke
skal optimaliseres for klikk, ville det utvalget gitt tysk bare tre målbare
sider per arm. Problemet er ikke antall visninger, men at tre sider per arm
gjør resultatet avhengig av om én enkelt side flytter seg i rangeringen —
og plassering betyr mer for klikkrate enn tittel gjør. Ved å velge blant
ikke-sensitive sider får tysk 8 + 7 målbare sider, og det målbare grunnlaget
dobles: engelsk fra 153 000 til 236 000 visninger, tysk fra 18 000 til
36 000.

Sensitive sider er dermed ikke med i testen i det hele tatt. De ligger i
kontrollgruppen. De kan få nøkterne tittelforbedringer senere som vanlig
kvalitetsarbeid, men da utenfor målingen.

**Testgruppen deles i to armer**, fordi tittel og ny seksjon ellers ikke kan skilles fra hverandre:

| Arm | Hva som endres | Engelsk | Tysk |
| --- | --- | --- | --- |
| `A` | tittel og metabeskrivelse | 15 sider | 8 sider |
| `B` | tittel, metabeskrivelse og ny seksjon | 15 sider | 7 sider |

Fordel sidene annenhver etter visninger, ikke de største i én arm: sorter synkende på visninger, og gi side 1 til A, side 2 til B, side 3 til A og så videre. Da bærer armene like mye trafikk.

De 25 største engelske sidene den 8. desember var:

```
/en/dreams/fighting/          /en/dreams/deer/
/en/dreams/killing/           /en/dreams/kiss/
/en/dreams/menstruation/      /en/dreams/illness/
/en/dreams/crying/            /en/dreams/flood/
/en/dreams/cat/               /en/dreams/same-sex-dream/
/en/dreams/ocean/             /en/dreams/horse/
/en/dreams/elephant/          /en/dreams/pig/
/en/dreams/blood/             /en/dreams/child-drowning/
/en/dreams/accident/          /en/dreams/rain/
/en/dreams/mountain/          /en/dreams/dog/
/en/guides/false-awakening/   /en/dreams/surgery/
/en/dreams/being-attacked/    /en/dreams/neighbor/
                              /en/dreams/being-shot/
```

**Ti av disse er `sensitivt`:** fighting, killing, blood, accident, being-attacked, illness, flood, child-drowning, surgery og being-shot. Regel 9 gjelder for dem.

De største tyske var `verstorbene-person`, `toilette`, `hund`, `jemanden-toeten`, `erschossen-werden`, `angegriffen-werden` og `unfall`, alle under `/de/traeume/`. Fyll ut resten av listene fra dataene.

### 2.2 Lagre utgangspunktet

Opprett `_prosjekt/ctr-test-2026-12.csv` med én rad per side og disse kolonnene:

```
side,sprak,gruppe,arm,sensitivt,endret_dato,
gammel_tittel,ny_tittel,tittel_vist_i_serp,
visninger_for,klikk_for,klikkrate_for,plassering_for,
visninger_etter,klikk_etter,klikkrate_etter,plassering_etter
```

- `gruppe` er `test` eller `kontroll`.
- `arm` er `A`, `B` eller `kontroll`.
- `sensitivt` er `ja` eller `nei`, hentet fra frontmatter.
- `tittel_vist_i_serp` fylles i fase 5 og sier om Google faktisk viser tittelen du skrev.
- `fremmedsprak_i_sok_pct` **lagt til 10. desember.** Andelen av sidens toppsøk
  som ikke er på sidens eget språk. Se neste avsnitt.
- «etter»-kolonnene står tomme nå og fylles i fase 5.

Fyll inn «før»-tallene for de siste 28 dagene før endringen. Legg også inn alle andre engelske og tyske symbolsider med `gruppe=kontroll` og de samme «før»-tallene, slik at testen kan leses av mot kontrollgruppen.

**En stor del av den engelske trafikken søker ikke på engelsk.** Dette kom fram
da søkene per side ble hentet 10. desember. Hindi- og indonesiskspråklige søk står
for mesteparten av visningene på flere av de engelske sidene — `/en/dreams/dog/`
og `/en/dreams/money/` er 100 %, `/en/dreams/ocean/` 97 %, `/en/dreams/rain/` 95 %.
India er 10,6 % av alle visninger på nettstedet, med 0,31 % klikkrate mot Sveriges
3,35 %. En engelsk tittel kan ikke flytte klikkraten på et hindi-søk.

Testen skal ikke stoppes for dette — de sju sidene over 50 % fordeler seg 3 mot 4
på armene, så ingen arm favoriseres. Men **fase 5 må lese resultatet delt på
`fremmedsprak_i_sok_pct`**, ikke bare samlet. Ellers trekker disse sidene snittet
ned og får en virksom tittelendring til å se virkningsløs ut. Full dokumentasjon i
`_prosjekt/analyse/fase2-testgruppe-2026-12.md`.

**Plassering er ikke valgfri.** Klikkrate henger tettere sammen med plassering enn med tittel. Uten `plassering_for` og `plassering_etter` kan ikke resultatet tolkes, bare observeres.

### 2.3 Endre hver testside

For hver testside:

1. Hent søkene siden fikk visninger på i Search Console. Finn de tre største variantene, for eksempel «killing someone you know» eller «being killed by a stranger».
2. Skriv ny tittel på høyst 60 tegn. Tittelen skal nevne symbolet og en konkret variant eller vinkel som svaret ellers ikke gir. Unngå det generelle mønsteret «Dreaming of X — what does it mean?». Ingen clickbait og ingen påstander teksten ikke holder. **På `sensitivt`-sider gjelder regel 9: nøktern tittel, klikkrate er ikke målet.**
3. Skriv ny metabeskrivelse på høyst 155 tegn som nevner to–tre av variantene.
4. **Bare arm B:** legg inn en kort seksjon rett etter innledningen (H2, 80–150 ord) som svarer direkte på de tre største variantene. Arm A får ingen innholdsendring — det er hele poenget med delingen.
5. Oppdater `oppdatert` i frontmatter. Malen setter `dateModified` i Article-schemaet derfra.
6. Noter gammel og ny tittel i CSV-en med dato.

Tyske sider skrives på tysk etter de samme reglene.

### 2.4 Lås kontrollgruppen

Fra commit og til 12. januar 2027: ikke rør tittel, metabeskrivelse eller innhold på andre engelske eller tyske sider.

**Ferdig når:** 45 sider er endret og fordelt på arm A og B, CSV-filen har «før»-tall og plassering for test- og kontrollgruppen, bygget går gjennom, og rapporten viser gammel og ny tittel for hver testside med arm og `sensitivt`-status.

---

## Fase 3 – flere sider per besøk (norsk, svensk, dansk)

**Mål:** fra 1,14 til 1,35 sidevisninger per økt. Fasen gjelder bare nb, sv og da til testen i fase 2 er lest av 12. januar. Tysk og engelsk kommer etterpå.

### 3.1 Komponent for «Vanlige varianter»

Lag en komponent som vises rett under første avsnitt på symbolsidene:

- Overskrift per språk: «Vanlige varianter» (nb), «Vanliga varianter» (sv), «Almindelige varianter» (da).
- 3–5 lenker til varianter av samme symbol, for eksempel slange → bitt av slange, mange slanger, svart slange.
- **Plassering, besluttet 11. desember 2026:** komponenten står rett under TL;DR-boksen, ikke under første avsnitt. Brødteksten er én `<slot />`, så en innsetting midt i den måtte gått gjennom en remark-plugin som duplisert etikettoppslag, eksistensfiltrering og URL-bygging i rå HTML — og prosjektet har allerede én remark-plugin som ligger uregistrert og ikke kjører. Boksen står over folden og før artikkelen, som var hensikten. Den bruker `<p>`, ikke `<h2>`, så den ikke blir sidens første overskrift foran artikkelens egen.
- Variantene styres av et nytt frontmatter-felt `varianter:` med en liste over slugs. Feltet er valgfritt. Uten feltet vises ikke komponenten.
- Komponenten skal følge den eksisterende designen og ikke flytte eller skjule annonseplasseringer.
- Legg til et GA4-hendelseskall ved klikk: `gtag('event', 'variant_klikk', {fra: <slug>, til: <slug>, sprak: <språk>})`.

**Legg `varianter:` inn i skjemaet i `src/content.config.ts`** som `z.array(z.string()).optional()`. Samlingene bruker `.passthrough()`, så feltet ville virket uten — men da passerer en skrivefeil som `variantar:` stille, komponenten vises bare ikke, og på 60 sider merker du det ikke.

**Rettelse, målt 11. desember 2026:** feltet i skjemaet stopper *ikke* bygget ved en skrivefeil. `.passthrough()` slipper ukjente nøkler gjennom uansett om `varianter` står i skjemaet eller ikke — `variantar:` bygger like fint. Testet begge veier:

- feil **type** (`varianter: manga-ormar` som streng) → bygget stopper med `InvalidContentEntryDataError ... "expected": "array"`. Her gjør skjemaet jobben.
- feil **navn** (`variantar:`) → 1556 sider bygget, ingen advarsel.

Feltet står likevel i skjemaet, for typesjekken og for TypeScript-typene. Navnefeilen er i stedet dekket av en ny sjekk i `_prosjekt/verktoy/lenkesjekk.py`, som sammenligner alle frontmatter-feltnavn mot de kjente og flagger dem som ligger innenfor to tegn. Den kjører null falske treff på de 1490 innholdsfilene og returnerer exitkode 1 ved treff.

Komponenten kan trygt bygges for alle språk samtidig, siden den ikke vises uten feltet. Men **ingen engelsk eller tysk side skal få `varianter:` før 12. januar** — det ville vært en innholdsendring på kontrollgruppen.

### 3.2 Fyll inn variantene

Begynn med de 30 svenske og de 30 norske symbolsidene med flest klikk i Search Console. Ta så de danske.

For hver side:

1. Finn variantsider som allerede finnes, for eksempel `/drommer/mange-slanger/` for slange.
2. Se i Search Console-søkene for siden etter varianter folk søker på.
3. Legg varianter som finnes i `varianter:`.
4. Skriv varianter som mangler side inn i `_prosjekt/variant-gap.md` med språk, symbol, variant, søkeord og visninger. Listen brukes i fase 4.

**Resultat 11. desember 2026:** 42 sider fikk `varianter:` — 13 norske, 13
svenske, 16 danske. De øvrige 18 av de 60 toppsidene har ingen variantside
som finnes å lenke til: `tann`, `katt`, `hund`, `varg`, `spindel`,
`krokodil`, `geting` og `har` har alle etterspørsel etter varianter, men
ingen side å peke på. Det er nettopp det `variant-gap.md` lister, og det er
fase 4 sitt arbeid. Dansk er tatt med fordi variantstrukturen der er den
samme som i norsk og svensk og kunne avgjøres uten søkedata.

Det største enkeltfunnet: **«miste tenner» har 293 visninger på norsk uten
egen side**, på `tann`, som er den mest klikkede norske siden.

### 3.3 Lenker i brødteksten

Legg 2–3 lenker til nærliggende symboler inn i selve teksten på de samme 60 sidene. Lenkene skal stå der de passer i teksten, ikke i en liste. `/sv/drommar/orm/` er nettstedets nest mest klikkede side og har i dag ingen slike lenker. Begynn der.

Kjør lenkesjekkeren fra `_prosjekt/verktoy/` før commit.

**Målt 11. desember 2026, før endring:** premisset holdt ikke. 53 av de 60
sidene hadde allerede tre eller flere lenker i brødteksten, lagt der av
`remark-auto-link-symbols`, som er registrert og kjører. Planen hadde rett
om `/sv/drommar/orm/` — den hadde ingen manuelle lenker — men pluginen
dekker resten. Sju sider lå under tre lenker og ble løftet: sv `orm`,
`bli-skjuten`, `separation`, `vinna-pengar`, `ratta`, `vilse` og nb `rev`.
Å legge 2–3 lenker til på sider som har 5–12 ville fortrengt eksisterende
lenker, siden pluginen har `maxLinks: 7` og 100 tegns minsteavstand.

De 237 eldre tyske artiklene som mangler lenker i brødteksten, venter til etter 12. januar.

**Ferdig når:** komponenten er på plass, `varianter:` ligger i skjemaet, 60 sider har `varianter:` og nye lenker i teksten, `variant-gap.md` finnes, ingen engelsk eller tysk side har fått feltet, og bygget går gjennom.

---

## Fase 4 – nytt innhold der søkene finnes

**Mål:** flere visninger på svensk og norsk, der klikkraten allerede er god.

### 4.1 Finn ut hvorfor svensk faller

Svenske klikk falt 13 % (fra 3 771 til 3 271) de siste 28 dagene mot de 28 dagene før. Sammenlign de to periodene side for side for `/sv/`. List de 20 sidene som tapte mest, med klikk, visninger og plassering før og etter. Rapporter funnet før du skriver nytt innhold.

### 4.2 Den svenske hovedsiden

`/sv/drommar/` rangerer svakt på de svenske hovedsøkene:

| Søk | Visninger (3 mnd) | Plassering |
| --- | --- | --- |
| drömtydning a ö | 548 | 7,3 |
| drömmar betydelse | 462 | 9,6 |
| drömtydning | 446 | 12,5 |
| drömtolkning | 361 | 7,9 |
| tolka drömmar | 168 | 9,8 |
| vad betyder min dröm | 103 | 8,5 |

Det norske motstykket «drømmetydning» er nettstedets største søk, med 680 klikk på plass 3,3. Gjør dette på `/sv/drommar/`:

1. Ny tittel og metabeskrivelse med «drömtydning» og «drömtolkning».
2. En innledning på 150–250 ord over symbollisten som forklarer drömtydning, og som bruker søkeordene naturlig.
3. En seksjon med 4–6 vanlige spørsmål og FAQPage-schema, basert på søkene i tabellen og «varför drömmer vi» / «vad betyder drömmar».

Gjør det samme for `/da/dromme/`. Den fikk 13 450 visninger på plass 7,9 på tre måneder, men bare 0,42 % klikket.

### 4.3 Variantsider

Skriv nye variantsider fra `_prosjekt/variant-gap.md` for de 20 symbolene med flest visninger, på norsk og svensk.

- Følg nivåene for flaggskip og øvrige artikler i skrivestilen.
- Lag ikke engelske eller tyske versjoner ennå.
- Legg hver ny side inn i `varianter:` på hovedsymbolet.
- **Lag alltid den norske versjonen først.**

**Hreflang er kontrollert og trenger ingen retting.** `src/lib/symbol-alternates.ts` går gjennom alle fem språk og tar med bare dem som faktisk har en fil med samme `nb_slug`. En side som bare finnes på norsk og svensk, får hreflang for norsk og svensk og ingenting mer. `x-default` settes i `Base.astro` bare når den norske versjonen finnes — derfor regelen om å lage norsk først. Sitemapene bygges av sidene som faktisk finnes, og teller dem per språk.

**Ferdig når:** analysen av det svenske fallet er rapportert, de svenske og danske hovedsidene er oppdatert, og de nye variantsidene er bygget med gyldig hreflang.

---

## Fase 5 – måling

Kjøres 12. januar 2027 og igjen 9. februar 2027. Bruk alltid 28 dager.

### 5.0 Sett grunnlinjen på nytt først

Cloudflare-regelen fra fase 1 fjerner roboter fra Kina og Singapore, altså 14 % av brukerne. Novemberbaselinen på 17 153 sidevisninger inneholder dem.

Sammenligner du februar rett mot november, blander du bortfallet av roboter sammen med forbedringene, og begge gjør det samme tallet verre og bedre samtidig. Be derfor Herman om GA4-tall for 28 dager som starter minst én uke etter at WAF-regelen ble slått på, og bruk dem som grunnlinje for sidevisninger og sidevisninger per økt. Klikktallene fra Search Console er ikke berørt — roboter utløser ikke søkeklikk.

### 5.1 Klikkratetesten

Fyll inn «etter»-tall i `_prosjekt/ctr-test-2026-12.csv` for begge armer og kontrollgruppen, inkludert plassering.

**Sjekk først hva Google faktisk viser.** Søk opp et utvalg på 8–10 testsider og noter i `tittel_vist_i_serp` om tittelen i søkeresultatet er den du skrev, eller en Google har skrevet om. Viser Google sine egne titler på de fleste, måler testen noe annet enn den tror, og det skal stå øverst i rapporten.

Rapporter for engelsk og tysk hver for seg:

- klikkrate før og etter for arm A, arm B og kontroll
- **plassering før og etter for de samme tre**
- forskjellen mellom hver arm og kontrollgruppen

Les resultatet slik:

- **Steg endret seg lite:** forskjellen i klikkrate kan tilskrives tittel og seksjon.
- **Steg endret seg merkbart i en arm:** klikkraten fulgte sannsynligvis plasseringen. Si det, og ikke tilskriv endringen titlene.
- **A løfter, B løfter ikke mer:** titlene gjorde jobben, og seksjonen er ikke verdt arbeidet på resten.
- **B løfter tydelig mer enn A:** seksjonen bærer effekten, og utrullingen bør inkludere den.

Armene er små, så A mot B er veiledende, ikke avgjørende. De to sammenligningene mot kontrollgruppen er hovedresultatet.

Øker testgruppen tydelig mer enn kontrollgruppen, foreslå å rulle ut endringene på resten av de engelske og tyske sidene. Gjør den ikke det, foreslå neste test.

### 5.2 Måltall

| Måling | Utgangspunkt | Mål | Kilde |
| --- | --- | --- | --- |
| Klikkrate engelsk | 0,55 % | 0,8 % | Search Console, `/en/` uten forsiden |
| Klikkrate tysk | 0,78 % | 1,1 % | Search Console, `/de/` uten forsiden |
| Klikk svensk | 3 271 | 3 771 | Search Console, `/sv/` |
| Sidevisninger per økt | 1,14 | 1,35 | GA4, ny grunnlinje etter 5.0 (Herman henter) |
| Klikk på variantblokken | 0 | – | GA4-hendelsen `variant_klikk` (Herman henter) |
| Inntekt per måned | 1 015 kr | 1 500 kr | AdSense (Herman henter) |

Annonseprisene faller vanligvis i januar etter julehandelen. Vurder derfor klikk og sidevisninger, ikke kroner, fram til februar.

---

## Ikke gjør dette

- ~~Ikke legg til nye språk.~~ **Overstyrt av Herman 12. desember 2026:**
  fransk skal bygges. Begrunnelsen for regelen står ved lag — et nytt språk
  tar oppmerksomhet fra klikkratearbeidet på engelsk og tysk, og ingen av de
  fem språkene som alt finnes er ferdig utnyttet. Herman eier den avveiningen
  og har tatt den. Regelen gjelder fortsatt for **språk nummer sju**. Den
  franske utgaven skal ikke fjernes av en senere opprydding som leser denne
  linjen uten resten.
- Ikke bygg nye verktøy eller kalkulatorer **for leserne**. Interne skript for analyse, lenkesjekk og datauttrekk er greit, og hører hjemme i `_prosjekt/verktoy/`.
- Ikke legg inn ny affiliate.
- Ikke legg til annonseenheter eller endre AdSense-oppsettet.
- Ikke endre slugs eller URL-er.
- Ikke endre `ads.txt` før Herman sier fra.
- Ikke rør engelske og tyske sider utenfor testgruppen før 12. januar 2027.
- Ikke gi arm A en ny seksjon. Da er testen ødelagt.

---

## Rapport etter hver fase

Rapporten skal være kort og inneholde:

1. Hva som er endret, med antall filer per språk.
2. Hva som ikke ble gjort, og hvorfor.
3. Hva du trenger fra Herman for å gå videre (data, avklaringer).
4. Commit-hash.
