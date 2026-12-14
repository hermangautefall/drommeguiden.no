#!/usr/bin/env python3
"""Viser konteksten rundt auto-lenkene i et ferdig bygg.

Pluginen `remark-auto-link-symbols.mjs` setter inn lenker mekanisk. Om en
lenke er *riktig*, kan bare et menneske avgjoere: «au coeur de» betyr
sentralt i, ikke organet, og en lenke paa feil ord er verre enn ingen lenke.
Dette verktoeyet henter setningen rundt hver lenke, saa avgjoerelsen tas paa
tekst og ikke paa magefoelelse.

    python3 _prosjekt/verktoy/lenkekontroll.py fr            # tell per maal
    python3 _prosjekt/verktoy/lenkekontroll.py fr ciel glace # vis konteksten

Krever at `dist/` er bygget.
"""
import collections
import html
import pathlib
import re
import sys

ROT = {'nb': 'dist/drommer', 'sv': 'dist/sv/drommar', 'da': 'dist/da/dromme',
       'de': 'dist/de/traeume', 'en': 'dist/en/dreams', 'fr': 'dist/fr/reves'}

LENKE = re.compile(
    r'<a href="(?P<url>[^"]+)" data-auto-link="symbol"[^>]*>(?P<tekst>[^<]*)</a>')
TAGG = re.compile(r'<[^>]+>')


def kontekst(raa: str, start: int, slutt: int, bredde: int = 90) -> str:
    """Ren tekst rundt treffet, med lenketeksten i «  »."""
    foer = TAGG.sub(' ', raa[max(0, start - bredde * 3):start])[-bredde:]
    etter = TAGG.sub(' ', raa[slutt:slutt + bredde * 3])[:bredde]
    midt = TAGG.sub('', raa[start:slutt])
    return ' '.join(
        f'…{html.unescape(foer)}»{html.unescape(midt)}«{html.unescape(etter)}…'.split())


def main():
    if len(sys.argv) < 2 or sys.argv[1] not in ROT:
        sys.exit(f'bruk: {sys.argv[0]} <{"|".join(ROT)}> [slug...]')
    lang = sys.argv[1]
    oenskede = set(sys.argv[2:])
    rot = pathlib.Path(ROT[lang])
    if not rot.exists():
        sys.exit(f'{rot} finnes ikke — bygg foerst med `npm run build`')

    per_maal = collections.Counter()
    traff = collections.defaultdict(list)
    for f in sorted(rot.glob('*/index.html')):
        raa = f.read_text()
        for m in LENKE.finditer(raa):
            maal = m.group('url').rstrip('/').rsplit('/', 1)[-1]
            per_maal[maal] += 1
            if maal in oenskede:
                traff[maal].append((f.parent.name, kontekst(raa, m.start(), m.end())))

    if not oenskede:
        print(f'  {sum(per_maal.values())} auto-lenker, {len(per_maal)} ulike maal\n')
        for maal, n in per_maal.most_common(25):
            print(f'  {n:>4}  {maal}')
        return

    for maal in sys.argv[2:]:
        rader = traff.get(maal, [])
        print(f'\n=== {maal} — {len(rader)} lenker ===')
        for fra, tekst in rader[:12]:
            print(f'  [{fra}] {tekst}')
        if not rader:
            print('  (ingen — enten paa DENY-lista, eller ordet finnes ikke i prosaen)')


if __name__ == '__main__':
    main()
