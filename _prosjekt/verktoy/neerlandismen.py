#!/usr/bin/env python3
"""
Spraakskann for nederlandske artikler.

Nederlandsk ligger ikke naer norsk, saa risikoen er en annen enn den danske
utgaven hadde. Her er det tre:

 1. TILTALEFORMEN. `je` er laast av eieren. `u` er ikke en skrivefeil — det
    er korrekt nederlandsk, og nettopp derfor ser ingen stavekontroll det.
    En utgave som veksler mellom `je` og `u` over 300 sider leses som
    maskinoversatt, og feilen er usynlig i én fil om gangen. Dette er den
    eneste regelen her som fanger noe som er riktig spraak og likevel feil.

 2. TYSK. Nederlandsk og tysk ligger taett, og den tyske utgaven finnes
    allerede i prosjektet som en fristende kilde aa oversette fra. `und`,
    `nicht`, `für` glir gjennom fordi de nesten ser nederlandske ut.

 3. NORSKE RESTER. Kildespraaket. `ø`, `å` og `æ` finnes ikke i nederlandsk
    i det hele tatt, saa de er et rent signal.

HARD = finnes ikke paa nederlandsk, eller bryter en laast beslutning.
       Skal alltid vaere null.
MYK  = kan vaere riktig, men er ofte et spor av noe annet. Leses av et menneske.

KILDESEKSJONEN er friholdt for reglene om fremmedord. Der staar titlene paa
originalspraaket, og en engelsk eller tysk artikkeltittel skal siteres som
den er. Den franske porten manglet dette unntaket og meldte HARD paa
«Does valerian work for insomnia?» — en feil den selv nektet aa rette, der
eneste vei til groenn port var aa skrive om en korrekt sitert tittel.
Tiltaleformen gjelder derimot ogsaa der: den staar i vaar egen lenketekst.

Bruk:  python3 _prosjekt/verktoy/neerlandismen.py                 # drommer-nl
       python3 _prosjekt/verktoy/neerlandismen.py src/content/sovn-nl/*.md
       python3 _prosjekt/verktoy/neerlandismen.py --myk <filer>
"""
import re, sys, pathlib

# Forklaringer som inneholder «fremmedord» friholdes i kildeseksjonen.
HARD = [
    # --- Tiltaleformen: laast til `je`. ---
    (r'\bu\b',
     'tiltaleformen er laast til «je»: u → je (gjelder ogsaa vaar egen lenketekst)'),
    (r'\buw\b',
     'tiltaleformen er laast til «je»: uw → jouw/je'),
    (r'\bUw\b',
     'tiltaleformen er laast til «je»: Uw → Jouw'),

    # --- Norske rester. Disse bokstavene finnes ikke i nederlandsk. ---
    (r'[øåæ]',            'norsk bokstav: finnes ikke i nederlandsk'),
    (r'\bog\b',           'norsk: og → en'),
    (r'\bikke\b',         'norsk: ikke → niet'),
    (r'\bvaere\b',        'norsk: være → zijn'),
    (r'\bdroem\w*',       'norsk: drøm → droom'),
    (r'\bsoevn\w*',       'norsk: søvn → slaap'),

    # --- Tysk. Ordene under finnes ikke paa nederlandsk. ---
    # `werden` er med vilje IKKE her: «zij werden» er korrekt nederlandsk
    # (preteritum flertall av worden). Et regexfilter som tar det, tvinger
    # fram en omskriving av riktig spraak.
    (r'\bund\b',          'fremmedord (tysk): und → en'),
    (r'\bist\b',          'fremmedord (tysk): ist → is'),
    (r'\bnicht\b',        'fremmedord (tysk): nicht → niet'),
    (r'\bmit\b',          'fremmedord (tysk): mit → met'),
    (r'\bfür\b',     'fremmedord (tysk): für → voor'),
    (r'\büber\b',    'fremmedord (tysk): über → over'),
    (r'\boder\b',         'fremmedord (tysk): oder → of'),
    (r'\bauch\b',         'fremmedord (tysk): auch → ook'),
    (r'\baber\b',         'fremmedord (tysk): aber → maar'),
    (r'\bdurch\b',        'fremmedord (tysk): durch → door'),
    (r'\bsich\b',         'fremmedord (tysk): sich → zich'),
    (r'\bein(?:e|en|em|er)?\b', 'fremmedord (tysk): ein/eine → een'),
    (r'\bkann\b',         'fremmedord (tysk): kann → kan'),
    (r'\bnach\b',         'fremmedord (tysk): nach → na / naar'),
    (r'\bsehr\b',         'fremmedord (tysk): sehr → zeer / heel'),
    (r'\bwenn\b',         'fremmedord (tysk): wenn → als'),
    (r'\bdass\b',         'fremmedord (tysk): dass → dat'),
    (r'\bnur\b',          'fremmedord (tysk): nur → alleen / slechts'),
    (r'ß',           'fremmedord (tysk): ß finnes ikke i nederlandsk'),

    # --- Engelsk. ---
    (r'\bthe\b',          'fremmedord (engelsk): the → de / het'),
    (r'\band\b',          'fremmedord (engelsk): and → en'),
    (r'\bwith\b',         'fremmedord (engelsk): with → met'),
    (r'\byour\b',         'fremmedord (engelsk): your → je / jouw'),

    # --- Ordforraad laast i kontrakten. ---
    (r'\bdroominterpretatie\w*', 'kontrakten: droominterpretatie → droomduiding'),
    (r'\bdroomteken\w*',         'kontrakten: droomteken → droomsymbool'),
    (r'\bdroomjournaal\w*',      'kontrakten: droomjournaal → droomdagboek'),
]

MYK = [
    # «som» er ogsaa et ekte nederlandsk ord (en sum). Den sto som HARD til
    # kalibreringen mot en haandskrevet nederlandsk proeve fyrte paa «De som
    # van wat onderzoekers weten» — korrekt nederlandsk, stemplet som norsk
    # rest. Et menneske leser den i stedet.
    (r'\bsom\b',
     'enten norsk «som» → zoals/die/dat, eller det nederlandske ordet for sum'),
    (r'\bhandleiding\w*',
     'kontrakten bruker «gids» om guideartikler — handleiding er ekte '
     'nederlandsk, men feil ord her'),
    (r'\bremslaap\w*',
     'kontrakten skriver REM-slaap med bindestrek'),
    (r'[äü]',
     'ä/ü er ikke nederlandske bokstaver utenom laaneord og navn (Müller)'),
    (r'\bzelfmoord\b',
     'vurder «zelfdoding»: 113 Zelfmoordpreventie heter det, men i loepende '
     'tekst foretrekker nederlandske helsekilder zelfdoding'),
    (r'\bbetekend\b',
     'betekend (perfektum) forveksles ofte med betekent (presens)'),
]

# Felt som med vilje inneholder norsk: slugger er transkribert norsk, og
# nb_slug er ryggraden i hele spraakkoblingen.
NORSKE_FELT = re.compile(
    r'^\s*(nb_slug|bilde|slug|dato|oppdatert|author|kategori|seksjon|'
    r'leseminutter|sv_slug|da_slug|de_slug|en_slug|fr_slug|nl_slug|'
    r'relaterte\w*)\s*:')

URL = re.compile(r'<?https?://\S+>?|(?<=\])\([^)]*\)')
KILDEOVERSKRIFT = re.compile(r'^\s*##\s+(Bronnen|Kilder|Bronvermelding)')
OVERSKRIFT = re.compile(r'^\s*##\s')

# Lenketeksten i kildeseksjonen er en sitert tittel. Thuisarts.nl tiltaler
# leseren med «u» i sine egne sidetitler — «Slaapproblemen: wat kunt u doen?».
# Uten dette unntaket melder porten HARD paa en korrekt sitert tittel, og
# eneste vei til groenn port ville vaert aa forfalske den. Tiltaleformen
# gjelder fortsatt vaar egen tekst paa samme linje, utenfor klammene.
LENKETEKST = re.compile(r'\[[^\]]*\]')

# Offisielle engelske fagnavn som staar paa engelsk ogsaa i nederlandsk
# helsetekst. EMDR heter «Eye Movement Desensitization and Reprocessing» paa
# nederlandske behandlingssider ogsaa; «and» inni navnet er ikke en
# anglisisme, men en del av egennavnet. Uten dette var eneste vei til groenn
# port aa stryke navnet eller fornederlandske det til noe ingen bruker.
#
# Listen skal vaere kort og bestaa av NAVN, ikke av vanlige ord. Et ord som
# slipper inn her slipper unna skanningen overalt i korpuset.
# Egennavn som baerer norske eller islandske bokstaver med rette. Et verk
# heter det det heter: «Draumkvæde» skal ikke bli «Draumkvede» fordi en port
# leter etter æ. Agenten som skrev sagaartikkelen meldte fra om fire slike
# treff i stedet for aa fornederlandske tittelen, som den skulle.
#
# Holdes bevisst som en liste over NAVN. Aa slippe æ, oe og aa gjennom generelt
# — for eksempel i kursiv — ville aapnet for ekte norske rester overalt.
EGENNAVN = re.compile(
    r'Draumkvæde'
    r'|Sonatorrek'
    r'|Gísla saga Súrssonar'
    r'|Eiríks saga rauða'
    r'|Bergþórshvoll'
    r'|Lómagnúpur'
    r'|Alþing\w*'
    r'|Völuspá'
    # Lagt til da pulje 5–7 ble verifisert: porten slo ut paa norrone og
    # danske egennavn som er korrekt stavet. «Soren Kierkegaard» ville vaert
    # feil — mannen heter Søren. Egennavn er unntaket fra bokstavregelen.
    r'|Sæhrímnir'
    r'|Søren Kierkegaard'
    # Eventyrsamlerne, som staar i trollartikkelen. Samme klasse som Søren:
    # riktig stavede navn paa virkelige folk.
    r'|Asbjørnsen'
    r'|Jørgen Moe'
    # Norske stedsnavn. Flere kommer etter hvert som Norge-artiklene skrives.
    r'|Tromsø'
    r'|Njáls saga',
)

FAGNAVN = re.compile(
    r'Eye Movement Desensitization and Reprocessing'
    r'|Cognitive Behavioral Therapy for Insomnia'
    r'|Continuous Positive Airway Pressure'
    r'|Restless Legs Syndrome',
)


def skann(sti):
    tekst = pathlib.Path(sti).read_text()
    h, m = [], []
    i_kilder = False
    for lnr, linje in enumerate(tekst.split('\n'), 1):
        if OVERSKRIFT.match(linje):
            i_kilder = bool(KILDEOVERSKRIFT.match(linje))
        if NORSKE_FELT.match(linje):
            continue
        linje = URL.sub(lambda x: ' ' * len(x.group(0)), linje)
        linje = FAGNAVN.sub(lambda x: ' ' * len(x.group(0)), linje)
        linje = EGENNAVN.sub(lambda x: ' ' * len(x.group(0)), linje)
        if i_kilder:
            linje = LENKETEKST.sub(lambda x: ' ' * len(x.group(0)), linje)
        for regler, ut in ((HARD, h), (MYK, m)):
            for moenster, forkl in regler:
                # I kildeseksjonen staar titlene paa originalspraaket.
                # Tiltaleformen gjelder likevel: den staar i vaar egen tekst.
                if i_kilder and 'fremmedord' in forkl:
                    continue
                for t in re.finditer(moenster, linje):
                    ut.append((lnr, t.group(0), forkl,
                               linje[max(0, t.start() - 32):t.end() + 32].strip()))
    return h, m


if __name__ == '__main__':
    vis_myk = '--myk' in sys.argv
    filer = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not filer:
        # En port som staar aapen naar ingen gaar gjennom den, er ikke en port.
        rot = pathlib.Path(__file__).resolve().parents[2] / 'src/content/drommer-nl'
        filer = sorted(str(f) for f in rot.glob('*.md'))
        if not filer:
            sys.exit(f'  fant ingen filer i {rot}')
    th = tm = 0
    for f in filer:
        h, m = skann(f)
        th += len(h); tm += len(m)
        if h or (vis_myk and m):
            print(f"\n  {f}   HARD {len(h)}   myk {len(m)}")
        for lnr, o, forkl, bit in h[:10]:
            print(f"    HARD {lnr:>4}  «{o}»  {forkl}\n              …{bit}…")
        if len(h) > 10:
            print(f"    … og {len(h) - 10} harde til")
        if vis_myk:
            for lnr, o, forkl, bit in m[:6]:
                print(f"    myk  {lnr:>4}  «{o}»  {forkl}")
    print(f"\n  {len(filer)} filer:  HARD {th}   myk {tm}")
    sys.exit(1 if th else 0)
