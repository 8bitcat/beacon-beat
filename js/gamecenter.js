// GAME CENTER (1.1, expansion E5): topplistor och prestationer. Pluginet är samma som Imperiums
// (ios-linux/mall/GameCenterPlugin.swift, jsName GameCenter). Id:na skapas i App Store Connect med
// app/tools/asc-gamecenter.mjs och måste vara samma som här.
//   • Spelaren loggas in tyst vid start. Spelet väntar aldrig på Game Center; utan inloggning händer ingenting.
//   • gcRapportera() körs efter varje låt, bygge och köp. En prestation skickas en gång, en topplista bara när
//     resultatet blivit bättre (sparas i localStorage).
//   • I webbläsaren finns inget Game Center: gcFinns() är falskt och knappen syns inte.
import { S, totalStars, islandDone, starsOf } from './state.js';
import { ISLANDS, SONGS, BUILDINGS, DJUR } from './data.js';
import { samlingKlar, djurCount } from './samling.js';

const native = () => { try { return !!window.Capacitor?.isNativePlatform?.(); } catch { return false; } };
const plugin = () => (native() ? window.Capacitor?.Plugins?.GameCenter || null : null) || window.__gcTest || null;

const P = (x) => 'beaconbeat.ach.' + x;
const T = (x) => 'beaconbeat.lb.' + x;
export const ACH = ['forsta_lat', 'sillholmen', 'dimskar', 'stormnatten', 'valfjarden', 'tre_stjarnor', 'lampglas', 'djur', 'svit7', 'hamnen', 'krona', 'guldlampa'];
export const LB = ['stjarnor', 'storm', 'valfjarden'];

const KEY = 'beaconbeat.gc';
let M = (() => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch { return {}; } })();
M.klara ||= []; M.basta ||= {};
const spara = () => { try { localStorage.setItem(KEY, JSON.stringify(M)); } catch { /* fullt */ } };

let inloggad = false, upptagen = false;

export const gcFinns = () => !!plugin();

async function loggaIn() {
  const g = plugin();
  if (!g) return;
  try { inloggad = !!(await g.signIn())?.inloggad; } catch { inloggad = false; }
}

const oIdx = (id) => ISLANDS.findIndex((o) => o.id === id);
const klarO = (id) => { const i = oIdx(id); return i >= 0 && !ISLANDS[i].soon && islandDone(i); };

// läget just nu: vilka prestationer som är klara och vad topplistorna ska ha
export function lage() {
  const klara = [], poang = {};
  if (S.plays > 0) klara.push(P('forsta_lat'));
  if (klarO('sill')) klara.push(P('sillholmen'));
  if (klarO('dim')) klara.push(P('dimskar'));
  if (klarO('storm')) klara.push(P('stormnatten'));
  if (klarO('val')) klara.push(P('valfjarden'));
  if (SONGS.some((s) => starsOf(s.id) >= 3)) klara.push(P('tre_stjarnor'));
  if (samlingKlar()) klara.push(P('lampglas'));
  if (djurCount() >= DJUR.length) klara.push(P('djur'));
  if ((S.streak?.best | 0) >= 7) klara.push(P('svit7'));
  if ((S.built | 0) >= BUILDINGS.length) klara.push(P('hamnen'));
  // 1.2 medaljerna (s2): krona = full combo, guldlampa = alla perfekta, på någon låt och nivå
  const rek = Object.values(S.best || {});
  if (rek.some((r) => r?.krona)) klara.push(P('krona'));
  if (rek.some((r) => r?.lampa)) klara.push(P('guldlampa'));
  poang[T('stjarnor')] = totalStars();
  poang[T('storm')] = Math.max(0, ...Object.values(S.daily || {}).map((d) => d?.score | 0));
  const val = ISLANDS[oIdx('val')];
  poang[T('valfjarden')] = val ? val.songs.reduce((n, s) => n + (S.best[s.id]?.score | 0), 0) : 0;
  return { klara, poang };
}

export async function gcRapportera() {
  const g = plugin();
  if (!g || !inloggad || upptagen) return;
  upptagen = true;
  try {
    const { klara, poang } = lage();
    for (const id of klara) {
      if (M.klara.includes(id)) continue;
      const r = await g.reportAchievement({ id, percent: 100 }).catch(() => null);
      if (r?.ok) { M.klara.push(id); spara(); }
    }
    for (const [id, v] of Object.entries(poang)) {
      if (!(v > (M.basta[id] | 0))) continue;
      const r = await g.submitScore({ leaderboardId: id, score: v }).catch(() => null);
      if (r?.ok) { M.basta[id] = v; spara(); }
    }
  } finally { upptagen = false; }
}

export async function gcVisa() {
  const g = plugin();
  if (!g) return;
  try { await g.show(); } catch { /* Apples ruta tar hand om inloggningen */ }
  // spelaren kan ha loggat in i Apples ruta: prova igen om en stund
  setTimeout(() => loggaIn().then(gcRapportera), 4000);
}

export function gcStart() {
  if (!plugin()) return;
  loggaIn().then(gcRapportera);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !inloggad) loggaIn().then(gcRapportera); });
}
