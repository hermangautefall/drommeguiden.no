# Fransk: søvnartikler og guider — arbeidsspec

Gjelder `src/content/sovn-fr/` (33 artikler) og `src/content/guider-fr/` (14).

Dette er **ikke** symbolsidene. `_prosjekt/oversettelse-fransk.md` gjelder
fortsatt for alt om språk, tiltaleform og typografi — les den først. Denne
fila dekker det som er annerledes, og på ett punkt overstyrer den:
**kildelenkene skal byttes, ikke beholdes.**

---

## Hva slags tekst dette er

Søvnartiklene er helsestoff. De oppgir doser i milligram, diagnosekriterier,
behandlingsformer og hva forskning viser. En leser kan komme til
`depression-et-sommeil` eller `tspt-et-reves` i en reell krise.

Det setter to krav som ikke gjelder symbolsidene:

1. **Fagopplysninger skal ikke endres.** Doser, tall, aldersgrenser,
   diagnoseterskler og studiefunn oversettes ordrett. Du skal ikke runde av,
   ikke oppdatere, ikke «tilpasse til franske forhold». Hvis den engelske
   teksten sier 0,5–1 mg, sier den franske 0,5–1 mg.
2. **Forbeholdene skal med.** «can help», «research suggests», «is documented
   for» blir «peut aider», «les recherches suggèrent», «est documenté pour».
   Aldri «guérit», «garantit», «il faut». Samme regel som for symbolsidene,
   men her er innsatsen høyere.

Kilden er `src/content/sovn-en/` og `src/content/guider-en/`, som ellers.

---

## Kildelenkene — her er regelen absolutt

Tysk og engelsk utgave **lokaliserer kildene til mottakerlandets
helsemyndigheter** og beholder den internasjonale fagartikkelen. Norsk siterer
nhi.no og helsenorge.no, tysk siterer gesund.bund.de og IQWiG, engelsk siterer
NHS. Fransk skal sitere franske myndigheter.

Dansk gjorde det ikke, og det er grunnen til at denne seksjonen er så
tydelig: 27 av 33 danske søvnartikler sender danske lesere til nhi.no og
helsenorge.no. Bare `melatonin.md` ble lokalisert. Ikke gjenta det.

### Du skal aldri konstruere en URL

Velg kilder fra `_prosjekt/kilder-fransk.tsv`. Hver URL der er sjekket med
curl og svarte 200.

Dette er ikke en formalitet. Under forarbeidet til denne spec-en gjettet jeg
meg til åtte adresser hos franske helsemyndigheter — adresser som så helt
riktige ut, med riktig domene og plausibel sti. **Alle åtte ga 404.** Alle
adressene som kom fra et faktisk søk ga 200. Du vil gjette på nøyaktig samme
måte, og en død kildelenke på en helseartikkel er verre enn ingen lenke.

Porten håndhever dette. En URL er tillatt bare hvis den enten

- står i `_prosjekt/kilder-fransk.tsv`, eller
- står **ordrett** i den norske kildeartikkelen (`src/content/sovn/<nb_slug>.md`)
  — det er de internasjonale fagartiklene, som beholdes på tvers av språk.

Alt annet er HARD. Ser du at en kilde mangler i tabellen, **si fra i stedet
for å finne på en** — tabellen utvides av et menneske som kan verifisere.

### Slik skal kildeseksjonen se ut

Overskriften er `## Sources`. Behold 3–5 kilder, samme antall som originalen.
Ta med den internasjonale fagartikkelen hvis originalen har en. Etikettene
står ferdig formulert i tabellens tredje kolonne — bruk dem som de er.

```markdown
## Sources

- Inserm — [« Sommeil »](https://www.inserm.fr/dossier/sommeil/)
- Ameli — [« Traitement de l’insomnie »](https://www.ameli.fr/assure/sante/themes/insomnie-adulte/traitement-medical)
- Journal of Pineal Research (Cruz-Sanabria et al., 2024) — [« Optimizing the Time and Dose of Melatonin … »](https://onlinelibrary.wiley.com/doi/10.1111/jpi.12985)
```

### Sensitive artikler

Disse seks skal ha `https://3114.fr/` i brødteksten, formulert som et tilbud,
ikke en advarsel: `depression-et-sommeil`, `tspt-et-reves`, `deuil-et-sommeil`,
`anxiete-et-sommeil`, `rever-des-defunts`, `cauchemars`.

Grunnen er strukturell: `Sovn.astro` og `Guide.astro` rendrer **ikke** den
sensitive notisen fra `src/lib/sensitivt.ts` — bare symbolsidene gjør det. En
lenke i brødteksten er derfor det eneste som når leseren her. Tysk utgave
gjør det samme med Telefonseelsorge i de fire søvnartiklene.

`3114.fr` er Frankrikes nasjonale nummer for selvmordsforebygging.

---

## Frontmatter — eksakt

```yaml
---
tittel: "<fransk tittel>"
slug: <fra slugkartet>
seksjon: sovn            # BARE søvnartikler. Guider har ikke feltet.
kategori: <uendret>      # norsk nøkkelverdi — se under
kortbeskrivelse: "<140–160 tegn, telles>"
leseminutter: <samme tall som engelsk>
dato: <samme som engelsk>
oppdatert: 2026-12-14
bilde: <samme sti som engelsk — bildene er delt>
nb_slug: <fra slugkartet>
relaterte_sovn:          # franske slugger
  - <fr-slug>
relaterte_guider:
  - <fr-slug>
author: 'default'
---
```

`kategori` beholder den **norske** nøkkelverdien på alle språk:
`vitenskap`, `hygiene`, `lidelser`, `livsfaser`, `produkter`, `psykologi`.
Det samme gjelder `seksjon: sovn`. Oversetter du dem, faller artikkelen ut av
indekssiden uten at noe feiler.

`slug` og `nb_slug` tas fra `_prosjekt/slugkart-fransk-sovn.tsv`. Finn ikke på
dine egne — URL-ene er låst, og filnavnet skal være `<slug>.md`.

`relaterte_*` peker på **franske** slugger. Slå dem opp i slugkartet. Peker du
på en artikkel som ikke er skrevet ennå, er det greit — bygget filtrerer bort
det som ikke finnes, og porten melder det som mykt.

---

## Struktur

Samme H2-er som den engelske, i samme rekkefølge, samme antall avsnitt.
Disse artiklene har ingen fast åpningsoverskrift slik symbolsidene har —
følg originalen.

**Om lengde:** regn med at den franske teksten blir 10–25 % lengre enn den
engelske. Det er språkparet, ikke slurv — fransk trenger flere ord på det
samme. Denne spec-en sa først ±10 %, og alle ni puljene meldte at de lå over.
Det var riktig av dem å si ifra: å kutte ned til ±10 % ville betydd å fjerne
fagopplysninger fra helsestoff for å treffe et tall jeg hadde satt feil.
Kravet er at strukturen er lik og at ingenting er lagt til eller fjernet —
ikke at ordtellingen stemmer.

### Interne lenker — behold dem, oversatt

De manuelle lenkene i brødteksten skal bli med over, med franske ruter:

    /en/sleep/<slug>/   → /fr/sommeil/<fr-slug>/
    /en/guides/<slug>/  → /fr/guides/<fr-slug>/
    /en/dreams/<slug>/  → /fr/reves/<fr-slug>/

Sluggene står i `_prosjekt/slugkart-fransk-sovn.tsv` og `_prosjekt/slugkart-fransk.tsv`.
Ikke gjett en rute — slå den opp.

Dette står her fordi spec-en først tidde om det, og puljene løste det ulikt:
noen beholdt lenkene, andre gjorde dem om til ren tekst for ikke å gjette feil.
Det siste er forståelig, men lenkene må inn. Auto-linkeren i
`remark-auto-link-symbols.mjs` kjører bare på `drommer-*`, ikke på disse to
samlingene, så her finnes ingen automatikk som tar igjen det som mangler.
CLAUDE.md krever 3–5 interne lenker per side, og norsk og tysk utgave har
lenker i alle 47 tilsvarende filer.

Regelen for symbolsidene er motsatt — der settes lenkene automatisk, og
manuelle lenker skal ikke inn. Ikke bland de to.

Lister, tabeller og **fete mellomtitler** inne i avsnitt beholdes som de er.
Flere av artiklene bruker mønsteret «**Det hjelper mot:**» etterfulgt av
løpende tekst — behold det.

---

## Før du leverer — kjør dette selv

```bash
python3 _prosjekt/verktoy/gallisismer.py --normaliser src/content/sovn-fr/<dine-filer>.md
python3 _prosjekt/verktoy/gallisismer.py src/content/sovn-fr/<dine-filer>.md
python3 _prosjekt/verktoy/seksjonsport.py fr src/content/sovn-fr/<dine-filer>.md
```

Begge skal melde `HARD 0`. Myke treff på `relaterte_*` er greit.

De to portene overlapper ikke: `gallisismer.py` er språk — tiltaleform,
aksenter, apostrof, falske venner, typografi. `seksjonsport.py` er struktur og
kilder — felt, slug mot slugkart, og URL-ene.

**Hvis en port melder noe du mener er feil, si fra.** Ikke skriv om teksten
for å blidgjøre den. Porten er et verktøy som kan ha hull, og den har hatt
fire — hvert av dem funnet fordi en oversetter sa ifra i stedet for å føye
seg. Én agent gjorde det motsatte i en tidligere runde og ødela 21
YAML-punkter for å slippe unna en regel som selv var feil.
