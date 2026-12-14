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
