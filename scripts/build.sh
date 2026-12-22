#!/usr/bin/env bash
# Build the store zips into dist/:
#
#   dh-linkedin-v<version>.zip        Chrome Web Store and Firefox Add-ons (AMO)
#   dh-linkedin-edge-v<version>.zip   Microsoft Edge Add-ons
#
# The committed manifest has both background.service_worker (Chrome, Edge) and
# background.scripts (Firefox), plus Firefox's browser_specific_settings.gecko.
# Edge's Partner Center rejects a package with both background keys, so the
# Edge zip is built from a copy with the Firefox-only keys removed.
#
# Usage: ./scripts/build.sh

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
EXT="$ROOT/extension"
OUT="$ROOT/dist"
VERSION="$(node -p "require('$EXT/manifest.json').version")"

FILES=(manifest.json background.js content.js timeline.css popup.html popup.css popup.js icons fonts)

mkdir -p "$OUT"
MAIN="$OUT/dh-linkedin-v$VERSION.zip"
EDGE="$OUT/dh-linkedin-edge-v$VERSION.zip"
rm -f "$MAIN" "$EDGE"

(cd "$EXT" && zip -qr "$MAIN" "${FILES[@]}" -x "*.DS_Store")
# The GPL text goes out with each copy, as the licence asks.
(cd "$ROOT" && zip -q "$MAIN" LICENSE)

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
(cd "$EXT" && cp -R "${FILES[@]}" "$TMP/")
cp "$ROOT/LICENSE" "$TMP/"
node -e "
  const fs = require('fs');
  const file = process.argv[1];
  const m = JSON.parse(fs.readFileSync(file, 'utf8'));
  delete m.background.scripts;
  delete m.browser_specific_settings;
  fs.writeFileSync(file, JSON.stringify(m, null, 2) + '\n');
" "$TMP/manifest.json"
(cd "$TMP" && zip -qr "$EDGE" . -x "*.DS_Store")

echo "Built:"
ls -la "$MAIN" "$EDGE"
