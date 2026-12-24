# Beacon Beat – överlämning (23 dec 2026)

Den här filen är för nästa session som tar över spelet. Den beskriver läget och hur man gör de vanliga sakerna.

## Läget nu

| | |
|---|---|
| App | Beacon Beat, `io.eightbitcat.beaconbeat`, App Store-id 6846888541 (8bitcat). I App Store «Music Game: Rhythm & Beat Tap» / «Lighthouse songs in a storm» |
| Repo | `C:\GamesProjects\beacon-beat` (junction `D:\GamesProjects\beacon-beat`), GitHub `8bitcat/beacon-beat` (main = GitHub Pages: webben + självuppdateringarna) |
| Ute i App Store | **1.3 (bygge 6)**, godkänd, + självuppdatering **1.3.4** (23 dec: 1.3.3 all grafik omritad, 1.3.4 balansen) |
| Hos Apple | **1.4 (bygge 7)**, omritningen: ny appikon och nya skärmbilder på 15 språk. Inskick `32dc167f-b9d3-4ef8-8bdc-5ba9b0b90ecd`, WAITING_FOR_REVIEW 23 dec 12:14, AFTER_APPROVAL. Medan den granskas går ingen självuppdatering ut |
| Server | `beaconbeat.8bitcat.io` (Cloudflare Worker + Durable Object, version 0203c893): kompisar, dagens storm, veckans storm, push. `bash tools/server-deploy.sh`, test `node server/test.mjs` (58 OK) |

## Balansen 23 dec (grenen `balans`, släppt som 1.3.4)

- Klar i worktreen `C:\GamesProjects\_balans\beaconbeat`, bygger på 1.3.3 och släpps som 1.3.4. Se BESLUT.md «balansen».
- Siffrorna att ändra ligger i `js/data.js`: `BUILDINGS.cost`, `MAX_NIVA`, `UPP_FORE` (`UPP_FORE_NY` för nya spelare från 24 dec), `uppKost`, `FORSTA_LAST` och `MASTARE`.
- Mätningen: `node adaptrar/beaconbeat.mjs regular 1 --kopia beaconbeat-balans --dagar 30` i `C:\GamesProjects\balansagenten`.
- Appen 1.4 (bygge 7) innehåller spelversion 1.3.3 och hämtar därför 1.3.4 som vanligt.

## Omritningen 23 dec

- Före och efter: https://kingensdator.taildec823.ts.net/rapport/beacon-beat-omritning/
- All grafik ritas i kod. `js/form.js` är ritverktyget, `js/figurer.js` figurerna, `js/ikoner.js` ikonerna och `js/scen.js`
  himmel, hav, öar, hamn, fyr och däck. En bildpunkt är lika stor överallt: förstora aldrig en sprite.
- Granska: `node tools/omritning-bilder.mjs efter` (46 vyer), `node tools/matt.mjs` (andra skärmmått och tid per bild).
- Appikon: `node tools/ikon.mjs`. Game Center: `node tools/gamecenter-bilder.mjs`. Båda ritas i `tools/ikon.html`.
- **Bilderna i App Store byts med 1.4 (inskickad 23 dec).** Siffrorna för visningar och hämtningar före och efter det datum
  då 1.4 går ut går inte att jämföra rakt av.

## Väntar på

1. **Apple: granskningen av 1.4.** Tornet väcker när läget ändras. När 1.4 är READY_FOR_SALE:
   - **Byt Game Center-bilderna** (de nya ligger i `app/store/gamecenter/`) i ett eget inskick. De togs inte med i 1.4 för
     timkvotens skull. Läs `node asc/asc-app.mjs kvot --minst 1500` först.
   - **Produktsidetestet «Whale Fjord first»:** varianten i App Store Connect har de gamla bilderna. Ladda upp de nya
     (`app/store/ppo/en` och `sv`) med `asc/asc-ppo.mjs` innan det startas, minst 14 dagar.
2. **Avslås 1.4:** läs avslaget, rätta, bygg nästa bygge via byggkön och kör `bash tools/skicka-14.sh` igen.
3. **App Store-händelsen Norrskensveckan** (till 6 jan) har kvar sina gamla bilder. Rita om dem i `tools/event-bilder.mjs`
   innan nästa händelse.

## Öppna frågor

- Inga till Carl just nu.

## Bevis

- `BESLUT.md`, avsnittet «18 dec»: alla beslut, inskicks-id och sha256.
- Skärmbilder:
  - `shots/12/<språk>/`: proven för 1.2/1.3.
  - `shots/131/{sv,de,ar}/`: Sälskären.
  - `app/store/`: butiksbilderna.
- Taktkollen: `ai-ljud/bb_takt.py spel s5_…` → TAKTKOLL: GODKÄND. Loggar i `ai-ljud/ut-bb-musik-s5_*.log`.
- Pages: `https://8bitcat.github.io/beacon-beat/version.json` visar 1.3.3.

## Kodlinjerna

- **main** = 1.3-koden (VERSION 1.3.3). 1.3-bygget har samma app-skal som 1.2, eftersom inget har ändrats i
  `app/` sedan 5c97e93.
- Därför når `node tools/slapp.mjs 1.3.x "titel"` från main både 1.2- och 1.3-appen.
- `slapp` pushar till Pages. Det kräver gh på 8bitcat (`gh auth switch -u 8bitcat`, och sedan tillbaka till
  carlpalsson).
- 1.0-linjen (`9bd044d`): självuppdateringar till 1.0 görs bara med `tools/ota-fran.mjs`. Se git-historiken för
  rättningarna som måste med (ffcbdf3, af51750, 5c97e93).

## Musiken: AI, i takt

- Låtarna görs med ACE-Step i `D:\GamesProjects\ai-ljud`. Det är inget git-repo.
  - Prompterna står i `gen_bb_musik.py` (LATAR).
  - Kedjan är `bb_kedja.sh`. Kör den via jobbkön:
    `BB_UTAN_KO=1 node …/jobb/jobb.mjs kor gpu:<nr> -- bash /d/GamesProjects/ai-ljud/bb_kedja.sh`.
  - Färdiga låtar hoppas över.
- **Koda nya låtar med** `PYTHONIOENCODING=utf-8 venv-ace/Scripts/python.exe bb_valj.py banlatar <namn…>`.
  **Kör inte `bb_valj.py auto`:** den kodar om allt ljud och skriver över Carls handval (s1_lugna).
- Slutkoll: `bb_takt.py spel <namn…>` ska ge GODKÄND.
- Lägg in låten i `js/data.js` med den uppmätta takten, översätt namnet och stilen till 13 språk och kör
  `node tools/i18n-nycklar.mjs --koll`.

## Bygga och skicka in

- Bygg hemma via byggkön:
  `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs ny --ko bygg --session <namn> --jobb "Beacon Beat X" --tid "~25 min"`,
  sedan `… kor bygg:<nr> --utan-heavy -- bash tools/bygg-kedja.sh <version>`.
  - Kedjan bygger i WSL, signerar, laddar upp, väntar på VALID och bjuder in Carl i TestFlight.
- App Store Connect:
  - `node asc/asc-app.mjs nyversion|info|version|bygge|granskning|pris|bilder --om|skicka|inskick`.
  - `skicka` lägger nya köp och Game Center i samma inskick.
- Köp: `asc/asc-iap.mjs` (`pris <id> <usd> --usd`). Game Center: `asc/asc-gamecenter.mjs lage|skapa|bilder|koppla <version>`.
- Före inskick: `D:\GamesProjects\mobilfabriken\ios-linux\likhetskoll.py`. Över 30 % får inte skickas in.

## Prover

- `node tools/prov.mjs`, `node tools/fel.mjs` (bara AudioContext-varningen är väntad).
- `node tools/prov12.mjs ny|lang` (`SPRAK=de` m.fl.) och `node tools/prov131.mjs` (Sälskären).
- `node tools/storebilder.mjs` tar butiksbilderna.

## Fällor vi gått i

- **GPU-låset i jobbkön:**
  - `jobb.mjs kor` håller heavy.lock, och `santa_las.lock` väntade på samma lås för evigt.
  - Rättat 18 dec: ett lås med samma `jobb` som `JOBB_ID` räknas som vårt när `JOBB_HAR_HEAVY=1`. Den gamla filen
    ligger kvar som `santa_las.py.fore-jobblas-20261218`.
- **Porter som krockar** med andra sessioners provservrar. Proven tar nu en slumpad port.
- **CRLF i ios-linux/*.sh** stoppar WSL-bygget. `bygg-kedja.sh` rensar CR själv.
- **Musikkedjans RAM-tak** `SANTA_MAX_GB=8`. Med 6 dödas ACE-Step när modellen laddas.
- **ASC-nyckeln delas** med andra sessioner. Svarar API:t 429, vänta 10 minuter.
- Beslut och resonemang står i `BESLUT.md`.
