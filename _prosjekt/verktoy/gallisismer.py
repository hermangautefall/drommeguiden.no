#!/usr/bin/env python3
"""
Skann for franske artikler oversatt fra engelsk.

Hver spraakstrekning har sin egen dominerende feil. Norsk→dansk hadde
omstaving i stedet for oversettelse. Engelsk→tysk hadde hoeflighetsform,
falske venner og feil anfoerselstegn. Engelsk→fransk har fire:

  1. Tiltaleform glipper. Siden bruker «vous». Ett «tu» eller «ta vie» midt
     i en tekst er umiddelbart synlig for en fransk leser.
  2. Aksenter faller ut. «reve» for «rêve» er den vanligste, og den er lett
     aa overse fordi sluggen faktisk heter `reve`.
  3. Typografi. Fransk setter et ikke-brytende mellomrom foran `? ! ; :` og
     inne i «anfoerselstegn». Dette er presis den feilen som forplantet seg
     gjennom hele det tyske korpuset: hver pulje kopierte moensteret fra
     forbildefilene sine, og ingen skrev den inn bevisst. Her er den derfor
     ikke bare en regel, men ogsaa en maskinell rettelse — `--normaliser`.
  4. Falske venner. «réaliser» betyr ikke realize, «actuellement» ikke
     actually, «éventuellement» ikke eventually.

HARD = entydig feil. MYK = verdt et blikk.

Bruk:
  python3 _prosjekt/verktoy/gallisismer.py                       # alle filer
  python3 _prosjekt/verktoy/gallisismer.py <filer>               # utvalgte
  python3 _prosjekt/verktoy/gallisismer.py --myk                 # vis myke òg
  python3 _prosjekt/verktoy/gallisismer.py --normaliser <filer>  # retter typografi
"""
import re
import sys
import pathlib

NBSP = '\u00a0'
APOSTROF = '\u2019'

# Frontmatter-felt som med vilje beholder engelsk/norsk form eller er tekniske.

HARD = [
    # Tiltaleform. «vous» gjennomgaaende, som avtalt i oversettelse-fransk.md.
    # «tu», «toi», «ta» og «tes» har ingen vanlig homonym i denne prosaen.
    # «ton» staar i MYK, fordi «un ton» (en tone) er helt vanlig fransk.
    # «tu» er ogsaa partisippet av *taire*: «quelque chose de tu», «le bruit
    # s'est tu», «les voix se sont tues». Etter «de» og etter hjelpeverbet i
    # en se-taire-konstruksjon er tiltaleformen ugrammatisk. Uten unntakene
    # blokkerte porten korrekt fransk, og to puljer meldte det.
    (r'\b(?<!de )(?<!est )(?<!sont )(?<!etait )(?<!était )'
     r'(tu|toi|ta|tes|tien|tienne|tiens)\b',
     'siden bruker «vous» — ikke bland inn «tu»'),
    (r'\bt[\u2019\']\b', 'siden bruker «vous» — «t’» er «tu»-formen'),

    # Manglende aksenter. Bare ord der den uaksenterte formen ikke finnes som
    # eget fransk ord — ellers ville regelen tatt riktig tekst.
    (r'\b(reve|reves|rever|revez|revais|revait|etre|tres|deja|apres|etait'
     r'|interpretation|frequent|frequente|experience|realite|element|elements'
     r'|energie|memoire|different|differente|present|presente|reveil)\b',
     'manglende aksent'),

    # Typografi. Alle tre rettes av --normaliser.
    (r'[«][^\s\u00a0]', 'fransk setter mellomrom etter « — bruk --normaliser'),
    (r'[^\s\u00a0][»]', 'fransk setter mellomrom foran » — bruk --normaliser'),
    (r'[\u201e\u201c\u201d"]', 'fransk bruker « », ikke rette eller tyske hermetegn'),
    (r"[a-zA-ZàâäéèêëîïôöùûüçÀÂÄÉÈÊËÎÏÔÖÙÛÜÇ]'", 'bruk typografisk apostrof ’ — bruk --normaliser'),
    (r'[^\s\u00a0][?!;](?:\s|$)', 'fransk setter mellomrom foran ? ! ; — bruk --normaliser'),
    (r'\u0020[?!;](?:\s|$)', 'mellomrommet foran ? ! ; skal vaere ikke-brytende — bruk --normaliser'),

    # Anglisismer som alltid er feil, uansett sammenheng.
    (r'\b(?:fai(?:re|t|s|sait|saient|sant)|font)\b[^.!?;]{0,12}?\b(?:du |le )?sens\b',
     'anglisisme: fransk sier «avoir du sens», ikke «faire du sens»'),
    (r'\bsupporter (?:le|la|les|un|une|ce|cette) (?:stress|anxiété|idée|projet)\b',
     'anglisisme: «soutenir». «supporter» er aa taale'),

    # Engelske restord. Leses med bok- og tidsskrifttitler blanket ut, se skann().
    (r'\b(the|and|with|from|about|dream|dreams|dreaming|meaning|means|often'
     r'|when|your|you|their|there|which|while|because|through|something)\b',
     'engelsk ord staar igjen'),
    (r'\b(interpretation|symbol)s\b', 'engelsk flertall — fransk: interprétations / symboles'),
]

# De klassiske falske vennene staar her og ikke i HARD, av samme grunn som i
# germanismer.py: «réaliser», «actuellement», «sensible», «contrôler» og
# «dramatique» er ALLE helt vanlige, korrekte franske ord. En falsk venn er
# bare feil naar den misbrukes, og ordet ser likt ut begge veier — et
# regexfilter kan ikke se forskjell. Sju ganger paa tvers av dansk og tysk har
# en regel som traff et vanlig ord i maalspraaket vist seg aa vaere feil, og
# hver gang var regelen feil, ikke teksten.
MYK = [
    (r'\br[ée]alis\w+\b',       'sjekk: réaliser = virkeliggjøre. «Realize» er «se rendre compte»'),
    (r'\bactuellement\b',       'sjekk: actuellement = for tiden. «Actually» er «en fait»'),
    (r'\b[ée]ventuellement\b',  'sjekk: éventuellement = om nødvendig. «Eventually» er «finalement»'),
    (r'\bsensible\b',           'sjekk: sensible = følsom. «Sensible» er «sensé»'),
    (r'\bd[ée]ception\b',       'sjekk: déception = skuffelse. «Deception» er «tromperie»'),
    (r'\b[ée]vidence\b',        'sjekk: évidence = selvfølge. «Evidence» er «preuves»'),
    (r'\bassiste\w*\b',         'sjekk: assister = være til stede. «Assist» er «aider»'),
    (r'\bd[ée]finitivement\b',  'sjekk: définitivement = for godt. «Definitely» er «sans aucun doute»'),
    (r'\bdramatique\w*\b',      'sjekk: dramatique = tragisk. «Dramatic» er «spectaculaire»'),
    (r'\blibrairie\b',          'sjekk: librairie = bokhandel. «Library» er «bibliothèque»'),
    # Etter en bestemmer er «base» substantivet («une base sur laquelle»),
    # ikke partisippet regelen sikter mot.
    (r'\b(?<!une )(?<!la )(?<!sa )(?<!leur )(?<!cette )bas[ée]e?s? sur\b',
     'sjekk: «fondé sur» er den skriftlige formen'),
    (r'\ben termes de\b',       'anglisisme: «en matière de», «sur le plan de»'),
    (r'\bau final\b',           'muntlig: «finalement», «en fin de compte»'),
    (r'\bau niveau de\b',       'overbrukt: ofte nok med «dans», «pour», «chez»'),
    (r'\badresser (?:un|le|ce) probl[èe]me\b', 'anglisisme: «aborder», «traiter»'),
    (r'\bton \w+\b',            'sjekk: er dette «un ton» (tone) eller tiltaleformen «ton»?'),
]

# Titler siteres uoversatt og skal ikke leses av regelen om engelske restord.
TITTEL = re.compile(r"\*[^*]+\*|«[^»]+»|\"[^\"]+\"|'[^']{10,}'")

# Maskindata midt i broedteksten: lenkemaalet i `](...)`, HTML-kommentarer og
# kode mellom enkle backticks. Dette er ikke fransk prosa og skal verken
# skannes eller normaliseres.
#
# Seks puljer meldte det samme uavhengig av hverandre: porten leste
# lenkeadresser som tekst. Sluggen `/fr/guides/journal-de-reves/` ga
# «manglende aksent: reves», og `grief-and-sleep` ga «engelsk ord staar
# igjen: and» — i en URL som sto ordrett i den norske kildeartikkelen.
# Verre var normaliseringen: den gjorde apostrofen i
# `...Mendeleev's_Dream...` om til ’ og oedela en fungerende kildelenke,
# slik at seksjonsport.py deretter avviste den som ukjent. To porter som
# jobbet mot hverandre, om én URL ingen av dem hadde noe aa gjoere med.
#
# Alternativet ville vaert aa fjerne de interne lenkene. Det koster ekte
# navigasjon — CLAUDE.md krever 3–5 interne lenker per side — og tysk
# utgave beholder dem. Porten skal rette seg etter teksten, ikke omvendt.
VERNET = re.compile(r'\]\([^)]*\)|<!--.*?-->|`[^`]*`', re.DOTALL)

# Kildeseksjonen siterer verk paa originalspraaket. «Out-of-body experience»
# og «The brain as a dream state generator» er titler, ikke uoversatt fransk,
# og skal ikke utloese aksent- eller engelskregler. Typografireglene gjelder
# fortsatt — etikettene rundt lenkene er fransk.
KILDEOVERSKRIFT = re.compile(r'^##\s+(Sources|Kilder)\b', re.IGNORECASE)

# Felt i frontmatteren som baerer fransk prosa. Alt annet der er maskindata —
# slugger, datoer, filnavn — og skal ikke leses som tekst.
#
# Dette var foerst det motsatte: en liste over tekniske felt, der alt som ikke
# sto paa listen ble lest som prosa. Tre av de seks oversettelsespuljene meldte
# samtidig de to hullene det ga. `tolkninger_kort`-linjene staar i doble
# hermetegn, som YAML krever, og ble meldt som «fransk bruker « »» — rundt
# tretti ganger i hver pulje. Og `relaterte:`-sluggene, som skal vaere uten
# aksent, ble meldt som manglende aksent: `etre-poursuivi`, `etre-nu`.
#
# En liste over unntak maa holdes à jour med hvert felt noen legger til. En
# liste over hva som ER tekst, trenger det ikke: et ukjent felt blir stille
# forbigaatt i stedet for feilmeldt. Den ene puljen som ikke bare meldte feilen,
# men gikk rundt den, skrev `tolkninger_kort` som usiterte YAML-verdier og
# omformulerte punktene som inneholdt `: ` eller ` ?`. Det er teksten som tok
# skade av et daarlig verktoey, og det er grunnen til at dette er rettet her og
# ikke i spec'en.
PROSAFELT = {'tittel', 'kortbeskrivelse', 'tolkninger_kort'}

NOEKKEL = re.compile(r'^([A-Za-z_][A-Za-z0-9_]*)\s*:\s*(.*)$')
LISTEPUNKT = re.compile(r'^(\s*-\s*)(.*)$')
SITERT = re.compile(r'^"(.*)"\s*$')


def frontmatter_deler(linje: str, aapen):
    """Deler én frontmatter-linje i (aapen_noekkel, foer, tekst, etter, trygg).

    `tekst` er None naar linjen ikke baerer fransk prosa; da skal den verken
    leses eller normaliseres. `foer` og `etter` er den faktiske teksten rundt
    verdien, slik at skann kan blanke dem ut — og beholde kolonnene i utdraget
    — mens normaliser setter dem tilbake uendret. `aapen` er noekkelen linjene
    over hoerer til, slik at et listepunkt vet om det er en tolkning eller en
    slug.

    `trygg` er False for usiterte verdier. De skal leses, men ikke skrives:
    normaliseringen setter ikke-brytende mellomrom foran kolon, og i en usitert
    YAML-verdi gjoer et kolon linjen om til et kart.
    """
    m = NOEKKEL.match(linje)
    if m:
        noekkel, verdi = m.group(1), m.group(2)
        if noekkel not in PROSAFELT:
            return None, None, None, None, False
        q = SITERT.match(verdi)
        if q:
            return noekkel, f'{noekkel}: "', q.group(1), '"', True
        # `tolkninger_kort:` har verdiene paa linjene under.
        return noekkel, None, None, None, False
    p = LISTEPUNKT.match(linje)
    if p and aapen in PROSAFELT:
        q = SITERT.match(p.group(2))
        if q:
            return aapen, f'{p.group(1)}"', q.group(1), '"', True
        return aapen, p.group(1), p.group(2), '', False
    return aapen, None, None, None, False


def _blank(m):
    # NUL, ikke mellomrom. Et blanket omraade skal ikke se ut som whitespace:
    # regelen for «mellomrom foran ?» krever whitespace ETTER tegnet, og med
    # mellomrom som fyll meldte porten ` ?` i lenketeksten «[... rêves ?](...)»
    # — en feil normaliseringen ikke kunne rette, fordi `?` der staar foran
    # `]`. En port som melder noe den ikke kan rette, presser folk til aa
    # skrive om korrekt tekst.
    return '\x00' * len(m.group(0))


def skann(sti):
    tekst = pathlib.Path(sti).read_text()
    linjer = tekst.split('\n')

    # Frontmatteren gaar fra foerste `---` til det neste.
    fm_slutt = -1
    if linjer and linjer[0].strip() == '---':
        for i in range(1, len(linjer)):
            if linjer[i].strip() == '---':
                fm_slutt = i
                break

    h, m = [], []
    i_kode = False
    i_kilder = False
    aapen = None
    for lnr, linje in enumerate(linjer, 1):
        if lnr - 1 <= fm_slutt:
            if lnr - 1 in (0, fm_slutt):
                continue
            aapen, foer, verdi, etter, _ = frontmatter_deler(linje, aapen)
            if verdi is None:
                continue
            # CLAUDE.md krever 140–160 tegn. Tre av seks puljer leverte
            # kortbeskrivelser paa 161–168 uten at noe sa fra, saa kravet maa
            # staa her og ikke bare i spec'en.
            if aapen == 'kortbeskrivelse' and not 140 <= len(verdi) <= 160:
                h.append((lnr, f'{len(verdi)} tegn',
                          'kortbeskrivelse skal vaere 140–160 tegn',
                          verdi[:60].strip()))
            linje = ' ' * len(foer) + verdi + ' ' * len(etter)
        else:
            if linje.strip().startswith('```'):
                i_kode = not i_kode
                continue
            if i_kode:
                continue
            if linje.startswith('## '):
                i_kilder = bool(KILDEOVERSKRIFT.match(linje))
        uten_lenker = VERNET.sub(_blank, linje)
        uten_titler = TITTEL.sub(_blank, uten_lenker)
        for regler, ut in ((HARD, h), (MYK, m)):
            for moenster, forkl in regler:
                # I kildeseksjonen staar titlene paa originalspraaket.
                # Reglene om mellomrom foran ? ! ; maa ogsaa friholdes her, og
                # av en skarpere grunn enn de andre: normaliseringen RETTER dem
                # ikke i kildeseksjonen (se _normaliser_del). Uten dette melder
                # porten en feil den selv nekter aa fikse, paa engelske titler
                # som «Does valerian work for insomnia?» — og den eneste maaten
                # aa gjoere porten fornoeyd paa ville vaert aa skrive om en
                # korrekt sitert tittel. Det er nettopp det en port ikke skal
                # presse fram.
                if i_kilder and ('engelsk' in forkl or 'aksent' in forkl
                                 or '? ! ;' in forkl):
                    continue
                maal = uten_titler if 'engelsk' in forkl else uten_lenker
                for t in re.finditer(moenster, maal, re.IGNORECASE if 'aksent' not in forkl else 0):
                    ut.append((lnr, t.group(0), forkl,
                               linje[max(0, t.start() - 32):t.end() + 32].strip()))
    return h, m


def normaliser_tekst(kropp: str) -> str:
    """Fransk typografi, satt mekanisk.

    Dette er med vilje et skript og ikke en regel i en arbeidsspec. Den tyske
    runden viste hvorfor: anfoerselstegnet sto feil i 178 sitater fordelt paa
    99 filer, ikke fordi noen skrev det feil bevisst, men fordi hver pulje
    kopierte moensteret fra forbildefilene den fikk utdelt. En regel forplanter
    seg like godt feil som riktig. Et skript gjoer det likt hver gang.
    """
    # Kildeseksjonen skilles ut foerst: alt fra «## Sources» og ut filen.
    # Den faar fransk apostrof og « »-tegn som resten, men ikke mellomrom
    # foran ? ! ; — se begrunnelsen lenger nede.
    kutt = re.search(r'^##\s+(?:Sources|Kilder)\b', kropp, re.MULTILINE | re.IGNORECASE)
    if kutt:
        return (normaliser_tekst(kropp[:kutt.start()])
                + _normaliser_del(kropp[kutt.start():], i_kilder=True))
    return _normaliser_del(kropp, i_kilder=False)


def _normaliser_del(kropp: str, i_kilder: bool) -> str:
    # Kodeblokker roeres ikke.
    deler = kropp.split('```')
    for i in range(0, len(deler), 2):
        # Lenkemaal, HTML-kommentarer og kode i backticks er maskindata. De
        # loeftes ut foer typografien settes og legges tilbake etterpaa.
        # Uten dette gjorde regelen under apostrofen i
        # `...Mendeleev's_Dream...` om til ’ og oedela kildelenken, og
        # NBSP-regelen for kolon gjorde `<!-- AFFILIATE: ... -->` om til
        # `<!-- AFFILIATE : ... -->` inne i en HTML-kommentar.
        vernet = []

        def _ut(m, _v=vernet):
            _v.append(m.group(0))
            return f'\x00{len(_v) - 1}\x00'

        d = VERNET.sub(_ut, deler[i])
        # Apostrof etter en bokstav er alltid elisjonsapostrofen paa fransk —
        # fransk setter ikke 'enkle hermetegn'. Den foerste versjonen krevde
        # en bokstav ETTER apostrofen og naadde derfor ikke `l'« autre »`
        # eller `l'*anima*`. Skannet flagget dem som HARD, normaliseringen
        # lot dem staa, og oversetterne matte rette for haand. En port som
        # melder noe den ikke kan rette, presser folk til aa skrive om tekst.
        d = re.sub(r"(?<=[^\W\d_])'", APOSTROF, d)
        # « ord » — alltid ikke-brytende mellomrom inne i tegnene.
        d = re.sub(r'«[\s\u00a0]*', '«' + NBSP, d)
        d = re.sub(r'[\s\u00a0]*»', NBSP + '»', d)
        # Mellomrom foran ? ! ; — ikke-brytende, ellers havner tegnet alene
        # paa neste linje. Men ikke i kildeseksjonen: der staar titlene paa
        # originalspraaket, og engelsk setter ikke mellomrom foran ?. Uten
        # unntaket ble «Does valerian work for insomnia?» til «... insomnia ?»,
        # og en retting for haand ville blitt overkjoert neste gang noen kjoerte
        # --normaliser. Skannet friholder den samme seksjonen (se skann).
        if not i_kilder:
            d = re.sub(r'[\s\u00a0]*([?!;])(?=\s|$)', NBSP + r'\1', d)
        # Kolon: samme regel, men ikke i en URL (`https://`) og ikke naar
        # kolonet aapner en linje eller staar i et markdown-oppsett.
        d = re.sub(r'(?<=[^\s:\u00a0])[\s\u00a0]*:(?!//)(?=\s)', NBSP + ':', d)
        d = re.sub(r'\x00(\d+)\x00', lambda m: vernet[int(m.group(1))], d)
        deler[i] = d
    return '```'.join(deler)


def normaliser(sti) -> bool:
    p = pathlib.Path(sti)
    raa = p.read_text()
    # Frontmatteren deles av frontmatter_deler, samme funksjon som skann bruker.
    # Da kan de to ikke drive fra hverandre: det var nettopp det som ga
    # rette apostrofer staaende i `tolkninger_kort` mens skannet meldte dem.
    m = re.match(r'(---\n)([\s\S]*?)(\n---\n)([\s\S]*)$', raa)
    if not m:
        return False
    fm, aapen = [], None
    for linje in m.group(2).split('\n'):
        aapen, foer, verdi, etter, trygg = frontmatter_deler(linje, aapen)
        fm.append(f'{foer}{normaliser_tekst(verdi)}{etter}' if trygg else linje)
    ny = m.group(1) + '\n'.join(fm) + m.group(3) + normaliser_tekst(m.group(4))
    if ny == raa:
        return False
    p.write_text(ny)
    return True


if __name__ == '__main__':
    flagg = {a for a in sys.argv[1:] if a.startswith('--')}
    filer = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not filer:
        # En port som staar aapen naar ingen gaar gjennom den, er ikke en port.
        # germanismer.py meldte HARD 0 paa null filer i en hel runde foer noen
        # saa at det sto «0 filer» der.
        rot = pathlib.Path(__file__).resolve().parents[2] / 'src/content/drommer-fr'
        filer = sorted(str(f) for f in rot.glob('*.md'))
        if not filer:
            sys.exit(f'  fant ingen filer i {rot}')

    if '--normaliser' in flagg:
        endret = [f for f in filer if normaliser(f)]
        for f in endret:
            print(f'  normalisert  {f}')
        print(f'\n  {len(filer)} filer, {len(endret)} endret')
        sys.exit(0)

    vis_myk = '--myk' in flagg
    th = tm = 0
    for f in filer:
        h, m = skann(f)
        th += len(h)
        tm += len(m)
        if h or (vis_myk and m):
            print(f'\n  {f}   HARD {len(h)}   myk {len(m)}')
        for lnr, o, forkl, bit in h[:10]:
            print(f'    HARD {lnr:>4}  «{o}»  {forkl}\n              …{bit}…')
        if len(h) > 10:
            print(f'    … og {len(h) - 10} harde til')
        if vis_myk:
            for lnr, o, forkl, bit in m[:6]:
                print(f'    myk  {lnr:>4}  «{o}»  {forkl}')
    print(f'\n  {len(filer)} filer:  HARD {th}   myk {tm}')
    sys.exit(1 if th else 0)
