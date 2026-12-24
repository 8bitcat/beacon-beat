// Sparläget (beacon.save) och köpen (beacon.kop, för sig så att inget i spelet kan ta bort ett köp).
import { ISLANDS, SONGS, BUILDINGS, NICK_A, NICK_B, CARGO_PER_SHIP, MAX_NIVA, UPP_FORE, UPP_FORE_NY, uppKost, MASTARE, FORSTA_LAST } from './data.js';
export { SONGS };

const KEY = 'beacon.save', KOP_KEY = 'beacon.kop';
const fresh = () => ({
  v: 1, best: {}, cargo: 0, cargoTotal: 0, built: 0, plays: 0, sessions: 0, ships: 0,
  gift: { i: 0, last: '' }, streak: { n: 0, last: '', best: 0, freeze: '' }, freezes: 0,
  daily: {}, days: [], nick: '', seen: {}, offer: 0, offset: 0, t0: Date.now(), last: null,
  // 1.1: lampglasen, valt glas, djuren vid fyren, valt djur, händelsen och dagens räddade skepp
  glas: { guld: 1 }, lampa: 'guld', djur: {}, djurVal: '', event: {}, dag: { d: '', ships: 0 },
  // balansen (23 dec): byggnadernas nivåer, och ny = 1 för den som började efter den (gamla sparfiler får 0 i read)
  // ny = 2 (24 dec): den första utbyggnaden kommer direkt efter bryggan. Den som började med ny = 1 behåller sin ordning
  niva: {}, ny: 2,
});
// En sparfil från före balansen saknar ny: då är Fyrmästarnivån öppen på alla låtar som förut, och de byggnader som är
// kvar kommer direkt efter varandra utan utbyggnader emellan. Inget som var öppet låses och inget blir dyrare.
function read() { try { const raw = localStorage.getItem(KEY), s = { ...fresh(), ...JSON.parse(raw || '{}') }; if (raw && !/"ny":/.test(raw)) s.ny = 0; s.niva ||= {}; s.gift = { ...fresh().gift, ...s.gift }; s.streak = { ...fresh().streak, ...s.streak }; s.glas = { guld: 1, ...s.glas }; s.dag ||= { d: '', ships: 0 }; s.event ||= {}; s.djur ||= {}; return s; } catch { return fresh(); } }
export const S = read();
export const isNew = !localStorage.getItem(KEY);
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* ingen lagring */ } }

const pad = (n) => String(n).padStart(2, '0');
export const dateStr = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
let fake = null;
try { const q = new URLSearchParams(location.search).get('dag'); if (/^\d{4}-\d\d-\d\d$/.test(q || '')) fake = q; } catch { /* ok */ }
export const today = () => fake || dateStr();
export const addDays = (date, n) => { const d = new Date(date + 'T12:00:00'); d.setDate(d.getDate() + n); return dateStr(d); };
const dayDiff = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
export function weekOf(date) { const d = new Date(date + 'T12:00:00'); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day + 3); const w1 = new Date(d.getFullYear(), 0, 4); return `${d.getFullYear()}-W${pad(1 + Math.round(((d - w1) / 864e5 - 3 + ((w1.getDay() + 6) % 7)) / 7))}`; }
export function markDay() { const t = today(); if (!S.days.includes(t)) { S.days.push(t); if (S.days.length > 400) S.days.shift(); persist(); } }

// ---------- stjärnor och öar ----------
// 1.2 (s1): varje låt har tre nivåer. Normal sparas under låtens id, Lätt under id@l och Fyrmästare under id@f.
// Öarna öppnas med låtens bästa stjärnor: Lätt räknas högst två, Normal och Fyrmästare alla tre.
export const nivaKey = (id, niva = 'n') => (niva === 'n' ? id : id + '@' + niva);
export const nivaStars = (id, niva) => S.best[nivaKey(id, niva)]?.stars || 0;
export const starsOf = (id) => Math.max(S.best[id]?.stars || 0, Math.min(2, S.best[id + '@l']?.stars || 0), S.best[id + '@f']?.stars || 0);
export const played = (id) => !!(S.best[id] || S.best[id + '@l'] || S.best[id + '@f']);
// medaljerna (s2): kronan = full combo, guldlampan = alla perfekta, på vilken nivå som helst
export const medal = (id, k) => ['n', 'l', 'f'].some((n) => S.best[nivaKey(id, n)]?.[k]);
export const totalStars = () => SONGS.reduce((n, s) => n + starsOf(s.id), 0);
export const maxStars = (ii) => ISLANDS[ii].songs.length * 3;
export const islandStars = (ii) => ISLANDS[ii].songs.reduce((n, s) => n + starsOf(s.id), 0);
// en ö är öppen med stjärnor, med sitt köp eller med passet
export function islandOpen(ii) {
  const is = ISLANDS[ii];
  if (!is || is.soon) return false;
  if (ii === 0 || owns('pass')) return true;
  if (is.pack && owns(is.pack)) return true;
  return totalStars() >= is.need;
}
// en låt är spelbar när ön är öppen och förra låten på ön är spelad (första låten på varje ö är alltid öppen)
export function songOpen(song) {
  if (!islandOpen(song.ii)) return false;
  if (song.k === 0 || owns('pass')) return true;
  return played(ISLANDS[song.ii].songs[song.k - 1].id);
}
// Fyrmästarnivån (balansen): en låt i taget mot räddade skepp. Köpt ö och passet ger den direkt, som förut.
export const mastareSkepp = (song) => MASTARE.forst + MASTARE.steg * SONGS.findIndex((s) => s.id === song.id);
export function mastareOpen(song) {
  const pack = ISLANDS[song.ii].pack;
  return !S.ny || owns('pass') || !!(pack && owns(pack)) || !!S.best[song.id + '@f'] || S.ships >= mastareSkepp(song);
}
export const nivaFor = (song, niva = S.nivaVal || 'n') => (niva === 'f' && !mastareOpen(song) ? 'n' : niva);
// det SPELA startar: först en ny låt, sedan en Fyrmästarnivå som är öppen men inte spelad, sedan nextSong som förut
export function nextRun() {
  const s = nextSong();
  if (!played(s.id)) return { song: s, niva: nivaFor(s) };
  // så länge en ö är låst går stjärnorna före: då föreslås bara Fyrmästaren på låtar som redan har tre
  const alla = ISLANDS.every((is, i) => is.soon || islandOpen(i));
  const f = SONGS.find((x) => songOpen(x) && mastareOpen(x) && !S.best[x.id + '@f'] && (alla || starsOf(x.id) === 3));
  return f ? { song: f, niva: 'f', mastare: true } : { song: s, niva: nivaFor(s) };
}
// nästa låt att spela: den första öppna utan stjärnor, annars den första öppna med under tre stjärnor
export function nextSong() {
  const open = SONGS.filter(songOpen);
  return open.find((s) => !played(s.id)) || open.find((s) => starsOf(s.id) < 3) || open[open.length - 1] || SONGS[0];
}
export const islandDone = (ii) => ISLANDS[ii].songs.length > 0 && ISLANDS[ii].songs.every((s) => played(s.id));

// ---------- last och hamnen ----------
export const cargoMul = () => (owns('pass') ? 2 : 1);
// varje utbyggnad i hamnen ger 1 % mer last
export const uppAntal = () => Object.values(S.niva).reduce((n, v) => n + Math.max(0, v - 1), 0);
export const lastPerSkepp = () => CARGO_PER_SHIP * cargoMul() * (1 + uppAntal() / 100);
export const cargoFor = (ships, daily = false) => Math.round(ships * lastPerSkepp() * (daily ? 1.5 : 1));
export function addCargo(n) { S.cargo += n; S.cargoTotal += n; persist(); }
// guidens första räddade skepp: 10 last på en gång, en enda gång och bara för en ny spelare. → last som gavs, eller 0
export function forstaLasten() { if (S.ny < 2 || S.seen.guide || S.seen.forstaLast) return 0; S.seen.forstaLast = 1; addCargo(FORSTA_LAST); return FORSTA_LAST; }
// dagens räddade skepp (Norrskensveckans uppdrag)
export function addDayShips(n) { const t = today(); if (S.dag.d !== t) S.dag = { d: t, ships: 0 }; S.dag.ships += n; persist(); return S.dag.ships; }
export const dayShips = () => (S.dag.d === today() ? S.dag.ships : 0);
// nästa steg i hamnen: en ny byggnad, eller en utbyggnad { ...byggnaden, i, niva, cost }
export const nivaAv = (i) => (i < S.built ? S.niva[BUILDINGS[i].id] || 1 : 0);
export function nextBuilding() {
  const n = uppAntal(), hus = BUILDINGS[S.built];
  if (hus && (!S.ny || n >= (S.ny >= 2 ? UPP_FORE_NY : UPP_FORE)[S.built])) return hus;
  let i = -1;
  for (let k = 0; k < Math.min(S.built, BUILDINGS.length); k++) if (nivaAv(k) < MAX_NIVA && (i < 0 || nivaAv(k) < nivaAv(i))) i = k;
  return i < 0 ? hus || null : { ...BUILDINGS[i], i, niva: nivaAv(i) + 1, cost: uppKost(n) };
}
export const canBuild = () => !!nextBuilding() && S.cargo >= nextBuilding().cost;
export function build() { const b = nextBuilding(); if (!b || S.cargo < b.cost) return null; S.cargo -= b.cost; if (b.niva) S.niva[b.id] = b.niva; else S.built++; persist(); return b; }

// ---------- resultat ----------
// → { first, newBest, starsUp, opened: [ö-index som öppnades nu], done: [öar som blev klara nu], medal: 'krona'|'lampa'|null }
export function saveResult(song, r, niva = 'n') {
  const before = ISLANDS.map((_, i) => islandOpen(i)), doneBefore = ISLANDS.map((_, i) => islandDone(i));
  const key = nivaKey(song.id, niva), starsBefore = starsOf(song.id);
  const prev = S.best[key];
  const first = !prev;
  const rec = prev ? { ...prev } : { score: 0, stars: 0, acc: 0, ships: 0, plays: 0 };
  const newBest = r.score > rec.score;
  let medalNy = null;
  if (r.perfect && !rec.lampa) { rec.lampa = 1; medalNy = 'lampa'; }
  if (r.full && !rec.krona) { rec.krona = 1; medalNy ||= 'krona'; }
  rec.plays++; rec.score = Math.max(rec.score, r.score); rec.stars = Math.max(rec.stars, r.stars); rec.acc = Math.max(rec.acc, r.acc); rec.ships = Math.max(rec.ships, r.saved);
  S.best[key] = rec; S.plays++; S.ships += r.saved;
  persist();
  const starsUp = Math.max(0, starsOf(song.id) - starsBefore);
  const opened = ISLANDS.map((_, i) => i).filter((i) => !before[i] && islandOpen(i));
  const done = ISLANDS.map((_, i) => i).filter((i) => !doneBefore[i] && islandDone(i));
  return { first, newBest, starsUp, opened, done, medal: medalNy };
}

// ---------- sviten (dagar med minst en låt). En missad dag tar aldrig bort den (balansen, 23 dec): sviten vilar.
// Ett frysskydd i veckan plus de sparade gör att missade dagar till och med räknas som tända ----------
function gapCover(s, t) {
  // hur många missade dagar som kan täckas: veckans gratis frysskydd + de sparade
  return (s.freeze !== weekOf(t) ? 1 : 0) + (S.freezes | 0);
}
export function streakNow() {
  return S.streak.last ? S.streak.n : 0;
}
export const playedToday = () => S.streak.last === today();
export function bumpStreak() {
  const t = today(), s = S.streak;
  if (s.last === t) return { n: s.n };
  const fore = s.n, gap = s.last ? Math.max(0, dayDiff(s.last, t) - 1) : 0, froze = Math.min(gap, gapCover(s, t));
  if (froze > 0) {
    let left = froze;
    if (s.freeze !== weekOf(t)) { s.freeze = weekOf(t); left--; }
    S.freezes = Math.max(0, (S.freezes | 0) - left);
  }
  s.n += 1 + froze;
  s.last = t; s.best = Math.max(s.best, s.n); persist();
  return { n: s.n, froze, milestone: [100, 50, 30, 14, 7, 3].find((m) => fore < m && s.n >= m) || 0 };
}

// ---------- dagens gåva: sju kort, ett per dag man kommer. En missad dag tar inte bort något ----------
// dag 5 är en sjökista (slumpad last), dag 7 den största (last + frysskydd)
export const GIFTS = [{ cargo: 20 }, { cargo: 30 }, { cargo: 20, freeze: 1 }, { cargo: 40 }, { chest: 1 }, { cargo: 50 }, { cargo: 150, freeze: 1 }];
export const giftReady = () => S.gift.last !== today();
export function takeGift() {
  if (!giftReady()) return null;
  const g = GIFTS[S.gift.i % 7], day = (S.gift.i % 7) + 1;
  const bonus = Math.min(1, streakNow() * 0.1);   // +10 % per dag i rad, högst +100 %
  let cargo = g.chest ? 60 + Math.floor(Math.random() * 5) * 10 : g.cargo;
  cargo = Math.round(cargo * (1 + bonus));
  addCargo(cargo);
  if (g.freeze) S.freezes = Math.min(3, (S.freezes | 0) + g.freeze);
  S.gift.i++; S.gift.last = today();
  persist();
  return { ...g, day, cargo, bonus };
}

// ---------- smeknamn ----------
export function nick() { if (!S.nick) rollNick(); return S.nick; }
export function rollNick() { S.nick = NICK_A[Math.floor(Math.random() * NICK_A.length)] + ' ' + NICK_B[Math.floor(Math.random() * NICK_B.length)]; persist(); return S.nick; }

// ---------- köpen ----------
// usd = reservpriset som visas tills StoreKit har svarat (StoreKit visar spelarens egen valuta)
export const PRODUCTS = {
  pass: { once: true, usd: '$5.99', icon: 'trophy' },
  // 1.2 (p5, G3): ett billigt köp och ett stort. Allt i fyren = passet + Norrskenslampan + 3 000 last.
  allt: { once: true, usd: '$19.99', icon: 'chest', nytt: '1.2', vantaPris: true, badge: ['Best value', 'Bäst värde'] },
  glaspaket: { once: true, usd: '$0.99', icon: 'lamp', nytt: '1.2', vantaPris: true },
  stormnatten: { once: true, usd: '$1.99', icon: 'daily' },
  lotsen: { once: true, usd: '$1.49', icon: 'ship' },
  // 1.1 (E4): paketet för den nya världen och kosmetika (samma prisnivåer som Stormnatten och Lotsen)
  valfjarden: { once: true, usd: '$1.99', icon: 'whale', nytt: '1.1' },
  norrsken: { once: true, usd: '$1.49', icon: 'lamp', nytt: '1.1' },
};
export const ORDER = ['pass', 'allt', 'valfjarden', 'stormnatten', 'lotsen', 'norrsken', 'glaspaket'];
// butikens ordning (u5): erbjudandet först medan det gäller, sedan passet och Allt i fyren, sedan resten
export const shopOrder = () => { const k = offerLeft() > 0 && !owns(S.offerK || 'lotsen') ? S.offerK || 'lotsen' : null; return k ? [k, ...ORDER.filter((x) => x !== k)] : ORDER; };
function readKop() { try { const k = JSON.parse(localStorage.getItem(KOP_KEY) || '{}'); return { own: k.own || {}, tx: k.tx || [] }; } catch { return { own: {}, tx: [] }; } }
export const kop = readKop();
export function persistKop() { try { localStorage.setItem(KOP_KEY, JSON.stringify(kop)); } catch { /* ok */ } }
let unlockAll = false;
try { unlockAll = !window.Capacitor?.isNativePlatform?.() && new URLSearchParams(location.search).has('allt'); } catch { /* ok */ }
if (unlockAll) for (const k of Object.keys(PRODUCTS)) kop.own[k] = true;
// Allt i fyren ger passet och Norrskenslampan
export const owns = (k) => !!kop.own[k] || ((k === 'pass' || k === 'norrsken') && !!kop.own.allt);
export function grantProduct(k) {
  const p = PRODUCTS[k];
  if (!p) return false;
  if (p.once && kop.own[k]) return false;
  kop.own[k] = true;
  persistKop();
  // Startpaket Lotsen: 300 last till hamnen direkt (en gång per köp, även efter en återställning räknas den inte igen)
  if (k === 'lotsen' && !S.seen.lotsenLast) { S.seen.lotsenLast = 1; addCargo(300); }
  // Allt i fyren: 3 000 last (en gång). Lampglaspaketet: rubin, smaragd och safir direkt.
  if (k === 'allt' && !S.seen.alltLast) { S.seen.alltLast = 1; addCargo(3000); }
  if (k === 'glaspaket') { for (const g of GLASPAKET) S.glas[g] = 1; persist(); }
  return true;
}
export function revokeProduct(k) { if (kop.own[k]) { delete kop.own[k]; persistKop(); } }
export const GLASPAKET = ['rubin', 'smaragd', 'safir'];
// Erbjudandet (ligger överst i butiken i 72 timmar, utan nedräkning, eftersom priset är detsamma efteråt; efter session 3 eller när första ön är klar). 1.2 (p2): Startpaket Lotsen bara medan
// Dimskär är låst, annars nästa låsta ö (Stormnatten, sedan Valfjärden). Ett nytt erbjudande tidigast 3 dagar efter
// att det förra slutat, och varje köp erbjuds bara en gång. Allt går alltid att köpa i butiken.
export function offerProduct() {
  const tagna = S.offers || {};
  if (!islandOpen(1) && !owns('lotsen') && !tagna.lotsen && !S.offerK && !(S.offer && !S.offerK)) return 'lotsen';
  for (const ii of [2, 3]) { const k = ISLANDS[ii].pack; if (k && !islandOpen(ii) && !owns(k) && !tagna[k]) return k; }
  return null;
}
export function startOffer() {
  if (offerLeft() > 0) return null;
  const end = S.offer ? S.offer + 72 * 3600e3 : 0;
  if (end && Date.now() - end < 3 * 864e5) return null;
  const k = offerProduct(); if (!k) return null;
  S.offer = Date.now(); S.offerK = k; (S.offers ||= {})[k] = S.offer; persist();
  return k;
}
export const offerLeft = () => (S.offer ? Math.max(0, S.offer + 72 * 3600e3 - Date.now()) : 0);
export const offerKey = () => S.offerK || 'lotsen';

// ---------- hamnen lever (s6): båtarna kommer in med last medan spelaren är borta ----------
// 2 last i timmen per byggnad (bryggan behövs), högst 8 timmar. → last som kom in, eller 0
export function harborWhileAway(now = Date.now()) {
  const last = S.lastSeen || 0; S.lastSeen = now;
  if (!last || S.built < 1) { persist(); return 0; }
  const h = Math.min(8, (now - last) / 3600e3);
  if (h < 1) { persist(); return 0; }
  const n = Math.round(h * 2 * S.built);
  addCargo(n);
  return n;
}
// Fyrmästarens pass lyfts fram i butiken från sjunde speldagen
export const passPitch = () => S.days.length >= 7 && !owns('pass');
