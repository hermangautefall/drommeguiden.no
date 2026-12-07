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

To ting som maatte rettes etter at de andre spraakene kom til:

1. Daekning. Foer dette var bare Norge fullt dekket; for resten av verden
   laa bare steder over 15 000 innbyggere inne. En tysker foedt i en
   landsby paa tre tusen fant ikke foedestedet sitt i det hele tatt. Naa
   leses ogsaa DE.txt, SE.txt og DK.txt — hele landet, som for Norge.

2. Lokale navn. GeoNames' «name» er noen ganger det engelske eksonymet:
   Munich, Gothenburg, Copenhagen, Vienna. En tysker som skrev «Muenchen»
   fikk null treff. Naa leses alternatenames med spraakkode, og stedet
   vises med navnet sitt paa landets eget spraak. Det engelske navnet
   beholdes som soekealias, saa begge veier virker.

Bruk:
  python3 _prosjekt/verktoy/bygg-bydata.py <katalog-med-geonames-filer>

Katalogen maa inneholde cities15000.txt, admin1.txt, NO/DE/SE/DK.txt og
alt/NO|SE|DK|DE.txt (fra export/dump/alternatenames/).
"""
import json, math, re, sys, pathlib, unicodedata, gzip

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
    'PPLH': 100,
    'PPLQ': 0,           # nedlagt
    'PPLW': 0,
}

# Landene vi har full daekning for, og spraaket stedsnavnene deres vises paa.
#
# Tysk betjener ikke bare Tyskland: Wien og Zuerich laa inne som «Vienna» og
# «Zurich» til Oesterrike og Sveits kom med. Storbritannia er med fordi den
# engelske utgaven trenger ett land med daekning under 15 000 innbyggere.
#
# Resten av verden ligger inne fra cities15000, altsaa bare steder over
# 15 000 innbyggere. En amerikaner foedt i en smaaby finner den ikke. Aa
# rette det ville bety hele US.txt, som alene er stoerre enn alt dette til
# sammen — en egen avgjoerelse, ikke noe som hoerer hjemme i denne runden.
HJEMLAND = {'NO': 'no', 'SE': 'sv', 'DK': 'da', 'DE': 'de',
            'AT': 'de', 'CH': 'de', 'GB': 'en'}
# Spraakene vi i det hele tatt bryr oss om i alternatenames.
SPRAAK = {'no', 'nb', 'sv', 'da', 'de', 'en'}


def normaliser(s: str) -> str:
    """
    Soekenoekkel: smaa bokstaver, uten diakritikk. «Tromsø» → «tromso».

    Doble a-er faller sammen til én helt til slutt, og det er «Aalesund» som
    krever det. Aa for å er den vanlige maaten aa skrive norske stedsnavn
    uten de tre bokstavene, og GeoNames har ingen alias aa ta det paa:
    Ålesund laa i skuffen «al» og var uraakelig for den som skrev aa.
    Samme grep foerer Århus og Aarhus til samme noekkel, og Ålborg og
    Aalborg. Det maa skje i begge ender — her og i soeket i nettleseren —
    ellers slutter noeklene aa moetes.
    """
    s = s.lower().replace('ø', 'o').replace('æ', 'ae').replace('å', 'a')
    s = s.replace('ö', 'o').replace('ä', 'a').replace('ü', 'u').replace('ß', 'ss')
    s = ''.join(c for c in unicodedata.normalize('NFD', s)
                if unicodedata.category(c) != 'Mn')
    return re.sub(r'a{2,}', 'a', s)


def les(sti: pathlib.Path, bare_tettsteder=False):
    for linje in sti.read_text(encoding='utf-8').split('\n'):
        d = linje.split('\t')
        if len(d) < 18:
            continue
        if bare_tettsteder and d[6] != 'P':
            continue
        yield {
            'id': d[0], 'navn': d[1], 'land': d[8], 'admin1': d[10],
            'lat': float(d[4]), 'lng': float(d[5]),
            'folk': int(d[14]) if d[14].isdigit() else 0,
            'kode': d[7], 'tz': d[17],
        }


def les_alternativer(katalog: pathlib.Path):
    """
    Leser alternatenames for hjemlandene. Gir to ting:

      rec[geonameid][spraak] = [kortnavn, foretrukket, foerste]
      alle[geonameid]        = alle navn vi saa, til soekealiaser

    Kolonnene er: id, geonameid, isolanguage, navn, isPreferredName,
    isShortName, isColloquial, isHistoric. Historiske og dagligdagse former
    hoppes over — vi vil ikke foreslaa «Christiania» for Oslo.

    Grunnen til at kortnavnet holdes for seg: regioner trenger det. Luzern
    staar som «Kanton Luzern» med preferred-merket og «Luzern» med
    kortnavnmerket. I en nedtrekksliste bak et bynavn er det korte riktig.
    """
    rec: dict[str, dict[str, list[str | None]]] = {}
    alle: dict[str, set[str]] = {}
    for land in HJEMLAND:
        fil = katalog / 'alt' / f'{land}.txt'
        if not fil.is_file():
            sys.exit(f'  mangler {fil}')
        for linje in fil.read_text(encoding='utf-8').split('\n'):
            d = linje.split('\t')
            if len(d) < 4:
                continue
            gid, spraak, navn = d[1], d[2], d[3]
            if spraak not in SPRAAK or not navn:
                continue
            if len(d) > 6 and d[6] == '1':      # dagligdags
                continue
            if len(d) > 7 and d[7] == '1':      # historisk
                continue
            pref = len(d) > 4 and d[4] == '1'
            kort = len(d) > 5 and d[5] == '1'
            r = rec.setdefault(gid, {}).setdefault(spraak, [None, None, None])
            if kort and r[0] is None:
                r[0] = navn
            if pref and r[1] is None:
                r[1] = navn
            if r[2] is None:
                r[2] = navn
            alle.setdefault(gid, set()).add(navn)
    return rec, alle


def regionnavn(admin1_navn: str, lokalt: str | None) -> str:
    """
    Regionens navn slik det skal staa bak bynavnet.

    admin1.txt har ett navn per region, og det er ujevnt: for mange land er
    det det engelske eksonymet (Bavaria, Lucerne, Capital Region), for andre
    er det landets eget navn (Skåne, Stockholm, Møre og Romsdal). Vi kan
    altsaa ikke bare foretrekke det ene.

    Regelen: er admin1-navnet begynnelsen paa det lokale navnet og resten
    et helt ord, er det samme navn uten det administrative ordet — «Skåne»
    mot «Skåne län», «Oslo» mot «Oslo Fylke» — og det korteste leser best
    bak et bynavn. Ellers er navnene forskjellige ord, og da er det lokale
    riktig.

    Kravet om et helt ord er det «Hesse» som stiller. Det er det engelske
    navnet paa Hessen og tilfeldigvis ogsaa begynnelsen paa det tyske, saa
    en ren begynnelsestest ga «Frankfurt am Main, Hesse, Deutschland». Det
    som faller bort maa begynne med mellomrom — en genitiv-s foer det er
    greit, for de svenske lenene heter «Västra Götalands län».

    «Zurich» mot «Zürich» maa falle paa den lokale: like lange, saa kravet
    om at admin1-navnet skal vaere strengt kortere avgjoer det.

    Et innledende «Region» eller «Kanton» fjernes foerst. GeoNames har bare
    «Region Hovedstaden» og «Kanton Appenzell Innerrhoden» aa tilby paa
    dansk og tysk, og ordet er stoey i en nedtrekksliste.
    """
    if not lokalt:
        return admin1_navn
    biter = lokalt.split()
    if len(biter) > 1 and biter[0].lower() in ('region', 'kanton', 'canton'):
        lokalt = ' '.join(biter[1:])
    a, b = normaliser(admin1_navn), normaliser(lokalt)
    if not (len(a) < len(b) and b.startswith(a)):
        return lokalt
    rest = b[len(a):]
    if rest[:1] == 's':
        rest = rest[1:]
    return admin1_navn if rest[:1] == ' ' else lokalt


def velg(rec_gid: dict, land: str, regel: str):
    """
    Navnet paa landets eget spraak, eller None om vi ikke har noe.

    For steder vinner det foretrukne navnet: byen heter «München», ikke
    forkortelsen. For regioner vinner kortnavnet, av samme grunn som over.
    Norsk staar som «no» i noen rader og «nb» i andre, saa begge proeves.
    """
    lokalt = HJEMLAND.get(land)
    if not lokalt:
        return None
    for sp in (['no', 'nb'] if lokalt == 'no' else [lokalt]):
        r = rec_gid.get(sp)
        if not r:
            continue
        navn = (r[0] or r[1] or r[2]) if regel == 'region' else (r[1] or r[2])
        if navn:
            return navn
    return None


def main(katalog: str):
    k = pathlib.Path(katalog)
    paakrevd = ['cities15000.txt', 'admin1.txt'] + [f'{x}.txt' for x in HJEMLAND]
    for f in paakrevd:
        if not (k / f).is_file():
            sys.exit(f'  mangler {f} i {k}')

    alternativer, alle_navn = les_alternativer(k)

    # Regionnavn: «NO.42» → «Agder», «DE.02» → «Bayern».
    #
    # Kolonne 1 i admin1.txt er engelsk for mange land: Bavaria, Lucerne,
    # Capital Region. Land og by sto lokalisert mens regionen mellom dem
    # sto paa engelsk — «München, Bavaria, Tyskland». Kolonne 4 er regionens
    # eget geonameid, saa den slaas opp i de samme alternatenames-filene
    # som byene.
    regioner = {}
    for linje in (k / 'admin1.txt').read_text(encoding='utf-8').split('\n'):
        d = linje.split('\t')
        if len(d) < 4:
            continue
        land = d[0].split('.')[0]
        regioner[d[0]] = regionnavn(
            d[1], velg(alternativer.get(d[3], {}), land, 'region'))

    steder = {}
    for s in les(k / 'cities15000.txt'):
        steder[s['id']] = s
    for land in HJEMLAND:
        for s in les(k / f'{land}.txt', bare_tettsteder=True):
            steder[s['id']] = s

    # Rangering: ekte folketall naar det finnes, ellers vekt fra feature-koden.
    for s in steder.values():
        s['rang'] = s['folk'] if s['folk'] > 0 else KODE_VEKT.get(s['kode'], 100)

    liste = sorted(steder.values(), key=lambda s: -s['rang'])
    liste = [s for s in liste if s['rang'] > 0]

    # Visningsnavn og soekealiaser.
    med_alias = 0
    for s in liste:
        visning = velg(alternativer.get(s['id'], {}), s['land'], 'sted') or s['navn']
        # Alle navn vi saa, paa alle spraakene vaare, blir soekealiaser:
        # «Munich» finner München, og «Göteborg» finner Gothenburg.
        andre = alle_navn.get(s['id'], set()) | {s['navn']}
        alias = sorted({a for a in andre if normaliser(a) != normaliser(visning)})
        s['visning'] = visning
        s['alias'] = alias
        if alias:
            med_alias += 1

    soner = sorted({s['tz'] for s in liste})
    sone_idx = {t: i for i, t in enumerate(soner)}
    regionliste = sorted({regioner.get(f"{s['land']}.{s['admin1']}", '') for s in liste} - {''})
    region_idx = {r: i for i, r in enumerate(regionliste)}

    # Kolonnene, i den rekkefoelgen nettleseren leser dem:
    #   navn, land, regionindeks, soneindeks, lat×100, lng×100,
    #   soekealiaser, stoerrelsesklasse
    rader = []
    for s in liste:
        r = regioner.get(f"{s['land']}.{s['admin1']}", '')
        rader.append([
            s['visning'],
            s['land'],
            region_idx.get(r, -1),
            sone_idx[s['tz']],
            # To desimaler er rundt en kilometer. Lengdegrad 0,01° er 2,4
            # sekunder tidsforskjell — ascendanten flytter seg 1° paa fire
            # minutter, saa presisjonen er langt mer enn nok.
            round(s['lat'] * 100),
            round(s['lng'] * 100),
            # Soekealiaser. Tom streng for de aller fleste stedene: smaa
            # tettsteder har ingen eksonymer.
            '|'.join(s['alias']),
            # Stoerrelsesklasse: sifferet i tierpotensen til rangeringen.
            # Oslo blir 5, en grend paa fire hundre blir 2.
            #
            # Hele folketallet hoerer ikke hjemme i en fil som lastes paa et
            # tastetrykk, men soeket trenger et maal paa stoerrelse og ikke
            # bare en rekkefoelge: plassen i skuffen sier hvem som er
            # stoerst, ikke hvor mye. Ett siffer koster to tegn per rad og
            # sier nok. Se sorteringen i BigThree.astro.
            min(9, int(math.log10(max(s['rang'], 1)))),
        ])

    katalog_ut = pathlib.Path('public/data/steder')
    katalog_ut.mkdir(parents=True, exist_ok=True)
    for g in katalog_ut.glob('*.json'):
        g.unlink()

    # Delt paa de to foerste bokstavene i det normaliserte navnet.
    #
    # Det var én bokstav foer de andre spraakene kom til. Da datasettet
    # vokste fra 48 000 til 160 000 steder ble den stoerste skuffen rundt
    # 250 KB — for mye aa laste paa et tastetrykk. Soeket krever uansett to
    # tegn foer det slaar til, saa to bokstaver passer noeyaktig med hvordan
    # det allerede virker, og hver fil blir liten igjen.
    def skuffnoekkel(navn: str) -> str:
        n = normaliser(navn)
        if not n or not n[0].isalpha():
            return '0'
        if len(n) == 1 or not n[1].isalpha():
            return n[0] + '_'
        return n[:2]

    # Et sted legges i skuffen til hvert navn det kan finnes under, ikke
    # bare visningsnavnet.
    #
    # Dette var feil foer: nettleseren henter skuffen ut fra det brukeren
    # skriver, saa et alias hjalp bare naar det begynte paa de samme to
    # bokstavene som visningsnavnet. «Munich» og «München» gjoer det,
    # «Gothenburg» og «Göteborg» gjoer det — men «Copenhagen» ligger i «co»
    # og «København» i «ko». Paa den engelske utgaven ga «Copenh» en grend i
    # Wales og ingen dansk hovedstad, og «Vienna» en forstad i Virginia.
    #
    # Bare 2 979 steder har alias, saa dobbeltfoeringen koster nesten
    # ingenting. Rekkefoelgen i hver skuff holder seg rangert fordi liste
    # alt er sortert.
    skuffer = {}
    dobbelt = 0
    for s_, rad in zip(liste, rader):
        noekler = {skuffnoekkel(x) for x in [s_['visning'], *s_['alias']]}
        dobbelt += len(noekler) - 1
        for b in noekler:
            skuffer.setdefault(b, []).append(rad)

    # Felles oppslagstabeller i egen fil, lastet én gang.
    felles = katalog_ut / '_felles.json'
    felles.write_text(json.dumps({'soner': soner, 'regioner': regionliste},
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

    mellomrom = lambda n: f'{n:,}'.replace(',', ' ')
    print(f'  {mellomrom(len(rader))} steder i {len(skuffer)} filer')
    print(f'  {mellomrom(med_alias)} av dem har minst ett soekealias')
    print(f'  {mellomrom(dobbelt)} ekstra foeringer for alias i andre skuffer')
    print(f'  stoerste skuff: «{størst[0]}» paa {størst[1] / 1024:.0f} KB gzippet')
    print(f'  _felles.json:   {len(gzip.compress(felles.read_bytes(), 9)) / 1024:.0f} KB')
    print(f'  alt til sammen: {sum_gz / 1024:.0f} KB — men bare én skuff lastes per soek')
    print(f'  {len(soner)} tidssoner, {len(regionliste)} regioner')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
