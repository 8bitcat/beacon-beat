#!/usr/bin/env bash
# Sista stegen för 1.4 när bilderna och bygget är på plats: Game Center på versionen, sedan inskicket.
set -euo pipefail
cd "$(dirname "$0")/.."
for i in 1 2 3 4 5; do node asc/asc-gamecenter.mjs koppla 1.4 && break; [ $i = 5 ] && exit 5; sleep 30; done
for i in 1 2 3 4 5; do node asc/asc-app.mjs skicka --utan-ppo && break; [ $i = 5 ] && exit 6; sleep 30; done
node asc/asc-app.mjs inskick | head -14
