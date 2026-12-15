#!/usr/bin/env bash
# 1.2 (15 språk + produktsidetest) till App Review, när 1.1 är ute (READY_FOR_SALE) och bygge 1.2 är VALID.
#   bash tools/skicka-12.sh            allt i ordning; stannar vid första fel
#   bash tools/skicka-12.sh --torr     bara kontrollerna
# Rekommenderade val (BESLUT.md 2026-12-15): AFTER_APPROVAL, Kina avstängd, köp/händelse/test i samma inskick.
set -euo pipefail
cd "$(dirname "$0")/.."
steg() { echo; echo "=== $* ==="; }
steg "kontroller"
node tools/i18n-nycklar.mjs --koll | tail -n 1
node tools/butik-texter.mjs koll | tail -n 1
ute=$(node asc/asc-app.mjs koll 2>/dev/null | grep -E "^  version 1\.1 " || true)
echo "1.1: ${ute:-saknas}"
echo "$ute" | grep -q READY_FOR_SALE || { echo "1.1 är inte ute än – väntar"; exit 2; }
[ "${1:-}" = "--torr" ] && exit 0
steg "version 1.2"
node asc/asc-app.mjs koll 2>/dev/null | grep -qE "^  version 1\.2 " || node asc/asc-app.mjs nyversion --version 1.2
steg "info: namn, undertitel, integritet på 15 språk"; node asc/asc-app.mjs info
steg "version: texter och What's New på 15 språk, AFTER_APPROVAL"; node asc/asc-app.mjs version
steg "skärmbilder på 15 språk"; node asc/asc-app.mjs bilder
steg "köpen: språken (priserna rörs inte)"; node asc/asc-iap.mjs allt
steg "Game Center: texter och bilder"; node asc/asc-gamecenter.mjs skapa; node asc/asc-gamecenter.mjs bilder
steg "händelsen: texter och bilder"; node asc/asc-event.mjs skapa norrsken26 || true; node asc/asc-event.mjs bilder norrsken26 app/store/event/norrsken26 || true
steg "granskning, pris och länder (utan Kina), bygge"; node asc/asc-app.mjs granskning; node asc/asc-app.mjs pris; node asc/asc-app.mjs bygge
steg "Game Center på versionen"; node asc/asc-gamecenter.mjs koppla 1.2
steg "skicka (köp, händelse och produktsidetest följer med)"; node asc/asc-app.mjs skicka
node asc/asc-app.mjs inskick | head -n 12
