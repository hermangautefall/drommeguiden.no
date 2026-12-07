#!/bin/bash
# Bygger delingsbildene (Open Graph) til Big 3-kalkulatoren — ett per språk.
#
#   bash _prosjekt/verktoy/bygg-og-bilde.sh
#
# Hvorfor denne omveien i det hele tatt:
#
# Malen er en vanlig Astro-side, src/pages/_og/[lang].astro, så den bruker
# de samme fontene, fargene og tegnglyfene som nettstedet. Den kunne ikke
# vært en SVG rendret med sharp: Cormorant Garamond er en Google-font og
# ligger ikke på maskinen, så librsvg ville falt tilbake til en helt annen
# skrift. Et delingsbilde skal se ut som siden det deler.
#
# Astro hopper over mapper som starter med understrek, både i dev og i
# bygget. Malen må derfor flyttes midlertidig ut for å kunne serveres, og
# tilbake etterpå — det er det meste av det dette skriptet gjør.
#
# Chrome brukes headless med device-scale-factor 2 og skaleres ned igjen.
# Nettleserruten i Claude skalerer skjermbildet ned til panelets bredde, så
# den gir ikke de 1200x630 pikslene Open Graph vil ha.
set -euo pipefail
cd "$(dirname "$0")/../.."

MAL=src/pages/_og/\[lang\].astro
MIDL=src/pages/midlertidig-og/\[lang\].astro
UTKAT=public/bilder/kalkulator
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PORT=4399
TMP=$(mktemp -d)

# Filnavnet per språk. Norsk har ingen suffiks: bildet lå der først, og
# sidene peker allerede på det.
FILER="nb:og-big-three sv:og-big-three-sv da:og-big-three-da de:og-big-three-de en:og-big-three-en"

[ -f "$MAL" ] || { echo "  finner ikke $MAL"; exit 1; }
[ -x "$CHROME" ] || { echo "  finner ikke Chrome paa $CHROME"; exit 1; }

# Ryddes uansett hvordan skriptet avsluttes — en glemt midlertidig side
# ville havnet i neste bygg og blitt publisert.
ryddopp() {
  if [ -f "$MIDL" ]; then
    mkdir -p src/pages/_og
    mv "$MIDL" "$MAL"
    rmdir src/pages/midlertidig-og 2>/dev/null || true
  fi
  [ -n "${SERVER_PID:-}" ] && kill "$SERVER_PID" 2>/dev/null || true
  rm -rf "$TMP"
}
trap ryddopp EXIT

mkdir -p src/pages/midlertidig-og "$UTKAT"
mv "$MAL" "$MIDL"
rmdir src/pages/_og 2>/dev/null || true
# Importstiene er like dype begge steder, så de trenger ingen endring.

echo "  bygger …"
npm run build >/dev/null 2>&1

npx astro preview --port "$PORT" >/dev/null 2>&1 &
SERVER_PID=$!
for _ in $(seq 1 40); do
  curl -sf -o /dev/null "http://localhost:$PORT/midlertidig-og/nb/" && break
  sleep 0.5
done

for par in $FILER; do
  lang=${par%%:*}
  navn=${par##*:}
  "$CHROME" --headless --disable-gpu --hide-scrollbars \
    --force-device-scale-factor=2 --window-size=1200,630 \
    --virtual-time-budget=6000 --screenshot="$TMP/$lang.png" \
    "http://localhost:$PORT/midlertidig-og/$lang/" >/dev/null 2>&1
  node -e "
    require('sharp')('$TMP/$lang.png')
      .resize(1200, 630, { kernel: 'lanczos3' })
      .png({ compressionLevel: 9, palette: true, quality: 92 })
      .toFile('$UTKAT/$navn.png')
      .then(i => console.log('  $lang  $navn.png  ' + i.width + 'x' + i.height + '  ' + Math.round(i.size / 1024) + ' KB'));
  "
done
