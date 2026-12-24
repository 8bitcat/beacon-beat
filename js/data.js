// Speldata: öarna och låtarna på sjökortet, hamnens byggnader, Grims repliker och «Fler spel».
// All text är par [engelska, svenska].

// Låtarna görs av ACE-Step (ai-ljud/gen_bb_musik.py), beatkartorna av ai-ljud/bb_beat.py (data/kartor/<id>.json).
// halv/gap/halvTakt = mellannivå för en låt (m3, 18 dec: Kompassrosen 2,74 → 2,04 bojar/s, Lotsens jakt 2,36 → 2,19).
// bpm = kartans uppmätta takt (visas på låtkortet; reserv om kartan saknas). Tempo och svårighet stiger ö för ö (Carl 16 dec), meter = slag per takt, diff 1–5, ships = skepp att lotsa in.
export const ISLANDS = [
  { id: 'sill', name: ['Herring Holm', 'Sillholmen'], need: 0, pack: null, sea: 0.35,
    about: ['Grim\'s home island. Sea shanties, a red and white lighthouse and the harbour you will build.', 'Grims hemö. Sjömansvisor, en röd och vit fyr och hamnen som du bygger upp.'],
    songs: [
      { id: 's1_lugna', name: ['Calm Waters', 'Lugna vatten'], style: ['sea shanty', 'sjömansvisa'], bpm: 62, meter: 4, diff: 1, ships: 6 },
      { id: 's1_sill', name: ['The Herring Song', 'Sillvisan'], style: ['sea shanty', 'sjömansvisa'], bpm: 91, meter: 4, diff: 1, ships: 8 },
      { id: 's1_nordan', name: ['North Wind', 'Nordanvind'], style: ['nordic folk', 'nordisk folkmusik'], bpm: 91, meter: 4, diff: 2, ships: 8 },
      { id: 's1_vals', name: ['Storm Waltz', 'Stormvalsen'], style: ['sea waltz', 'sjövals'], bpm: 92, meter: 3, diff: 2, ships: 10 },
    ] },
  { id: 'dim', name: ['Mist Skerry', 'Dimskär'], need: 6, pack: 'lotsen', sea: 0.5,
    about: ['A skerry wrapped in fog. Folk rock, foghorns and ships that cannot see the rocks.', 'Ett skär insvept i dimma. Folkrock, mistlurar och skepp som inte ser klipporna.'],
    songs: [
      { id: 's2_dimljus', name: ['Fog Lights', 'Dimljus'], style: ['folk rock', 'folkrock'], bpm: 92, meter: 4, diff: 2, ships: 8 },
      { id: 's2_mistlur', name: ['The Foghorn', 'Mistluren'], style: ['folk rock', 'folkrock'], bpm: 115, meter: 4, diff: 2, ships: 10 },
      { id: 's2_kompass', name: ['Compass Rose', 'Kompassrosen'], style: ['celtic rock', 'keltisk rock'], bpm: 120, meter: 4, diff: 3, ships: 10, halv: 0.7, gap: 0.24, halvTakt: 2 },
      { id: 's2_lotsen', name: ['The Pilot\'s Chase', 'Lotsens jakt'], style: ['folk rock reel', 'folkrock'], bpm: 94, meter: 4, diff: 3, ships: 12, halv: 0.95 },
    ] },
  { id: 'storm', name: ['Storm Night', 'Stormnatten'], need: 16, pack: 'stormnatten', sea: 0.85,
    about: ['Far out where the storm never sleeps. Darker synth songs, thunder and black waves.', 'Långt ut där stormen aldrig sover. Mörkare synthlåtar, åska och svarta vågor.'],
    songs: [
      { id: 's3_blixt', name: ['Lightning', 'Blixtljus'], style: ['dark synth', 'mörk synth'], bpm: 123, meter: 4, diff: 3, ships: 10 },
      { id: 's3_svarta', name: ['Black Waves', 'Svarta vågor'], style: ['darkwave', 'darkwave'], bpm: 123, meter: 4, diff: 3, ships: 10 },
      { id: 's3_ogat', name: ['Eye of the Storm', 'Stormens öga'], style: ['calm synth', 'lugn synth'], bpm: 115, meter: 4, diff: 2, ships: 8 },
      { id: 's3_klippan', name: ['The Reef', 'Klippan'], style: ['electro folk', 'elektrofolk'], bpm: 136, meter: 4, diff: 4, ships: 12 },
      { id: 's3_aska', name: ['Thunderbeat', 'Åskans takt'], style: ['storm synth rock', 'stormsynthrock'], bpm: 152, meter: 4, diff: 5, ships: 12 },
      { id: 's3_gryning', name: ['Dawn', 'Gryning'], style: ['dawn synth', 'gryningssynth'], bpm: 92, meter: 4, diff: 3, ships: 10 },
    ] },
  // 1.1: Valfjärden, den första utbyggnaden (E1). Svårare än Stormnatten, med valar och norrsken.
  { id: 'val', name: ['Whale Fjord', 'Valfjärden'], need: 28, pack: 'valfjarden', sea: 0.55, nytt: '1.1',
    about: ['A deep fjord under the northern lights. Whales sing below the ice, and the songs are the hardest yet.', 'En djup fjord under norrskenet. Valar sjunger under isen, och låtarna är de svåraste hittills.'],
    songs: [
      { id: 's4_valsang', name: ['Whale Song', 'Valsången'], style: ['nordic folk', 'nordisk folkmusik'], bpm: 70, meter: 4, diff: 3, ships: 10 },
      { id: 's4_norrsken', name: ['Northern Lights', 'Norrsken'], style: ['aurora synth', 'norrskenssynth'], bpm: 76, meter: 4, diff: 4, ships: 10 },
      { id: 's4_isflak', name: ['Ice Floes', 'Isflak'], style: ['folk rock', 'folkrock'], bpm: 115, meter: 4, diff: 4, ships: 12 },
      { id: 's4_djupet', name: ['The Deep', 'Djupet'], style: ['epic folk', 'episk folk'], bpm: 120, meter: 4, diff: 5, ships: 12 },
      { id: 's4_fjordkung', name: ['King of the Fjord', 'Fjordkungen'], style: ['viking march', 'vikingamarsch'], bpm: 120, meter: 4, diff: 5, ships: 14 },
    ] },
  // 1.3.1: Sälskären (s7), andra utbyggnaden. Glada sjömanslåtar, sälar på klipporna i kvällssol. Öppnas med
  // stjärnor eller Fyrmästarens pass (som sedan 1.0 lovar varje ny ö).
  { id: 'sal', name: ['Seal Rocks', 'Sälskären'], need: 42, pack: 'pass', sea: 0.4, nytt: '1.3.1',
    about: ['Sunny skerries full of seals. Happy sea songs, and the seals clap for every ship that makes it home.', 'Soliga skär fulla av sälar. Glada sjömanslåtar, och sälarna klappar för varje skepp som kommer hem.'],
    songs: [
      { id: 's5_salvals', name: ['Seal Waltz', 'Sälvalsen'], style: ['calypso shanty', 'calypsoshanty'], bpm: 95.7, meter: 4, diff: 4, ships: 12 },
      { id: 's5_simtag', name: ['Swim Race', 'Simtaget'], style: ['sea reel', 'havsreel'], bpm: 126.05, meter: 4, diff: 5, ships: 12 },
      { id: 's5_tidvatten', name: ['Tide', 'Tidvatten'], style: ['island ska', 'ö-ska'], bpm: 132.51, meter: 4, diff: 5, ships: 12 },
      { id: 's5_klippdans', name: ['Rock Dance', 'Klippdansen'], style: ['brass funk', 'mässingsfunk'], bpm: 132.51, meter: 4, diff: 5, ships: 14 },
      { id: 's5_salkungen', name: ['The Seal King', 'Sälkungen'], style: ['sea anthem', 'havshymn'], bpm: 120.19, meter: 4, diff: 5, ships: 14 },
    ] },
];
export const SONGS = ISLANDS.flatMap((is, ii) => is.songs.map((s, k) => ({ ...s, island: is.id, ii, k })));
export const songById = (id) => SONGS.find((s) => s.id === id);

// Hamnen på Sillholmen: byggs med last från räddade skepp, en byggnad i taget (cost = last för just den)
export const BUILDINGS = [
  { id: 'brygga', name: ['Pier', 'Brygga'], cost: 40, about: ['Somewhere to tie up the first boats.', 'Någonstans att förtöja de första båtarna.'] },
  { id: 'bod', name: ['Fishing Shed', 'Sjöbod'], cost: 90, about: ['Nets, oars and the smell of herring.', 'Nät, åror och doften av sill.'] },
  { id: 'lager', name: ['Warehouse', 'Lager'], cost: 160, about: ['Room for all the cargo you save.', 'Plats för all last du räddar.'] },
  { id: 'stuga', name: ['Cottage', 'Stuga'], cost: 240, about: ['The first family moves to the island.', 'Den första familjen flyttar till ön.'] },
  { id: 'rokeri', name: ['Smokehouse', 'Rökeri'], cost: 340, about: ['Smoked herring, famous all along the coast.', 'Rökt sill, känd längs hela kusten.'] },
  { id: 'krog', name: ['Harbour Inn', 'Hamnkrogen'], cost: 460, about: ['Sailors sing your songs here at night.', 'Här sjunger sjömännen dina låtar om kvällarna.'] },
  { id: 'varv', name: ['Boatyard', 'Båtvarv'], cost: 600, about: ['New boats for the fishermen.', 'Nya båtar åt fiskarna.'] },
  { id: 'marknad', name: ['Market', 'Marknad'], cost: 700, about: ['Traders come from every island.', 'Handlare kommer från alla öar.'] },
  { id: 'kapell', name: ['Chapel', 'Kapell'], cost: 780, about: ['A white chapel with a bell for foggy days.', 'Ett vitt kapell med en klocka för dimmiga dagar.'] },
  { id: 'fyrgard', name: ['Keeper\'s House', 'Fyrvaktargården'], cost: 860, about: ['A proper home for Grim, and for you.', 'Ett riktigt hem åt Grim, och åt dig.'] },
  // 1.1 (E2): fyra byggnader till, dyrare, för den som har spelat ut ön
  { id: 'utkik', name: ['Whale Lookout', 'Valutkiken'], cost: 940, nytt: '1.1', about: ['A tall tower to spot whales in the fjord.', 'Ett högt torn att spana efter valar i fjorden från.'] },
  { id: 'isbod', name: ['Ice House', 'Isboden'], cost: 1020, nytt: '1.1', about: ['Ice from the fjord keeps the herring fresh all summer.', 'Is från fjorden håller sillen färsk hela sommaren.'] },
  { id: 'raddning', name: ['Rescue Station', 'Sjöräddningen'], cost: 1100, nytt: '1.1', about: ['A fast boat ready for every storm.', 'En snabb båt redo för varje storm.'] },
  { id: 'museum', name: ['Lighthouse Museum', 'Fyrmuseet'], cost: 1200, nytt: '1.1', about: ['Old lamps, charts and Grim\'s stories, for every visitor.', 'Gamla lampor, sjökort och Grims historier, för varje besökare.'] },
];

// Balansen (23 dec): varje byggnad kan byggas ut till nivå 10. Bara ett steg i taget erbjuds: nästa byggnad, eller en
// utbyggnad av den lägsta byggnaden. UPP_FORE[i] = så många utbyggnader ska vara gjorda innan byggnad i kommer (de första
// fem byggnaderna följer på varandra som förut). Priset växer med antalet gjorda utbyggnader. Varje ger 1 % mer last per låt.
export const MAX_NIVA = 10;
export const UPP_FORE = [0, 0, 0, 0, 0, 2, 4, 7, 11, 16, 22, 29, 37, 46];
// Den som börjar från 1.3.6 (ny = 2) får sin första utbyggnad direkt efter bryggan. Den kostar 60, för alla.
export const UPP_FORE_NY = [0, 1, 1, 1, 1, 2, 4, 7, 11, 16, 22, 29, 37, 46];
export const uppKost = (n) => (n < 1 ? 60 : Math.round((130 + n * 3.8) / 10) * 10);
// Det första räddade skeppet i guiden ger 10 last direkt. De räknas av från låtens last, så summan är densamma.
export const FORSTA_LAST = 10;
// Fyrmästarnivån öppnas en låt i taget, i låtarnas ordning, när spelaren har räddat så här många skepp sammanlagt.
export const MASTARE = { forst: 150, steg: 90 };

// 1.1 (E3): fyrens lampglas, en samling. Glaset färgar ljuskäglan. Hela samlingen ger norrskensljuset + last.
// how: vad som ger glaset (kollas i samling.js)
export const GLAS = [
  { id: 'guld', name: ['Gold glass', 'Guldglaset'], col: ['#ffd23f', '#fff3b0'], how: ['From the start.', 'Från början.'] },
  { id: 'rubin', name: ['Ruby glass', 'Rubinglaset'], col: ['#ff5a66', '#ffc2c6'], how: ['Play every song on Herring Holm.', 'Spela alla låtar på Sillholmen.'] },
  { id: 'smaragd', name: ['Emerald glass', 'Smaragdglaset'], col: ['#6fe07a', '#d4ffd0'], how: ['Play every song on Mist Skerry.', 'Spela alla låtar på Dimskär.'] },
  { id: 'safir', name: ['Sapphire glass', 'Safirglaset'], col: ['#5ab4ff', '#d2ecff'], how: ['Play every song on Storm Night.', 'Spela alla låtar i Stormnatten.'] },
  { id: 'ametist', name: ['Amethyst glass', 'Ametistglaset'], col: ['#b98cff', '#ecdcff'], how: ['Play every song in Whale Fjord.', 'Spela alla låtar i Valfjärden.'] },
  { id: 'parla', name: ['Pearl glass', 'Pärlglaset'], col: ['#f4f1ff', '#ffffff'], how: ['Sail into 7 daily storms, or finish the Northern Lights Week.', 'Segla in i 7 dagliga stormar, eller klara Norrskensveckan.'] },
];
export const NORRSKEN = { id: 'norrsken', name: ['Northern lights beam', 'Norrskensljuset'] };
export const SAMLING_LAST = 300;

// 1.1 (E2): djuren vid fyren. Ett i taget sitter på galleriet när du spelar.
export const DJUR = [
  { id: 'mas', name: ['Gull', 'Måsen'], how: ['Collect 10 stars.', 'Samla 10 stjärnor.'], about: ['Steals herring, but always comes back.', 'Snor sill, men kommer alltid tillbaka.'] },
  { id: 'katt', name: ['Ship\'s cat', 'Skeppskatten'], how: ['Build the Cottage.', 'Bygg Stugan.'], about: ['Keeps the mice away from the cargo.', 'Håller mössen borta från lasten.'] },
  { id: 'sal', name: ['Seal', 'Sälen'], how: ['Play every song on Mist Skerry.', 'Spela alla låtar på Dimskär.'], about: ['Sleeps on the rock below the lighthouse.', 'Sover på klippan under fyren.'] },
  { id: 'lunne', name: ['Puffin', 'Lunnefågeln'], how: ['Keep the lamp lit for 7 nights.', 'Håll lampan tänd i 7 nätter.'], about: ['Small, proud and very orange.', 'Liten, stolt och väldigt orange.'] },
  { id: 'val', name: ['Whale', 'Valen'], how: ['Get a star on every song in Whale Fjord.', 'Ta en stjärna på varje låt i Valfjärden.'], about: ['Sings along when the beam sweeps the fjord.', 'Sjunger med när ljuset sveper över fjorden.'] },
];

// 1.1 (E5): händelsen som lanserar utbyggnaden. Dagens uppdrag ger last, tre klarade dagar ger Pärlglaset.
export const EVENT = {
  id: 'norrsken26', start: '2026-12-20', end: '2027-01-06', mal: 20, last: 100, dagar: 3,
  name: ['Northern Lights Week', 'Norrskensveckan'],
  about: ['The aurora is out over the fjord. Save {0} ships a day for {1} cargo. Three days give the Pearl glass.', 'Norrskenet lyser över fjorden. Rädda {0} skepp om dagen för {1} last. Tre dagar ger Pärlglaset.'],
};
export const CARGO_PER_SHIP = 10;

// Grims repliker (textbubblor). Grim är gammal, vänlig och lite tvär.
export const GRIM = {
  intro: [
    [['There you are, apprentice! A storm is rolling in and the ships can\'t see a thing.', 'Där är du, lärling! En storm drar in och skeppen ser inte ett dugg.']],
    [['When a buoy on the rope reaches the lifebuoy, tap. Every tap in time flashes the light.', 'När en boj på repet når livbojen, tryck. Varje tryck i takt blinkar ljuset.']],
  ],
  good: [['Steady hands, apprentice!', 'Stadiga händer, lärling!'], ['That\'s how a lighthouse sings!', 'Så sjunger en fyr!'], ['Ha! The herring boats are home!', 'Ha! Sillbåtarna är hemma!'], ['Not bad. Not bad at all.', 'Inte illa. Inte illa alls.']],
  ok: [['A few drifted, but most are safe.', 'Några drev iväg, men de flesta är i säkerhet.'], ['Keep the beat and the ships will follow.', 'Håll takten så följer skeppen.']],
  bad: [['The storm won this one. Again, lad!', 'Stormen vann den här. En gång till!'], ['Listen to the drum, not the waves.', 'Lyssna på trumman, inte på vågorna.']],
  // 1.2 (m5): alla skepp i hamn men inte tre stjärnor. {0} = antal skepp.
  alla: [['All {0} in harbour! Hit more buoys for more stars.', 'Alla {0} i hamn! Träffa fler bojar för fler stjärnor.'], ['Every ship is home, apprentice. Now polish your timing.', 'Varje skepp är hemma, lärling. Nu finslipar vi takten.']],
};

// 1.2 (s8): Grims berättelse när en ö är klar. Fyren där tänds.
export const STORY = {
  sill: ['My father kept this light, and his father before him. When the herring left, the harbour went quiet. You brought the ships back, apprentice. The light on Herring Holm burns for you now.', 'Min far skötte den här fyren, och hans far före honom. När sillen försvann blev hamnen tyst. Du har fått skeppen att komma tillbaka, lärling. Nu lyser fyren på Sillholmen för dig.'],
  dim: ['On Mist Skerry the fog never lifts, so the old keeper used a foghorn instead of a lamp. Ships listened for the beat. You kept that beat. The skerry has its light again.', 'På Dimskär lättar dimman aldrig, så den gamla fyrvaktaren använde en mistlur i stället för en lampa. Skeppen lyssnade efter takten. Du höll den takten. Nu har skäret sin fyr igen.'],
  storm: ['Storm Night was where I lost my first ship, forty winters ago. I never sailed out there again. You did, every night, and every ship came home. Thank you, apprentice.', 'I Stormnatten förlorade jag mitt första skepp, för fyrtio vintrar sedan. Jag seglade aldrig dit igen. Det gjorde du, natt efter natt, och skeppen kom hem. Tack, lärling.'],
  sal: ['The seals were here long before the lighthouse. My grandmother said they clap for every ship that makes it home. Hear that, apprentice? Every rock is clapping for you.', 'Sälarna fanns här långt före fyren. Min farmor sa att de klappar för varje skepp som kommer hem. Hör du, lärling? Varenda klippa klappar för dig.'],
  val: ['The whales have always sung under the fjord ice. The old keepers said the light only burns when someone sings back. Listen, they are answering your songs.', 'Valarna har alltid sjungit under fjordens is. De gamla fyrvaktarna sa att ljuset bara brinner när någon sjunger tillbaka. Lyssna, de svarar på dina låtar.'],
};

// smeknamn till kompislistan (ingen textinmatning)
export const NICK_A = ['Salty', 'Brave', 'Misty', 'Stormy', 'Jolly', 'Quiet', 'Lucky', 'Swift', 'Sleepy', 'Merry', 'Steady', 'Bright', 'Foggy', 'Rusty', 'Sunny', 'Wise'];
export const NICK_B = ['Keeper', 'Gull', 'Herring', 'Skipper', 'Lantern', 'Buoy', 'Sailor', 'Pilot', 'Puffin', 'Anchor', 'Oar', 'Seal', 'Mariner', 'Beacon', 'Wave', 'Compass'];

// «Fler spel från 8bitcat» – bara RESERV utan nät; listan kommer från appar.8bitcat.io/flerspel (screens.js M.more).
// Bara spel (inga verktyg), ikonerna i img/more/<id>.jpg. Appen själv visas aldrig.
export const MORE = [
  { id: '6818844405', sv: 'Pixelcity: Familj & husdjur', en: 'Pixelcity: Life Sim' },
  { id: '6844266864', sv: 'Add & Conquer', en: 'Add & Conquer' },
  { id: '6845627013', sv: 'Kurvkungen', en: 'Kurvkungen' },
  { id: '6845551031', sv: 'Survive the Sea', en: 'Survive the Sea' },
  { id: '6843474604', sv: 'Moon Dust Inc', en: 'Moon Dust Inc' },
  { id: '6843512242', sv: 'Last Fire: Survive the Night', en: 'Last Fire: Survive the Night' },
  { id: '6839119728', sv: 'Mobilfabriken: Tycoon', en: 'Smartphone Empire: Tycoon' },
  { id: '6840295031', sv: 'Imperium: Lagar & Nationer', en: 'Imperium: Laws & Nations' },
  { id: '6843678986', sv: '2011 Jupiter Incident Lite', en: '2011 Jupiter Incident Lite' },
];
