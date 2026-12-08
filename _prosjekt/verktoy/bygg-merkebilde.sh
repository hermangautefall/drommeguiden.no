#!/bin/bash
# Bygger nettstedets generelle delingsbilde (Open Graph) — ett per språk.
#
#   bash _prosjekt/verktoy/bygg-merkebilde.sh          # dansk og tysk
#   bash _prosjekt/verktoy/bygg-merkebilde.sh nb sv en # eller navngi språk
#
# Samme omvei som bygg-og-bilde.sh, og av samme grunn: malen er en vanlig
# Astro-side, så den bruker fontene og fargene nettstedet faktisk har.
# Cormorant Garamond og Hanken Grotesk er Google-fonter og ligger ikke på
# maskinen, så en SVG rendret med sharp ville fått en annen skrift.
#
# Astro hopper over mapper som starter med understrek. Hele src/pages/_og
# flyttes derfor midlertidig ut — hele mappa, ikke enkeltfilen, slik at
# importdybden i malene holder seg.
#
# Standard er bare dansk og tysk. De tre andre bildene ligger allerede ute og
# er mellomlagret av Facebook, LinkedIn og X; å regenerere dem ville byttet
# ut noe som virker.
set -euo pipefail
cd "$(dirname "$0")/../.."

SPRAAK=("$@")
[ ${#SPRAAK[@]} -eq 0 ] && SPRAAK=(da de)

MAL=src/pages/_og
MIDL=src/pages/midlertidig-og
UTKAT=public
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PORT=4398
TMP=$(mktemp -d)

[ -d "$MAL" ] || { echo "  finner ikke $MAL"; exit 1; }
[ -x "$CHROME" ] || { echo "  finner ikke Chrome paa $CHROME"; exit 1; }

# Ryddes uansett hvordan skriptet avsluttes — en glemt midlertidig mappe
# ville havnet i neste bygg og blitt publisert.
ryddopp() {
  [ -d "$MIDL" ] && mv "$MIDL" "$MAL"
  [ -n "${SERVER_PID:-}" ] && kill "$SERVER_PID" 2>/dev/null || true
  rm -rf "$TMP"
}
trap ryddopp EXIT

mv "$MAL" "$MIDL"

echo "  bygger …"
npm run build >/dev/null 2>&1

npx astro preview --port "$PORT" >/dev/null 2>&1 &
SERVER_PID=$!
for _ in $(seq 1 40); do
  curl -sf -o /dev/null "http://localhost:$PORT/midlertidig-og/merke/nb/" && break
  sleep 0.5
done

for lang in "${SPRAAK[@]}"; do
  # Norsk heter og-no.png, ikke og-nb.png: filen laa der foerst, og
  # Base.astro peker allerede paa den.
  navn="og-$lang"
  [ "$lang" = "nb" ] && navn="og-no"

  "$CHROME" --headless --disable-gpu --hide-scrollbars \
    --force-device-scale-factor=2 --window-size=1200,630 \
    --virtual-time-budget=6000 --screenshot="$TMP/$lang.png" \
    "http://localhost:$PORT/midlertidig-og/merke/$lang/" >/dev/null 2>&1

  # Ingen palette her, til forskjell fra bygg-og-bilde.sh. Bildet er nesten
  # bare gradienter, og kvantisering til 256 farger gir synlige ringer i
  # bakgrunnen og korn paa maanen — samme baanding som ligger i de gamle
  # og-no.png og og-sv.png. Palette gir 60 KB mot 306, men bildet hentes av
  # en robot én gang og mellomlagres av delingstjenesten.
  node -e "
    require('sharp')('$TMP/$lang.png')
      .resize(1200, 630, { kernel: 'lanczos3' })
      .png({ compressionLevel: 9 })
      .toFile('$UTKAT/$navn.png')
      .then(i => console.log('  $lang  $navn.png  ' + i.width + 'x' + i.height + '  ' + Math.round(i.size / 1024) + ' KB'));
  "
done
