#!/usr/bin/env python3
"""Strukturport for soevnartikler og guider.

Den viktigste jobben er kildelenkene. Soevnartiklene er helsestoff — doser,
diagnoser, behandling — og en oppdiktet kildelenke der er verre enn ingen
lenke i det hele tatt. Under forarbeidet gjettet jeg meg til aatte adresser
hos franske helsemyndigheter. Alle aatte ga 404. Alle adressene som kom fra
et faktisk soek ga 200. En agent som skriver 33 slike artikler paa rad vil
gjette paa akkurat samme maate, og ingen vil oppdage det foer lenken er ute.

Derfor er regelen: en URL er tillatt bare hvis den enten staar i
kildetabellen for spraaket (verifisert med curl) eller staar ordrett i den
norske kildeartikkelen (de internasjonale fagartiklene, som beholdes paa
tvers av spraak). Alt annet er HARD. Det gjoer det umulig aa konstruere en
kildelenke, uten aa hindre at ekte kilder brukes.

Porten melder ogsaa fra om struktur: paakrevde felt, slug mot filnavn,
nb_slug mot slugkartet, og at relaterte_* peker paa noe som finnes.

For dansk gjelder i tillegg at de norske myndighetsdomenene er forbudt selv
om de staar i den norske filen. Se NORSKE_MYNDIGHETER.

Bruk:
    python3 _prosjekt/verktoy/seksjonsport.py fr
    python3 _prosjekt/verktoy/seksjonsport.py da
    python3 _prosjekt/verktoy/seksjonsport.py da src/content/sovn-da/melatonin.md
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

# Norske helsemyndigheter, allmennleksikon og laeringsressurser. Disse
# skal ALDRI staa i en
# oversatt utgave, selv om de staar ordrett i den norske kildeartikkelen —
# og det gjoer de, for det er derfra de er kopiert. Uten denne lista ville
# regelen «en URL fra den norske filen er tillatt» tillatt nettopp de 79
# lenkene som sendte danske lesere til norsk helsevesen.
#
# Norske fagtidsskrifter staar bevisst IKKE her: psykologtidsskriftet.no og
# filer.uib.no siteres som kildemateriale, slik tysk og engelsk utgave ogsaa
# siterer norske kilder der innholdet faktisk er norsk.
NORSKE_MYNDIGHETER = (
    'nhi.no', 'helsenorge.no', 'fhi.no', 'helsedirektoratet.no',
    'legemiddelhandboka.no', 'helsebiblioteket.no', 'helse-bergen.no',
    'kognitiv.no', 'nkvts.no', 'bufdir.no', 'ndla.no', 'snl.no',
)

SPRAAK = {
    'fr': {
        'kilder': 'kilder-fransk.tsv',
        'slugkart': 'slugkart-fransk-sovn.tsv',
        'kolonner': ('sek', 'nb', 'maal'),
        'kriselenke': 'https://3114.fr/',
        'krisenavn': '3114',
        'forbudte': (),
    },
    'nl': {
        'kilder': 'kilder-nederlandsk.tsv',
        'slugkart': 'slugkart-nederlandsk-sovn.tsv',
        'kolonner': ('sek', 'nb', 'maal'),
        'kriselenke': 'https://www.113.nl/',
        'krisenavn': '113 Zelfmoordpreventie',
        # Nederlandsk forbyr ogsaa danske og svenske myndigheter, ikke bare
        # norske. Tre utgaver finnes alt, og en oversetter som leser den
        # danske teksten arver dens kilder like lett som dansk arvet de norske.
        'forbudte': NORSKE_MYNDIGHETER + (
            'sundhed.dk', 'sst.dk', 'lex.dk', '1177.se', 'livslinien.dk',
            'psykiatrifonden.dk', 'laegemiddelstyrelsen.dk', 'pro.medicin.dk',
        ),
    },
    'da': {
        'kilder': 'kilder-dansk.tsv',
        'slugkart': 'slugkart-dansk-guider-sovn.tsv',
        'kolonner': ('nb', 'maal', 'sek'),
        'kriselenke': 'https://www.livslinien.dk/',
        'krisenavn': 'Livslinien',
        'forbudte': NORSKE_MYNDIGHETER,
    },
}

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


def les_kilder(cfg):
    sti = ROT / '_prosjekt' / cfg['kilder']
    ut = set()
    for linje in sti.read_text().split('\n'):
        if linje.strip() and not linje.startswith('#'):
            ut.add(linje.split('\t')[0].strip())
    return ut


def les_slugkart(cfg):
    """Kolonnerekkefoelgen er ikke den samme i de to slugkartene — det franske
    har (seksjon, nb, maal), det danske (nb, maal, seksjon). Det er ikke verdt
    aa skrive om et kart som allerede virker, saa rekkefoelgen staar i SPRAAK."""
    sti = ROT / '_prosjekt' / cfg['slugkart']
    navn = cfg['kolonner']
    kart = {}
    for linje in sti.read_text().split('\n'):
        if linje.strip() and not linje.startswith('#'):
            rad = dict(zip(navn, [d.strip() for d in linje.split('\t')]))
            kart[(rad['sek'], rad['maal'])] = rad['nb']
    return kart


def sjekk(sti, seksjon, kilder, slugkart, cfg):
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
    # Kriselenken er paalagt av kontrakten, ikke valgt som kilde. Uten dette
    # krevde porten en lenke til 113.nl i de fire sensitive artiklene og
    # underkjente dem deretter for aa ha den — «ukjent kilde-URL». En port som
    # ikke kan tilfredsstilles presser oversetteren til aa fjerne nettopp det
    # leseren trenger mest. Agenten meldte fra i stedet, som kontrakten ber om.
    tillatt = kilder | fra_norsk | {cfg['kriselenke'], cfg['kriselenke'].rstrip('/')}
    for u in sorted(set(URL.findall(brod))):
        ren = u.rstrip('.,;:')
        vert = re.sub(r'^https?://', '', ren).split('/')[0]
        if any(vert == d or vert.endswith('.' + d) for d in cfg['forbudte']):
            hard.append(f'norsk kilde skal lokaliseres: {ren}')
        elif ren not in tillatt:
            hard.append(f'ukjent kilde-URL: {ren}')

    if nb_slug in SENSITIVE_NB and cfg['kriselenke'] not in brod:
        myk.append(f'sensitiv artikkel uten lenke til {cfg["krisenavn"]}')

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
    if LANG not in SPRAAK:
        sys.exit(f'ukjent spraak «{LANG}». Kjent: {", ".join(sorted(SPRAAK))}')
    cfg = SPRAAK[LANG]
    kilder, slugkart = les_kilder(cfg), les_slugkart(cfg)

    if len(sys.argv) > 2:
        filer = [pathlib.Path(a) for a in sys.argv[2:]]
    else:
        filer = sorted((ROT / 'src' / 'content' / f'sovn-{LANG}').glob('*.md')) \
              + sorted((ROT / 'src' / 'content' / f'guider-{LANG}').glob('*.md'))
        # En port som staar aapen naar ingen gaar gjennom den, er ikke en port.
        # Uten dette melder den «0 filer: HARD 0» og avslutter med 0 — som ser
        # ut som bestaatt. norvagismer.py har samme vern, og av samme grunn:
        # feilen ble oppdaget etter en hel runde der korpuset ble trodd rent.
        if not filer:
            sys.exit(f'  fant ingen filer i sovn-{LANG}/ eller guider-{LANG}/')

    n_hard = n_myk = 0
    for f in filer:
        seksjon = 'sovn' if f.parent.name.startswith('sovn') else 'guider'
        hard, myk = sjekk(f, seksjon, kilder, slugkart, cfg)
        for m in hard:
            print(f'HARD  {f.name}: {m}')
        for m in myk:
            print(f'myk   {f.name}: {m}')
        n_hard += len(hard)
        n_myk += len(myk)

    print(f'\n  {len(filer)} filer:  HARD {n_hard}   myk {n_myk}')
    sys.exit(1 if n_hard else 0)
