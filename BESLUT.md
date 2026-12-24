# Beslut (Carl frågas inte – rekommenderat val, en rad per beslut)

## 14 dec, natt
- 2026-12-14 Namnet «Beacon Beat» var ledigt och är reserverat i App Store Connect: bundle-id io.eightbitcat.beaconbeat, Apple ID 6846888541, App ID JLNMX66TD3. Codemagic-delen av ny-app.mjs kördes inte (vi bygger hemma). DSA satt (traderAppOverride = false).
- 2026-12-14 Förlaga för appskalet: Pebblepond Curl (samma konceptfabrik, den nyaste kopian av Quillmoor-skalet, redan byggd hemma). Kopierat: köp, notiser, statistik (stats8), betygsfråga, kompisserver, självuppdatering, hemmabygge (ios-linux) och ASC-verktyg. Spelet, menyerna och grafiken skrivs nytt.
- 2026-12-14 Motorn: konceptet nämner Santa Surfer för scrollande inmatning i takt. Santa Surfer är en löpare med fysik; för ett rytmspel behövs en notmotor som räknar tid från ljudklockan (AudioContext.currentTime), inte från bildrutorna. Den skrivs ny i js/rytm.js; idén med en scrollande bana och lanes tas från Santa Surfer.
- 2026-12-14 Beatkartorna: ny pipeline ai-ljud/bb_beat.py (librosa beat_track + onset) mäter takten och slagen i varje ACE-Step-låt, och spelet gör notbanan ur slagen med svårighet per låt (fler halvslag, hållnoter och svep på svårare låtar). Kartorna går att handjustera i data/kartor/<låt>.json.
- 2026-12-14 Musiken: 15 låtar (meny + 14 banlåtar) i fyra stilar enligt konceptet: Ö 1 Sillholmen sjömansvisor (4, gratis), Ö 2 Dimskär folkrock (4, låses upp med stjärnor eller Startpaket Lotsen), Ö 3 Stormnatten mörkare synth (6, låtpaketet eller stjärnor). Ö 4 Valfjärden syns i dimman som «kommer snart» (hör till passet).
- 2026-12-14 Röster: Orpheus-repliker för Grim hoppas över i 1.0, eftersom grafikkortskön är lång (rad 30). Grims repliker blir textbubblor; mistluren och fyrens klang bär stämningen.
- 2026-12-14 Ljudet: 25 ljud från Stable Audio (träffar i tre klangsteg, miss, mistlur, åska, skepp räddat, hav och storm som slingor m.m.), kön gpu:30 med kedjan ai-ljud/bb_kedja.sh.
- 2026-12-14 Köpens priser: närmaste Apple-nivå till konceptets kronor. Lotsen $1.49 = 19 kr (22 kr saknas, 19 ligger närmare än 29), Stormnatten $1.99 = 29 kr, Fyrmästarens pass $5.99 = 79 kr. Alla tre är engångsköp (passet förnyas inte, så det blir ett vanligt engångsköp och inte ett abonnemang).
- 2026-12-14 Kategori Games → Music, Casual. Åldersgräns 4+. Gratis, alla länder utom Kina.
- 2026-12-14 Kompisservern räknar dagens storm som poäng (fältet tips = poäng, ledtradar = försök) och sparar dagens bästa; push bara första gången per dag.
- 2026-12-14 Grims repliker visas som textbubblor; första låten är guiden (Grim + tips för tryck, håll, svep), sedan guiden i fem steg som kan hoppas över och öppnas från Inställningar → Så spelar du.
- 2026-12-14 Takttest (Inställningar → Takt) mäter ljud- och skärmfördröjning med tio tryck och sparar en förskjutning i ms; ± 5 ms finjusterar.
- 2026-12-14 Bygge 1 går till TestFlight utan AI-musik (ljudjobbet gpu:30 har ~15 jobb före sig i KO.md). Spelet faller då tillbaka på syntade takter. Inskicket väntar på musiken och görs med bygge 2, eftersom ett rytmspel utan musik riskerar avslag enligt 2.1.
- 2026-12-14 Kompisserverns kom tillbaka-push går på Durable Objectets larm var 20:e minut i stället för en cron: Cloudflare-kontot har nått gratisnivåns fem cron-triggers, och en uppgradering vore en ny kostnad.
- 2026-12-14 07:15 Kontrolltornet «Pusha alla»: inskicket väntar fortfarande på AI-musiken (gpu:30, ~12 jobb före i KO.md, ~8–10 h). Rekommenderat val: vänta på musiken. Ett avslag (2.1/2.3.1: rytmspel som beskrivs med 15 sjömanslåtar men bara piper) kostar mer tid än kön. Bygge 2 och inskick körs direkt när ljudkedjan är klar, utan att fråga.
- 2026-12-14 11:45 Appvakten (stilla 272 min): fortsatt väntan på AI-musiken enligt vaktens eget undantag (rytmspel utan musik). GPU-kön rör sig (Saturn-filmprovet kör, heavy.lock sedan 10:07); gpu:30 har ~12 jobb före sig.
- 2026-12-14 12:15 Appvakten igen: samma läge (gpu:30, 10 jobb före, Burger Tycoon kör). Väntorsaken står nu i konceptets fasText så att tornet ser den.
- 2026-12-14 13:10 Kontrolltornet «Pusha alla»: GPU-kön (gpu:30, ~10 jobb före) ska inte stoppa inskicket. Rekommenderat val: 1.0 skickas in med reservljud, AI-musik och AI-effekter som vår lokala AI redan gjort till andra 8bitcat-spel (tools/reservljud.py: havslåtarna från Survive the Sea till ön 1, folk/rock till ön 2, synth och episkt till Stormnatten, Santa Surfers race som svåraste). Varje låt har en riktig beatkarta (bb_beat.py). Spelets egna sjömansvisor och effekter (bb_kedja.sh) släpps som självuppdatering när de är gjorda.
- 2026-12-14 Butikstexten säger nu «varje ö har sin egen musik» i stället för specifika genrer, så att den stämmer både med reservmusiken och med de egna låtarna (2.3.1).
- 2026-12-14 1.0 (2) inskickad till App Review (inskick b3a0241f) med pass, lotsen och stormnatten, AFTER_APPROVAL.

## 2026-12-14 21:50 — Egen AI-musik som går i takt (Carl: «du måste skapa ai musik som allting går i beats med»)
- Taktkoll `ai-ljud/bb_takt.py` mäter varje tagning: tempot högst 4 % från promptens bpm, jämna slag (spridning ≤ 4 %), träff ≥ 4 och slag genom ≥ 85 % av låten. Kartan måste ha ≥ 90 % av slagen inom 25 ms från ett trumslag i den kodade filen.
- Reservmusiken i 1.0 (2) klarar inte kraven, bara Blixten gör det fullt ut. Andelen kartslag på trummorna: Klippan 60 %, Lugna vatten 79 %, Lotsen 80 %. Den ersätts av egen AI-musik som självuppdatering.
- `bb_kedja.sh`: 20 låtar (+ Valfjärden). Prompterna ber om fast tempo och trummor från första sekunden. Underkänns båda tagningarna görs tagning 3–6.
- `bb_valj.py` var en okopplad kopia från Pebblepond. Nu väljer den bästa takttagning, kodar hela låten (ingen slinga) och mäter kartan med bb_beat på filen spelet spelar. Provat i en skrapmapp på s3_blixt: den jämna tagningen valdes och den ojämna underkändes, och 98 % av kartans slag låg på trummorna.
- Efter kedjan: `bb_valj.py auto` → `bb_takt.py spel` (måste säga GODKÄND) → kartkoll → `tools/slapp.mjs` (självuppdatering).

## 2026-12-15 05:45 – musikkedjan: RAM-tak 8 GB och taktkravet mot prompten 25 %

- Kedjan stannade 05:27 på s3_svarta. santa_kor dödade ACE-Step fyra gånger när modellen laddades (6,2 GB RAM mot taket 6 GB).
  Alla andra kedjor kör `SANTA_MAX_GB=8`, och bb_kedja.sh gör nu likadant.
- 7 av 10 låtar hade ingen tagning «i takt» efter sex försök. Mätningarna visade att nästan alla tagningar har jämn
  takt (spridning 0,02–0,03, träff 5–10, täckning > 0,9), men i ett annat tempo än prompten. s2_kompass går till exempel
  stadigt i 120 bpm mot 126 i prompten, och librosa mäter tempot i steg (120,2 / 123,0 / 114,8).
  Spelet kräver bara jämn takt och en karta som följer musiken. Därför tillåter `bb_takt.py` nu 25 % avvikelse mot
  promptens bpm, i stället för 4 %.
- Slutkollen `bb_takt.py spel` är oförändrad: 90 % av kartans slag ska ligga på ett anslag, och musiken ska vara jämn.
- Med den nya regeln har alla 9 färdiga låtar minst en godkänd tagning (s2_mistlur 1/4, övriga 2–6). Inga fler
  GPU-tagningar behövs för dem.

## 2026-12-15 15:30 – 1.2: 15 språk och produktsidetest (Carl via tornet 14:00 «Bygg om och skicka in»)
- **E1–E6 räknas som gjorda i 1.1** (Valfjärden, lanterninen, djuren, köpen, Game Center, Norrskensveckan, Nytt-märket).
  Tornet godkände det; ingen värld 5 om inte Carl ber om den.
- **1.1 dras inte tillbaka.** 1.2 skapas i ASC först när 1.1 är ute (en ny version går inte att skapa under granskning).
- **Samma 15 språk som Jupiter Incident och Moon Dust:** en, sv, da, de, es, fr, id, it, nb, nl, pl, pt (pt-BR), tr, vi, ar (ar-SA).
- **Arabiska ritas med systemets typsnitt och görs om till 1-bitars pixlar** i stället för ett eget arabiskt pixeltypsnitt
  (sammanbundna former och läsriktningen sköts av webbläsaren). Skärmarna spegelvänds inte.
- **Texter som inte får plats kortas** (fit() i js/font.js) och listas av tools/sprakkoll.mjs; sex översättningar kortades
  för hand (t.ex. lunnefågeln: de «Lund», nl «Duiker», vi «Cổ Rụt»).
- **PPO-varianten «Whale Fjord first»:** sjökortet över Valfjärden och lanterninen först, mot standardsidans storm först.
  50 % av besökarna, en-US och sv. Skickas med 1.2 och startas när den är godkänd; minst 14 dagar.
- **Servernotiserna på 15 språk** driftsattes 16:05 (version e0727728, SERVERTEST GODKÄNT). `npx wrangler` hängde sig
  14:30–15:50 (D: överbelastad, många wrangler-processer); deploy-skriptet kör nu wrangler-dist/cli.js direkt med timeout.

## 2026-12-16 14:40 – Carls ljudval (ljudsidan 10:33): 19 nya låtar från hawaii till storm, 12 nya effekter, släppt som 1.1.1
- **Tempot stiger ö för ö (uppmätt):** Sillholmen 62–92 bpm (hawaii: ukulele, slack key, lap steel, vågor), Dimskär
  92–120, Stormnatten 92–152 (Åskans takt 152 är toppen), Valfjärden 70–120. Lugna vatten går nu i 62 bpm (Carl: «för
  snabb»). Svårigheten (data.js) följer tempot: Sillholmen 1,1,2,2 · Dimskär 2,2,3,3 · Stormnatten 3,3,2,4,5,3 ·
  Valfjärden 3,4,4,5,5. Låtkortet visar den uppmätta takten.
- **Kartorna följer pulsen man hör:** långsamma låtar och trioler tappade librosas puls. `bb_beat.py` har nu `--del 3`
  (Lugna vatten: rutnät 184,6, var tredje = 62 bpm), `--halvera` och `--tvinga`, och `bb_takt.py` mäter låtar under
  90 bpm också på dubbla pulsen. Där en 2/3-karta (Lotsens jakt, Gryning, Valsången) träffade musiken bättre än den
  uppmätta takten fick den stå kvar. Slutkoll 19/19 GODKÄND, TONKOLL GODKÄND (97–100 %).
- **Effekterna:** 3 tagningar per ljud, valda på mått och spektrogram. slag1–3 är en klang som stegras, och
  medelnivån är lyft från -21…-24 till -15 dB (`bb_valj.py` LYFT). Köpljudet har samma ljud men +10 dB («bra men för lågt»).
  Gamla tagningar och verktyg ligger i `ai-ljud/ut-bb/arkiv-15dec/`.
- **Släppt som självuppdatering 1.1.1 från 1.1-koden (52e7c41)** + 5c97e93 + ljudcommitarna, inte från main (main = 1.2
  med 15 språk, som inte är granskad). 1.1 (bygge 3) skickades in före iPhone-ljudrättningen, så 1.1.1 rättar
  den också. Pages visar 1.1.1, sha256 81ff3fa0… stämmer. Prov: ljudprov.mjs (ny), prov.mjs och fel.mjs gav status 0.
  `tools/spelprov.mjs` är en gammal kopia från ett annat spel (`currentMatch`) och fungerar inte.
- Ingen miljöslinga: spelet behåller musiken (rytmspel), och amb_hav/amb_storm rördes inte.

## 18 dec, natt
- 2026-12-18 Apprapporten (rules/rapport.md, fem flikar, 34 förslag med «Börja med detta») ligger på https://kingensdator.taildec823.ts.net/rapport/beacon-beat/ (källa och verktyg i kontrolltorn/app/rapporter/beacon-beat och _verktyg/beacon-beat). Största fynden: 67 % slutar under Grims pratbubblor och 6,4 s väntan på första bojen, 95 % i App Store öppnar aldrig sidan (namnbytet enligt NAMNVAL tas med nästa version), Startpaket Lotsen säljer Dimskär som spelaren redan har, och blixten är en grå ruta. Ingen kod ändrad. Prio: p1 mätning, u1+m1 första minuten, p3 namn, p2 erbjudandet.

## 18 dec, morgon – rapportens 34 förslag byggda
- 2026-12-18 Carl valde alla 34 förslag i tornet. Byggda på main i sex commitar (8bd5dc6 spelet, 9858fd5 menyerna, 7f282d3 veckans storm, a9c2f40 Game Center, db016ef 15 språk, f5d1aa6 butiken). Prov: prov12.mjs ny/lang (sv, en, de, vi, ar, pl), prov.mjs och fel.mjs utan fel.
- 1.2 (bygge 5) visade sig redan vara ute (READY_FOR_SALE). Därför: **självuppdatering 1.2.1** med allt som är JS (31 förslag), och **1.3** med nytt bygge för det som kräver App Store Connect (namnbytet p3, köpen p5, prestationerna s2).
- Rekommenderade val: passet har «Populärast» och Allt i fyren «Bäst värde» (rapporten sa «Bäst värde» på passet, men det stora köpet behöver märket mer). Lätt ger högst 2★ på låtens stjärnor. Rutorna veckas inte ihop för kalibrering, paus och guiden.
- Nya köp (Allt i fyren $19.99, Lampglaspaketet $0.99) visas i appen först när App Store ger pris (synligIButik), så 1.2.1 kunde gå ut före granskningen.
- Veckans storm: servern driftsatt 18 dec (Cloudflare-version 0203c893), bara nya kolumner och fält. server/test.mjs GODKÄNT 58/58 mot den riktiga servern.
- Namnbytet enligt NAMNVAL: «Music Game: Rhythm & Beat Tap» / «Lighthouse songs in a storm» på alla 15 språk (namnet var engelskt överallt). I spelet och på hemskärmen står det kvar «Beacon Beat», som är spelets namn och logga.
- Arabiska «Mästare» = خبير och vietnamesiska = Cao thủ (översättarens förslag betydde «herr» och «chef»). Översättningarna gjordes av tre agenter med spelets egna ordlistor, och i18n-koll och butikskoll är GODKÄNDA.
- **1.2.1 släppt 18 dec** som självuppdatering (Pages visar 1.2.1, sha256 ec087ce1… stämmer).
- 2026-12-18 08:05 Sälskären (s7) görs i GPU-kön (job-000232) och släpps som självuppdatering efter 1.3-inskicket, inte i 1.3 (appvakten: stanna inte för AI-ljud). 1.3 skickas in när skärmbilderna är uppladdade.
- 2026-12-18 08:08 likhetskoll.py (4.3(a)) mot 73 spelmappar: GODKÄND, högst 29 % (pebblepond-curl, kitebell-tower), bara delade filerna appupdate/rate/shop/vanner. Vakt var 5:e minut på Sälskären-jobbet.
- **2026-12-18 08:42 1.3 (bygge 6) inskickad till App Review**, inskick f8785e4c, AFTER_APPROVAL, med köpen Allt i fyren ($19.99) och Lampglaspaketet ($0.99). Game Center på versionen med Kronan och Guldlampan. Nya skärmbilder på 15 språk (45 satser COMPLETE). Produktsidetestet «Whale Fjord first» får inte ligga i samma inskick (409) och berörs inte.
- **2026-12-18 09:20 Sälskären (s7) släppt som självuppdatering 1.3.1** (6520443, paket sha256 455bd165…): fem låtar (Sälvalsen 96, Simtaget 126, Tidvatten 133, Klippdansen 133, Sälkungen 120 bpm), taktkollen GODKÄND (99–100 % av slagen på anslag). Ön öppnas med 42 ★ eller Fyrmästarens pass, med NY-märke för den som spelat förut. Texterna finns på 15 språk. Provet (sv/de/ar) gav inga fel. Ingen ändring i den inbyggda delen sedan bygge 5, så paketet passar både 1.2 och 1.3.
- 2026-12-18 GPU-jobbet hängde sig: jobbet höll heavy.lock, och låtskriptet (santa_las.lock) väntade på samma lås. Rättat i `ai-ljud/santa_las.py`: ett lås med samma `jobb` som `JOBB_ID` räknas som vårt när `JOBB_HAR_HEAVY=1` (kopia av det gamla i `santa_las.py.fore-jobblas-20261218`). `bb_valj.py auto` kodar om allt ljud (även Carls handval s1_lugna), så det återställdes med git. Nya låtar kodas med `bb_valj.py banlatar <namn…>`.
- **2026-12-18 Carls speltest: tyst vid träff, texterna ovanför tummen → självuppdatering 1.3.2** (5fabc78, sha256 618978a6…). Klicket vid varje träff (slag1–3, hållet) är borttaget eftersom det hamnade bredvid musiken. Träffen syns med ljus och ringar. Missljudet och «10 I RAD»-ljudet ligger kvar. PERFEKT (ropeY−38), svep-tipset (−50), combon (−66, vänster) och combofesten (−112) står nu ovanför repet i stället för under det, där tummen är.

## 23 dec – omritningen (OMRITNING.md, Opus 5.6)

- **All grafik omritad och släppt som självuppdatering 1.3.3** (81ebcc0, sha256 d3c43367…, kontrollerad på Pages). Stilen är spelets egen: stormnatt med rödvit fyr, papper, rep och mässing. Ny är detaljnivån: ramper med fem toner, ljus uppifrån vänster och en enda bildpunktsstorlek. Före och efter: https://kingensdator.taildec823.ts.net/rapport/beacon-beat-omritning/
- Prover: prov, fel, prov12 (ny, lang), prov131, utan nät, delning, i18n och språkkollen på 15 språk utan fel. 60 bilder i sekunden på iPhone SE-, Pro Max- och iPad-mått på den här datorn, inget fel i Safaris motor (WebKit). Inte provat på en riktig telefon. Likhetskollen: högst 16 % mot något annat spel.
- Rekommenderade val: fyrarna har olika färg per ö (grön, svart, blå, gul). Fyrmästarens pass heter «Pass maître du phare» på franska, eftersom det gamla namnet inte fick plats. Knappar vars text inte får plats bredvid ikonen visar bara texten.
- Appikonen och App Store-bilderna visade den gamla grafiken: 1.4 byggs och skickas in direkt, AFTER_APPROVAL. Game Center-bilderna byts efter godkännandet (timkvoten).
- **2026-12-23 12:14 1.4 (bygge 7) inskickad till App Review**, inskick 32dc167f-b9d3-4ef8-8bdc-5ba9b0b90ecd, AFTER_APPROVAL. Ny appikon och 270 nya skärmbilder på 15 språk (alla COMPLETE). Bygget är IN_BETA_TESTING och Carl står som INSTALLED. Uppladdningen tog fyra timmar, eftersom många spel delade på timkvoten. Ett omförsök efter inskicket lämnade ett tomt utkast (1b2903cb), som gör ingen skada: `skicka` använder det nästa gång.


## 23 dec – balansen (balansrundan, ska ut som 1.3.4)

- **Problemet (mätt på 1.3.3, vanlig spelare 20 min om dagen):** alla låtar spelade dag 7, hamnen klar dag 9, sedan inget nytt. 24 min mellan köpen och 29 000 last oanvänd dag 24.
- **Hamnen byggs ut:** varje byggnad har tio nivåer (126 utbyggnader, 130–600 last styck). Varje ger 1 % mer last per låt. Från krogen och framåt kommer utbyggnader mellan byggnaderna (`UPP_FORE`). De sju dyraste byggnaderna kostar mindre (700–1 200 i stället för 780–3 200).
- **Fyrmästarnivån öppnas en låt i taget** mot räddade skepp (150, sedan 90 till per låt), i låtarnas ordning. SPELA föreslår den när den är ny. Räddade skepp valdes i stället för stjärnor, eftersom även en svag spelare alltid kommer vidare. Passet och öpaketen öppnar den direkt.
- **Gamla sparfiler** (saknar `ny`) behåller Fyrmästaren öppen på allt och bygger klart hamnen utan utbyggnader emellan.
- **Sviten släcks aldrig.** En missad natt tar inte bort något. Ett frysskydd räknar natten som tänd. Notisen hotar inte längre med att lampan slocknar.
- **Bort:** nedräkningen på erbjudandet (köpet ligger kvar till samma pris) och «Populärast» på passet. «Bäst värde» på Allt i fyren är kvar.
- Mätt efter: nytt 14 av 14 dagar, sista låten på Fyrmästaren dag 21, hamnen klar dag 22–23, 4 min mellan köpen. Med passet från dag 1 är hamnen klar dag 14 (1,6 gånger fortare).
- Prov: `node tools/prov134.mjs ny|vyer|mastare|spar <mapp>`. Översättningarna på 13 språk är gjorda av Claude och inte lästa av någon som har språket som modersmål.

## 24 dec: första belöningen och första utbyggnaden kommer tidigare

- **Första räddade skeppet i guiden ger 10 last direkt** (`FORSTA_LAST`, `forstaLasten` i js/state.js, visas över skeppet i js/spel.js). De dras av från låtens last, så summan är densamma. Första belöningen: 49 s → 21 s (mål 30 s).
- **Första utbyggnaden kommer direkt efter bryggan och kostar 60** (förut 130, `uppKost` och `UPP_FORE_NY` i js/data.js). Första uppgraderingen: 17,1 min → 3,1 min (mål 5 min).
- Båda gäller den som börjar från och med nu (`ny: 2`). Den som började tidigare behåller sin ordning i hamnen. Det lägre priset gäller alla.
- Balanskravet: «I BALANS: Music Game: Rhythm & Beat Tap – 12 av 19 mål klaras (mätt 2026-12-24 00:41 UTC)». Sju mål passar inte spelet.
