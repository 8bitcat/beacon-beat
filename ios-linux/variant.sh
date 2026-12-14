# Varianten för bygget i WSL (kopierat från mobilfabriken/ios-linux, 2026-12-13). Beacon Beat har bara en variant.
#   . ios-linux/variant.sh [beaconbeat]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-beaconbeat}
case "$VARIANT" in
  beaconbeat) APPNAMN=BeaconBeat; BUNDLE=io.eightbitcat.beaconbeat; APPID=6846888541; NAMN="Beacon Beat"; SCHEMA=beaconbeat ;;
  *) echo "okänd variant «$VARIANT» (beaconbeat)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
