# Dansk søvnseksjon — kilder og interne lenker

Dette er **ikke** en oversettelsesoppgave. De 33 danske søvnartiklene og 14
guidene er allerede skrevet, og den danske prosaen er god. Jobben er å rette
to feil som ble gjort da seksjonen ble laget.

Les `_prosjekt/oversettelse-dansk.md` for de generelle språkreglene. Denne
fila gjelder bare de to tingene nedenfor.

---

## Feil 1 — kildene er norske

27 av 33 søvnartikler og 2 av 14 guider sender danske lesere til **norske**
helsemyndigheter: nhi.no, helsenorge.no, fhi.no, helsedirektoratet.no.
79 lenker i alt.

Det er ikke en skjønnhetsfeil. En dansk leser som klikker på «Søvnforstyrrelser
hos voksne, veiviser» havner hos Norsk Helseinformatikk, med norske
henvisningsregler, norske refusjonsordninger og norske telefonnumre. På
helsestoff om doser og diagnoser er det direkte misvisende.

Tysk og engelsk utgave lokaliserer kildene. Dansk var unntaket, ikke mønsteret.
Bare `melatonin.md` ble gjort riktig fra starten — bruk den som fasit for
hvordan en ferdig dansk kildeseksjon ser ut.

### Regelen

**Velg kilder fra `_prosjekt/kilder-dansk.tsv`. Konstruer aldri en URL selv.**

Hver adresse i den tabellen er verifisert. Det er ikke en formalitet: under
det franske arbeidet gjettet jeg meg til åtte adresser hos franske
helsemyndigheter som alle så helt riktige ut. **Alle åtte ga 404.** Alle som
kom fra et faktisk søk ga 200. Du kommer til å gjette like galt, og ingen
oppdager det før lenken er ute hos leserne.

`emne`-kolonnen i tabellen er stikkord for hvilke artikler kilden passer til.
Søk på artikkelens tema der.

### Hva som skal bort, og hva som blir

| Bort | Blir |
|---|---|
| nhi.no, helsenorge.no, fhi.no, helsedirektoratet.no, legemiddelhandboka.no, helsebiblioteket.no, helse-bergen.no, kognitiv.no, nkvts.no, bufdir.no, ndla.no, snl.no | Internasjonale fagartikler: PubMed, ScienceDirect, Springer, Wiley, JCSM, NEJM, Frontiers — de følger artikkelen på tvers av språk |
| | Norske fagtidsskrifter: `psykologtidsskriftet.no`, `filer.uib.no`. De siteres som kildemateriale, ikke som helseveiledning. Tysk og engelsk gjør det samme. |

Porten håndhever dette. Den kjenner forskjellen.

### Formatet

Behold den danske konvensjonen med anførselstegn rundt tittelen:

```
## Kilder

- Sundhed.dk (Patienthåndbogen) — ["Søvnløshed"](https://www.sundhed.dk/borger/patienthaandbogen/sundhedsoplysning/soevn/soevnloeshed/)
- Sundhedsstyrelsen — ["Anbefalinger for søvnlængde"](https://www.sst.dk/vidensbase/forebyggelse/anbefalinger-for-soevnlaengde)
- Den Store Danske (lex.dk) — ["REM-søvn"](https://lex.dk/REM-søvn)
```

Etiketten står i tabellens tredje kolonne. **Tittelen skal være den danske
sidas egen tittel**, ikke en oversettelse av den norske. Står det «Søvnløshed»
på dansk, skriver du «Søvnløshed» — ikke «Søvnforstyrrelser hos voksne».

Behold like mange kilder som artikkelen har i dag, eller flere. Aldri færre.

### De seks sårbare artiklene

Disse seks skal ha en lenke til **Livslinien** (`https://www.livslinien.dk/`)
i brødteksten:

`angst-soevn`, `depression-soevn`, `ptsd-droemme`, `sorg-soevn`,
`droemme-om-afdoede`, `mareridt`

Grunnen er strukturell: `Sovn.astro` og `Guide.astro` rendrer **ikke** den
sensitive notisen fra `src/lib/sensitivt.ts` — bare symbolsidene gjør det. En
lenke i brødteksten er derfor det eneste som når leseren i nettopp de
artiklene der leseren kan ha det vanskeligst. Tysk utgave løser det likedan,
med Telefonseelsorge.

Skriv det som en naturlig setning på dansk, ikke en påklistret advarsel.
Livslinien har nummer 70 201 201 og er åpent hver dag. Den danske notisen i
`sensitivt.ts` bruker allerede nettopp Livslinien og det nummeret — hold deg
til det.

---

## Feil 2 — ingen interne lenker i brødteksten

Dansk har **0** interne brødtekstlenker i disse 47 filene. Til sammenligning:

| nb | sv | de | en | fr | **da** |
|---|---|---|---|---|---|
| 305 | 299 | 307 | 162 | 170 | **0** |

Søvnartiklene får riktignok rendret relaterte-artikler-bokser fra
`relaterte_sovn` i frontmatter, så de står ikke helt uten navigasjon. **Guidene
får ingenting** — `Guide.astro` har ingen slik boks, så for de 14 guidene er
brødtekstlenker det eneste som finnes.

Merk at `remark-auto-link-symbols.mjs` bare treffer `content/drommer*`. Den
kjører ikke på søvnartikler eller guider i noe språk. Ingenting skjer av seg
selv her.

### Regelen

**Lenk bare til mål som står i `_prosjekt/lenkemaal-dansk.tsv`.** 288 adresser,
alle verifisert mot `dist/`. En lenke til noe som ikke står der blir en død
lenke.

CLAUDE.md krever 3–5 interne lenker per side. Sikt på det.

### Hvordan

To ting, slik norsk, svensk, tysk, engelsk og fransk alle gjør det:

**1. Inline i prosaen.** Pakk inn en frase som allerede står der, eller legg
til en kort henvisning i en setning som allerede finnes:

```
Resultatet er at du sover længere, men vågner mere udmattet. Se artiklen om
[alkohol og søvn](/da/sovn/alkohol-soevn/) for detaljer.
```

**2. En «Læs videre»-linje** rett før `## Kilder`:

```
Læs videre: [Søvnproblemer og insomni](/da/sovn/soevnproblemer/) — [Angst og søvn](/da/sovn/angst-soevn/) — [Drømmejournalen](/da/guider/droemmejournalen/)
```

Lenk til alle tre seksjoner, slik de andre språkene gjør: `/da/sovn/`,
`/da/guider/` og `/da/dromme/`. Merk at drømmestien er `dromme`, uten ø.

**Ikke skriv om artikkelen for å få plass til lenker.** Finn stedene der
teksten allerede nevner noe som har sin egen side.

---

## Ikke rør

- Frontmatter. Slug, nb_slug, tittel, kortbeskrivelse, relaterte_* står fast.
- Selve prosaen. Du legger til lenker og bytter kildelenker. Du
  omformulerer ikke avsnitt, retter ikke tall og endrer ikke overskrifter.
- Tall, doser og diagnoseterskler. De er allerede kontrollert.
- Andre språk enn dansk.

---

## Før du leverer

Kjør begge portene selv:

```
python3 _prosjekt/verktoy/seksjonsport.py da <filene dine>
python3 _prosjekt/verktoy/norvagismer.py <filene dine>
```

Begge skal melde **HARD 0** for filene dine.

`norvagismer.py` er den danske språkporten — den fanger norsk som har
overlevd med dansk staving. Bruk den, ikke `sjekk-dansk.py`, som bare
dekker symbolsidene.

Utgangspunktet er målt: de 47 filene gir i dag HARD 0 og myk 5 hos
norvagismer. Prosaen er altså ren. Blir det harde treff etter at du har
vært inne, er det noe du har skrevet — sannsynligvis i en lenketekst eller
en kildetittel.

### Hvis porten tar feil

Da sier du ifra i rapporten i stedet for å skrive om teksten så porten blir
fornøyd. Under det franske arbeidet meldte seks av ni puljer uavhengig av
hverandre at språkporten leste lenkeadresser som fransk prosa. De hadde rett,
og det førte til fire ekte feilrettinger i verktøyet. Én av dem var alvorlig:
normaliseringen ødela en fungerende kilde-URL.

En port som ikke kan motsies, retter seg mot teksten. Meld fra.

Tell også opp og oppgi i rapporten:

- hvor mange kildelenker du byttet, og hvilke du beholdt bevisst
- hvor mange interne lenker du la til per fil
- alt du er i tvil om
