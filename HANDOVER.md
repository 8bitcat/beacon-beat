# Beacon Beat – överlämning (18 dec 2026, 09:40)

Den här filen är för nästa session som tar över spelet. Den beskriver läget och hur man gör de vanliga sakerna.

## Läget nu

| | |
|---|---|
| App | Beacon Beat, `io.eightbitcat.beaconbeat`, App Store-id 6846888541 (8bitcat). Nytt namn i 1.3: «Music Game: Rhythm & Beat Tap» / «Lighthouse songs in a storm» |
| Repo | `C:\GamesProjects\beacon-beat` (junction `D:\GamesProjects\beacon-beat`), GitHub `8bitcat/beacon-beat` (main = GitHub Pages: webben + självuppdateringarna) |
| Ute i App Store | **1.2 (bygge 5)** + självuppdatering **1.3.2** (18 dec: Sälskären i 1.3.1, sedan tyst vid träff och texterna ovanför tummen) |
| Hos Apple | **1.3 (bygge 6)**, inskick `f8785e4c-ef6e-4228-a6af-b37b8760a614`, WAITING_FOR_REVIEW, AFTER_APPROVAL. Med i inskicket: köpen `allt` ($19.99) och `glaspaket` ($0.99), Game Center-prestationerna krona och guldlampa, skärmbilder på 15 språk. Carl har bygget installerat i TestFlight |
| Server | `beaconbeat.8bitcat.io` (Cloudflare Worker + Durable Object, version 0203c893): kompisar, dagens storm, veckans storm, push. `bash tools/server-deploy.sh`, test `node server/test.mjs` (58 OK) |
| Pågår | **Inget.** Inga bakgrundsskal, inga vakter, inga köjobb. GPU-jobbet job-000232 är klart |

## Klart 18 dec

- Apprapportens **34 av 34** förslag är byggda (`kontrolltorn/app/rapporter/beacon-beat/`, framsteg 34/34).
- Självuppdatering 1.2.1 (31 förslag) och 1.3.1 (Sälskären, s7) är ute.
  - Sälskären har fem låtar s5_*, alla godkända i TAKTKOLL.
  - Ön öppnas med 42 ★ eller Fyrmästarens pass.
  - Texterna finns på 15 språk.
- 1.3 byggd (job-000229) och inskickad. NAMNVAL är genomfört. Likhetskollen gav högst 29 %.

## Väntar på

1. **Apple: granskningen av 1.3.** Tornet väcker när läget ändras. När 1.3 är READY_FOR_SALE:
   - Kolla med `node asc/asc-app.mjs inskick`.
   - Starta produktsidetestet «Whale Fjord first» med `asc/asc-ppo.mjs`, minst 14 dagar. Det fick 409 när det låg i
     samma inskick som versionen, och App Store-läget säger att det ska startas efter 1.3.
   - Kolla i appen att köpen `allt`/`glaspaket` syns i butiken. De har `vantaPris` och syns först när App Store
     ger ett pris.
   - Ändra inte priset på `allt` ($19.99). Ett köp som är ute ändras bara med Carls ja.
2. **Avslås 1.3:** läs avslaget, rätta, bygg 1.3 bygge 7 via byggkön och skicka in igen (se «Bygga och skicka in»).

## Öppna frågor

- Inga till Carl just nu.
- Förslag till en egen session: andra låsverktyg kan hänga sig i jobbkön på samma sätt som `santa_las.py` gjorde, se
  «Fällor». Det gäller `santa_kor.py` acquire och `santa-rost*/las.py`.

## Bevis

- `BESLUT.md`, avsnittet «18 dec»: alla beslut, inskicks-id och sha256.
- Skärmbilder:
  - `shots/12/<språk>/`: proven för 1.2/1.3.
  - `shots/131/{sv,de,ar}/`: Sälskären.
  - `app/store/`: butiksbilderna.
- Taktkollen: `ai-ljud/bb_takt.py spel s5_…` → TAKTKOLL: GODKÄND. Loggar i `ai-ljud/ut-bb-musik-s5_*.log`.
- Pages: `https://8bitcat.github.io/beacon-beat/version.json` visar 1.3.1.

## Kodlinjerna

- **main** = 1.3-koden (VERSION 1.3.1). 1.3-bygget har samma app-skal som 1.2, eftersom inget har ändrats i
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
