#!/usr/bin/env python3
"""Finner interne lenker som peker paa sider som ikke finnes.

    python3 _prosjekt/verktoy/lenkesjekk.py                    # alt innhold
    python3 _prosjekt/verktoy/lenkesjekk.py src/content/sovn-da # bare en mappe

Krever at `npm run build` har kjoert, for fasiten er `dist/`: en lenke er
god hvis det finnes en bygget side paa den adressen. Det er en strengere
og mer aerlig test enn aa sjekke mot filnavn i src/, siden slug, spraak og
seksjonssegment avgjoer adressen, ikke filnavnet.

To gjennomloep, fordi 404-er oppstaar begge steder:

  1. Markdown i src/content — lenker skrevet for haand i broedteksten.
  2. .astro i src — lenker i maler, meny, footer og komponenter. Her
     leses bare href-er som starter med skraastrek og ikke inneholder
     krolleparentes, siden alt med {uttrykk} avgjoeres foerst i bygget.

Mapper som ikke er sider hoppes over (bilder, data, fonter, ikoner).
Avslutningskode 1 naar noe er brutt, slik at skriptet kan staa i en kjede.
"""
import re
import sys
import pathlib
import collections

ROT = pathlib.Path('dist')
IKKE_SIDER = ('/bilder/', '/data/', '/fonts/', '/ikoner/', '/_astro/')


def bygde_sider() -> set[str]:
    if not ROT.is_dir():
        sys.exit('  fant ingen dist/ — kjoer `npm run build` foerst')
    sider = set()
    for p in ROT.rglob('index.html'):
        sti = '/' + str(p.parent.relative_to(ROT)).replace('\\', '/')
        sider.add('/' if sti == '/.' else sti)
    return sider


def sjekk(filer, moenster, sider) -> dict[str, list[str]]:
    brutt = collections.defaultdict(list)
    for f in filer:
        for m in re.finditer(moenster, f.read_text(encoding='utf-8')):
            u = m.group(1)
            if u.startswith(IKKE_SIDER) or '{' in u:
                continue
            # Siste ledd med punktum er en fil, ikke en side: favicon.svg,
            # site.webmanifest, og alt annet som ligger flatt i public/.
            # Da er fasiten at fila finnes i dist/, ikke at det finnes en
            # index.html paa adressen.
            if '.' in u.rsplit('/', 1)[-1]:
                if not (ROT / u.lstrip('/')).is_file():
                    brutt[str(f)].append(u)
                continue
            if (u.rstrip('/') or '/') not in sider:
                brutt[str(f)].append(u)
    return brutt


def skriv(tittel: str, brutt: dict[str, list[str]]) -> int:
    if not brutt:
        print(f'  {tittel}: ingen brutte lenker')
        return 0
    print(f'  {tittel}:')
    n = 0
    for f, lenker in sorted(brutt.items()):
        print(f'    {f}')
        for l in sorted(set(lenker)):
            print(f'        {l}')
            n += 1
    return n


# Feltnavn som finnes i skjemaet i src/content.config.ts, pluss de som
# passerer med vilje. Samlingene bruker .passthrough(), saa Zod stopper
# aldri et feilstavet feltnavn — `variantar:` bygger like fint som
# `varianter:`, komponenten vises bare ikke. Zod fanger feil *type*, ikke
# feil *navn*. Derfor denne sjekken, maalt og bekreftet 11. desember 2026.
KJENTE_FELT = {
    'tittel', 'slug', 'kategori', 'kortbeskrivelse', 'relaterte', 'varianter',
    'tolkninger_kort', 'dato', 'oppdatert', 'bilde', 'bilde_alt', 'author',
    'sensitivt', 'relaterte_sovn', 'relaterte_drommer', 'relaterte_guider',
    'nb_slug', 'sv_slug', 'da_slug', 'de_slug', 'en_slug',
    'beskrivelse', 'ingress', 'rekkefolge', 'ikon', 'utdrag', 'lesetid',
}


def naer(a: str, b: str) -> bool:
    """Skiller seg med hoeyst to tegn — nok til aa fange en skrivefeil."""
    if abs(len(a) - len(b)) > 2:
        return False
    if a == b:
        return False
    kort, lang = sorted((a, b), key=len)
    if kort in lang:
        return True
    ulik = sum(1 for x, y in zip(a, b) if x != y) + abs(len(a) - len(b))
    return ulik <= 2


def sjekk_feltnavn(filer: list) -> list:
    feil = []
    for f in filer:
        tekst = f.read_text(encoding='utf-8')
        if not tekst.startswith('---'):
            continue
        fm = tekst.split('---', 2)[1]
        for linje in fm.splitlines():
            m = re.match(r'^([a-zA-Z_][a-zA-Z0-9_]*):', linje)
            if not m:
                continue
            felt = m.group(1)
            if felt in KJENTE_FELT:
                continue
            like = [k for k in KJENTE_FELT if naer(felt, k)]
            if like:
                feil.append(f'{f}: «{felt}» — mente du «{like[0]}»?')
    return feil


def main() -> int:
    sider = bygde_sider()
    maal = [pathlib.Path(a) for a in sys.argv[1:]] or [pathlib.Path('src/content')]

    md = [f for k in maal for f in k.rglob('*.md')]
    astro = [f for k in maal for f in k.rglob('*.astro')]
    if not sys.argv[1:]:
        astro = list(pathlib.Path('src').rglob('*.astro'))

    n = skriv(f'markdown ({len(md)} filer)', sjekk(md, r'\]\((/[^)\s#]*)\)', sider))
    n += skriv(f'astro ({len(astro)} filer)', sjekk(astro, r'href="(/[^"#]*)"', sider))

    navnefeil = sjekk_feltnavn(md)
    if navnefeil:
        print(f'  frontmatter: {len(navnefeil)} feltnavn som ligner et kjent felt')
        for x in navnefeil:
            print(f'    {x}')
    else:
        print(f'  frontmatter ({len(md)} filer): ingen feilstavede feltnavn')

    if n:
        print(f'  {n} brutte lenker i alt')
    return 1 if (n or navnefeil) else 0


if __name__ == '__main__':
    sys.exit(main())
