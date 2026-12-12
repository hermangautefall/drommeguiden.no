# Oversettelse til fransk — arbeidsspec

Kontrakten for alle franske oversettelser. Les den helt før du skriver noe.

---

## Kilden er den engelske utgaven

Du oversetter fra `src/content/drommer-en/`, ikke fra norsk.

Samme begrunnelse som for tysk. Den engelske utgaven er en fullstendig
oversettelse, og den har allerede generalisert norske kulturreferanser til
«Norse/Nordic» — arbeid som ellers måtte gjøres på nytt. Engelsk→fransk er
dessuten et langt sterkere språkpar enn norsk→fransk.

Det er **oversettelse**, ikke omskriving: samme struktur, samme H2-er, samme
avsnitt, samme kilder, samme lengde (±10 %).

---

## Tiltaleform: `vous`

Dette er avgjort av eieren, og det gjelder hele den franske utgaven: `vous`,
`votre`, `vos`. Aldri `tu`, `toi`, `ta`, `tes`, `ton`.

Siden er varm og personlig, men den er også et oppslagsverk, og en fransk
leser som møter `tu` på en referanseside leser det som påtatt fortrolighet.
Skannet har en HARD-regel for hver av `tu`-formene.

## Feil som faktisk skjer på denne strekningen

**Manglende aksenter.** Dette er den vanligste, og den er lett å overse fordi
sluggen faktisk heter `reve`. I brødteksten er `reve`, `rever`, `etre`, `tres`,
`deja`, `apres` og `interpretation` alltid feil. Skannet er hardt på dem.

**Falske venner.** De er grammatisk korrekte og derfor usynlige:

| engelsk | *ikke* | riktig |
|---|---|---|
| to realize (innse) | réaliser | se rendre compte |
| actually | actuellement | en fait, en réalité |
| eventually | éventuellement | finalement, à terme |
| sensible | sensible | sensé, raisonnable |
| evidence | évidence | preuves, éléments |
| deception | déception | tromperie |
| to assist | assister | aider |
| definitely | définitivement | sans aucun doute |
| dramatic | dramatique | spectaculaire, marquant |
| library | librairie | bibliothèque |
| to support (støtte) | supporter | soutenir |

**Anglisismer.** `faire du sens` er oversatt *make sense* — fransk sier
`avoir du sens`. `adresser un problème` er *address a problem*; fransk
`aborder` eller `traiter`. `en termes de` er *in terms of*; fransk
`en matière de`. `basé sur` passerer i tale, men skriv `fondé sur`.

**Engelsk setningsbygning.** Fransk tåler ikke den engelske kjeden av korte
hovedsetninger. Bind dem sammen med `et`, `mais`, `car`, `alors que`, og flytt
adverbialet dit fransk vil ha det. Les setningen høyt før du går videre — det
er den eneste testen som fanger det.

---

## Typografi — dette er maskinelt, ikke noe du skal passe på

Fransk setter ikke-brytende mellomrom foran `?`, `!`, `;` og `:`, bruker
`« … »` med mellomrom inne i tegnene, og typografisk apostrof `’`.

**Du skal ikke sette disse tegnene selv.** Skriv vanlig mellomrom og vanlig
apostrof, og kjør så:

```bash
python3 _prosjekt/verktoy/gallisismer.py --normaliser src/content/drommer-fr/<dine-filer>.md
```

Grunnen til at dette er et skript og ikke en regel i denne filen er verdt å
kjenne. Det tyske korpuset åpnet sitater riktig med `„` og lukket dem med et
rett ASCII-hermetegn — 178 ganger i 99 filer. Ingen skrev det feil bevisst:
hver pulje kopierte mønsteret fra forbildefilene den fikk utdelt, og feilen
forplantet seg gjennom hver eneste runde. En regel forplanter seg like godt
feil som riktig. Et skript gjør det likt hver gang, og det er idempotent — å
kjøre det to ganger endrer ingenting.

Nordiske `«…»` uten mellomrom inne i tegnene hører ikke hjemme i fransk
brødtekst. Normaliseringen retter det også.

Normaliseringen dekker brødteksten og de tre feltene i frontmatteren som
bærer fransk prosa: `tittel`, `kortbeskrivelse` og `tolkninger_kort`. Alt
annet der er maskindata og blir ikke rørt — sluggene i `relaterte` skal være
uten aksent, og apostrofen i `author: 'default'` er YAML-syntaks.

Første pulje oversettere kjørte mot en skanner som bare kjente `tittel` og
`kortbeskrivelse`. Den meldte YAML-hermetegnene rundt hvert tolkningspunkt som
feil anførselstegn — rundt tretti ganger per pulje — og `relaterte`-sluggen
`etre-poursuivi` som manglende aksent. Seks av sju puljer meldte det som
verktøyfeil og lot teksten stå, som de skulle. Den sjuende skrev seg rundt det
og omformulerte punktene som inneholdt kolon eller spørsmålstegn. Det er
grunnen til at rapporten er en del av leveransen: en port du ikke kan si imot,
retter seg mot teksten.

---

## Frontmatter — eksakt

```yaml
---
tittel: "<fransk tittel, se under>"
slug: <fransk slug fra slugkartet>
nb_slug: <UENDRET fra den engelske filens nb_slug — limet mellom språkene>
fr_slug: <samme som slug>
kategori: <fransk kategoriverdi, se tabell>
kortbeskrivelse: "<140–160 tegn, fransk, ingen linjeskift>"
relaterte:
  - <fransk slug fra slugkartet>
tolkninger_kort:
  - "<tre korte franske punkter>"
dato: <kopier fra den engelske filen>
oppdatert: <kopier fra den engelske filen>
bilde: <kopier uendret fra den engelske filen>
author: 'default'
---
```

`sensitivt: true` kopieres hvis den engelske filen har det. `relaterte_sovn`
sløyfes — det finnes ingen franske søvnartikler ennå.

### Kategorier — engelsk verdi → fransk verdi

| en | fr |
|---|---|
| `animals` | `animaux` |
| `water` | `eau` |
| `body` | `corps` |
| `places` | `lieux` |
| `events` | `evenements` |
| `people` | `personnes` |
| `nature` | `nature` |
| `objects` | `objets` |
| `spiritual` | `spirituel` |

Feil her gjør at artikkelen faller ut av kategorisiden sin uten å feile i
bygget.

### Slug — ikke finn på din egen

Sluggene ligger i `_prosjekt/slugkart-fransk.tsv`: kolonne 1 = norsk slug,
kolonne 2 = engelsk slug, kolonne 3 = fransk slug. Slå opp der. Sluggen er en
permanent URL.

Transkribering: `é è ê ë → e`, `à â ä → a`, `ç → c`, `ô ö → o`, `û ù ü → u`,
`î ï → i`. Apostrof fjernes og ordene skrives sammen: `quelqu’un` →
`quelquun`.

### Tittel — og hvorfor artikkelen skal stå i den

Formen er `Rêver de <X> — <spørsmål> ?`, med tankestrek med mellomrom rundt og
spørsmålstegn til slutt. Ikke bruk samme hale på alle: hodet skal inneholde
det folk søker på, halen skal gi en grunn til å klikke.

- `Rêver d’un serpent — avertissement ou transformation ?`
- `Rêver des dents — pourquoi ce rêve est-il si fréquent ?`
- `Rêver d’une personne décédée — visite ou deuil ?`
- `Rêver du feu — destruction ou renouveau ?`

**Substantivet skal ha artikkelen sin.** Skriv `Rêver d’un serpent`, ikke
`Rêver de serpent`. Skriv `Rêver du feu`, ikke `Rêver de feu`. Grunnen er at
systemet tar tittelen fra hverandre: `lib/symbol-etikett.ts` løser opp
sammentrekningen og lager den korte etiketten som står i brødsmulen og på
kortene — `du feu` blir `Le feu`, `d’un serpent` blir `Un serpent`. Og
`deFr()` setter den samme etiketten tilbake i FAQ-spørsmålene som Google
leser. Mangler artikkelen, blir etiketten `Feu` og spørsmålet
`rêver de feu`, som ikke er fransk.

Flertall og massesubstantiv uten artikkel er greit der fransk faktisk skriver
det slik — `Rêver de serpents` når artikkelen handler om flere.

---

## Første overskrift — alltid

```
## Que signifie rêver de <X> ?
```

med riktig sammentrekning: `rêver d’un serpent`, `rêver du feu`, `rêver des
dents`, `rêver de l’eau`, `rêver de la mort`.

Den skal **legges til** over kildens egen første overskrift, ikke bytte den
ut. Har den engelske artikkelen en egen åpningsoverskrift, blir den stående
som overskrift nummer to, oversatt. Skriv da to–tre setninger som innledning
under malen.

Eneste unntak: starter artikkelen rett på en annen H2 uten innledningsprosa,
la den stå.

---

## Tone og innhold

- Varm, respektfull, nysgjerrig. Ikke akademisk, ikke mystisk.
- Aldri absolutte påstander. `peut signifier`, `est souvent interprété
  comme`, `on y voit souvent` — aldri `signifie que`.
- Behold alle kildehenvisninger. Seksjonen heter
  `## Sources et lectures complémentaires`.
- **Kanoniske verk siteres med den franske tittelen; forskningslitteratur
  ikke.** Skillet går mellom tekster en fransk leser kjenner under fransk
  tittel og samtidsforskning som siteres på originalspråket.

  | fransk tittel | engelsk tittel |
  |---|---|
  | Jung: `*L’Homme et ses symboles*` | Domhoff: `*The Scientific Study of Dreams*` |
  | Jung: `*Ma vie. Souvenirs, rêves et pensées*` | Hartmann: `*The Nature and Functions of Dreaming*` |
  | Freud: `*L’Interprétation des rêves*` | Hall & Van de Castle: `*The Content Analysis of Dreams*` |
  | Artémidore de Daldis: `*La Clef des songes*` | Cartwright: `*The Twenty-four Hour Mind*` |

  Bachelard er et eget tilfelle: `*La Psychanalyse du feu*` er originalen, og
  forfatteren er fransk. Står den i den engelske filen som *The Psychoanalysis
  of Fire*, er det den franske tittelen som er den riktige.

  Forfatternavnet er `Artémidore de Daldis` på fransk, og verket er
  `*La Clef des songes*` — ikke `Oneirokritika`.

- **Ingen manuelle interne lenker.** Fjern lenkemarkeringen fra alt og la
  ordene stå som vanlig tekst. `remark-auto-link-symbols.mjs` legger inn
  franske lenker automatisk ved bygg, og gjør det på nytt hver gang — så
  artikler du skriver nå får lenker etter hvert som resten kommer til.

  Fransk har én ting de andre språkene ikke har: sluggene er uten aksenter,
  brødteksten med. Pluginen bygger derfor søkeuttrykket med en tegnklasse per
  vokal, slik at `araignee` finner `araignée`. Du trenger ikke gjøre noe med
  det — men det er grunnen til at du ikke skal skrive lenker selv.

- Sier kilden noe om norrøn mytologi (`Norse tradition`), er `mythologie
  nordique` riktig og presist. Sier den noe om Norge spesifikt, generaliser
  til `nordique` — ikke oppfinn en fransk påstand.
- H2-ene skal være unike på tvers av hele det franske korpuset, bortsett fra
  kildeseksjonen.

---

## Før du leverer — kjør dette selv

```bash
python3 _prosjekt/verktoy/gallisismer.py --normaliser src/content/drommer-fr/<dine-filer>.md
python3 _prosjekt/verktoy/gallisismer.py src/content/drommer-fr/<dine-filer>.md
python3 _prosjekt/verktoy/strukturkontroll.py fr src/content/drommer-fr/<dine-filer>.md
```

Begge de to siste skal svare `HARD 0`.

De leser hver sin ting og overlapper ikke. `gallisismer.py` leser **språket**:
tiltaleform, aksenter, falske venner, typografi, lengden på
`kortbeskrivelse`. `strukturkontroll.py` leser **strukturen**: at kategorien
finnes, at `slug` er filnavnet, at `nb_slug` er der, at første H2 følger
malen, og at to overskrifter etter hverandre ikke sier det samme.

Strukturkontrollen melder også `relaterte`-slugger som ennå ikke er skrevet.
Det er et mykt treff og helt greit — de filtreres bort ved bygg av
`symbolerSomFinnes`, og dukker opp som lenker når artikkelen kommer.

Skannet måler også `kortbeskrivelse`. CLAUDE.md krever 140–160 tegn, og det
telles etter normalisering — et ikke-brytende mellomrom er ett tegn. Tre av
sju puljer leverte 161–182 tegn uten at noe sa fra, så kravet ligger nå i
skriptet og ikke bare her.

Mener du et hardt treff er korrekt fransk — ikke skriv om teksten for å
blidgjøre skannet. Skriv det i rapporten, så retter jeg regelen. Under den
danske runden byttet en agent helt normal dansk mot et arkaisk ord fordi en
regel var for bred. Regelen var feil, ikke teksten.

Myke treff er bare til ettertanke. `--myk` viser dem.
