// Speldata: öarna och låtarna på sjökortet, hamnens byggnader, Grims repliker och «Fler spel».
// All text är par [engelska, svenska].

// Låtarna görs av ACE-Step (ai-ljud/gen_bb_musik.py), beatkartorna av ai-ljud/bb_beat.py (data/kartor/<id>.json).
// bpm = takten i prompten (reserv om kartan saknas), meter = slag per takt, diff 1–5, ships = skepp att lotsa in.
export const ISLANDS = [
  { id: 'sill', name: ['Herring Holm', 'Sillholmen'], need: 0, pack: null, sea: 0.35,
    about: ['Grim\'s home island. Sea shanties, a red and white lighthouse and the harbour you will build.', 'Grims hemö. Sjömansvisor, en röd och vit fyr och hamnen som du bygger upp.'],
    songs: [
      { id: 's1_lugna', name: ['Calm Waters', 'Lugna vatten'], style: ['sea shanty', 'sjömansvisa'], bpm: 92, meter: 4, diff: 1, ships: 6 },
      { id: 's1_sill', name: ['The Herring Song', 'Sillvisan'], style: ['sea shanty', 'sjömansvisa'], bpm: 104, meter: 4, diff: 2, ships: 8 },
      { id: 's1_nordan', name: ['North Wind', 'Nordanvind'], style: ['nordic folk', 'nordisk folkmusik'], bpm: 112, meter: 4, diff: 2, ships: 8 },
      { id: 's1_vals', name: ['Storm Waltz', 'Stormvalsen'], style: ['sea waltz', 'sjövals'], bpm: 138, meter: 3, diff: 3, ships: 10 },
    ] },
  { id: 'dim', name: ['Mist Skerry', 'Dimskär'], need: 6, pack: 'lotsen', sea: 0.5,
    about: ['A skerry wrapped in fog. Folk rock, foghorns and ships that cannot see the rocks.', 'Ett skär insvept i dimma. Folkrock, mistlurar och skepp som inte ser klipporna.'],
    songs: [
      { id: 's2_dimljus', name: ['Fog Lights', 'Dimljus'], style: ['folk rock', 'folkrock'], bpm: 110, meter: 4, diff: 2, ships: 8 },
      { id: 's2_mistlur', name: ['The Foghorn', 'Mistluren'], style: ['folk rock', 'folkrock'], bpm: 120, meter: 4, diff: 3, ships: 10 },
      { id: 's2_kompass', name: ['Compass Rose', 'Kompassrosen'], style: ['celtic rock', 'keltisk rock'], bpm: 126, meter: 4, diff: 3, ships: 10 },
      { id: 's2_lotsen', name: ['The Pilot\'s Chase', 'Lotsens jakt'], style: ['folk rock reel', 'folkrock'], bpm: 138, meter: 4, diff: 4, ships: 12 },
    ] },
  { id: 'storm', name: ['Storm Night', 'Stormnatten'], need: 16, pack: 'stormnatten', sea: 0.85,
    about: ['Far out where the storm never sleeps. Darker synth songs, thunder and black waves.', 'Långt ut där stormen aldrig sover. Mörkare synthlåtar, åska och svarta vågor.'],
    songs: [
      { id: 's3_blixt', name: ['Lightning', 'Blixtljus'], style: ['dark synth', 'mörk synth'], bpm: 116, meter: 4, diff: 3, ships: 10 },
      { id: 's3_svarta', name: ['Black Waves', 'Svarta vågor'], style: ['darkwave', 'darkwave'], bpm: 124, meter: 4, diff: 3, ships: 10 },
      { id: 's3_ogat', name: ['Eye of the Storm', 'Stormens öga'], style: ['calm synth', 'lugn synth'], bpm: 100, meter: 4, diff: 2, ships: 8 },
      { id: 's3_klippan', name: ['The Reef', 'Klippan'], style: ['electro folk', 'elektrofolk'], bpm: 132, meter: 4, diff: 4, ships: 12 },
      { id: 's3_aska', name: ['Thunderbeat', 'Åskans takt'], style: ['storm synth rock', 'stormsynthrock'], bpm: 140, meter: 4, diff: 5, ships: 12 },
      { id: 's3_gryning', name: ['Dawn', 'Gryning'], style: ['dawn synth', 'gryningssynth'], bpm: 108, meter: 4, diff: 3, ships: 10 },
    ] },
  { id: 'val', name: ['Whale Fjord', 'Valfjärden'], need: 999, pack: 'pass', soon: true, sea: 0.4, songs: [],
    about: ['New songs are on their way. The Lighthouse Master\'s Pass gets every new island.', 'Nya låtar är på väg. Fyrmästarens pass får varje ny ö.'] },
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
  { id: 'marknad', name: ['Market', 'Marknad'], cost: 780, about: ['Traders come from every island.', 'Handlare kommer från alla öar.'] },
  { id: 'kapell', name: ['Chapel', 'Kapell'], cost: 1000, about: ['A white chapel with a bell for foggy days.', 'Ett vitt kapell med en klocka för dimmiga dagar.'] },
  { id: 'fyrgard', name: ['Keeper\'s House', 'Fyrvaktargården'], cost: 1300, about: ['A proper home for Grim, and for you.', 'Ett riktigt hem åt Grim, och åt dig.'] },
];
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
};

// smeknamn till kompislistan (ingen textinmatning)
export const NICK_A = ['Salty', 'Brave', 'Misty', 'Stormy', 'Jolly', 'Quiet', 'Lucky', 'Swift', 'Sleepy', 'Merry', 'Steady', 'Bright', 'Foggy', 'Rusty', 'Sunny', 'Wise'];
export const NICK_B = ['Keeper', 'Gull', 'Herring', 'Skipper', 'Lantern', 'Buoy', 'Sailor', 'Pilot', 'Puffin', 'Anchor', 'Oar', 'Seal', 'Mariner', 'Beacon', 'Wave', 'Compass'];

// «Fler spel från 8bitcat» (ikonerna i img/more/<id>.jpg). Appen själv visas aldrig.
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
  { id: '6841989640', sv: 'Momiji: Lär dig japanska', en: 'Momiji: Learn Japanese' },
  { id: '6840662887', sv: 'Strength Stretching', en: 'Strength Stretching' },
  { id: '6821125548', sv: 'Pixelskolan: Matte & läxor', bara: 'sv' },
  { id: '6842198520', sv: 'Elprisprognos: Elpris idag', bara: 'sv' },
];
