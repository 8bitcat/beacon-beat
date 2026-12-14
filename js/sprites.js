// Beacon Beats handpixlade grafik. Varje sprite = palett + ramar av teckenrader ('.' = genomskinligt).
// Fyren, lärlingen, skeppet, bojen, lastlådan och klippan kommer från konceptet (16×16, siffrorna 0–6 i
// konceptfabrikens palett) och översätts här till spelets färger. Resten är ritat för spelet.
const C = {
  k: '#070f19', n: '#0d1b2a', b: '#16293d', B: '#213a54', v: '#3a5672',
  a: '#1b3a5a', s: '#33658a', S: '#4f84aa', f: '#cfe3ee',
  w: '#ffffff', p: '#f6f4e8', P: '#e7e1c8', q: '#cfc6a2',
  y: '#ffd23f', u: '#fff3b0', Y: '#e8a91f', z: '#a8700f',
  r: '#e63946', R: '#b22636', m: '#6e1622', o: '#ff8a8f',
  c: '#e8c26a', C: '#c29437', d: '#8a6420', D: '#4d3612', e: '#ffe9a8',
  t: '#c9a96a', T: '#8f7240', g: '#5d6b7a', G: '#3e4a57', h: '#262f3a',
  l: '#5fae5a', L: '#2f6e3c', x: '#c98e5a', X: '#9a6438', j: '#5e3a20', i: '#86b3cf',
};
const P = (extra = {}) => ({ ...C, ...extra });
// konceptets siffror → spelets tecken: 0 kontur, 1 skugga, 2 sten/hav, 3 vitt, 4 lampgult, 5 rött, 6 högdager
const K = { 0: 'k', 1: 'B', 2: 's', 3: 'p', 4: 'y', 5: 'r', 6: 'w' };
const kon = (rows) => rows.map((r) => r.replace(/[0-6]/g, (d) => K[d]));

export const SPR = {
  // ---------- konceptets figurer ----------
  fyren: { p: P(), f: [kon(['......0000......', '.....055550.....', '....05555550....', '....00000000....', '....06444440....', '....04444440....', '...0000000000...', '....06333320....', '....05555510....', '...0633333320...', '...0555555510...', '...0633333320...', '..055555555510..', '..063333333320..', '.00222222222100.', '0222222222221110'])] },
  larling: {
    p: P(),
    f: [
      kon(['................', '......0000......', '.....064440.....', '...0644444440...', '....03133130....', '....03333320....', '...0044444400...', '..064444444440..', '..044444444420..', '.03044444442030.', '...0444444420...', '...0444444420...', '...0000000000...', '....01100110....', '....01100110....', '...0111001110...']),
      kon(['................', '......0000......', '.....064440.....', '...0644444440...', '....03133130....', '....03333320....', '..0004444440030.', '.030444444444030', '..044444444420..', '...04444444420..', '...0444444420...', '...0444444420...', '...0000000000...', '....01100110....', '....01100110....', '...0111001110...']),
    ],
  },
  skepp: { p: P(), f: [kon(['.......00.......', '.......0550.....', '.....0000000....', '....063333320...', '....063333320...', '...06333333320..', '...06333333320..', '...03333333220..', '....000000000...', '.......0........', '.00000000000000.', '0655555555555550', '.05555555555510.', '..022222222210..', '...0000000000...', '..22..22..22..22'])] },
  boj: { p: P(), f: [kon(['................', '....4..00..4....', '......0440......', '.....064440.....', '......0000......', '......0110......', '.....000000.....', '....06555550....', '...0655555510...', '...0333333320...', '...0333333320...', '...0555555510...', '....05555510....', '.....000000.....', '2222..2222..2222', '..2222....2222..'])] },
  last: { p: P(), f: [kon(['................', '................', '..000000000000..', '..063333333320..', '..033333333320..', '..022222222220..', '..035333333520..', '..033533335320..', '..033354453320..', '..033354453320..', '..033533335320..', '..035333333520..', '..022222222220..', '..033333333220..', '..000000000000..', '...1111111111...'])] },
  klippa: { p: P(), f: [kon(['................', '................', '................', '......000.......', '.....06220......', '....0622220.....', '....06222100....', '...0622221210...', '..062222221210..', '..0622222221110.', '.06222222222110.', '.02222222221110.', '0222222222211110', '0122222221111110', '6.66.666.66.666.', '.22222.2222.222.'])] },

  // fiskebåt (12×9) och liten segelbåt i dimman
  bat: { p: P(), f: [['.....k......', '.....kk.....', '.....kpk....', '.....kppk...', '.....kpppk..', '.....kkkkkk.', 'kkkkkkkkkkkk', 'kxxxxxxxxxXk', '.kXXXXXXXXk.']] },
  // mås (två vingslag)
  mas: { p: P(), f: [['k...k', '.k.k.', '..k..'], ['.....', 'kk.kk', '..k..']] },

  // ---------- notbandets bojar (12×12) ----------
  // knacka: lampboj, hålla: grön boj (svansen ritas i spelet), svep: röd boj med pil
  ton: { p: P(), f: [['....kkkk....', '...kuuyyk...', '..kuyyyyYk..', '.kuyyyyyyYk.', 'kuyyyyyyyyYk', 'kuyyuuyyyyYk', 'kyyyuuyyyyYk', 'kyyyyyyyyYzk', '.kyyyyyyYzk.', '..kYyyyYzk..', '...kzzzzk...', '....kkkk....']] },
  ton_hall: { p: P(), f: [['....kkkk....', '...kwffSk...', '..kwfSSSsk..', '.kwSSSSSSsk.', 'kwSSSSSSSSsk', 'kfSSwwSSSSsk', 'kSSSwwSSSSsk', 'kSSSSSSSSsak', '.kSSSSSSsak.', '..ksSSSsak..', '...kaaaak...', '....kkkk....']] },
  ton_svep: { p: P(), f: [['....kkkk....', '...korrrk...', '..korrrrRk..', '.korrwwrrRk.', 'korrwwwwrrRk', 'korwwwwwwrRk', 'krrrrwwrrrRk', 'krrrrwwrrRmk', '.krrrwwrrRmk.', '..kRrrrRmk..', '...kmmmmk...', '....kkkk....']] },
  // träffringen: en livboj (18×18)
  ring: { p: P(), f: [['......kkkkkk......', '....kkpppprrkk....', '...kppppprrrrRk...', '..kpppkkkkkkrRRk..', '.kpppk......krRRk.', '.kppk........kRRk.', 'kpppk........krrRk', 'krrrk........kpppk', 'krrrk........kpppk', 'krrrk........kpppk', 'krrRk........kpPPk', 'kRrRk........kPPPk', '.kRRk........kPPk.', '.kRRRk......kPPPk.', '..kRRRkkkkkkpPPk..', '...kRRRRrrppPPk...', '....kkRRrrpPkk....', '......kkkkkk......']] },

  // ---------- porträtt 20×20: Grim (sjöhatt, skägg, pipa) och lärlingen (gul regnrock) ----------
  grim: {
    p: P(),
    f: [
      ['....................', '......kkkkkkkk......', '....kkbbbbbbbbkk....', '...kbbBBBBBBBBbbk...', '..kbbbbbbbbbbbbbbk..', '..kkkkkkkkkkkkkkkk..', '.kccccccccccccccccck', '...kxxxxxxxxxxxxk...', '...kxxkkxxxxkkxxk...', '...kxxwkxxxxwkxxk...', '...kxxxxxxXxxxxxk...', '..kgxxxxxXXxxxxxgk..', '..kgggxxxxxxxxgggk..', '..kggggkkkkkkggggkkk', '..kgggggggggggggkjjk', '...kgggggggggggkjjk.', '...kggggggggggk.kk..', '....kkgggggggkk.....', '..kkbbkkkkkkkbbkk...', '.kbbbbbbbbbbbbbbbbk.'],
      ['....................', '......kkkkkkkk......', '....kkbbbbbbbbkk....', '...kbbBBBBBBBBbbk...', '..kbbbbbbbbbbbbbbk..', '..kkkkkkkkkkkkkkkk..', '.kccccccccccccccccck', '...kxxxxxxxxxxxxk...', '...kxxxxxxxxxxxxk...', '...kxxkkxxxxkkxxk...', '...kxxxxxxXxxxxxk...', '..kgxxxxxXXxxxxxgk..', '..kgggxxxxxxxxgggk..', '..kggggkrrrrkggggkkk', '..kgggggkkkkggggkjjk', '...kgggggggggggkjjk.', '...kggggggggggk.kk..', '....kkgggggggkk.....', '..kkbbkkkkkkkbbkk...', '.kbbbbbbbbbbbbbbbbk.'],
    ],
  },
  elev: {
    p: P(),
    f: [
      ['....................', '.......kkkkkk.......', '.....kkyyyyyykk.....', '....kyyyyyyyyyyk....', '...kyyuyyyyyyyyYk...', '..kyyuykkkkkkyyyYk..', '..kyyykxxxxxxkyyYk..', '..kyykxxxxxxxxkyYk..', '..kyykxkkxxkkxkyYk..', '..kyykxwkxxwkxkyYk..', '..kyykxxxxxxxxkyYk..', '..kyykxxxrrxxxkyYk..', '..kyyykxxxxxxkyyYk..', '...kyyykkkkkkyyYk...', '..kyyyyyyyyyyyyyYk..', '.kyyyyyykkyyyyyyyYk.', '.kyyyyyykkyyyyyyyYk.', '.kyyYyyyyyyyyyyYyYk.', '.kyyYyyyykkyyyyYyYk.', '.kkkkkkkkkkkkkkkkkk.'],
      ['....................', '.......kkkkkk.......', '.....kkyyyyyykk.....', '....kyyyyyyyyyyk....', '...kyyuyyyyyyyyYk...', '..kyyuykkkkkkyyyYk..', '..kyyykxxxxxxkyyYk..', '..kyykxxxxxxxxkyYk..', '..kyykxxxxxxxxkyYk..', '..kyykxkkxxkkxkyYk..', '..kyykxxxxxxxxkyYk..', '..kyykxxxmmxxxkyYk..', '..kyyykxxrrxxkyyYk..', '...kyyykkkkkkyyYk...', '..kyyyyyyyyyyyyyYk..', '.kyyyyyykkyyyyyyyYk.', '.kyyyyyykkyyyyyyyYk.', '.kyyYyyyyyyyyyyYyYk.', '.kyyYyyyykkyyyyYyYk.', '.kkkkkkkkkkkkkkkkkk.'],
    ],
  },

  // ---------- ikoner 16×16 ----------
  i_play: { p: P(), f: [['................', '................', '....kk..........', '....kpkk........', '....kpppkk......', '....kppppykk....', '....kpppyyyykk..', '....kppyyyyyyYk.', '....kppyyyyyyYk.', '....kpyyyyyYkk..', '....kpyyyYkk....', '....kyyYkk......', '....kYkk........', '....kk..........', '................', '................']] },
  // dagens gåva: en liten sjökista med rött band
  i_gift: { p: P(), f: [['................', '................', '...kkkkkkkkkk...', '..kxxxxrrxxxxk..', '.kxXXXXrrXXXXxk.', '.kkkkkkrrkkkkkk.', '.kxxxxkyykxxxxk.', '.kxxxxkyykxxxxk.', '.kXXXXXrrXXXXXk.', '.kxxxxxrrxxxxxk.', '.kxxxxxrrxxxxxk.', '.kjjjjjrrjjjjjk.', '.kkkkkkkkkkkkkk.', '................', '................', '................']] },
  // butiken: ankare med mynt
  i_shop: { p: P(), f: [['................', '.......kk.......', '......kcck......', '......kcck......', '.......kk.......', '....kkkcckkk....', '....kcccccck....', '.......cc.......', '..k....cc....k..', '.kck...cc...kck.', '.kcck..cc..kcck.', '..kcck.cc.kcck..', '...kccccccccck..', '....kkccccckk...', '......kkkkk.....', '................']] },
  // kompisar: två sjömanshuvuden
  i_friends: { p: P(), f: [['................', '...kkkk..kkkk...', '..kbbbbk.kyyyk..', '.kkkkkkkkkkkkkk.', '..kxxxk..kxxxk..', '..kxkxk..kxkxk..', '..kxxxk..kxxxk..', '...kkk....kkk...', '.krpprk..kyyyyk.', 'krprrprkkyyyyyyk', 'krrrrrrkkyyyyyyk', 'krrrrrrkkyyyyyyk', 'kkkkkkkkkkkkkkkk', '................', '................', '................']] },
  // inställningar: rorratt
  i_settings: { p: P(), f: [['.......kk.......', '.......kxk......', '..kk..kxxk..kk..', '..kxk.kkkk.kxk..', '...kxkkxxkkxk...', '....kxxkkxxk....', '..kkkxk..kxkkk..', 'kxxxxk.kk.kxxxxk', 'kkkkxk.kk.kxkkkk', '..kkkxk..kxkkk..', '....kxxkkxxk....', '...kxkkxxkkxk...', '..kxk.kkkk.kxk..', '..kk..kxxk..kk..', '.......kxk......', '.......kk.......']] },
  // fler spel: signalflaggor
  i_more: { p: P(), f: [['................', '.kk.......kk....', '.kkrrrrrk.kkyyyk', '.kkrrrrrk.kkyyyk', '.kkrwwwrk.kkssk.', '.kkrrrrrk.kksssk', '.kkrrrrrk.kkyyyk', '.kkkkkkk..kkkkk.', '.kk.......kk....', '.kk.......kk....', '.kk.......kk....', '.kk.......kk....', '.kk.......kk....', 'kkkk.....kkkk...', '................', '................']] },
  i_lock: { p: P(), f: [['................', '......kkkk......', '.....kggggk.....', '....kgk..kgk....', '....kgk..kgk....', '....kgk..kgk....', '...kkkkkkkkkk...', '...kcccccccck...', '...kccckkccck...', '...kccckkccck...', '...kcccckccck...', '...kddddddddk...', '...kkkkkkkkkk...', '................', '................', '................']] },
  i_star: { p: P(), f: [['................', '.......kk.......', '......kyyk......', '......kyyk......', '.....kyyyyk.....', 'kkkkkkyyyyykkkkk', 'kuyyyyyyyyyyyyyk', '.kyyyyyyyyyyyYk.', '..kyyyyyyyyyYk..', '...kyyyyyyyYk...', '...kyyyykyyYk...', '..kyyykk.kkyYk..', '..kyykk...kkYk..', '..kkk.......kk..', '................', '................']] },
  i_chest: { p: P(), f: [['................', '................', '..kkkkkkkkkkkk..', '.kxxxxxxxxxxxxk.', '.kxXXXcccXXXXxk.', 'kkkkkkkcckkkkkkk', 'kxxxxxkkkkxxxxxk', 'kxxxxxkcckxxxxxk', 'kxxxxxxxxxxxxxxk', 'kXXXXXXXXXXXXXXk', 'kxxxxxxxxxxxxxxk', '.kkkkkkkkkkkkkk.', '................', '................', '................', '................']] },
  // sviten: en tänd lykta
  i_flame: { p: P(), f: [['................', '......kkkk......', '.....kbbbbk.....', '....kkkkkkkk....', '....kcuuuuck....', '....kcuyyuck....', '....kcyyyyck....', '....kcyYyyck....', '....kcuyYuck....', '....kcuuuuck....', '....kkkkkkkk....', '.....kddddk.....', '......kkkk......', '................', '................', '................']] },
  i_check: { p: P(), f: [['................', '................', '...........kk...', '..........klk...', '.........kllk...', '.kk.....kllk....', '.klk...kllk.....', '.kllk.kllk......', '..kllkllk.......', '...klllk........', '....klk.........', '.....k..........', '................', '................', '................', '................']] },
  i_close: { p: P(), f: [['................', '................', '...kk......kk...', '..kppk....kppk..', '...kppk..kppk...', '....kppkkppk....', '.....kppppk.....', '......kppk......', '.....kppppk.....', '....kppkkppk....', '...kppk..kppk...', '..kppk....kppk..', '...kk......kk...', '................', '................', '................']] },
  i_pause: { p: P(), f: [['................', '................', '................', '....kkk..kkk....', '....kpk..kpk....', '....kpk..kpk....', '....kpk..kpk....', '....kpk..kpk....', '....kpk..kpk....', '....kpk..kpk....', '....kpk..kpk....', '....kkk..kkk....', '................', '................', '................', '................']] },
  i_music: { p: P(), f: [['................', '......kkkkkkk...', '......kyyyyyk...', '......kykkkyk...', '......kyk.kyk...', '......kyk.kyk...', '......kyk.kyk...', '......kyk.kyk...', '...kkkkyk.kyk...', '..kyyyyyk.kyk...', '..kyyyyykkkyk...', '...kkkkkyyyyk...', '.......kyyyyk...', '........kkkk....', '................', '................']] },
  i_music_off: { p: P(), f: [['................', '.kk...kkkkkkk...', '.krk..kgggggk...', '..krk.kgkkkgk...', '...krkkgk.kgk...', '......kgk.kgk...', '......krk.kgk...', '.......krkkgk...', '...kkkkgkrkgk...', '..kgggggk.krk...', '..kgggggkkkkrk..', '...kkkkkggggkrk.', '.......kggggk.kk', '........kkkk....', '................', '................']] },
  i_sound: { p: P(), f: [['................', '................', '.......kk.......', '......kyk...k...', '.....kyyk..kyk..', '.kkkkyyyk...kyk.', '.kyyyyyyk.k..ky.', '.kyyyyyyk.ky.ky.', '.kyyyyyyk.ky.ky.', '.kyyyyyyk.k..ky.', '.kkkkyyyk...kyk.', '.....kyyk..kyk..', '......kyk...k...', '.......kk.......', '................', '................']] },
  i_sound_off: { p: P(), f: [['................', '................', '.......kk.......', '......kgk.......', '.....kggk.......', '.kkkkgggk.k...k.', '.kggggggk.kr.rk.', '.kggggggk..krk..', '.kggggggk..krk..', '.kggggggk.kr.rk.', '.kkkkgggk.k...k.', '.....kggk.......', '......kgk.......', '.......kk.......', '................', '................']] },
  // påminnelser: skeppsklocka
  i_bell: { p: P(), f: [['................', '.......kk.......', '......kddk......', '.....kkkkkk.....', '....kcccccck....', '....kceccccck...', '....kceccccck...', '...kcceccccccck.', '...kcccccccccck.', '..kcccccccccccck', '..kkkkkkkkkkkkkk', '..kddddddddddddk', '..kkkkkkkkkkkkkk', '.......kk.......', '.......kk.......', '................']] },
  i_bell_off: { p: P(), f: [['................', '.kk....kk.......', '.krk..kggk......', '..krkkkkkkk.....', '...krkgggggk....', '....krkggggk....', '....kgkrkgggk...', '...kggggkrkggk..', '...kgggggkrkgk..', '..kggggggggkrkk.', '..kkkkkkkkkkkrk.', '..kGGGGGGGGGGkrk', '..kkkkkkkkkkkk.k', '.......kk.......', '................', '................']] },
  i_language: { p: P(), f: [['................', '.....kkkkkk.....', '...kkssllssskk..', '..ksssslllsssk..', '.kslllsssllssssk', '.kslllllsssllssk', 'ksslllllssslllsk', 'kssslllssssllssk', 'ksssslsssssslssk', 'kssssslsssssssk.', '.ksssslllssssssk', '.ksssslsssllsssk', '..kssssssslsssk.', '...kkssssssskk..', '.....kkkkkkk....', '................']] },
  // så spelar du / integritet: kompass
  i_info: { p: P(), f: [['................', '.....kkkkkk.....', '...kkppppppkk...', '..kpppprpppppk..', '.kppppprrpppppk.', '.kpppppRrrppppk.', 'kpppppRRrrpppppk', 'kppppppkkpppppppk', 'kpppppppkkppppppk', 'kpppppggGGpppppk', '.kpppppggGpppppk', '.kppppppggpppppk', '..kpppppgpppppk.', '...kkppppppkk...', '.....kkkkkk.....', '................']] },
  i_rate: { p: P(), f: [['................', '.......kk.......', '......kyyk......', '......kyyk......', '.....kyyyyk.....', 'kkkkkkyyyyykkkkk', 'kuyyyyyyyyyyyyyk', '.kyyyyyyyyyyyYk.', '..kyyyyyyyyyYk..', '...kyyyyyyyYk...', '...kyyyykyyYk...', '..kyyykk.kkyYk..', '..kyykk...kkYk..', '..kkk.......kk..', '................', '................']] },
  i_restore: { p: P(), f: [['................', '......kkkk......', '....kkSSSSkk....', '...kSSkkkkSSk...', '..kSSk....kSSk..', '..kSk......kk...', '.kSSk...........', '.kSk.....kkkkkk.', '.kSk......kSSSk.', '.kSSk.....kSSk..', '..kSk....kSSSk..', '..kSSk..kSSkSk..', '...kSSkkSSk.kk..', '....kkSSSkk.....', '......kkk.......', '................']] },
  i_share: { p: P(), f: [['................', '.......kk.......', '......kllk......', '.....kllllk.....', '....kkkllkkk....', '......kllk......', '......kllk......', '..kkkkkllkkkkk..', '..kpk.kllk.kpk..', '..kpk.kkkk.kpk..', '..kpk......kpk..', '..kpk......kpk..', '..kppppppppppk..', '..kkkkkkkkkkkk..', '................', '................']] },
  // dagens storm: moln med blixt
  i_daily: { p: P(), f: [['................', '.....kkkk.......', '...kkvvvvkkk....', '..kvvBBBBvvvk...', '.kvBBBBBBBBBvk..', 'kvBBBBBBBBBBBvk.', 'kvBBBBBBBBBBBBvk', '.kkkkkkyykkkkkk.', '......kyyk......', '.....kyyk.......', '....kyyyyyk.....', '......kyyk......', '.....kyyk.......', '.....kyk........', '.....kk.........', '................']] },
  // hamnen: stuga på brygga
  i_harbor: { p: P(), f: [['................', '................', '.......kk.......', '......krrk......', '.....krrrrk.....', '....krrrrrrk....', '...krrrrrrrrk...', '..kkkkkkkkkkkk..', '...kxxxxxxxxk...', '...kxkkxxkyxk...', '...kxkkxxkyxk...', '...kxxxxxxxxk...', 'kkkkkkkkkkkkkkkk', 'kXjXjXjXjXjXjXjk', '.k..k..k..k..k..', '.k..k..k..k..k..']] },
  // sjökortet
  i_map: { p: P(), f: [['................', '................', '.kkkkkkkkkkkkkk.', '.kpppPpppppPppk.', '.kpssPlllsppPpk.', '.kpsPllllssPppk.', '.kpssPlsssssPpk.', '.kpppPrppssPppk.', '.kpppPpksssPppk.', '.kpppppPppPpppk.', '.kpppppppPppppk.', '.kkkkkkkkkkkkkk.', '................', '................', '................', '................']] },
  i_back: { p: P(), f: [['................', '................', '......kk........', '.....kpk........', '....kppkkkkkkk..', '...kppppppppppk.', '..kpppppppppppk.', '...kppppppppppk.', '....kppkkkkkkk..', '.....kpk........', '......kk........', '................', '................', '................', '................', '................']] },
  i_cargo: { p: P(), f: [['................', '................', '..kkkkkkkkkkkk..', '..kxxxxxxxxxxk..', '..kXkkkkkkkkXk..', '..kxkxxxxxxkxk..', '..kxxkxxxxkxxk..', '..kxxxkxxkxxxk..', '..kxxxxkkxxxxk..', '..kxxxkxxkxxxk..', '..kxxkxxxxkxxk..', '..kxkxxxxxxkxk..', '..kXkkkkkkkkXk..', '..kkkkkkkkkkkk..', '................', '................']] },
  // frysskydd: isflinga
  i_freeze: { p: P(), f: [['................', '.......kk.......', '...kk..kik..kk..', '...kik.kik.kik..', '....kikkikkik...', '..kk.kiiiiik.kk.', '.kiiiiiffiiiiik.', '..kkkkiffikkkk..', '.....kiiiik.....', '....kikkikkik...', '...kik.kik.kik..', '...kk..kik..kk..', '.......kk.......', '................', '................', '................']] },
  // kalibrera takten: metronom
  i_calib: { p: P(), f: [['................', '.......kk.......', '......kxxk......', '......kxxk..kk..', '.....kxxxxkkk...', '.....kxxxkkx....', '....kxxxkkxxk...', '....kxxkkxxxk...', '...kxxxkxxxxxk..', '...kxxxxxxxxxk..', '..kxxxxxxxxxxxk.', '..kXXXXXXXXXXXk.', '..kkkkkkkkkkkkk.', '................', '................', '................']] },
  i_trophy: { p: P(), f: [['................', '..kkkkkkkkkkkk..', 'kkkuyyyyyyyyYkkk', 'kyk.kuyyyyyyYkyk', 'kykkuyyyyyyyYkyk', '.kykuyyyyyyyYky.', '..kkuyyyyyyyYk..', '....kuyyyyyYk...', '.....kkyyYkk....', '.......kYk......', '......kyYzk.....', '.....kkkkkkk....', '.....kxxxxjk....', '.....kkkkkkk....', '................', '................']] },
  // ---------- 1.1: djuren vid fyren (16×16) ----------
  d_mas: { p: P(), f: [['................', '................', '................', '.....kkkk.......', '....kwwwwk......', '...kwwkwwwk.....', '..kYYkwwwwk.....', '...kkkwwwwkkk...', '.....kwwwggggk..', '....kwwwwwgggGk.', '....kwwwwwwggGk.', '.....kwwwwwwGk..', '......kkkkkkk...', '.......kY.kY....', '......kYY.kYY...', '................']] },
  d_katt: { p: P(), f: [['................', '..k.......k.....', '..kk.....kk.....', '..kgk...kgk.....', '..kggkkkggk.....', '..kgggggggk.....', '..kgykgykgk.....', '..kgggogggk.....', '...kgggggk......', '..kgggggggk.....', '.kgggwwwgggk....', '.kggwwwwwggk..k.', '.kggwwwwwggk.kgk', '.kgggwwwgggkkgk.', '..kkkkkkkkkkkk..', '................']] },
  d_sal: { p: P(), f: [['................', '................', '................', '................', '.........kkkk...', '........kGGGGk..', '.......kGkGGGGk.', '.......kGGGGGkGk', '..kkkkkGGGGGGGk.', '.kGGGGGGGGGGGk..', 'kGGgGGGGGGGGGk..', 'kGGGGGGGGGGGk...', '.kkkGGGkkGGk....', 'kk.kkkkkkkkk....', '.gggggggggggggg.', 'gggggggggggggggg']] },
  d_lunne: { p: P(), f: [['................', '......kkkk......', '.....kkkkkk.....', '....kkwwwwkk....', '....kwkwwkwk....', '....kwwrrwwk....', '.....kwYrwk.....', '....kkwwwwkk....', '...kkkwwwwkkk...', '...kkwwwwwwkk...', '...kkwwwwwwkk...', '....kwwwwwwk....', '.....kkkkkk.....', '.....rr..rr.....', '....rrr..rrr....', '................']] },
  d_val: { p: P(), f: [['..........i.i...', '...........i....', '...........i....', '................', '......kkkkkk....', '....kkaaaaaakk..', '...kaaaaaaaaaak.', '..kaaakaaaaaaaak', 'k.kaaaaaaaaaaaak', 'kkaaaaaaaaaaaak.', 'kaaffffffffaak..', '.kkffffffffkk...', '...kkkkkkkk.....', '................', '.ssss..ssss..sss', '................']] },
  // fyrens lanternin (fliken Fyren och Norrskenslampan) och valen (Valfjärden)
  i_lamp: { p: P(), f: [['................', '......kkkk......', '.....krrrrk.....', '....kkkkkkkk....', '....kcuuuuck....', '....kuyyyyuk....', '....kyyyyyyk....', '....kuyyyyuk....', '....kcuuuuck....', '...kkkkkkkkkk...', '...kppppppppk...', '...krrrrrrrrk...', '...kppppppppk...', '...krrrrrrrrk...', '..kkkkkkkkkkkk..', '................']] },
  i_whale: { p: P(), f: [['..........i.i...', '...........i....', '...........i....', '................', '......kkkkkk....', '....kkaaaaaakk..', '...kaaaaaaaaaak.', '..kaaakaaaaaaaak', 'k.kaaaaaaaaaaaak', 'kkaaaaaaaaaaaak.', 'kaaffffffffaak..', '.kkffffffffkk...', '...kkkkkkkk.....', '................', '.ssss..ssss..sss', '................']] },
  i_ship: { p: P(), f: [['................', '.......kk.......', '.......krrk.....', '.....kkkkkkk....', '....kwppppppk...', '....kwppppppk...', '...kwpppppppqk..', '...kpppppppqqk..', '....kkkkkkkkk...', '.......k........', '.kkkkkkkkkkkkkk.', 'kwrrrrrrrrrrrrRk', '.krrrrrrrrrrrRk.', '..kssssssssssk..', '...kkkkkkkkkk...', '................']] },
};
