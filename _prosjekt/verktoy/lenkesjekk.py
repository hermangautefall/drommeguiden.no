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


def main() -> int:
    sider = bygde_sider()
    maal = [pathlib.Path(a) for a in sys.argv[1:]] or [pathlib.Path('src/content')]

    md = [f for k in maal for f in k.rglob('*.md')]
    astro = [f for k in maal for f in k.rglob('*.astro')]
    if not sys.argv[1:]:
        astro = list(pathlib.Path('src').rglob('*.astro'))

    n = skriv(f'markdown ({len(md)} filer)', sjekk(md, r'\]\((/[^)\s#]*)\)', sider))
    n += skriv(f'astro ({len(astro)} filer)', sjekk(astro, r'href="(/[^"#]*)"', sider))

    if n:
        print(f'  {n} brutte lenker i alt')
    return 1 if n else 0


if __name__ == '__main__':
    sys.exit(main())
