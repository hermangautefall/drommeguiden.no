#!/usr/bin/env python3
"""
Bygger bydatasettet for sol-, maane- og ascendantkalkulatoren.

Kilde: GeoNames (CC BY 4.0). Kredittering kreves og staar paa kalkulatorsiden.

Hvorfor et datasett og ikke et geocoding-API:
nettstedet er statisk, uten server. Et API med noekkel ville krevd en proxy,
altsaa server. Og et API-kall per tastetrykk er tregere enn et oppslag i
minnet. Filen lastes foerst naar brukeren begynner aa skrive.

Tidssonen staar i kolonne 18 i GeoNames. Derfor trengs ingen lat/lng →
tidssone-oppslag i det hele tatt, og ingen av de tunge bibliotekene som
ellers brukes til det.

Landnavn ligger ikke i filen. De hentes i nettleseren med Intl.DisplayNames
fra ISO-koden, som gir riktig navn paa alle fem spraak uten en tabell.

Bruk:
  python3 _prosjekt/verktoy/bygg-bydata.py <katalog-med-geonames-filer>
"""
import json, sys, pathlib, unicodedata

# Rangering naar folketall mangler. GeoNames har befolkningstall for bare
# 737 av 13 813 norske steder, saa uten dette ville smaa steder sortert
# tilfeldig — og folk er foedt paa smaa steder.
KODE_VEKT = {
    'PPLC': 9_000_000,   # hovedstad
    'PPLA': 400_000,     # fylkes-/regionhovedsete
    'PPLA2': 60_000,
    'PPLA3': 20_000,
    'PPLA4': 8_000,
    'PPL': 1_000,        # vanlig tettsted
    'PPLL': 400,         # bygd
    'PPLX': 200,         # bydel
    'PPLF': 150,         # gaardsgrend
    'PPLS': 150,
    'PPLQ': 0,           # nedlagt
    'PPLW': 0,
}

def normaliser(s: str) -> str:
    """Soekenoekkel: smaa bokstaver, uten diakritikk. «Tromsø» → «tromso»."""
    s = s.lower().replace('ø', 'o').replace('æ', 'ae').replace('å', 'a')
    s = s.replace('ö', 'o').replace('ä', 'a').replace('ü', 'u').replace('ß', 'ss')
    return ''.join(c for c in unicodedata.normalize('NFD', s)
                   if unicodedata.category(c) != 'Mn')

def les(sti: pathlib.Path, bare_norske_tettsteder=False):
    for linje in sti.read_text(encoding='utf-8').split('\n'):
        d = linje.split('\t')
        if len(d) < 18:
            continue
        if bare_norske_tettsteder and d[6] != 'P':
            continue
        yield {
            'id': d[0], 'navn': d[1], 'land': d[8], 'admin1': d[10],
            'lat': float(d[4]), 'lng': float(d[5]),
            'folk': int(d[14]) if d[14].isdigit() else 0,
            'kode': d[7], 'tz': d[17],
        }

def main(katalog: str):
    k = pathlib.Path(katalog)
    for f in ('cities15000.txt', 'NO.txt', 'admin1.txt'):
        if not (k / f).is_file():
            sys.exit(f'  mangler {f} i {k}')

    # Regionnavn: «NO.42» → «Agder»
    regioner = {}
    for linje in (k / 'admin1.txt').read_text(encoding='utf-8').split('\n'):
        d = linje.split('\t')
        if len(d) >= 2:
            regioner[d[0]] = d[1]

    steder = {}
    for s in les(k / 'cities15000.txt'):
        steder[s['id']] = s
    norske = 0
    for s in les(k / 'NO.txt', bare_norske_tettsteder=True):
        if s['id'] not in steder:
            norske += 1
        steder[s['id']] = s

    # Rangering: ekte folketall naar det finnes, ellers vekt fra feature-koden.
    for s in steder.values():
        s['rang'] = s['folk'] if s['folk'] > 0 else KODE_VEKT.get(s['kode'], 100)

    liste = sorted(steder.values(), key=lambda s: -s['rang'])
    liste = [s for s in liste if s['rang'] > 0]

    soner = sorted({s['tz'] for s in liste})
    sone_idx = {t: i for i, t in enumerate(soner)}
    regionnavn = sorted({regioner.get(f"{s['land']}.{s['admin1']}", '') for s in liste} - {''})
    region_idx = {r: i for i, r in enumerate(regionnavn)}

    rader = []
    for s in liste:
        r = regioner.get(f"{s['land']}.{s['admin1']}", '')
        rader.append([
            s['navn'],
            s['land'],
            region_idx.get(r, -1),
            sone_idx[s['tz']],
            # Tre desimaler er 110 meter. Lengdegrad 0,001° er 0,27 sekunder
            # tidsforskjell — ascendanten flytter seg 1° paa fire minutter,
            # saa presisjonen er langt mer enn nok.
            round(s['lat'] * 100),
            round(s['lng'] * 100),
        ])

    import gzip
    katalog_ut = pathlib.Path('public/data/steder')
    katalog_ut.mkdir(parents=True, exist_ok=True)
    for g in katalog_ut.glob('*.json'):
        g.unlink()

    # Delt paa foerste bokstav i det normaliserte navnet. Brukeren skriver
    # «Kri» og nettleseren henter én fil paa rundt 20 KB i stedet for hele
    # verden. Uten delingen ble filen 599 KB — én stor nedlasting for aa
    # finne ett sted.
    skuffer = {}
    for s_, rad in zip(liste, rader):
        n = normaliser(s_['navn'])
        b = n[0] if n and n[0].isalpha() else '0'
        skuffer.setdefault(b, []).append(rad)

    # Felles oppslagstabeller i egen fil, lastet én gang.
    felles = katalog_ut / '_felles.json'
    felles.write_text(json.dumps({'soner': soner, 'regioner': regionnavn},
                                 ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    sum_gz = len(gzip.compress(felles.read_bytes(), 9))

    størst = ('', 0)
    for b, rader_b in sorted(skuffer.items()):
        f = katalog_ut / f'{b}.json'
        f.write_text(json.dumps(rader_b, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
        gz = len(gzip.compress(f.read_bytes(), 9))
        sum_gz += gz
        if gz > størst[1]:
            størst = (b, gz)

    print(f'  {len(rader):,} steder i {len(skuffer)} filer'.replace(',', ' '))
    print(f'  stoerste skuff: «{størst[0]}» paa {størst[1]/1024:.0f} KB gzippet')
    print(f'  _felles.json:   {len(gzip.compress(felles.read_bytes(), 9))/1024:.0f} KB')
    print(f'  alt til sammen: {sum_gz/1024:.0f} KB — men bare én skuff lastes per soek')
    print(f'  {len(soner)} tidssoner, {len(regionnavn)} regioner')

if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
