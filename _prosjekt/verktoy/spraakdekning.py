#!/usr/bin/env python3
"""
Finn `Record<Lang, …>`-kart som mangler et spraak.

Prosjektet har ingen `tsc` og ingen `astro check`, og skal ikke faa en ny
npm-pakke for dette. Det betyr at et manglende spraak i et `Record<Lang, X>`
ikke er en byggefeil: Vite stripper typene uten aa se paa dem. Oppslaget
`TEKST[lang]` gir da `undefined`, og resultatet er enten et tomt felt i
HTML-en eller en krasj paa neste punktum — paa hver eneste side i det nye
spraaket, uten at bygget sier noe.

Da fransk kom til var det 90 slike kart i komponenter, layouter og lib.
Skannet er den eneste maaten aa vite at alle er med.

Den leter etter `Record<Lang,` og matcher parentesene i objektlitteralen som
foelger, slik at nestede kart (`Record<Lang, Record<string, string>>`) bare
sjekkes paa ytterste nivaa — det er der spraaknoekkelen hoerer.

Bruk:  python3 _prosjekt/verktoy/spraakdekning.py            # alle spraak
       python3 _prosjekt/verktoy/spraakdekning.py fr         # bare fransk
"""
import re
import sys
import pathlib

SPRAAK = ['nb', 'sv', 'da', 'de', 'en', 'fr', 'nl', 'it']
MAPPER = ['src/components', 'src/layouts', 'src/lib', 'src/pages', 'src/i18n']
FILTYPER = ('.ts', '.astro', '.mjs')

# `Partial<Record<Lang, …>>` er med vilje ufullstendig: en kalkulator eller en
# seksjon kan finnes paa norsk lenge foer den finnes paa fransk, og da skal
# oppfoeringen falle ut av menyen i stedet for aa vise en doed lenke.
START = re.compile(r'(?<!Partial<)Record<\s*Lang\s*,')

# Den etterstilte formen: `} as const satisfies Record<Lang, …>`. ui.ts bruker
# den, og det er prosjektets stoerste spraakkart — 44 strenger som vises paa
# hver eneste side. START leter forover fra `Record<Lang,` etter en tilordning,
# og her staar typen ETTER verdien, saa den fant ingenting: kartet var usynlig
# for skannet helt til nederlandsk kom til. TypeScript ville fanget det, men
# prosjektet har verken tsc eller astro check.
SATISFIES = re.compile(r'\}(?:\s+as\s+const)?\s+satisfies\s+(?<!Partial<)Record<\s*Lang\s*,')


def apnende_klamme(tekst: str, slutt: int) -> int | None:
    """Indeksen til `{` som hoerer til `}` paa indeks `slutt`.

    Skanner forover fra filstart med stabel i stedet for bakover fra klammen:
    bakoverskanning maatte hoppet over strenger baklengs, og strengene her kan
    selv inneholde klammer — `sensitivt.ts` har «{lenke}» som plassholder midt
    i teksten. Forover er strenghoppingen den samme som ellers i fila.
    """
    stabel = []
    i, n = 0, len(tekst)
    while i < n:
        c = tekst[i]
        if c in '\'"`':
            j = i + 1
            while j < n and tekst[j] != c:
                if tekst[j] == '\\':
                    j += 1
                j += 1
            i = j + 1
            continue
        if c == '/' and i + 1 < n and tekst[i + 1] == '/':
            i = tekst.find('\n', i)
            if i < 0:
                return None
            continue
        if c == '/' and i + 1 < n and tekst[i + 1] == '*':
            i = tekst.find('*/', i)
            if i < 0:
                return None
            i += 2
            continue
        if c == '{':
            stabel.append(i)
        elif c == '}':
            if not stabel:
                return None
            start = stabel.pop()
            if i == slutt:
                return start
        i += 1
    return None


def objektet_etter(tekst: str, i: int) -> str | None:
    """Objektlitteralen som hoerer til typen som starter paa i. None om den
    ikke finnes (typen kan staa i en `interface`-deklarasjon uten verdi).

    Typeuttrykket maa hoppes over foerst, og det er ikke nok aa ta foerste `{`:
    `Record<Lang, { badge: string; title: string }>` har en objekttype inne i
    seg. Foerste versjon leste den som om den var verdien, fant noeklene
    `badge` og `title`, saa ingen spraaknoekler — og hoppet over kartet som
    «ikke et spraakkart». RelaterteDrommer.astro slapp gjennom slik. Derfor
    foelges vinkelparentesene til typen er lukket, og foerst da letes det etter
    tilordningen.
    """
    dybde_vinkel = 1  # vi staar rett etter `Record<`
    j = i
    while j < len(tekst) and dybde_vinkel > 0:
        if tekst[j] == '<':
            dybde_vinkel += 1
        elif tekst[j] == '>':
            dybde_vinkel -= 1
        j += 1
    if dybde_vinkel > 0:
        return None
    # Verdien kommer etter tilordningen. Staar det ingen `=` foer neste `;`
    # eller linjeskift, er dette en typedeklarasjon uten verdi.
    rest = tekst[j:]
    m_eq = re.match(r'[^=;{\n]*=', rest)
    if not m_eq:
        return None
    j = tekst.find('{', j + m_eq.end() - 1)
    if j < 0:
        return None
    dybde = 0
    for k in range(j, len(tekst)):
        if tekst[k] == '{':
            dybde += 1
        elif tekst[k] == '}':
            dybde -= 1
            if dybde == 0:
                return tekst[j:k + 1]
    return None


def toppnivaa_noekler(objekt: str) -> set[str]:
    """Noeklene paa ytterste nivaa i en objektlitteral."""
    ut = set()
    dybde = 0
    i = 0
    n = len(objekt)
    while i < n:
        c = objekt[i]
        if c in '{[(':
            dybde += 1
        elif c in '}])':
            dybde -= 1
        elif c in '\'"`':
            # Hopp over strenger — de kan inneholde baade kolon og parenteser.
            slutt = i + 1
            while slutt < n and objekt[slutt] != c:
                if objekt[slutt] == '\\':
                    slutt += 1
                slutt += 1
            i = slutt + 1
            continue
        elif c == '/' and i + 1 < n and objekt[i + 1] == '/':
            i = objekt.find('\n', i)
            if i < 0:
                break
            continue
        elif c == '/' and i + 1 < n and objekt[i + 1] == '*':
            i = objekt.find('*/', i)
            if i < 0:
                break
            i += 2
            continue
        elif dybde == 1 and c == ':':
            # Noekkelen er ordet rett foer kolonet.
            m = re.search(r"([A-Za-z_$][\w$]*|'[^']+')\s*$", objekt[:i])
            if m:
                ut.add(m.group(1).strip("'"))
        i += 1
    return ut


def indre_kart(objekt: str) -> list[str]:
    """Objektlitteralene som er verdier paa ytterste nivaa.

    For `Record<string, Record<Lang, string>>` er spraaket den INDRE noekkelen.
    Docstringen over sier at nestede kart bare sjekkes ytterst, og det er riktig
    naar Lang staar ytterst — men `statiske-alternates.ts` har motsatt form, og
    da ligger aatte spraakkart ett nivaa ned, usynlige for skannet.
    """
    ut = []
    dybde = 0
    start = None
    i, n = 0, len(objekt)
    while i < n:
        c = objekt[i]
        if c in '\'"`':
            j = i + 1
            while j < n and objekt[j] != c:
                if objekt[j] == '\\':
                    j += 1
                j += 1
            i = j + 1
            continue
        if c == '/' and i + 1 < n and objekt[i + 1] == '/':
            i = objekt.find('\n', i)
            if i < 0:
                break
            continue
        if c == '{':
            dybde += 1
            if dybde == 2:
                start = i
        elif c == '}':
            if dybde == 2 and start is not None:
                ut.append(objekt[start:i + 1])
                start = None
            dybde -= 1
        i += 1
    return ut


def utypede_kart(tekst: str) -> list[tuple[int, set[str]]]:
    """Objektlitteraler med spraaknoekler, UTEN typeannotasjon.

    `sitemap-integration.mjs` er ren JavaScript og har ingen `Record<Lang, …>`
    noe sted. Den hadde `const SPRAAK = ['nb','sv','da','de','en','fr']` og et
    dusin kart med spraaknoekler — alle usynlige for de to andre modusene her.
    Resultatet var at nederlandsk ble bygd, men ikke kom i sitemapen i det
    hele tatt: 43 sider som Google ikke fikk vite om.

    Kravet om minst tre spraaknoekler holder vanlige objekter ute. Et kart med
    bare `nb` og `en` er som regel noe annet, og meldes heller ikke.
    """
    ut = []
    spraak = set(SPRAAK)
    for m in re.finditer(r'\{', tekst):
        # Klammen maa aapne en VERDI, ikke en blokk. Uten dette leste skannet
        # funksjonskroppen i remark-ad-slots.mjs som et objektliteral og fant
        # «noeklene» da, en og sv inne i den. En `)` foran klammen betyr
        # funksjon, if eller for; `=` foran betyr tilordning (og `=>` ender
        # paa `>`, saa pilfunksjoner faller ut av seg selv).
        foer = tekst[:m.start()].rstrip()
        if not foer or foer[-1] not in '=,:[(':
            continue
        # Finn den lukkende klammen for akkurat denne.
        dybde, j, n = 0, m.start(), len(tekst)
        while j < n:
            c = tekst[j]
            if c in '\'"`':
                k = j + 1
                while k < n and tekst[k] != c:
                    if tekst[k] == '\\':
                        k += 1
                    k += 1
                j = k + 1
                continue
            if c == '{':
                dybde += 1
            elif c == '}':
                dybde -= 1
                if dybde == 0:
                    break
            j += 1
        if j >= n:
            continue
        noekler = toppnivaa_noekler(tekst[m.start():j + 1])
        if len(noekler & spraak) >= 3 and not (noekler - spraak):
            ut.append((m.start(), noekler))
    return ut


def spraaklister(tekst: str) -> list[tuple[int, set[str]]]:
    """Lister av spraakkoder — ikke kart noeklet paa spraak.

    `supportedLangs: Lang[] = ['nb', …, 'nl']` i `src/i18n/config.ts` er en
    liste. Alle de andre modusene her leter etter kart med spraaknoekler, saa
    lista var usynlig for porten. `alternatesFor()` filtrerer paa den, saa da
    italiensk ble lagt til manglet de italienske sidene i hvert eneste
    hreflang-sett — ogsaa sitt eget — mens porten meldte 0 mangler.

    Kravet om minst tre spraakkoder holder vanlige lister ute, samme avveining
    som i `utypede_kart`.
    """
    ut = []
    spraak = set(SPRAAK)
    for m in re.finditer(r'\[([^\[\]]*)\]', tekst):
        funnet = {k for k in re.findall(r"['\"]([a-z]{2})['\"]", m.group(1))}
        if len(funnet & spraak) >= 3:
            ut.append((m.start(), funnet & spraak))
    return ut


def skann(maal: list[str]) -> list[tuple[str, int, list[str]]]:
    rot = pathlib.Path(__file__).resolve().parents[2]
    funn = []
    for mappe in MAPPER:
        for fil in sorted((rot / mappe).rglob('*')):
            if not fil.is_file() or fil.suffix not in FILTYPER:
                continue
            tekst = fil.read_text()
            treff = [(m, objektet_etter(tekst, m.end())) for m in START.finditer(tekst)]
            for m in SATISFIES.finditer(tekst):
                apn = apnende_klamme(tekst, m.start())
                if apn is not None:
                    treff.append((m, tekst[apn:m.start() + 1]))
            for pos, noekler in spraaklister(tekst):
                mangler = [s for s in maal if s not in noekler]
                if mangler:
                    funn.append((str(fil.relative_to(rot)),
                                 tekst[:pos].count('\n') + 1, mangler))
            if fil.suffix == '.mjs' or fil.suffix == '.js':
                for pos, noekler in utypede_kart(tekst):
                    mangler = [s for s in maal if s not in noekler]
                    if mangler:
                        funn.append((str(fil.relative_to(rot)),
                                     tekst[:pos].count('\n') + 1, mangler))
            for m, objekt in treff:
                if objekt is None:
                    continue
                noekler = toppnivaa_noekler(objekt)
                # Et kart uten ett eneste spraak er ikke et spraakkart — det er
                # en type brukt paa noe annet. Hopp over det heller enn aa melde
                # seks manglende spraak.
                if not noekler & set(SPRAAK):
                    # Kan vaere `Record<string, Record<Lang, …>>`: spraaket ligger
                    # ett nivaa ned. Finner vi spraaknoekler der, sjekkes de.
                    indre = [k for o in indre_kart(objekt)
                             for k in [toppnivaa_noekler(o)] if k & set(SPRAAK)]
                    if not indre:
                        continue
                    noekler = set.intersection(*indre) if indre else set()
                mangler = [s for s in maal if s not in noekler]
                if mangler:
                    lnr = tekst[:m.start()].count('\n') + 1
                    funn.append((str(fil.relative_to(rot)), lnr, mangler))
    return funn


if __name__ == '__main__':
    # Et ukjent argument ble foer filtrert bort, og lista falt tilbake til
    # SPRAAK. `spraakdekning.py it` meldte da «0 kart mangler spraak» for de
    # sju andre spraakene og gikk ut med 0 — altsaa groent lys for et spraak
    # porten aldri hadde hoert om. Det er noeyaktig den blindsonen dette
    # verktoeyet finnes for, og den satt i verktoeyet selv.
    ukjent = [a for a in sys.argv[1:] if a not in SPRAAK]
    if ukjent:
        print(f'  ukjent spraak: {", ".join(ukjent)}')
        print(f'  gyldige: {", ".join(SPRAAK)}')
        print('  Et nytt spraak maa foerst legges inn i SPRAAK oeverst i fila.')
        sys.exit(2)
    maal = list(sys.argv[1:]) or SPRAAK
    funn = skann(maal)
    for sti, lnr, mangler in funn:
        print(f'  {sti}:{lnr}  mangler {", ".join(mangler)}')
    print(f'\n  {len(funn)} kart mangler spraak ({", ".join(maal)})')
    sys.exit(1 if funn else 0)
