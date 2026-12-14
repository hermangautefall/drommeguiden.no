// Remark-plugin som auto-linker første forekomst av andre symbolnavn
// i brødteksten på drommer-sider. Hopper over overskrifter, blockquotes,
// kodeblokker og innen 100 tegn fra forrige lenke (manuell eller automatisk).
//
// Bruk: registreres i astro.config.mjs som remarkPlugin.
//
// Konfig:
//   contentDir    — mappe å lese slugs fra (default src/content/drommer)
//   maxLinks      — maks lenker per artikkel (default 7)
//   minDistance   — min antall tegn mellom lenker (default 100)
//   onComplete    — callback({ slug, count }) når en fil er ferdig prosessert

import { readdirSync, readFileSync } from 'node:fs';
import { join, basename } from 'node:path';

const SKIP_AND_BOUNDARY = new Set(['link', 'linkReference']);
const SKIP_ONLY = new Set(['heading', 'blockquote', 'code', 'inlineCode']);

function countText(node) {
  if (node.type === 'text') return node.value.length;
  if (node.type === 'code' || node.type === 'inlineCode') return (node.value || '').length;
  if (!node.children) return 0;
  return node.children.reduce((sum, c) => sum + countText(c), 0);
}

// Sluggene er transkribert (ø→o, æ→ae, å→aa), saa soekeordet maa skrives
// tilbake foer det leter i broedteksten: «taender» finner aldri «tænder».
// Norsk har samme problem — «sno», «orn», «bjorn» har aldri auto-lenket — men
// der er det status quo, og aa endre det naa ville flytte lenker paa 241 sider
// som allerede er maalt. Dansk starter blankt, saa der gjoeres det riktig.
function utranskriber(slug) {
  return slug.replace(/oe/g, 'ø').replace(/ae/g, 'æ').replace(/aa/g, 'å');
}

/*
 * Fransk: sluggene er uten aksenter («araignee», «foret», «etre-poursuivi»),
 * broedteksten med («araignée», «forêt», «être poursuivi»).
 *
 * Dansk loeste det samme problemet ved aa skrive sluggen mekanisk tilbake
 * (oe→ø, ae→æ, aa→å). Fransk kan ikke det: `e` kan vaere e, é, è, ê eller ë,
 * og hvilken av dem det er, staar ikke i sluggen. Hver vokal blir derfor en
 * tegnklasse, saa uttrykket treffer uansett hvilken aksent teksten har.
 */
const FR_AKSENT = {
  a: 'aàâä', e: 'eéèêë', i: 'iîï', o: 'oôö', u: 'uùûü', y: 'yÿ', c: 'cç',
};

// Ligaturene. Sluggen skriver «coeur» og «soeur», broedteksten «cœur» og
// «sœur» — ett tegn, ikke to. Uten dette blir moensteret for `coeur` til
// `[cç][oôö][eéèêë]ur`, som aldri treffer teksten, og de to oppslagene
// hadde aldri faatt en eneste auto-lenke.
const FR_LIGATUR = { oe: 'œ', ae: 'æ' };

function franskUttrykk(ord) {
  let ut = '';
  for (let i = 0; i < ord.length; i++) {
    const par = ord.slice(i, i + 2);
    const ligatur = FR_LIGATUR[par];
    if (ligatur) {
      ut += `(?:${franskUttrykk(par[0])}${franskUttrykk(par[1])}|${ligatur})`;
      i++;
      continue;
    }
    const klasse = FR_AKSENT[ord[i]];
    ut += klasse ? `[${klasse}]` : ord[i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  return ut;
}

// Bare enkeltord auto-lenkes. «at-draebe», «din-bror» og «sex-med-eksen» er
// verbfraser og eiendomsuttrykk — de opptrer aldri ordrett i broedteksten, og
// et delvis treff ville lenket feil ord.
function erEnkeltord(slug) {
  return !slug.includes('-');
}

// Slugs som er for tvetydige til auto-linking (kolliderer med
// vanlige norske ord/grammatikk).
const DENY_LIST = new Set([
  'har',  // kolliderer med hjelpeverbet "har"
  // «vei» er nesten alltid metaforisk i denne prosaen: «finne veien»,
  // «på vei mot», «uten å komme noen vei», «gå veien om tankene» — og
  // «veier» er dessuten verbet («hva som veier tyngst»). Ingen av dem
  // handler om å drømme om en vei. De fem manuelle lenkene i teksten
  // står igjen; de er valgt bevisst av en skribent.
  'vei',
]);

// Dansk: samme problem som «vei» paa norsk, pluss korte ord som kolliderer
// med vanlig grammatikk.
const DENY_DA = new Set([
  // Maalt paa bygget med _prosjekt/verktoy/lenkekontroll.py: «faar» var
  // verbet «faar» (mottar) i 36 av 37 lenker, og «have» var verbet «at have»
  // eller det definitte «havet» (= sjoeen, ikke hagen) i 46 av 48. Til sammen
  // 82 lenker som pekte feil paa levende sider.
  'faar',   // sauen, men «du faar», «det faar» dominerer fullstendig
  'have',   // hagen, men «at have» er verbet, og «havet» er sjoeen
  'vej',    // «paa vej mod», «komme nogen vegne» — nesten alltid metaforisk
  'ar',     // for kort, treffer forkortelser og fremmedord
  'eg',     // eg (eik) vs «eg» i sammensetninger
  'is',     // «is» inngaar i mange ord og faste uttrykk
  'ild',    // «ild» brukes metaforisk like ofte som konkret
  'lys',    // «lyser», «i lyset af» — verbet og fraser dominerer
  'mad',    // «mader» er verbet
  'ko',     // for kort
  'bi',     // for kort, kolliderer med bi- som prefiks
]);

/*
 * Fransk: ord som er riktige slugger, men nesten alltid metaforiske eller
 * grammatiske i broedteksten. Samme avveining som «vei» paa norsk og «vej»
 * paa dansk — en lenke paa feil ord er verre enn ingen lenke.
 *
 * `tomber` og `voler` staar her selv om de er to av de 40 foerste artiklene,
 * og det er et bevisst tap: «tomber amoureux», «tomber malade» og «tomber
 * sur» er langt vanligere enn fallet selv, og `voler` betyr baade fly og
 * stjele. De naas fra kategorisiden og A–Z-listen i stedet. Verdt aa se paa
 * igjen naar korpuset er stoerre og et lookahead kan maales.
 */
const DENY_FR = new Set([
  // Maalt paa bygget med 160 artikler, med _prosjekt/verktoy/lenkekontroll.py:
  // «porte» var verbet *porter* i 50 av 62 lenker («il porte un message»), og
  // «inconnu» var adjektivet eller det abstrakte «l'inconnu» i 22 av 31.
  'porte',    // doeren, men «porte» er ogsaa *porter* boeyd — 81 % feiltreff
  'inconnu',  // den fremmede, men «l'inconnu» (det ukjente) dominerer
  'or',       // gull, men ogsaa konjunksjonen «or» (= men, dog)
  'dos',      // ryggen, men «au dos de» og «dos à dos» dominerer
  'ver',      // orm, men treffer «vers» (mot) i det meste av prosaen
  'sein',     // bryst, men «au sein de» (innenfor) er mye vanligere
  'rose',     // blomsten, men ogsaa fargen rosa
  'route',    // «en route», «sur la route» — metaforisk som «vei»
  'coeur',    // «au cœur de» staar i annenhver artikkel
  'lumiere',  // «à la lumière de» likesaa
  'terre',    // «sur terre», «par terre» — faste uttrykk
  'tete',     // «en tête», «se mettre en tête»
  'perdre',   // «perdre le contrôle», «perdre pied»
  'gagner',   // «gagner en confiance», «gagner du temps»
  'tomber',   // «tomber amoureux», «tomber malade»
  'voler',    // betyr baade fly og stjele
]);

// Ord der den generiske suffiks-regelen treffer feil. Den bøyer stammen
// mekanisk, og for disse gir det lenker på verbformer eller faste uttrykk:
// «Det speiler en ny side av deg» pekte til artikkelen om speil, «vi er på
// vei mot» til artikkelen om vei, og «en innsikt som trer frem» til treet.
// Her oppgir vi eksplisitt hvilke former som faktisk betyr symbolet.
const MONSTER_OVERSTYRING = {
  // «speiler» er verbet — bare substantivformene skal lenkes
  speil: /\bspeil(?:et|ene|s)?\b/i,
  // «tre» er som regel tallordet eller verbet «tre frem» — bare
  // de utvetydige formene
  tre: /\b(?:treet|trær|trærne)\b/i,
  // «lyser» er verbet
  lys: /\blys(?:et|ene)?\b/i,
  // «mater» er verbet
  mat: /\bmat(?:en)?\b/i,
};

function loadSymbols(contentDir, spraak = 'nb') {
  let files;
  try {
    files = readdirSync(contentDir).filter(f => f.endsWith('.md'));
  } catch {
    // Et spraak kan vaere registrert foer den foerste artikkelen er skrevet.
    return [];
  }
  const symbols = [];
  for (const f of files) {
    const content = readFileSync(join(contentDir, f), 'utf8');
    const slugMatch = content.match(/^slug:\s*(.+)$/m);
    const slug = (slugMatch?.[1] || basename(f, '.md')).trim().replace(/^["']|["']$/g, '');
    if (spraak === 'da') {
      if (DENY_DA.has(slug) || !erEnkeltord(slug)) continue;
    } else if (spraak === 'fr') {
      if (DENY_FR.has(slug)) continue;
    } else if (DENY_LIST.has(slug)) {
      continue;
    }
    const searchWords = spraak === 'da'
      ? utranskriber(slug)
      : slug.replace(/-/g, ' ');
    const escaped = searchWords.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Suffiks-listen avhenger av stammeending — ellers får vi falske
    // treff som "far" + "t" → "fart" (hastighet, ikke far).
    //   Konsonant-stamme:  -en, -et, -er, -ene, -s
    //     (bil → bilen, hus → huset, biler, bilene, sykkels)
    //   Vokal-stamme:      -n, -t, -r, -ne, -s
    //     (slange → slangen, hode → hodet, drager, dragene)
    const lastChar = searchWords[searchWords.length - 1].toLowerCase();
    const endsInVowel = 'aeiouyæøå'.includes(lastChar);
    // Dansk boeyer flertall bestemt paa -erne/-rne der norsk har -ene/-ne
    // (bilerne, slangerne), og ubestemt flertall kan vaere -e (huse).
    const suffix = spraak === 'da'
      ? (endsInVowel ? '(?:n|t|r|rne|ne|s)?' : '(?:en|et|er|erne|ene|e|s)?')
      : (endsInVowel ? '(?:n|t|r|ne|s)?' : '(?:en|et|er|ene|s)?');
    /*
     * Fransk bruker \p{L}-grenser, ikke \b.
     *
     * `\b` i JavaScript er ASCII: mellom et mellomrom og en `é` er det ingen
     * ordgrense, saa `\bétranger\b` treffer ingenting. Det slaar bare inn naar
     * foerste eller siste tegn er aksentuert — og det er nettopp det
     * tegnklassene over gjoer mulig, siden `[eéèêë]` kan starte treffet paa
     * `é`. Lookaround med `u`-flagget gir samme grense for alle bokstaver.
     *
     * Flertall paa fransk er -s eller -x (`chevaux`-typen boeyes ikke
     * mekanisk, men -x faar staa for `jumeaux` og `oiseaux`).
     */
    const pattern = spraak === 'fr'
      ? new RegExp(`(?<![\\p{L}\\p{N}])${franskUttrykk(searchWords)}(?:s|x)?(?![\\p{L}\\p{N}])`, 'iu')
      : (spraak === 'da' ? undefined : MONSTER_OVERSTYRING[slug])
        ?? new RegExp(`\\b${escaped}${suffix}\\b`, 'i');
    symbols.push({ slug, pattern });
  }
  return symbols;
}

export default function remarkAutoLinkSymbols(options = {}) {
  const {
    contentDir = 'src/content/drommer',
    maxLinks = 7,
    minDistance = 100,
    onComplete,
  } = options;

  // Ett oppsett per spraak. Norsk har vaert eneste bruker; dansk kommer til
  // med egen samling, egen sti og egen boeyning. Svensk og engelsk staar
  // utenfor med vilje — deres interne lenker er satt for haand.
  const SPRAAK = [
    { kode: 'nb', moenster: /[/\\]content[/\\]drommer[/\\][^/\\]+\.md$/,
      mappe: contentDir, sti: '/drommer/' },
    { kode: 'da', moenster: /[/\\]content[/\\]drommer-da[/\\][^/\\]+\.md$/,
      mappe: 'src/content/drommer-da', sti: '/da/dromme/' },
    { kode: 'de', moenster: /[/\\]content[/\\]drommer-de[/\\][^/\\]+\.md$/,
      mappe: 'src/content/drommer-de', sti: '/de/traeume/' },
    { kode: 'fr', moenster: /[/\\]content[/\\]drommer-fr[/\\][^/\\]+\.md$/,
      mappe: 'src/content/drommer-fr', sti: '/fr/reves/' },
  ];

  const symbolsCache = new Map();
  function getSymbols(s) {
    if (!symbolsCache.has(s.kode)) symbolsCache.set(s.kode, loadSymbols(s.mappe, s.kode));
    return symbolsCache.get(s.kode);
  }

  return function transformer(tree, file) {
    const filePath = String(file?.path || file?.history?.[0] || '');
    const spraak = SPRAAK.find(s => s.moenster.test(filePath));
    if (!spraak) return;

    const ownSlug = basename(filePath, '.md');
    const candidates = getSymbols(spraak).filter(s => s.slug !== ownSlug);

    const linkedSlugs = new Set();
    let linkCount = 0;
    let cumOffset = 0;
    let lastLinkEnd = -Infinity;

    // Forhåndsamle eksisterende lenker til /drommer/X/ slik at vi ikke
    // dupliserer dem.
    let manualCount = 0;
    (function collectExisting(node) {
      if (node.type === 'link' && typeof node.url === 'string') {
        const m = node.url.match(new RegExp(`^${spraak.sti}([^/]+)/?$`));
        if (m) {
          linkedSlugs.add(m[1]);
          manualCount++;
        }
      }
      if (node.children) for (const c of node.children) collectExisting(c);
    })(tree);

    function tryReplace(node) {
      const value = node.value;
      for (const sym of candidates) {
        if (linkedSlugs.has(sym.slug) || linkCount >= maxLinks) continue;
        const m = sym.pattern.exec(value);
        if (!m) continue;

        const matchStart = m.index;
        const matchText = m[0];
        const globalStart = cumOffset + matchStart;

        if (globalStart - lastLinkEnd < minDistance) continue;

        const before = value.slice(0, matchStart);
        const after = value.slice(matchStart + matchText.length);

        const linkNode = {
          type: 'link',
          url: `${spraak.sti}${sym.slug}/`,
          title: null,
          data: { hProperties: { 'data-auto-link': 'symbol' } },
          children: [{ type: 'text', value: matchText }],
        };

        const newNodes = [];
        if (before) newNodes.push({ type: 'text', value: before });
        newNodes.push(linkNode);
        if (after) newNodes.push({ type: 'text', value: after });

        cumOffset = globalStart + matchText.length;
        lastLinkEnd = cumOffset;
        linkedSlugs.add(sym.slug);
        linkCount++;

        return { newNodes, hasBefore: !!before };
      }

      cumOffset += value.length;
      return null;
    }

    function walk(node) {
      if (SKIP_AND_BOUNDARY.has(node.type)) {
        cumOffset += countText(node);
        lastLinkEnd = cumOffset;
        return;
      }
      if (SKIP_ONLY.has(node.type)) {
        cumOffset += countText(node);
        return;
      }
      if (node.type === 'text') {
        cumOffset += node.value.length;
        return;
      }
      if (!node.children) return;

      let i = 0;
      while (i < node.children.length) {
        const child = node.children[i];
        if (child.type === 'text' && linkCount < maxLinks) {
          const result = tryReplace(child);
          if (result) {
            node.children.splice(i, 1, ...result.newNodes);
            i += result.hasBefore ? 2 : 1;
          } else {
            i++;
          }
        } else {
          walk(child);
          i++;
        }
      }
    }

    walk(tree);

    if (onComplete) onComplete({ slug: ownSlug, count: linkCount, manual: manualCount, spraak: spraak.kode });
  };
}
