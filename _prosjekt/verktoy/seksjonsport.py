#!/usr/bin/env python3
"""Strukturport for soevnartikler og guider.

Den viktigste jobben er kildelenkene. Soevnartiklene er helsestoff — doser,
diagnoser, behandling — og en oppdiktet kildelenke der er verre enn ingen
lenke i det hele tatt. Under forarbeidet gjettet jeg meg til aatte adresser
hos franske helsemyndigheter. Alle aatte ga 404. Alle adressene som kom fra
et faktisk soek ga 200. En agent som skriver 33 slike artikler paa rad vil
gjette paa akkurat samme maate, og ingen vil oppdage det foer lenken er ute.

Derfor er regelen: en URL er tillatt bare hvis den enten staar i
_prosjekt/kilder-fransk.tsv (verifisert med curl) eller staar ordrett i den
norske kildeartikkelen (de internasjonale fagartiklene, som beholdes paa
tvers av spraak). Alt annet er HARD. Det gjoer det umulig aa konstruere en
kildelenke, uten aa hindre at ekte kilder brukes.

Porten melder ogsaa fra om struktur: paakrevde felt, slug mot filnavn,
nb_slug mot slugkartet, og at relaterte_* peker paa noe som finnes.

Bruk:
    python3 _prosjekt/verktoy/seksjonsport.py fr
    python3 _prosjekt/verktoy/seksjonsport.py fr src/content/sovn-fr/melatonine.md
"""

import pathlib
import re
import sys

ROT = pathlib.Path(__file__).resolve().parents[2]

PAAKREVD = ('tittel', 'slug', 'kortbeskrivelse')

# Artikler der leseren kan vaere i en saarbar situasjon. Tysk utgave lenker
# til Telefonseelsorge i nettopp disse fire. Sovn.astro rendrer ikke den
# sensitive notisen fra sensitivt.ts — bare symbolsidene gjoer det — saa en
# lenke i broedteksten er det eneste som naar leseren her.
SENSITIVE_NB = {'depresjon-sovn', 'ptsd-drommer', 'sorg-sovn', 'angst-sovn',
                'drommer-om-avdode', 'mareritt'}
KRISELENKE = 'https://3114.fr/'

URL = re.compile(r'https?://[^\s)\]<>"]+')


def frontmatter(tekst):
    """Felt fra frontmatter. Bevisst enkel: verdiene her er flate strenger,
    lister eller tall, og en YAML-parser ville vaert en npm-pakke til."""
    if not tekst.startswith('---'):
        return {}, tekst
    slutt = tekst.find('\n---', 3)
    if slutt == -1:
        return {}, tekst
    felt, noekkel = {}, None
    for linje in tekst[3:slutt].split('\n'):
        if re.match(r'^\s*-\s', linje) and noekkel:
            felt.setdefault(noekkel + '[]', []).append(
                linje.strip()[1:].strip().strip('"\''))
        elif m := re.match(r'^([a-z_]+):\s*(.*)$', linje):
            noekkel = m.group(1)
            felt[noekkel] = m.group(2).strip().strip('"\'')
    return felt, tekst[slutt + 4:]


def les_kilder():
    sti = ROT / '_prosjekt' / 'kilder-fransk.tsv'
    ut = set()
    for linje in sti.read_text().split('\n'):
        if linje.strip() and not linje.startswith('#'):
            ut.add(linje.split('\t')[0].strip())
    return ut


def les_slugkart():
    sti = ROT / '_prosjekt' / 'slugkart-fransk-sovn.tsv'
    kart = {}
    for linje in sti.read_text().split('\n'):
        if linje.strip() and not linje.startswith('#'):
            sek, nb, fr = linje.split('\t')
            kart[(sek, fr.strip())] = nb.strip()
    return kart


def sjekk(sti, seksjon, kilder, slugkart):
    hard, myk = [], []
    tekst = sti.read_text()
    felt, brod = frontmatter(tekst)

    for n in PAAKREVD:
        if not felt.get(n):
            hard.append(f'mangler felt: {n}')

    if felt.get('slug') and felt['slug'] != sti.stem:
        hard.append(f'slug «{felt["slug"]}» != filnavn «{sti.stem}»')

    nb_slug = felt.get('nb_slug')
    forventet = slugkart.get((seksjon, sti.stem))
    if not nb_slug:
        hard.append('mangler nb_slug — uten den faar siden ingen hreflang')
    elif forventet is None:
        hard.append(f'«{sti.stem}» staar ikke i slugkartet for {seksjon}')
    elif nb_slug != forventet:
        hard.append(f'nb_slug «{nb_slug}» != slugkartet «{forventet}»')

    # Kildelenkene.
    nb_fil = ROT / 'src' / 'content' / seksjon / f'{nb_slug}.md'
    fra_norsk = set(URL.findall(nb_fil.read_text())) if nb_fil.exists() else set()
    tillatt = kilder | fra_norsk
    for u in sorted(set(URL.findall(brod))):
        ren = u.rstrip('.,;:')
        if ren not in tillatt:
            hard.append(f'ukjent kilde-URL: {ren}')

    if nb_slug in SENSITIVE_NB and KRISELENKE not in brod:
        myk.append('sensitiv artikkel uten lenke til 3114')

    if felt.get('seksjon') and felt['seksjon'] != 'sovn' and seksjon == 'sovn':
        hard.append(f'seksjon skal vaere «sovn», ikke «{felt["seksjon"]}»')

    # relaterte_* peker paa slugger i samme spraak. Framoverpekende treff er
    # greit mens puljene gaar — build filtrerer bort det som ikke finnes.
    for navn, mappe in (('relaterte_sovn[]', f'sovn-{LANG}'),
                        ('relaterte_guider[]', f'guider-{LANG}'),
                        ('relaterte_drommer[]', f'drommer-{LANG}')):
        for s in felt.get(navn, []):
            if not (ROT / 'src' / 'content' / mappe / f'{s}.md').exists():
                myk.append(f'{navn[:-2]} → «{s}» finnes ikke (ennaa)')

    return hard, myk


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    LANG = sys.argv[1]
    kilder, slugkart = les_kilder(), les_slugkart()

    if len(sys.argv) > 2:
        filer = [pathlib.Path(a) for a in sys.argv[2:]]
    else:
        filer = sorted((ROT / 'src' / 'content' / f'sovn-{LANG}').glob('*.md')) \
              + sorted((ROT / 'src' / 'content' / f'guider-{LANG}').glob('*.md'))

    n_hard = n_myk = 0
    for f in filer:
        seksjon = 'sovn' if f.parent.name.startswith('sovn') else 'guider'
        hard, myk = sjekk(f, seksjon, kilder, slugkart)
        for m in hard:
            print(f'HARD  {f.name}: {m}')
        for m in myk:
            print(f'myk   {f.name}: {m}')
        n_hard += len(hard)
        n_myk += len(myk)

    print(f'\n  {len(filer)} filer:  HARD {n_hard}   myk {n_myk}')
    sys.exit(1 if n_hard else 0)
