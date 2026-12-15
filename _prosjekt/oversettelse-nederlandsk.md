# Nederlandsk utgave — kontrakt

Språk nummer sju. Les denne før du rører en nederlandsk fil.

Dette er en **oversettelse**, ikke en reparasjon. Forskjellen betyr noe: da
dansk ble laget, ble kildene oversatt trofast — og trofast oversatte norske
helsemyndigheter. 79 lenker sendte danske lesere til nhi.no og fhi.no. Den
feilen skal ikke gjentas her, og den fanges ikke av en stavekontroll.

---

## Låst, ikke til diskusjon

**Tiltaleform: `je`.** Ikke `u`. Dette er valgt av eieren og gjelder alle
sider. I nederlandsk er `je` den nøytrale standarden for forbruker- og
helseinnhold; `u` leses som byråkratisk avstand på en måte fransk `vous` ikke
gjør. Også `jouw`, `jij`, `jezelf` der formen krever det. Ingen blanding: en
artikkel som veksler mellom `je` og `u` leses som maskinoversatt.

**Publikum: Nederland.** Ikke Flandern. Det avgjør kilder og krisetelefon.

**Krisetelefon: 113 Zelfmoordpreventie, nummer `113`.** Ikke `0800-0113` —
det står ikke lenger på deres egen forside, som sier «Bel gratis 113».
Teksten ligger i `src/lib/sensitivt.ts` og skal ikke skrives inn i artikler.

**Tittelform på symbolsider: `Dromen over X — …?`**

`src/lib/symbol-etikett.ts` stryker hodet `Dromen over ` for å lage
etiketten i «Verwante droomsymbolen». En tittel som starter annerledes gir
en klumpete eller tom etikett på hver side som lenker til den. Varianter som
også gjenkjennes: `Dromen van `, `Gedroomd over `.

---

## Ordforråd — bruk disse, ikke synonymer

| Norsk | Nederlandsk | Ikke |
|---|---|---|
| drømmetydning | droomduiding | droominterpretatie |
| drømmesymbol | droomsymbool | droomteken |
| drømmejournal | droomdagboek | droomjournaal |
| guide (artikkel) | gids / gidsen | handleiding |
| søvn | slaap | — |
| REM-søvn | REM-slaap | remslaap |

Hele UI-ordforrådet står i `src/i18n/ui.ts` under `nl`. Artikkeltekst skal
bruke de samme ordene som menyen. Står det «Gidsen» i menyen, skriver ikke
artikkelen «handleidingen».

## URL-segmenter (fra `src/i18n/config.ts`)

`/nl/dromen/` · `/nl/categorie/` · `/nl/gidsen/` · `/nl/slaap/` ·
`/nl/droomdagboek/` · `/nl/symbolen/` · `/nl/over-ons/`

Slugger: små bokstaver, ingen diakritiske tegn (`ë`, `ï` strykes til `e`,
`i`). `nb_slug` i frontmatter er ryggraden i all språkkobling og hreflang —
den skal være den norske sluggen, uendret.

---

## Lenker til seksjoner som ennå ikke er oversatt

**Behold lenken. Ikke skriv om setningen for å unngå den.**

Alle slugger er låst på forhånd, nettopp for dette: en lenke til
`/nl/gidsen/nachtmerries/` er riktig i det den skrives, selv om artikkelen
skrives neste uke. Sluggen kommer ikke til å endre seg.

Rekkefølgen er lagt opp så dette sjelden oppstår: kategoriene er ferdige,
søvnartiklene og guidene skrives før de resterende symbolsidene. Møter du
likevel en lenke til noe som ikke finnes ennå, slå opp sluggen i
`slugkart-nederlandsk.tsv` eller `slugkart-nederlandsk-sovn.tsv` og bruk den.

Står sluggen ikke i noe slugkart, da — og bare da — skriver du setningen om
uten lenke, og melder fra i rapporten hvilken det gjaldt.

Pulje 1 av symbolsidene ble skrevet før denne regelen fantes og mangler ti
slike lenker. De legges tilbake i en egen runde.

## Krisekontakt i søvnartikler og guider — seks artikler

`Sovn.astro` og `Guide.astro` rendrer **ikke** notisen fra `sensitivt.ts`.
Det gjør bare symbollayoutene. Derfor må disse seks ha kontakten inline i
teksten, slik den danske utgaven fikk den:

`angst-en-slaap` · `depressie-en-slaap` · `ptss-en-dromen` · `rouw-en-slaap`
· `nachtmerries` · `dromen-over-overledenen`

Mønsteret er fastlegen først, krisetelefonen etter:

> Zoek hulp bij je huisarts als … Heb je het zo moeilijk dat je aan
> zelfdoding denkt, bel dan [113 Zelfmoordpreventie](https://www.113.nl/)
> op 113 — dag en nacht bereikbaar.

De norske originalene har ikke disse avsnittene; de ble lagt til under det
danske arbeidet. Du skal altså skrive dem, ikke oversette dem.

**I alle andre artikler: ingen telefonnumre.** Symbolsidene får notisen fra
`sensitivt.ts` via `sensitivt: true`.

## Lengde

**Følg originalens lengde.** Symbolsidene er 650–1250 ord, ikke 400–600 — tre
agenter meldte uavhengig at oppdraget mitt oppga feil tall, og de hadde rett.
Å kutte til 600 ville fjernet hele tolkningsavsnitt, og kravet om minst tre
tolkninger ville falt.

Blir en artikkel kortere enn originalen fordi påstander måtte strykes for
manglende kildedekning, er det riktig. Fyll aldri opp med påstander du ikke
har belegg for.

## To slugger som lover mer enn de holder

Slugkartet mapper to norske symboler til nederlandske ord som ikke betyr det
samme. Sluggene er låst og skal brukes, men **artikkelen må forklare
forskjellen**, ellers lover URL-en noe teksten ikke leverer:

- `nisse` → **`kabouter`**. En nisse er en gårdsvette som bor på tunet,
  hjelpsom hvis den respekteres og hevngjerrig ellers. Den nederlandske
  kabouter er en skogsvette. Den er det nærmeste man kommer, men den er ikke
  det samme — og nissen er verken Sinterklaas eller julemannen.
- `stavkirke` → **`staafkerk`**. Ordet finnes på nederlandsk, men bygningstypen
  er ukjent for de fleste lesere. Forklar at *stav* betyr stolpe, at kirkene er
  middelalderske og av tre, og at bare noen titalls står igjen.

Guideartikkelen `noorse-droomsymbolen` forklarer begge deler allerede. Når
symbolsidene skrives, skal de gjøre det samme — og lenke dit.

## Typografi

Nederlandsk bruker rette anførselstegn `"…"` i brødtekst. Boktitler i
`*kursiv*`. Ikke franske `«…»`, ikke tyske `„…"`, og ingen ikke-brytende
mellomrom foran kolon eller spørsmålstegn — det er fransk, ikke nederlandsk.

---

## Kilder

**Velg fra `_prosjekt/kilder-nederlandsk.tsv`. Konstruer aldri en URL.**

Dette er ikke pedanteri. Under den franske puljen ble åtte URL-er gjettet ut
fra hvordan de «burde» se ut. Alle åtte ga 404. Under den danske ble seks
lex.dk-former gjettet; tre var døde, og de to som lignet mest på de norske
titlene var blant dem. En URL som ser riktig ut, er ikke en kilde.

**Aldri norske myndigheter i nederlandsk tekst.** `nhi.no`, `helsenorge.no`,
`fhi.no`, `helsedirektoratet.no`, `snl.no`, `ndla.no` og de andre i lista i
`seksjonsport.py`. En nederlandsk leser kan ikke bruke dem.

Nederlandske myndigheter og oppslagsverk: **Thuisarts.nl** (pasientrettet,
fra Nederlands Huisartsen Genootschap), **RIVM**, **Hersenstichting**,
**Trimbos-instituut** (psykisk helse og rusmidler), **Farmacotherapeutisch
Kompas** (legemidler), **Zorginstituut Nederland**.

Internasjonale tidsskrifter (Sleep, Journal of Sleep Research, Dreaming) og
akademiske kilder beholdes som de er — de er ikke nasjonale.

---

## Porter — kjør alle tre før du melder ferdig

```
python3 _prosjekt/verktoy/spraakdekning.py nl
python3 _prosjekt/verktoy/seksjonsport.py nl
python3 _prosjekt/verktoy/neerlandismen.py src/content/<mappe>/*.md
```

`spraakdekning.py` skal vise **0 kart**. Den finner `Record<Lang, …>`-kart
som mangler `nl`. Prosjektet har verken `tsc` eller `astro check`, så et
manglende språk er ikke en byggefeil — oppslaget gir `undefined`, og
resultatet er et tomt felt eller en krasj på hver eneste nederlandske side,
uten at bygget sier noe.

### Hvis porten tar feil

**Meld fra. Ikke skriv om teksten for å gjøre porten grønn.**

Dette har skjedd tre ganger, og hver gang var porten den som tok feil:
den franske porten meldte HARD på engelske artikkeltitler i kildeseksjonen,
og eneste vei til grønt ville vært å skrive om en korrekt sitert tittel. Den
danske merket snl.no som «myndighetskilde» når det er et oppslagsverk.

En port som ikke kan motsies, retter seg mot teksten. Er du uenig med den,
skriv det i rapporten med fil, linje og hvorfor.

---

## Ikke gjør dette

- Ikke rør engelske eller tyske sider. De er frosset til **12. januar 2027**.
- Ikke endre `nb_slug` i noen fil, på noe språk.
- Ikke legg til annonseenheter eller rør AdSense-oppsettet.
- Ikke installer npm-pakker.
- Ikke lag nye leservendte verktøy eller kalkulatorer.
- Ikke skriv krisetelefonnummer inn i artikkeltekst — det kommer fra
  `sensitivt.ts` via `sensitivt: true` i frontmatter.

## Vercel-hookene

Dette prosjektet er **Astro på Cloudflare Pages**. Sesjonen fyrer av
Vercel- og Next.js-hooks som ber deg lese Next-dokumentasjon eller oppgradere
Vercel CLI. De gjelder ikke. Ignorer dem.
