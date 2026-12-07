#!/bin/bash
# Bygger delingsbildet (Open Graph) til Big 3-kalkulatoren.
#
#   bash _prosjekt/verktoy/bygg-og-bilde.sh
#
# Hvorfor denne omveien i det hele tatt:
#
# Malen er en vanlig Astro-side, src/pages/_og/kalkulator.astro, saa den
# bruker de samme fontene, fargene og tegnglyfene som nettstedet. Den kunne
# ikke vaert en SVG rendret med sharp: Cormorant Garamond er en Google-font
# og ligger ikke paa maskinen, saa librsvg ville falt tilbake til en helt
# annen skrift. Delingsbildet skal se ut som siden det deler.
#
# Astro hopper over mapper som starter med understrek, baade i dev og i
# bygget. Malen maa derfor flyttes midlertidig ut for aa kunne serveres, og
# tilbake etterpaa — det er det meste av det dette skriptet gjoer.
#
# Chrome brukes headless med device-scale-factor 2 og skaleres ned igjen.
# Nettleserruten i Claude skalerer skjermbildet ned til panelets bredde, saa
# den gir ikke de 1200x630 pikslene Open Graph vil ha.
set -euo pipefail
cd "$(dirname "$0")/../.."

MAL=src/pages/_og/kalkulator.astro
MIDL=src/pages/midlertidig-og.astro
UT=public/bilder/kalkulator/og-big-three.png
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
TMP=$(mktemp -d)

[ -f "$MAL" ] || { echo "  finner ikke $MAL"; exit 1; }
[ -x "$CHROME" ] || { echo "  finner ikke Chrome paa $CHROME"; exit 1; }

# Ryddes uansett hvordan skriptet avsluttes — en glemt midlertidig-og.astro
# ville havnet i neste bygg og blitt publisert.
ryddopp() {
  [ -f "$MIDL" ] && mv "$MIDL" "$MAL" || true
  sed -i '' "s|from '../lib/astrologi/tegn'|from '../../lib/astrologi/tegn'|; \
             s|from '../components/TegnGlyfer.astro'|from '../../components/TegnGlyfer.astro'|" "$MAL"
  [ -n "${SERVER_PID:-}" ] && kill "$SERVER_PID" 2>/dev/null || true
  rm -rf "$TMP"
}
trap ryddopp EXIT

mkdir -p src/pages/_og
mv "$MAL" "$MIDL"
# Importstiene er ett nivaa grunnere naar fila ligger rett i pages/.
sed -i '' "s|from '../../lib/astrologi/tegn'|from '../lib/astrologi/tegn'|; \
           s|from '../../components/TegnGlyfer.astro'|from '../components/TegnGlyfer.astro'|" "$MIDL"

echo "  bygger …"
npm run build >/dev/null 2>&1

npx astro preview --port 4399 >/dev/null 2>&1 &
SERVER_PID=$!
for _ in $(seq 1 40); do
  curl -sf -o /dev/null "http://localhost:4399/midlertidig-og/" && break
  sleep 0.5
done

echo "  fotograferer …"
"$CHROME" --headless --disable-gpu --hide-scrollbars \
  --force-device-scale-factor=2 --window-size=1200,630 \
  --virtual-time-budget=6000 --screenshot="$TMP/raa.png" \
  "http://localhost:4399/midlertidig-og/" >/dev/null 2>&1

node -e "
  require('sharp')('$TMP/raa.png')
    .resize(1200, 630, { kernel: 'lanczos3' })
    .png({ compressionLevel: 9, palette: true, quality: 92 })
    .toFile('$UT')
    .then(i => console.log('  ' + '$UT' + '  ' + i.width + 'x' + i.height + '  ' + Math.round(i.size / 1024) + ' KB'));
"
