# Beacon Beat – överlämning

Den här filen är för nästa session som tar över spelet. Den beskriver hur läget ser ut och hur man gör de vanliga sakerna.

## Läget

| | |
|---|---|
| App | Beacon Beat, `io.eightbitcat.beaconbeat`, App Store-id 6846888541 (8bitcat) |
| Repo | `D:\GamesProjects\beacon-beat`, GitHub `8bitcat/beacon-beat` (main = GitHub Pages: webbversionen + self-update-paketen) |
| Ute i App Store | **1.2 (bygge 5)** + självuppdatering **1.2.1 «Stormuppdateringen»** (18 dec, från main: 31 av rapportens 34 förslag) |
| 1.3.1 | **Ute som självuppdatering** 18 dec 09:20: Sälskären med fem låtar (s7). |
| 1.3 | **Hos Apple** sedan 18 dec 08:42 (inskick f8785e4c, WAITING_FOR_REVIEW, AFTER_APPROVAL), bygge 6 (Carl INSTALLED): namnbytet enligt NAMNVAL, Allt i fyren ($19.99) och Lampglaspaketet ($0.99), Game Center-prestationerna Kronan och Guldlampan, nya skärmbilder. Skickas in AFTER_APPROVAL (se BESLUT.md 18 dec) |
| Server | `beaconbeat.8bitcat.io` (Cloudflare Worker + Durable Object): kompisar, dagens storm, push. `bash tools/server-deploy.sh`, test `node server/test.mjs` |

## 18 dec: rapportens 34 förslag

Allt ligger på main (VERSION 1.3.0). 1.3-bygget har samma app-skal som 1.2, så `node tools/slapp.mjs 1.3.x` från main når
både 1.2- och 1.3-appen. Nya köp med `vantaPris` syns i appen först när App Store ger pris. Veckans storm finns på
servern (vecka/vtips, «gick förbi»-push). Prov: `node tools/prov12.mjs ny|lang` (SPRAK=de m.fl.), `node tools/prov.mjs`.
Kvar: s7 Sälskären (fem nya låtar via GPU-kön) – se BESLUT.md.

## 16 dec 14:40: nya ljud (Carls ljudval)

19 nya låtar (hawaii → storm) och 12 nya effekter ligger på main och är ute som 1.1.1. Se BESLUT.md.
**1.2 bygge 5 (job-000170) byggs från main och får då de nya ljuden automatiskt.** Kör det, och sedan
`bash tools/skicka-12.sh` (1.1 är ute). Självuppdateringar till 1.1: `node tools/ota-fran.mjs 52e7c41 1.1.x "titel"
--plocka 5c97e93,b6a4a93,ad5efb8[,ny]`. Ta INTE slapp.mjs från main förrän 1.2 är ute (main har 1.2-koden).

## PAUSAT 15 dec 22:25 (tornet/Carl: flytt av mappen till C:)

Stoppat av mig: granskningsvakten för 1.1 (loop på `asc-app.mjs inskick` → `ut-granskning.log`) och
`jobb.mjs kor job-000170`. Inget inskick pågick. Nästa steg när sessionen väcks:

1. Kolla ASC-pausen `_lock/asc-paus.json` och håll 1 anrop var 3:e sekund.
2. `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs fortsätt job-000170`, sedan
   `… kor job-000170 --utan-heavy -- bash tools/bygg-kedja.sh 1.2` (från repot) → 1.2 bygge 5 VALID + Carl i TestFlight.
3. Starta granskningsvakten för 1.1 igen (inskick 44982a35, var 30:e minut).
4. När 1.1 är READY_FOR_SALE: `bash tools/skicka-12.sh` (kontrollerar först, kopplar senaste bygget, skickar 1.2 AFTER_APPROVAL).
5. Köpen lotsen/stormnatten står MISSING_METADATA i asc-korning.log (ingen granskningsbild) – kolla innan 1.2 skickas.
6. Efter godkännandet av 1.2: starta produktsidetestet (`asc/asc-ppo.mjs`), minst 14 dagar.

Opushat: commits efter `4d64d1e` (bara HANDOVER.md). Pushen 22:27 nekades eftersom gh stod på carlpalsson.
Byt till 8bitcat (`/byt-konto`) och kör `git push`.

## Kodlinjerna

- **1.0-linjen** = commit `9bd044d`. Självuppdateringar till 1.0-spelare byggs ALLTID med
  `node tools/ota-fran.mjs 9bd044d <1.0.x> "titel" --plocka ffcbdf3,af51750,5c97e93[,ny]`.
  Kommandot tar 1.0-koden, plockar rättningarna och lägger på main:s ljud och kartor.
  Ta inte `tools/slapp.mjs` för 1.0: main har köp som inte finns i 1.0.
- **main** = 1.1. Efter att 1.1 är ute byggs självuppdateringar för 1.1 från main med `tools/slapp.mjs` (version 1.1.x).
- **Rättningar som måste med i varje 1.0.x:**
  - `ffcbdf3`: delningen går via App Store-länken, och «Fler spel» hämtas från appar.8bitcat.io.
  - `af51750`: ingen ton på tysta slag.
  - `5c97e93`: ljudet laddas på iPhone. Capacitors iOS-filserver svarar på m4a/mp3/wav utan HTTP-status, så fetch
    ser status 0 och `ok = false`. Utan rättningen blir banorna tysta med bara klick. Webben svarar 200, så
    proven märker det inte: prova musiken på telefonen.

## Musiken: AI, i takt

- Låtarna görs med ACE-Step och ljudeffekterna med Stable Audio, i `D:\GamesProjects\ai-ljud`:
  - `bb_kedja.sh` gör allt via GPU-kön `_lock/KO.md`.
  - `gen_bb_musik.py` (prompter), `gen_bb_sfx.py`.
- Taktkollen `bb_takt.py`:
  - `lat <låt>` väljer en tagning med jämn takt.
  - `spel` är slutkollen: 90 % av kartans slag ska ligga på anslag.
- Välja och koda: `bb_valj.py auto`. Kartorna byggs från den UPPMÄTTA takten, och över 165 bpm halveras de.
- Tonkollen mäter varje ton i spelet mot musiken:
  `node tools/tonkoll.mjs && ../ai-ljud/venv-ace/Scripts/python.exe ../ai-ljud/bb_tonkoll.py ut/tonkoll.json`.
  Senast: 97–100 % av tonerna inom 35 ms.
- Ny låt: lägg till prompten i `gen_bb_musik.py`, kör kedjan och sedan `bb_valj.py auto`. Både TAKTKOLL och TONKOLL
  ska vara GODKÄND före släpp.

## Bygga och skicka in

- Bygge hemma via byggkön:
  `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs ny --ko bygg --session <namn> --jobb "Beacon Beat X" --tid "~25 min"`,
  sedan `… kor bygg:<nr> --utan-heavy -- bash tools/bygg-kedja.sh <version>`.
  Kedjan bygger i WSL, signerar, laddar upp, väntar på VALID och bjuder in Carl i TestFlight.
- App Store Connect:
  - `node asc/asc-app.mjs nyversion --version X`, `version`, `bygge`, `granskning`, `skicka` och `inskick` (läser läget).
  - `skicka` lägger nya köp och App Store-händelser i samma inskick.
- Game Center: `node asc/asc-gamecenter.mjs lage` och `koppla <version>`.
- Händelser: `asc/asc-event.mjs`. Köp: `asc/asc-iap.mjs`.

## Prover

- `node tools/fel.mjs` kollar konsolfel.
- `node tools/shot11.mjs sv` tar 1.1-skärmbilder till `shots/11/`.
- `node tools/dela-koll.mjs` provar delning och Fler spel.
- `node tools/kartkoll.mjs` kollar kartorna.

## Fällor vi gått i

- **CRLF i ios-linux/*.sh** stoppar WSL-bygget. `bygg-kedja.sh` rensar CR själv.
- **Ofullständig profil:** en signeringsprofil som är gjord innan en förmåga slogs på blir INVALID.
  `ios-linux/asc-xtool.mjs` slår på PUSH_NOTIFICATIONS, IN_APP_PURCHASE och GAME_CENTER och gör en ny profil.
- **GPU-kön:** musikkedjans RAM-tak `SANTA_MAX_GB=8`. Med 6 dödas ACE-Step när modellen laddas.
- **ASC-nyckeln delas** med andra sessioner. Svarar API:t 429, vänta 10 minuter.
- Beslut och resonemang står i `BESLUT.md`.
