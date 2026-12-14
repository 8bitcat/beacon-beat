// 1.1-utbyggnaden: lampglasen (samlingen), djuren vid fyren och Norrskensveckan.
// kolla() går igenom vad spelaren har klarat och delar ut det nya. Den kallas efter varje låt, bygge, gåva och köp,
// och vid start, och ger en lista med det som blev nytt (för belöningsrutorna).
import { GLAS, DJUR, EVENT, ISLANDS, SAMLING_LAST, NORRSKEN } from './data.js';
import { S, persist, owns, totalStars, islandDone, starsOf, today, addCargo, dayShips } from './state.js';

const isl = (id) => ISLANDS.findIndex((i) => i.id === id);
const dailyCount = () => Object.values(S.daily || {}).filter((d) => d?.done).length;

// ---------- vad som ger vad ----------
const GLAS_OK = {
  guld: () => true,
  rubin: () => islandDone(isl('sill')),
  smaragd: () => islandDone(isl('dim')),
  safir: () => islandDone(isl('storm')),
  ametist: () => islandDone(isl('val')),
  parla: () => dailyCount() >= 7 || (S.event[EVENT.id]?.dagar?.length || 0) >= EVENT.dagar,
};
const DJUR_OK = {
  mas: () => totalStars() >= 10,
  katt: () => S.built >= 4,
  sal: () => islandDone(isl('dim')),
  lunne: () => (S.streak?.best || 0) >= 7,
  val: () => ISLANDS[isl('val')].songs.every((s) => starsOf(s.id) >= 1),
};

export const hasGlas = (id) => !!S.glas[id] || owns('norrsken');
export const glasCount = () => GLAS.filter((g) => hasGlas(g.id)).length;
export const samlingKlar = () => glasCount() === GLAS.length;
export const hasNorrsken = () => samlingKlar() || owns('norrsken');
export const hasDjur = (id) => !!S.djur[id];
export const djurCount = () => DJUR.filter((d) => hasDjur(d.id)).length;

// → [{ kind: 'glas' | 'djur' | 'samling', id }] som blev nya nu
export function kolla() {
  const nytt = [];
  for (const g of GLAS) if (!S.glas[g.id] && (GLAS_OK[g.id]() || owns('norrsken'))) { S.glas[g.id] = 1; if (!owns('norrsken')) nytt.push({ kind: 'glas', id: g.id }); }
  for (const d of DJUR) if (!S.djur[d.id] && DJUR_OK[d.id]()) { S.djur[d.id] = 1; nytt.push({ kind: 'djur', id: d.id }); if (!S.djurVal) S.djurVal = d.id; }
  if (samlingKlar() && !S.seen.samling) {
    S.seen.samling = 1; addCargo(SAMLING_LAST);
    if (S.lampa === 'guld') S.lampa = NORRSKEN.id;
    nytt.push({ kind: 'samling', id: NORRSKEN.id });
  }
  if (nytt.length) persist();
  return nytt;
}

// ---------- lampan: färgen på ljuset (norrskenet byter färg hela tiden) ----------
const hsl = (h, s, l) => `hsl(${Math.round(h % 360)},${s}%,${l}%)`;
export function lampCol(t = 0) {
  if (S.lampa === NORRSKEN.id && hasNorrsken()) { const h = 120 + Math.sin(t * 0.6) * 70 + Math.sin(t * 0.23) * 40; return [hsl(h, 90, 62), hsl(h + 30, 100, 86)]; }
  const g = GLAS.find((x) => x.id === S.lampa && hasGlas(x.id)) || GLAS[0];
  return g.col;
}
export function valjLampa(id) { if (id === NORRSKEN.id ? hasNorrsken() : hasGlas(id)) { S.lampa = id; persist(); return true; } return false; }
export function valjDjur(id) { if (id === '' || hasDjur(id)) { S.djurVal = S.djurVal === id ? '' : id; persist(); return true; } return false; }

// ---------- Norrskensveckan ----------
export const eventNu = (d = today()) => d >= EVENT.start && d <= EVENT.end;
const ev = () => (S.event[EVENT.id] ||= { dagar: [] });
export const eventDagar = () => S.event[EVENT.id]?.dagar?.length || 0;
export const eventKlartIdag = () => !!S.event[EVENT.id]?.dagar?.includes(today());
// efter en låt: är dagens mål nått? → { last } första gången i dag, annars null
export function eventEfterLat() {
  if (!eventNu() || eventKlartIdag() || dayShips() < EVENT.mal) return null;
  ev().dagar.push(today());
  addCargo(EVENT.last);
  persist();
  return { last: EVENT.last, dagar: eventDagar() };
}

// ---------- «Nytt»-märken (E6): visas tills spelaren har tittat ----------
export const nytt = (k) => !S.seen['nytt_' + k];
export function sett(k) { if (!S.seen['nytt_' + k]) { S.seen['nytt_' + k] = 1; persist(); } }
