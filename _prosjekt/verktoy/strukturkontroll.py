#!/usr/bin/env python3
"""Strukturkontroll for symbolartikler.

Porten `gallisismer.py` leser spraaket. Denne leser strukturen: at
frontmatter-feltene peker paa noe som finnes, at sluggene henger sammen,
og at overskriftene oppfoerer seg. De to overlapper ikke.

    python3 _prosjekt/verktoy/strukturkontroll.py fr
    python3 _prosjekt/verktoy/strukturkontroll.py fr src/content/drommer-fr/serpent.md

Uten filer sjekkes hele spraaket. Avslutningskoden er 1 hvis noe er HARD.
"""
import pathlib
import re
import sys

MAPPE = {'nb': ('drommer', 'kategorier'), 'sv': ('drommer-sv', 'kategorier-sv'),
         'da': ('drommer-da', 'kategorier-da'), 'de': ('drommer-de', 'kategorier-de'),
         'en': ('drommer-en', 'kategorier-en'), 'fr': ('drommer-fr', 'kategorier-fr')}

# Foerste H2 skal foelge malen for spraaket. Resten er fritt.
# Foerste H2 skal stille soekespoersmaalet. Hvordan setningen fortsetter er
# fritt: tysk boeyer «von/vom/davon/zu/im» etter symbolet, dansk veksler
# mellom «at droemme om X» og «at droemme, at du X». Monsteret maa derfor
# treffe aapningen, ikke hele formuleringen — ellers melder kontrollen feil
# paa korrekt tekst, og da blir den rettet mot teksten i stedet for omvendt.
FOERSTE_H2 = {
    'fr': re.compile(r'^Que signifie '),
    'da': re.compile(r'^Hvad betyder det'),
    'de': re.compile(r'^Was bedeutet es'),
}


def frontmatter(tekst):
    """Enkel frontmatter-leser: skalarer og enkle lister. Holder for disse filene."""
    if not tekst.startswith('---\n'):
        return {}
    slutt = tekst.find('\n---', 4)
    felt, noekkel = {}, None
    for linje in tekst[4:slutt].split('\n'):
        m = re.match(r'^([A-Za-z_][A-Za-z0-9_]*)\s*:\s*(.*)$', linje)
        if m:
            noekkel, verdi = m.group(1), m.group(2).strip()
            felt[noekkel] = verdi.strip('"\'') if verdi else []
            continue
        p = re.match(r'^\s*-\s*(.*)$', linje)
        if p and noekkel and isinstance(felt.get(noekkel), list):
            felt[noekkel].append(p.group(1).strip().strip('"\''))
    return felt


def ordene(overskrift):
    """Innholdsordene i en overskrift: smaa bokstaver, uten skilletegn, og
    uten flertalls-s. Uten den siste biten gikk «Le seuil : choix et
    possibilités» / «Le seuil : choix et possibilité» klar av dublettsoeket,
    fordi de to settene da ikke var delmengder av hverandre."""
    ord = re.findall(r'[^\W\d_]+', overskrift.lower(), re.UNICODE)
    return [o[:-1] if len(o) > 3 and o.endswith('s') else o for o in ord if len(o) > 2]


def sjekk(sti, lang, kategorier, symboler):
    hard, myk = [], []
    tekst = sti.read_text()
    f = frontmatter(tekst)

    for n in ('tittel', 'slug', 'kategori', 'kortbeskrivelse'):
        if not f.get(n):
            hard.append(f'mangler feltet `{n}`')

    if f.get('slug') and f['slug'] != sti.stem:
        hard.append(f'slug `{f["slug"]}` er ikke filnavnet `{sti.stem}`')
    if lang != 'nb' and not f.get('nb_slug'):
        hard.append('mangler `nb_slug` — uten den faller siden ut av hreflang')
    if f.get('kategori') and f['kategori'] not in kategorier:
        hard.append(f'kategorien `{f["kategori"]}` finnes ikke i kategorier-{lang}')

    ukjent = [r for r in f.get('relaterte', []) if r not in symboler]
    if ukjent:
        myk.append(f'relaterte peker paa {len(ukjent)} som ikke finnes enda: {" ".join(ukjent)}')
    if len(f.get('tolkninger_kort', [])) < 3:
        myk.append('faerre enn tre korte tolkninger')

    h2 = re.findall(r'^## (.+)$', tekst, re.M)
    if not h2:
        hard.append('ingen H2 i teksten')
    else:
        mal = FOERSTE_H2.get(lang)
        if mal and not mal.match(h2[0]):
            hard.append(f'foerste H2 foelger ikke malen: «{h2[0][:50]}»')
        for a, b in zip(h2, h2[1:]):
            # «Ilden som varmer» / «Ilden som oedelegger» er bevisst
            # parallellfoering, ikke dublett. Det som er en dublett, er naar
            # den ene overskriften ikke sier noe den andre ikke alt sier —
            # altsaa naar ordene i den ene er en delmengde av den andre.
            oa, ob = set(ordene(a)), set(ordene(b))
            if oa and ob and (oa <= ob or ob <= oa):
                myk.append(f'naer-dublett i H2: «{a[:40]}» / «{b[:40]}»')
        if len(h2) != len(set(h2)):
            hard.append('samme H2 brukt to ganger')
    return hard, myk


def main():
    if len(sys.argv) < 2 or sys.argv[1] not in MAPPE:
        sys.exit(f'bruk: {sys.argv[0]} <{"|".join(MAPPE)}> [filer...]')
    lang = sys.argv[1]
    d_mappe, k_mappe = MAPPE[lang]
    kategorier = {p.stem for p in pathlib.Path('src/content', k_mappe).glob('*.md')}
    symboler = {p.stem for p in pathlib.Path('src/content', d_mappe).glob('*.md')}
    filer = [pathlib.Path(a) for a in sys.argv[2:]] or sorted(pathlib.Path('src/content', d_mappe).glob('*.md'))

    n_hard = n_myk = 0
    for sti in filer:
        hard, myk = sjekk(sti, lang, kategorier, symboler)
        n_hard += len(hard)
        n_myk += len(myk)
        if hard or myk:
            print(f'\n{sti}')
            for h in hard:
                print(f'  HARD  {h}')
            for m in myk:
                print(f'  myk   {m}')
    print(f'\n  {len(filer)} filer:  HARD {n_hard}   myk {n_myk}')
    sys.exit(1 if n_hard else 0)


if __name__ == '__main__':
    main()
