# Fase 2 — klikkratetest: testgruppe, titler og søkedata

*Skrevet 10. desember 2026. Datakilde: Google Search Console, nett (tekst).*
*Utvalgsvindu 7. sep–6. des 2026. «Før»-tall: 9. nov–6. des 2026 (28 dager).*

Denne filen er dokumentasjonen fase 2.4 krever, og grunnlaget fase 5 skal lese
resultatet mot. Tallene i tabellene er hentet fra eksport, ikke skrevet av.

---

## Det viktigste funnet: mye av den engelske trafikken søker ikke på engelsk

Da jeg hentet søkene per side, viste det seg at en stor del av visningene på de
engelske sidene kommer fra **hindi- og indonesiskspråklige søk**. Siden finnes
ikke på de språkene, så den engelske siden rangerer på dem uten å kunne svare.

India alene er 10,6 % av alle visninger på nettstedet, med 0,31 % klikkrate —
den laveste av samtlige store land. Til sammenligning: Sverige 3,35 %, Norge 3,18 %.

Konsekvensen for testen: **en engelsk tittelomskriving kan ikke flytte klikkraten
på et hindi-søk.** På sidene under er det meste av visningsgrunnlaget utenfor
rekkevidde for det fase 2 forsøker å måle.

| Side | Arm | Visninger | Fremmedspråk i toppsøk | Språk |
| --- | --- | --- | --- | --- |
| `/en/dreams/money/` | B | 4 465 | 100 % | hindi 100 % |
| `/en/dreams/dog/` | B | 1 800 | 100 % | hindi 100 % |
| `/en/dreams/ocean/` | B | 5 555 | 97 % | hindi 94 %  indonesisk 4 % |
| `/en/dreams/rain/` | A | 7 632 | 95 % | hindi 89 %  indonesisk 6 % |
| `/en/dreams/giving-birth/` | A | 7 034 | 69 % | indonesisk 69 % |
| `/en/dreams/pig/` | B | 10 947 | 68 % | hindi 68 % |
| `/en/dreams/cat/` | A | 15 488 | 65 % | hindi 65 % |
| `/en/dreams/deer/` | B | 8 767 | 49 % | hindi 49 % |
| `/en/dreams/rat/` | B | 6 221 | 41 % | hindi 41 % |
| `/en/dreams/crocodile/` | A | 5 371 | 39 % | hindi 26 %  indonesisk 13 % |
| `/en/dreams/baby/` | B | 8 080 | 28 % | hindi 28 % |
| `/en/dreams/same-sex-dream/` | B | 7 882 | 25 % | spansk 25 % |

De fire tydeligste eksemplene, med største søk:

- `/en/dreams/dog/` — største søk er «sapne me kutta dekhna» med 1 478 visninger
- `/en/dreams/ocean/` — største søk er «sapne me samudra dekhna» med 2 634 visninger
- `/en/dreams/money/` — største søk er «sapne me paise dekhna» med 468 visninger
- `/en/dreams/rain/` — største søk er «sapne me barish dekhna» med 1 010 visninger

**Dette er ikke et problem testen skapte, og testen bør ikke stoppes for det.**
Armfordelingen av de sju sidene over 50 % er 3 i arm A mot 4 i arm B, så testen
skjevfordeles ikke. Men fase 5 bør lese resultatet **delt på kolonnen**
`fremmedsprak_i_sok_pct`, ikke bare samlet. Ellers vil de sju sidene trekke
snittet ned og få en virksom tittelendring til å se virkningsløs ut.

Hindi- og indonesisktrafikken er samtidig en større mulighet enn hele fase 2:
det er etterspørsel nettstedet allerede rangerer på, men ikke kan betjene. Det
hører ikke hjemme i denne planen — planen forbyr nye språk — men det bør vurderes
når testen er lest av.

---

## En side til som skiller seg ut

`/en/guides/false-awakening/` har **17 588 av sine 22 479 visninger fra ett
eneste søk**: «false awakening». Ett klikk. Plassering 9,6 — nederst på side 1.
Det er et rangeringsproblem, ikke et tittelproblem. En bedre tittel kan hjelpe
noe, men siden konkurrerer om et stort hodeord og taper. Verdt en egen vurdering
etter 12. januar.

---

## Testgruppen: 45 sider

Valgt blant **ikke-sensitive** sider, etter beslutningen 10. desember (se
endringsloggen i inntektsplanen, rad 13). Fordelt annenhver etter visninger.

### Engelsk — 30 sider

| Arm | Side | Gammel tittel | Ny tittel |
| --- | --- | --- | --- |
| A | `/en/dreams/menstruation/` | Dreaming of menstruation — what does it mean? | Menstruation in dreams: blood, periods and renewal |
| A | `/en/dreams/cat/` | Dreaming of cats — what does it mean? | Cats in dreams: black cats, strays and what they mean |
| A | `/en/dreams/elephant/` | Dreaming of an elephant — what does it mean? | Elephants in dreams: strength, memory and quiet warning |
| A | `/en/dreams/kiss/` | Dreaming of a kiss — what does it mean? | Kissing in a dream: strangers, exes and people you know |
| A | `/en/dreams/horse/` | Dreaming of horses — what does it mean? | Horses in dreams: freedom, power and running away |
| A | `/en/dreams/rain/` | Dreaming of rain — what does it mean? | Rain in dreams: cleansing, sadness and heavy downpours |
| A | `/en/dreams/nails/` | Dreaming of fingernails — what does it mean? | Nails in dreams: fingernails, breaking and growth |
| A | `/en/dreams/giving-birth/` | Dreaming of giving birth — what does it mean? | Giving birth in a dream: new starts, fear and change |
| A | `/en/dreams/wasp/` | Dreaming of a wasp — what does it mean? | Wasps in dreams: anger, threat and being stung |
| A | `/en/dreams/sex-with-a-stranger/` | Dreaming of sex with a stranger — what does it mean? | Sex with a stranger in a dream: what it can mean |
| A | `/en/dreams/crow/` | Dreaming of a crow — what does it mean? | Crows in dreams: omens, messages and what they mean |
| A | `/en/dreams/baby-gender/` | Dreaming of a baby boy or girl — what does it mean? | Dreaming of a baby boy or girl: what it can mean |
| A | `/en/dreams/neighbor/` | Dreaming of your neighbor — what does it mean? | Dreaming about your neighbour: boundaries and closeness |
| A | `/en/dreams/crocodile/` | Dreaming of a crocodile — what does it mean? | Crocodiles in dreams: hidden threat and sudden danger |
| A | `/en/guides/false-awakening/` | False awakening — when you think you're awake, but you're still dreaming | False awakening: waking up inside a dream, explained |
| B | `/en/dreams/pig/` | Dreaming of a pig — what does it mean? | Pigs in dreams: abundance, appetite and what they signal |
| B | `/en/dreams/crying/` | Dreaming of crying — what does it mean? | Crying in a dream: grief, relief and release |
| B | `/en/dreams/deer/` | Dreaming of a deer — what does it mean? | Deer in dreams: gentleness, alertness and being seen |
| B | `/en/dreams/mountain/` | Dreaming of a mountain — what does it mean? | Mountains in dreams: climbing, summits and obstacles |
| B | `/en/dreams/baby/` | Dreaming of a baby — what does it mean? | Babies in dreams: new beginnings, worry and care |
| B | `/en/dreams/same-sex-dream/` | Dreaming of same-sex intimacy — what does it mean? | Same-sex dreams: what they do and don't say about you |
| B | `/en/dreams/gold/` | Dreaming of gold — what does it mean? | Gold in dreams: value, greed and what you treasure |
| B | `/en/dreams/winning-money/` | Dreaming of winning money — what does it mean? | Winning money in a dream: luck, worth and warning |
| B | `/en/dreams/boss/` | Dreaming about your boss — what does it mean? | Dreaming about your boss: authority, fear and approval |
| B | `/en/dreams/old-friend/` | Dreaming about an old friend — what does it mean? | Dreaming of an old friend: memory, loss and change |
| B | `/en/dreams/rat/` | Dreaming about a rat — what does it mean? | Rats in dreams: fear, betrayal and hidden worry |
| B | `/en/dreams/ocean/` | Dreaming of the ocean — what does it mean? | The ocean in dreams: calm water, waves and deep fear |
| B | `/en/dreams/breast/` | Dreaming of a breast — what does it mean? | Breasts in dreams: nurture, exposure and the body |
| B | `/en/dreams/money/` | Dreaming of money — what does it mean? | Money in dreams: worth, loss and finding cash |
| B | `/en/dreams/dog/` | Dreaming of dogs — what does it mean? | Dogs in dreams: loyalty, biting and being chased |

### Tysk — 15 sider

| Arm | Side | Gammel tittel | Ny tittel |
| --- | --- | --- | --- |
| A | `/de/traeume/toilette/` | Träume von einer Toilette — Loslassen oder Kontrollverlust? | Toilette im Traum: verstopft, schmutzig oder ohne Wände |
| A | `/de/traeume/kuss/` | Träume von einem Kuss — Nähe oder Zurückweisung? | Kuss im Traum: von Bekannten, Unbekannten oder dem Ex |
| A | `/de/traeume/auto/` | Träume von einem Auto — wer sitzt eigentlich am Steuer? | Auto im Traum: fahren, neues Auto und Kontrollverlust |
| A | `/de/traeume/vogel/` | Träume von Vögeln — Freiheit oder eine Botschaft? | Vogel im Traum: im Zimmer, fliegend oder gefangen |
| A | `/de/traeume/geld/` | Träume von Geld — was verrät das über deinen Selbstwert? | Geld im Traum: finden, verlieren und was es bedeutet |
| A | `/de/traeume/ratte/` | Träume von einer Ratte — verborgene Bedrohung oder Verrat? | Ratten im Traum: Angst, Verrat und heimliche Sorgen |
| A | `/de/traeume/etwas-verlieren/` | Träume vom Verlieren — wovor hast du wirklich Angst? | Etwas verlieren im Traum: Handy, Tasche, Portemonnaie |
| A | `/de/traeume/schnee/` | Träume von Schnee — Stille oder Kälte? | Schnee im Traum: Stille, Kälte und Neuanfang |
| B | `/de/traeume/hund/` | Träume von einem Hund — treue Seele oder Warnsignal? | Hund im Traum: weggelaufen, gebissen oder zutraulich |
| B | `/de/traeume/ex-partner/` | Träume von deinem Ex — unverarbeitete Gefühle oder ein Abschluss? | Vom Ex träumen: was der Traum über dich sagt |
| B | `/de/traeume/haus/` | Träume vom Haus — was sagt es über dich aus? | Haus im Traum: Räume, Zustand und was sie verraten |
| B | `/de/traeume/meer/` | Träume vom Meer — ruhige See oder aufgewühlte Gefühle? | Meer im Traum: klares Wasser, Wellen und Strand |
| B | `/de/traeume/tuer/` | Träume von Türen — gehst du hindurch oder nicht? | Tür im Traum: offen, verschlossen oder nicht zu schließen |
| B | `/de/traeume/zug/` | Träume von einem Zug — bist du auf dem richtigen Gleis? | Zug im Traum: fahren, verpassen und aussteigen |
| B | `/de/traeume/katze/` | Träume von einer Katze — was verrät ihr Verhalten? | Katze im Traum: schwarz, aggressiv oder zutraulich |

Ingen av de 45 er `sensitivt` — det var hele poenget med utvalget. Regel 9
gjelder derfor ingen av dem, og alle 45 er skrevet for å bli klikket på.

---

## Hva som faktisk ble endret

På alle 45: ny `tittel`, ny `kortbeskrivelse`, `oppdatert: 2026-12-10`.
På de 22 i arm B i tillegg: en ny H2-seksjon på 89–107 ord, satt inn rett etter
innledningen, som svarer direkte på de tre største søkevariantene siden faktisk får.

Arm A fikk **ingen** innholdsendring. Det er hele grunnen til delingen: uten den
kan tittel og ny seksjon ikke skilles fra hverandre.

### Lengder

- Titler: 44–57 tegn (grense 60)
- Metabeskrivelser: 140–151 tegn (CLAUDE.md krever 140–160, planen maks 155)
- Rendret `<title>` med merkenavn: 62–75 tegn

**Om det siste punktet:** merkesuffikset («| The Dream Guide», «| Der Traumdeuter»)
legger 18 tegn på. Google kutter gjerne rundt 60 tegn og dropper da merket, som
er det minst viktige. De tyske titlene lå allerede på 70 tegn før endringen — og
tysk har nettstedets nest beste klikkrate. Det taler mot at lengden i seg selv
skader. Kolonnen `tittel_vist_i_serp` i fase 5 finnes for å sjekke dette i praksis.

