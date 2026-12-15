#!/usr/bin/env bash
# Driftsätter Beacon Beat server (server/) på Cloudflare: Worker + Durable Object (Hub) + cron
# + egen domän beaconbeat.8bitcat.io. Kör i Git Bash. (Samma upplägg som School Tycoons skript.)
#   bash tools/server-deploy.sh            # ny kod
#   bash tools/server-deploy.sh --secrets  # första gången: APNS_KEY (Apples .p8) och TEST_NYCKEL (för server/test.mjs)
# Nycklarna läses bara här och skrivs aldrig ut.
set -euo pipefail
cd "$(dirname "$0")/../server"
export CLOUDFLARE_API_TOKEN="$(tr -d '\r\n ' < /c/Users/palss/.secrets/cloudflare-workers.txt)"
[ -d node_modules ] || npm install --no-audit --no-fund > /dev/null 2>&1
# kontot hämtas direkt från Cloudflares API: «wrangler whoami» hängde sig 2026-12-15 (flera sessioner samtidigt)
export CLOUDFLARE_ACCOUNT_ID="$(curl -s -m 30 -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" https://api.cloudflare.com/client/v4/accounts | grep -oE '"id":"[0-9a-f]{32}"' | head -1 | grep -oE '[0-9a-f]{32}')"
[ -n "$CLOUDFLARE_ACCOUNT_ID" ] || { echo "hittar inget Cloudflare-konto"; exit 1; }
timeout 300 node --no-warnings node_modules/wrangler/wrangler-dist/cli.js deploy 2>&1 | grep -vE "^\s*$" | tail -8
if [ "${1:-}" = "--secrets" ]; then
  tr -d '\r' < /c/Users/palss/Downloads/AuthKey_LSUKCX663J.p8 | npx wrangler secret put APNS_KEY > /dev/null && echo "APNS_KEY satt"
  TESTFIL=/c/Users/palss/.secrets/beaconbeat-test.txt
  [ -s "$TESTFIL" ] || node -e "process.stdout.write(require('crypto').randomBytes(24).toString('hex'))" > "$TESTFIL"
  tr -d '\r\n ' < "$TESTFIL" | npx wrangler secret put TEST_NYCKEL > /dev/null && echo "TEST_NYCKEL satt"
fi
echo "---"; curl -s https://beaconbeat.8bitcat.io/ || true; echo
