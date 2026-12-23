#!/usr/bin/env bash
# 1.4 (omritningen) till App Review: ny ikon i bygget, nya skärmbilder på 15 språk. Går att köra om: klara språk hoppas över.
# Game Center-bilderna byts INTE här (timkvoten) utan efter godkännandet, i ett eget inskick (OMRITNING.md).
set -euo pipefail
cd "$(dirname "$0")/.."
A="node asc/asc-app.mjs"; KLARA=ut/bilder-14.klara; touch $KLARA
steg() { echo; echo "=== $(date +%T) $* ==="; }
steg kvot; for i in 1 2 3 4 5 6 7 8; do $A kvot --minst 900 && break; [ $i = 8 ] && exit 3; sleep 600; done
[ -s $KLARA ] || steg "version"; [ -s $KLARA ] || $A nyversion --version 1.4; [ -s $KLARA ] || $A version
steg "skärmbilder"
for l in en-US sv da de-DE es-ES fr-FR id it no nl-NL pl pt-BR tr vi ar-SA; do grep -qx "$l" $KLARA && continue; for i in 1 2 3 4 5; do $A bilder --om --sprak $l | tee ut/bilder-14.log && break; [ $i = 5 ] && exit 5; echo "omförsök $l"; sleep 30; done; grep -q "✗" ut/bilder-14.log && { echo "fel i $l"; exit 4; }; echo "$l" >> $KLARA; done
steg "granskning och bygge"; $A granskning; $A bygge
steg "Game Center på versionen"; node asc/asc-gamecenter.mjs koppla 1.4
steg "skicka"; $A skicka --utan-ppo; $A inskick | head -14
