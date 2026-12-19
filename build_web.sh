#!/usr/bin/env bash
# Build the free-tier Decom Desk PWA: bundle the app's own pure logic to browser ESM,
# make icons, and prove the result (logic oracle + offline/no-network guard).
# Usage: bash web/build_web.sh   (run from the app root)
set -euo pipefail
cd "$(dirname "$0")/.."
WEB=web
PASS() { echo "build_web: PASS"; }
FAIL() { echo "build_web: FAIL — $1" >&2; exit 1; }

# --- 1. bundle pure modules (esbuild strips types + resolves local imports) ---
mkdir -p "$WEB/lib" "$WEB/icons"
cat > "$WEB/lib/_entry.ts" <<'TS'
export * from '../../src/lib/types';
export * from '../../src/lib/plan';
export * from '../../src/lib/estimate';
export * from '../../src/lib/dailyList';
export * from '../../src/lib/links';
export { MOCK_PROSPECTS, MOCK_JOBS, MOCK_NOW } from '../../src/lib/mock';
TS
npx --yes esbuild "$WEB/lib/_entry.ts" --bundle --format=esm --outfile="$WEB/lib/decom.js" 2>/dev/null \
  || FAIL "esbuild bundle failed (npx could not fetch esbuild; run: npm i -D esbuild)"
rm -f "$WEB/lib/_entry.ts"
[ -s "$WEB/lib/decom.js" ] || FAIL "empty bundle"

# --- 2. icons (sips; skip if already present) ---
if [ ! -f "$WEB/icons/icon-512.png" ]; then
  SRC=$(find assets -name 'icon*.png' 2>/dev/null | head -1)
  if [ -n "${SRC:-}" ]; then
    sips -s format png -z 512 512 "$SRC" --out "$WEB/icons/icon-512.png" >/dev/null
    sips -s format png -z 192 192 "$SRC" --out "$WEB/icons/icon-192.png" >/dev/null
  else
    # 1x1 slate PNG fallback so the manifest resolves; replace with a real icon later
    printf '\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\x0cIDATx\x9cb\x10\x14\x14\x00\x00\x00\xff\xff\x03\x00\x00\x06\x00\x05\x57\xbf\xab\xd4\x00\x00\x00\x00IEND\xaeB`\x82' > "$WEB/icons/icon-512.png"
    cp "$WEB/icons/icon-512.png" "$WEB/icons/icon-192.png"
  fi
fi
[ -f "$WEB/icons/icon-192.png" ] || FAIL "missing icon-192"

# --- 3. logic oracle: the free cap holds and the estimate math is right ---
node --input-type=module -e "
import { emptyState, dealToday, atDailyCap, estimate } from './$WEB/lib/decom.js';
const ids = Array.from({length:12}, (_,i)=>'p'+i);
let s = dealToday(emptyState(), ids, 'free', Date.now());
if (s.todayIds.length !== 10) throw new Error('free cap not 10: '+s.todayIds.length);
if (!atDailyCap(s, 'free')) throw new Error('should be at cap');
// same day restart: no extra rows
let s2 = dealToday(s, ids, 'free', Date.now()+1000);
if (s2.unlocked.length !== 10) throw new Error('cap leaked on restart: '+s2.unlocked.length);
const e = estimate(2500, 40);
if (e.crewDays !== 1 || e.trucks !== 1) throw new Error('estimate wrong: '+JSON.stringify(e));
const big = estimate(42000, 210);
if (big.crewDays !== 17 || big.trucks !== 6) throw new Error('estimate big wrong: '+JSON.stringify(big));
console.log('oracle ok');
" || FAIL "logic oracle failed"

# --- 3b. add-your-own enums track the Prospect type, and the wiring is present ---
tline=$(grep -E "trigger:[[:space:]]*'" src/lib/types.ts | head -1)
want=$(echo "$tline" | grep -oE "'[a-z-]+'" | tr -d "'" | sort -u | tr '\n' ' ')
got=$(grep -E "const TRIGGERS" "$WEB/app.js" | grep -oE "'[a-z-]+'" | tr -d "'" | sort -u | tr '\n' ' ')
[ -n "$want" ] && [ "$want" = "$got" ] || FAIL "TRIGGERS drift vs types.ts: want=[$want] got=[$got]"
grep -q "decom.mine" "$WEB/app.js" || FAIL "add-your-own prospect persistence (decom.mine) missing from app.js"
grep -q "decom.myjobs" "$WEB/app.js" || FAIL "add-your-own job persistence (decom.myjobs) missing from app.js"
# cards take (item, mineRow); a bare .map(card) leaks the array index as mineRow (seen as a stray "yours" tag)
! grep -qE "map\((prospectCard|jobCard)\)" "$WEB/app.js" || FAIL "bare .map(card) leaks index as mineRow — wrap: .map(x => card(x))"
grep -q 'id="add"' "$WEB/index.html" || FAIL "add-prospect dialog missing from index.html"

# --- 4. no-network guard: the shipped app must not call out ---
if grep -RInE "fetch\(|XMLHttpRequest|WebSocket|https?://[a-z]" "$WEB/app.js" "$WEB/index.html" "$WEB/lib/decom.js" \
   | grep -vE "serviceWorker|register\('sw" ; then
  FAIL "network/external reference in shipped web app"
fi

PASS
