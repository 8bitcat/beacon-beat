// Startskärmen (sjökortet med öarna och låtarna) och alla rutor: låten, resultatet, hamnen, dagens storm, dagens
// gåva, sviten, butiken, erbjudandet, kompisar, inställningar, kalibreringen, guiden, fler spel, notisfrågan och pausen.
import { V, PAL, rect, panel, spr, disc, glow, icon, sea, sky, fog, hash, beam } from './gfx.js';
import { Bild, T } from './form.js';
import { oduk, OW, OH, FYRPLATS, byggnad, hamnmark, kompassros } from './scen.js';
import { text, para, textW, fit, wrap, LINE } from './font.js';
import { hit, button, iconButton, modal, scroll, endScroll, scrollTo, pointer, block } from './ui.js';
import { G, say1 } from './app.js';
import { L, LANG, setLang, SPRAK } from './i18n.js';
import { play, music, ambience, musicOn, soundOn, setMusic, setSfx, ctxNow, heardAt } from './sound.js';
import { ISLANDS, SONGS, BUILDINGS, GRIM, MORE, GLAS, DJUR, EVENT, NORRSKEN, SAMLING_LAST, STORY } from './data.js';
import { hasGlas, glasCount, samlingKlar, hasNorrsken, hasDjur, djurCount, lampCol, valjLampa, valjDjur, eventNu, eventDagar, eventKlartIdag, nytt, sett } from './samling.js';
import { gcVisa, gcFinns } from './gamecenter.js';
import {
  S, persist, today, starsOf, totalStars, maxStars, islandStars, islandOpen, songOpen, nextSong, islandDone,
  nextBuilding, canBuild, build, cargoMul, streakNow, giftReady, takeGift, GIFTS, nick, rollNick, owns, ORDER, PRODUCTS,
  offerLeft, passPitch, dayShips, played, medal, nivaStars, nivaKey, shopOrder, offerKey, GLASPAKET,
  mastareOpen, mastareSkepp, nivaFor, nextRun, nivaAv, uppAntal, lastPerSkepp,
} from './state.js';
import { buy, restore, priceText, canBuy, synligIButik } from './shop.js';
import { askOnce, declineAsk, notisOn, setNotis } from './notify.js';
import { vanner } from './vanner.js';
import { VERSION, WEB, APP_STORE_ID } from './config.js';
import { startRun, restartRun, quitRun, resumeRun, drawHand, nivaDiff, norrsken } from './spel.js';
import { dailyStorm } from './daily.js';
import { shareResult } from './share.js';

const openUrl = (u) => { try { window.open(u, '_blank'); } catch { /* ok */ } };
function bar(c, x, y, w, f, col = PAL.lamp) {
  rect(c, x + 1, y - 1, w - 2, 10, PAL.brass4); rect(c, x, y, w, 8, PAL.brass4); rect(c, x + 1, y, w - 2, 8, PAL.brass2); rect(c, x + 1, y, w - 2, 1, PAL.brass0); rect(c, x + 2, y + 1, w - 4, 6, PAL.ink1);
  const fw = Math.round((w - 4) * Math.max(0, Math.min(1, f))); if (fw < 1) return;
  rect(c, x + 2, y + 1, fw, 6, col); rect(c, x + 2, y + 1, fw, 2, PAL.lamp0); rect(c, x + 2, y + 6, fw, 1, PAL.brass3);
}
function stars(c, n, x, y, o = {}) { for (let i = 0; i < 3; i++) text(c, i < n ? '★' : '☆', x + i * 9, y, { color: i < n ? (o.outline ? PAL.lamp : PAL.lamp2) : o.dim || PAL.paper3, outline: i < n ? o.outline : null }); }
export const songName = (s) => L(s.name);
export const islandName = (ii) => L(ISLANDS[ii].name);
export const productName = (k) => L(PTEXT[k].name);

// ---------- att starta en låt ----------
export function playSong(song) { if (!songOpen(song)) { G.show('song', { song }); return; } startRun(song, { niva: nivaFor(song) }); }
export function playNext() { const n = nextRun(); if (!songOpen(n.song)) return playSong(n.song); startRun(n.song, { niva: n.niva }); }
const stegNamn = (b) => (b.niva ? L(['{0}, level {1}', '{0}, nivå {1}'], L(b.name), b.niva) : L(b.name));
export function playDaily() { const d = dailyStorm(today()); startRun(d.song, { daily: true, seed: d.seed }); }
// krogens jukebox (s6): menymusiken kan vara en låt spelaren har spelat
export const menyMusik = () => (S.jukebox && S.jukebox !== 'meny' && played(S.jukebox) ? S.jukebox : 'meny');
export function goHome() { G.go('home'); music(menyMusik()); ambience('amb_hav'); }

// ---------- startskärmen: sjökortet ----------
let view = -1;                                   // vilken ö sjökortet visar (−1 = följ nästa låt)
const shownIsland = () => (view >= 0 ? view : nextSong().ii);
// ön är en målad duk (js/scen.js). En låst ö visas i sjökortets sepia. En klar ö har sin fyr tänd (s8).
function islandShape(c, ii, cx, cy, rx, ry, open) {
  cx = Math.round(cx); cy = Math.round(cy);
  c.drawImage(oduk(ii, ii === 0 ? S.built : 0, open ? null : 'papper'), cx - OW / 2, cy - 76);
  if (!open) return;
  const fx = cx + FYRPLATS.x, fy = cy + FYRPLATS.y, ly = fy - 25, klar = islandDone(ii);
  if (klar) { const a = G.t * 0.8; beam(c, fx, ly, fx + Math.cos(a) * 70, ly + Math.sin(a) * 34, 26, 0.9, PAL.lamp, 1); }
  spr(c, 'fyr_' + ISLANDS[ii].id, fx - 8, fy - 15);
  glow(c, fx, ly, klar ? 22 : 14, PAL.lamp, (klar ? 1.8 : 1) + Math.sin(G.t * 3) * 0.3, 1);
  if (ii === 3) spr(c, 'd_val', cx + 62, cy + 26 + Math.sin(G.t * 1.3) * 1.5);
  if (ii === 4) spr(c, 'd_sal', cx - 78, cy + 26 + Math.sin(G.t * 1.1) * 1);
}
// loggan: guldbokstäver i toner med mörk kant, och BEAT på ett rött band mellan två ljuskäglor
let logg = null;
function logga(c, x, y) {
  if (!logg) {
    logg = document.createElement('canvas'); logg.width = 84; logg.height = 32;
    const g = logg.getContext('2d'), k = document.createElement('canvas'); k.width = 84; k.height = 32;
    const q = k.getContext('2d'); text(q, 'BEACON', 42, 2, { align: 'c', scale: 2, color: '#ffffff' });
    q.globalCompositeOperation = 'source-atop'; [['#fffbe0', 0, 4], ['#ffe27a', 4, 3], ['#ffc52e', 7, 4], ['#e8941a', 11, 3], ['#b8680e', 14, 4]].forEach(([f, yy, h]) => { q.fillStyle = f; q.fillRect(0, yy, 84, h); });
    text(g, 'BEACON', 42, 2, { align: 'c', scale: 2, color: PAL.ink0, outline: PAL.ink0 }); text(g, 'BEACON', 42, 3, { align: 'c', scale: 2, color: PAL.ink0, outline: PAL.ink0 }); g.drawImage(k, 0, 0);
    const b = new Bild(84, 32); b.poly([[22, 19], [62, 19], [58, 25], [62, 31], [22, 31], [26, 25]], (a, v) => T.rod[v === 19 ? 4 : v > 28 ? 1 : a < 28 || a > 55 ? 2 : 3]); b.kontur(0.85); g.drawImage(b.duk(), 0, 0);
    text(g, 'BEAT', 42, 21, { align: 'c', color: PAL.white, shadow: PAL.red3 });
  }
  c.drawImage(logg, Math.round(x - 42), Math.round(y));
}
// norrskenet på papper: genomskinliga band (ljuset kan inte adderas på en ljus bakgrund)
function norrskenKarta(c, x, y, w, t) {
  for (const [off, hue, f] of [[0, 160, 0], [7, 275, 2]]) for (let i = 0; i < w; i += 2) { const u = Math.max(0, Math.sin(i / w * 5 + f + t * 0.25) * 0.6 + 0.5), yy = Math.round(y + off + Math.sin(i * 0.05 + t * 0.6 + f) * 4); for (const [q, l, a] of [[0, 2, 0.55], [2, 4, 0.35], [6, 6, 0.16]]) { c.fillStyle = `hsla(${hue + Math.sin(i * 0.03) * 20},60%,55%,${a * u})`; c.fillRect(Math.round(x + i), yy - q - l, 2, l); } }
}
function nodePos(n, k, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2 + 6, rx = w * 0.38, ry = h * 0.36;
  const a = Math.PI * 0.62 + (n <= 1 ? 0 : k * (Math.PI * 1.7 / (n - 1)));
  return [Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry)];
}
export function drawHome(c) {
  const t = G.t;
  // natthav runt sjökortet
  sky(c, -20, V.H * 0.25, t, 0.25);
  sea(c, V.H * 0.25, V.H + 10, t, 0.3);
  const top = V.top + 4, bot = V.H - V.bot;
  // ---- toppen: sviten, inställningarna, namnet, gåvan ----
  panel(c, V.cx + 3, top, V.cw - 6, 44, 'night');
  logga(c, V.W / 2, top + 5);
  const sn = streakNow(), ev = eventNu();
  // ikonerna har text under sig (u3). Den tredje ikonen är händelsen medan den pågår, annars hamnen.
  // Texten under ikonerna läggs ut efter sin bredd (alla 15 språk). De yttre stannar innanför skärmen, och de inre
  // får platsen mellan grannen och loggan («Harbour» och «Nordlicht» fick inte plats på 30 punkter).
  const logoV = V.W / 2 - textW('BEAT') / 2 - 5, logoH = V.W / 2 + textW('BEAT') / 2 + 5; // texten står i höjd med «BEAT»
  const etikett = (lab, mitt, min, max) => {
    const s = fit(lab, max - min), w = Math.min(textW(s), max - min);
    const x = Math.max(min, Math.min(max - w, mitt - w / 2));
    text(c, s, x + w / 2, top + 32, { align: 'c', color: PAL.sea4 });
    return [x, x + w];
  };
  const ikon = (x, name, fn, o) => iconButton(c, x, top + 5, name, fn, { size: 22, ...o });
  const xs = V.cx + 9, xm = V.cx + 37, xh = V.cx + V.cw - 59, xg = V.cx + V.cw - 31;
  ikon(xs, 'flame', () => G.show('streak'), { badge: sn || null });
  ikon(xm, 'settings', () => G.show('settings'), {});
  if (ev) ikon(xh, 'whale', () => G.show('event'), { kind: 'sea', dot: !eventKlartIdag() && dayShips() === 0 });
  else ikon(xh, 'harbor', () => G.show('harbor'), { dot: canBuild() });
  ikon(xg, 'gift', () => G.show('gift'), { dot: giftReady(), on: giftReady() });
  const [, h1] = etikett(L(['Streak', 'Svit']), xs + 11, V.cx + 2, xs + 11 + 26);
  etikett(L(['Menu', 'Meny']), xm + 11, h1 + 4, logoV);
  const [v4] = etikett(L(['Gift', 'Gåva']), xg + 11, xg + 11 - 21, V.cx + V.cw - 2);
  etikett(ev ? L(['Aurora', 'Norrsken']) : L(['Harbour', 'Hamn']), xh + 11, logoH, v4 - 4);
  TOUR.gava = [V.cx + V.cw - 34, top + 2, 28, 28];

  // ---- sjökortet med en ö i taget ----
  const ii = shownIsland(), is = ISLANDS[ii], open = islandOpen(ii);
  const mx = V.cx + 4, my = top + 52, mw = V.cw - 8, mh = bot - 122 - my;
  panel(c, mx, my, mw, mh, 'chart');
  // kompassros i hörnet
  const kx = mx + mw - 24, ky = my + mh - 24;
  c.drawImage(kompassros(), kx - 14, ky - 14);
  text(c, 'N', kx, ky - 24, { align: 'c', color: PAL.red2 });
  // rubriken: ön och stjärnorna, pilar till de andra öarna
  text(c, islandName(ii), V.W / 2, my + 8, { align: 'c', color: PAL.ink1, scale: 1 });
  if (!is.soon) { const s = `★ ${islandStars(ii)}/${maxStars(ii)}`; text(c, s, V.W / 2, my + 19, { align: 'c', color: PAL.lamp3 }); }
  // pilarna till de andra öarna: 30 × 30 (50 punkter) i kortets övre hörn (u3)
  if (ii > 0) button(c, mx + 4, my + 4, 30, 30, '<', () => { view = ii - 1; }, { kind: 'paper' });
  if (ii < ISLANDS.length - 1) button(c, mx + mw - 34, my + 4, 30, 30, '>', () => { view = ii + 1; }, { kind: 'paper', dot: ii + 1 < ISLANDS.length && ((islandOpen(ii + 1) && !ISLANDS[ii + 1].songs.some((s) => played(s.id))) || ISLANDS.slice(ii + 1).some((q) => q.nytt && nytt('o_' + q.id) && (q.id === 'sal' || !S.seen.ny12))) });
  // ön och låtarna runt den
  const ax = mx + 8, ay = my + 28, aw = mw - 16, ah = mh - 40;
  // sjökortets små tecken: vågor och djupsiffror i sepia
  for (let i = 0; i < 16; i++) { const h = hash('djup' + ii + ',' + i), X = ax + 6 + h % (aw - 24), Y = ay + 14 + (h >>> 9) % (ah - 34); if (Y < my + 38 || (X > kx - 34 && Y > ky - 40) || (X < ax + 40 && Y > ky - 24) || Math.abs(X - ax - aw / 2) < 70 && Math.abs(Y - ay - ah / 2) < 66) continue; if (i % 3) for (let q = 0; q < 9; q++) rect(c, X + q, Y + (q % 4 < 2 ? 0 : 1), 1, 1, PAL.paper3); else text(c, String(4 + h % 37), X, Y, { color: PAL.paper2 }); }
  islandShape(c, ii, ax + aw / 2, ay + ah / 2 + 6, aw * 0.26, ah * 0.2, open);
  if (ii === 1 && open) fog(c, ax, ay + ah * 0.2, aw, ah * 0.6, t, 0.12);
  if (ii === 4) sett('o_sal');
  if (ii === 3) { sett('o_val'); norrskenKarta(c, ax, ay + 18, aw, t); }
  // ett litet skepp som seglar runt på kartan
  const su = (t * 0.03) % 1;
  spr(c, 'skepp_s', ax + 6 + su * (aw - 60), ay + ah - 18 + Math.sin(t * 2) * 1);
  const nx = nextSong();
  const n = is.songs.length;
  const pts = is.songs.map((_, k) => nodePos(n, k, ax, ay, aw, ah));
  for (let k = 0; k < n - 1; k++) {
    const [x1, y1] = pts[k], [x2, y2] = pts[k + 1], m = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 4);
    for (let j = 1; j < m; j++) if (j % 2) rect(c, x1 + (x2 - x1) * j / m, y1 + (y2 - y1) * j / m, 2, 2, played(is.songs[k].id) ? PAL.red2 : PAL.paper3);
  }
  is.songs.forEach((s0, k) => {
    const s = SONGS.find((q) => q.id === s0.id), [x, y] = pts[k], o = songOpen(s), cur = s.id === nx.id && o;
    if (cur) { glow(c, x, y, 20, PAL.lamp, 1.6 + Math.sin(t * 4) * 0.5, 1); }
    if (o) spr(c, 'ring_s', x, y + (cur ? Math.round(Math.sin(t * 4) * 1.5) : 0), { center: true });
    else { disc(c, x, y, 11, PAL.paper3); disc(c, x, y, 10, PAL.paper1); icon(c, 'lock', x - 8, y - 8); }
    if (played(s.id)) stars(c, starsOf(s.id), x - 13, y + 12, { outline: PAL.brass4 });
    else if (o) text(c, String(k + 1), x, y + 11, { align: 'c', color: PAL.ink2 });
    // medaljerna (s2): kronan för full combo, guldlampan för alla perfekta
    if (medal(s.id, 'krona')) crown(c, x - 15, y - 12);
    if (medal(s.id, 'lampa')) goldLamp(c, x + 9, y - 13);
    hit(x - 14, y - 14, 28, 32, () => G.show('song', { song: s }));
  });
  if (!open) {
    const bw = Math.min(190, mw - 30), bh = is.soon ? 64 : owns('pass') ? 78 : 102, bx = V.W / 2 - bw / 2, by = ay + ah / 2 - bh / 2;
    panel(c, bx, by, bw, bh, 'night');
    icon(c, 'lock', bx + 8, by + 8);
    if (is.nytt && nytt('o_' + is.id)) nyMarke(c, bx + bw - 26, by - 6);
    if (is.soon) {
      text(c, L(['Coming soon', 'Kommer snart']), bx + 28, by + 12, { color: PAL.lamp });
      para(c, L(is.about), bx + 8, by + 28, bw - 16, { color: PAL.sea4 });
    } else {
      text(c, L(['Collect {0} ★ to sail here', 'Samla {0} ★ för att segla hit'], is.need), bx + 28, by + 8, { color: PAL.lamp });
      text(c, L(['You have {0} ★', 'Du har {0} ★'], totalStars()), bx + 28, by + 19, { color: PAL.sea4 });
      const b2 = owns('pass') ? 0 : 24;
      button(c, bx + 8, by + bh - 30 - b2, bw - 16, 22, L(['Open now: {0}', 'Öppna nu: {0}'], priceText(is.pack)), () => G.show('shop', { mark: is.pack, fran: 'las_o' }), { kind: 'brass', icon: 'shop' });
      // passet bredvid öns köp (p4): alla öar nu och de som kommer
      if (b2) button(c, bx + 8, by + bh - 28, bw - 16, 20, L(['Every island: {0}', 'Alla öar: {0}'], productName('pass')), () => G.show('shop', { mark: 'pass', fran: 'las_pass' }), { kind: 'night', icon: 'trophy' });
      text(c, productName(is.pack), V.W / 2, by + 33, { align: 'c', color: PAL.paper1 });
    }
  }
  const pby = my + mh - 28;
  if (passPitch() && open) button(c, mx + 6, pby, 86, 20, L(['Master pass', 'Fyrpasset']), () => G.show('shop', { mark: 'pass', fran: 'fyrpasset' }), { kind: 'brass', icon: 'trophy' });
  // en ny ö: båten seglar dit på sjökortet (a9)
  if (G.nyO && !G.modal) drawNyO(c, mx, my, mw, mh, ax, ay, aw, ah);

  // ---- spela-knappen ----
  const by = bot - 114, bx = V.cx + 6, bw = V.cw - 12;
  const { song: s, mastare } = nextRun();
  text(c, L(['Next: {0} · {1}', 'Nästa: {0} · {1}'], songName(s), mastare ? L(['Master', 'Fyrmästare']) : islandName(s.ii)), V.W / 2, by + 2, { align: 'c', color: PAL.paper, outline: PAL.ink0 });
  button(c, bx, by + 14, bw, 32, L(['PLAY', 'SPELA']), () => { view = -1; playNext(); }, { kind: 'red', icon: 'play' });
  TOUR.spela = [bx, by + 12, bw, 36];
  // lasten till hamnen: en riktig knapp (u3), grön när något kan byggas
  const nb = nextBuilding();
  const lab = !nb ? L(['{0} cargo · the harbour is complete', '{0} last · hamnen är klar'], S.cargo) : canBuild() ? L(['{0} cargo · Build: {1}!', '{0} last · Bygg: {1}!'], S.cargo, stegNamn(nb)) : L(['{0} cargo · {1}: {2}', '{0} last · {1}: {2}'], S.cargo, stegNamn(nb), nb.cost);
  button(c, bx, by + 50, bw, 20, lab, () => G.show('harbor'), { kind: canBuild() ? 'green' : 'night', icon: 'cargo' });

  // ---- flikraden: dagens storm, hamnen, butiken, kompisar ----
  const ry = bot - 42, gw = Math.floor((V.cw - 12 - 12) / 5);
  const done = !!S.daily[today()]?.done;
  [['daily', L(['Storm', 'Storm']), () => G.show('daily'), !done, 'sea'],
    ['lamp', L(['Lamp', 'Lampan']), () => { sett('fyren'); G.show('fyren'); }, false, 'brass', nytt('fyren')],
    ['harbor', L(['Harbour', 'Hamnen']), () => G.show('harbor'), canBuild(), 'brass'],
    ['shop', L(['Shop', 'Butik']), () => { sett('butik'); G.show('shop', { fran: 'flik' }); }, offerLeft() > 0 && !owns(offerKey()), 'brass', nytt('butik')],
    ['friends', L(['Friends', 'Vänner']), () => G.show('friends'), false, 'brass']].forEach(([ic, lab, fn, d, kind, ny], i) => {
    const x = V.cx + 6 + i * (gw + 3);
    button(c, x, ry, gw, 36, '', fn, { kind, dot: d });
    icon(c, ic, x + gw / 2 - 8, ry + 3);
    text(c, fit(lab, gw - 4), x + gw / 2, ry + 21, { align: 'c', color: kind === 'sea' ? PAL.paper : PAL.ink1 });
    if (ny) nyMarke(c, x + gw - 18, ry - 4);
    if (ic === 'harbor') TOUR.hamn = [x, ry, gw, 36];
  });
  drawTour(c);
}

// ---------- medaljerna (s2) ----------
export function crown(c, x, y) {
  spr(c, 'krona', x, y);
}
export function goldLamp(c, x, y) {
  spr(c, 'guldlampa', x, y);
  glow(c, x + 3, y + 4, 6, PAL.lamp, 0.6);
}

// ---------- en ny ö (a9): kursen ritas och båten seglar dit, med en lapp «Ny ö!» ----------
function drawNyO(c, mx, my, mw, mh, ax, ay, aw, ah) {
  if (G.nyO.t0 == null) { G.nyO.t0 = G.t; view = G.nyO.ii; play('ny_o', 0.6); }
  const u = (G.t - G.nyO.t0) / 2.6;
  if (u >= 1) { G.nyO = null; return; }
  const k = Math.min(1, u * 1.4), x0 = mx + 10, y0 = ay + ah - 10, x1 = ax + aw / 2 - 8, y1 = ay + ah / 2 + 10;
  for (let i = 0; i < 24; i++) if (i % 2 === 0 && i / 24 < k) rect(c, x0 + (x1 - x0) * i / 24, y0 + (y1 - y0) * i / 24 + Math.sin(i * 0.7) * 3, 3, 1, PAL.red2);
  spr(c, 'skepp_s', x0 + (x1 - x0) * k - 8, y0 + (y1 - y0) * k - 12 + Math.sin(G.t * 3));
  if (Math.floor(G.t * 3) % 2 || u > 0.5) { const s = L(['New island!', 'Ny ö!']), w = textW(s, 2) + 16; panel(c, V.W / 2 - w / 2, my + 30, w, 24, 'night', false); text(c, s, V.W / 2, my + 35, { align: 'c', scale: 2, color: PAL.lamp }); }
}

// ---------- rundturen efter första låten (u4, grundregel 1c) ----------
// Resten av skärmen tonas ned och knappen lyser. Guiden går vidare när spelaren trycker på just den knappen.
const TOUR = {};
try { window.__tour = TOUR; } catch { /* ok */ }
const TOUR_TEXT = {
  hamn: () => (canBuild() ? ['The ships brought cargo! Tap the Harbour and build the pier.', 'Skeppen gav dig last! Tryck på Hamnen och bygg bryggan.'] : ['Saved ships bring cargo. Tap the Harbour to see what you can build.', 'Räddade skepp ger last. Tryck på Hamnen och se vad du kan bygga.']),
  gava: () => ['A gift waits for you every day. Tap the gift.', 'Varje dag väntar en gåva. Tryck på gåvan.'],
  spela: () => ['Ready for the next storm? Tap PLAY.', 'Redo för nästa storm? Tryck på SPELA.'],
};
function tourDone(how) { G.tour = null; S.seen.tour = 1; persist(); G.st8(how); }
function drawTour(c) {
  if (!G.tour || G.modal || G.queue.length || G.nyO) return;
  // stegen inne i rutorna är klara när rutan har stängts
  if (G.tour === 'bygg') G.tour = giftReady() ? 'gava' : 'spela';
  if (G.tour === 'tagava') G.tour = 'spela';
  if (G.tour === 'gava' && !giftReady()) G.tour = 'spela';
  const step = G.tour, tg = TOUR[step];
  if (!tg) return;
  const [x, y, w, h] = tg, pad = 3, X = x - pad, Y = y - pad, W = w + pad * 2, H = h + pad * 2;
  const dim = 'rgba(4,10,18,0.74)';
  rect(c, 0, 0, V.W, Y, dim); rect(c, 0, Y + H, V.W, V.H - Y - H, dim); rect(c, 0, Y, X, H, dim); rect(c, X + W, Y, V.W - X - W, H, dim);
  const pulse = Math.floor(G.t * 4) % 2 ? PAL.lamp : PAL.lamp0;
  rect(c, X, Y, W, 1, pulse); rect(c, X, Y + H - 1, W, 1, pulse); rect(c, X, Y, 1, H, pulse); rect(c, X + W - 1, Y, 1, H, pulse);
  // handen: under knappen och pekar uppåt för gåvan, ovanför och pekar nedåt för knapparna nere
  const bob = Math.round(Math.abs(Math.sin(G.t * 5)) * 4);
  const up = y < V.H / 2;
  if (up) drawHand(c, x + w / 2 - 7, y + h + 4 + bob); else drawHandDown(c, x + w / 2 - 7, y - 26 - bob);
  // Grims ruta
  const bw = V.cw - 16, bx = V.cx + 8, s = L(TOUR_TEXT[step]()), rows = wrap(s, bw - 50).length, bh = Math.max(44, rows * LINE + 34);
  const byy = up ? y + h + 34 : Math.max(V.top + 60, y - 34 - bh);
  block();
  panel(c, bx, byy, bw, bh, 'chart', false);
  rect(c, bx + 5, byy + 5, 30, 28, PAL.ink0); rect(c, bx + 6, byy + 6, 28, 26, PAL.sea1);
  spr(c, 'grim', bx + 8, byy + 8, { f: Math.floor(G.t * 4) % 2 });
  text(c, 'Grim', bx + 42, byy + 5, { color: PAL.red2 });
  para(c, s, bx + 42, byy + 16, bw - 48, { color: PAL.ink1 });
  button(c, bx + bw - 76, byy + bh - 20, 70, 16, L(['Skip', 'Hoppa över']), () => tourDone('tour_hoppa'), { kind: 'paper' });
  // bara den utpekade knappen går att trycka på
  hit(x, y, w, h, () => {
    if (step === 'hamn') { G.tour = 'bygg'; G.show('harbor'); }
    else if (step === 'gava') { G.tour = 'tagava'; G.show('gift'); }
    else if (step === 'spela') { tourDone('tour_klar'); view = -1; playNext(); }
  });
}
export function drawHandDown(c, x, y) {
  spr(c, 'hand_ner', x, y);
}

// «NY»-märket (1.1, E6): en liten röd lapp som blinkar
function nyMarke(c, x, y) {
  if (S.seen.ny12) return;   // bara för den som spelade före 1.1 (m6)
  const s = L(['NEW', 'NY']), w = textW(s) + 6;
  rect(c, x - 1, y - 1, w + 2, 11, PAL.ink0); rect(c, x, y, w, 9, Math.floor(G.t * 2) % 2 ? PAL.red1 : PAL.red0);
  text(c, s, x + 3, y + 1, { color: PAL.paper });
}

// ---------- rutorna ----------
const M = {};
export function drawModal(c) { c.save(); M[G.modal]?.(c, G.mdata || {}); c.restore(); }
// rutan som just stängdes fälls ihop (a7). Dess knappar spärras, och rutor med egna klockor (takten) hoppas över.
export function drawClosing(c) {
  const cl = G.closing;
  if (!cl || G.modal) return;
  if (G.t - cl.t > 0.12 || !M[cl.m] || cl.m === 'calib' || cl.m === 'pause' || cl.m === 'guide') { G.closing = null; return; }
  c.save(); c.globalAlpha = Math.max(0, 1 - (G.t - cl.t) / 0.12); G.drawingClosed = true;
  try { M[cl.m](c, cl.d || {}); } finally { G.drawingClosed = false; c.restore(); }
  block();
}

M.pause = (c) => {
  const go = () => { G.close(); resumeRun(); };
  const r = modal(c, 190, 150, L(['Paused', 'Paus']), go);
  button(c, r.x + 4, r.y + 4, r.w - 8, 26, L(['Continue', 'Fortsätt']), go, { kind: 'red', icon: 'play' });
  button(c, r.x + 4, r.y + 36, r.w - 8, 22, L(['Start over', 'Börja om']), () => { G.modal = null; G.queue = []; restartRun(); }, { icon: 'restore' });
  button(c, r.x + 4, r.y + 64, r.w - 8, 22, L(['Settings', 'Inställningar']), () => { G.modal = 'settings'; }, { icon: 'settings' });
  button(c, r.x + 4, r.y + 92, r.w - 8, 22, L(['Sea chart', 'Sjökortet']), () => { G.modal = null; G.queue = []; quitRun(); goHome(); }, { kind: 'sea', icon: 'map' });
};

// låten: namn, stil, nivån (Lätt/Normal/Fyrmästare, s1), svårigheten, bästa resultat, medaljerna (s2) och SPELA.
// Under SPELA: snabbstorm på 30 s (s4) och övning i 75 % tempo (s3).
const NIVAER = [['l', ['Easy', 'Lätt']], ['n', ['Normal', 'Normal']], ['f', ['Master', 'Fyrmästare']]];
M.song = (c, d) => {
  const s = d.song, o = songOpen(s), niva = nivaFor(s), best = S.best[nivaKey(s.id, niva)];
  const r = modal(c, 232, o ? 262 : 196, songName(s), G.close);
  text(c, islandName(s.ii) + ' · ' + L(s.style), r.x + r.w / 2, r.y + 2, { align: 'c', color: PAL.ink3 });
  if (!o) {
    for (let i = 0; i < 5; i++) { disc(c, r.x + r.w / 2 - 24 + i * 12, r.y + 20, 4, PAL.ink0); disc(c, r.x + r.w / 2 - 24 + i * 12, r.y + 20, 3, i < s.diff ? PAL.lamp : PAL.paper2); }
    const y = r.y + 46;
    if (!islandOpen(s.ii)) {
      const is = ISLANDS[s.ii];
      para(c, L(['Collect {0} ★ to sail to {1}, or open it in the shop.', 'Samla {0} ★ för att segla till {1}, eller öppna den i butiken.'], is.need, islandName(s.ii)), r.x + 4, y, r.w - 8, { color: PAL.ink2, align: 'c' });
      if (is.pack) button(c, r.x + 8, r.y + r.h - 30, r.w - 16, 24, productName(is.pack), () => { G.modal = 'shop'; G.mdata = { mark: is.pack, fran: 'lat_last' }; G.seen('shop', G.mdata); }, { kind: 'brass', icon: 'shop' });
    } else para(c, L(['Play {0} first.', 'Spela {0} först.'], songName(ISLANDS[s.ii].songs[s.k - 1])), r.x + 4, y, r.w - 8, { color: PAL.ink2, align: 'c' });
    return;
  }
  // nivåerna: tre knappar med nivåns stjärnor
  const nw = Math.floor((r.w - 8) / 3);
  NIVAER.forEach(([k, lab], i) => {
    const x = r.x + i * (nw + 4), on = niva === k;
    // Fyrmästaren öppnas en låt i taget: hänglåset visar hur många räddade skepp som krävs, och ett tryck säger hur många som är kvar
    if (k === 'f' && !mastareOpen(s)) {
      const kvar = mastareSkepp(s) - S.ships;
      button(c, x, r.y + 14, nw, 22, '', () => say1(L(['Save {0} more ships to open the master level here.', 'Rädda {0} skepp till så öppnas Fyrmästarnivån här.'], kvar)), { kind: 'night' });
      icon(c, 'lock', x + 3, r.y + 16);
      text(c, `${S.ships}/${mastareSkepp(s)}`, x + 10 + nw / 2, r.y + 20, { align: 'c', color: PAL.paper1 });
      return;
    }
    button(c, x, r.y + 14, nw, 22, '', () => { S.nivaVal = k; persist(); }, { kind: on ? 'red' : 'paper' });
    text(c, fit(L(lab), nw - 6), x + nw / 2, r.y + 17, { align: 'c', color: on ? PAL.paper : PAL.ink1 });
    const ns = nivaStars(s.id, k);
    for (let q = 0; q < 3; q++) rect(c, x + nw / 2 - 7 + q * 5, r.y + 28, 3, 3, q < ns ? PAL.lamp : on ? PAL.red3 : PAL.paper3);
  });
  // svårigheten för vald nivå som fem lampor
  const dd = Math.max(1, Math.min(5, nivaDiff(s, niva)));
  for (let i = 0; i < 5; i++) { disc(c, r.x + r.w / 2 - 24 + i * 12, r.y + 46, 4, PAL.ink0); disc(c, r.x + r.w / 2 - 24 + i * 12, r.y + 46, 3, i < dd ? PAL.lamp : PAL.paper2); }
  text(c, L(['{0} ships · {1} bpm', '{0} skepp · {1} bpm'], s.ships, s.bpm), r.x + r.w / 2, r.y + 56, { align: 'c', color: PAL.ink2 });
  let y = r.y + 72;
  if (best) {
    stars(c, best.stars, r.x + r.w / 2 - 13, y, { outline: PAL.brass4 });
    text(c, L(['Best {0} · {1}% · {2}/{3} ships', 'Bäst {0} · {1}% · {2}/{3} skepp'], best.score, Math.round(best.acc * 100), best.ships, s.ships), r.x + r.w / 2, y + 14, { align: 'c', color: PAL.ink1 });
  } else para(c, niva === 'f' ? L(['The master level: more buoys, faster. For the steadiest hands.', 'Fyrmästarnivån: fler bojar, snabbare. För de stadigaste händerna.']) : niva === 'l' ? L(['The easy level: fewer buoys. Counts up to two stars for the islands.', 'Lätta nivån: färre bojar. Räknas upp till två stjärnor för öarna.']) : L(['Not played yet. Keep the light in time and guide every ship home.', 'Inte spelad än. Håll ljuset i takt och lotsa hem varje skepp.']), r.x + 4, y, r.w - 8, { color: PAL.ink2, align: 'c' });
  // medaljerna
  y += 30;
  const kr = medal(s.id, 'krona'), gl = medal(s.id, 'lampa');
  crown(c, r.x + 8, y); text(c, L(['Full combo', 'Full combo']), r.x + 20, y + 1, { color: kr ? PAL.ink1 : PAL.paper4 });
  if (kr) icon(c, 'check', r.x + 20 + textW(L(['Full combo', 'Full combo'])) + 2, y - 4);
  goldLamp(c, r.x + r.w / 2 + 6, y - 1); text(c, L(['All perfect', 'Alla perfekta']), r.x + r.w / 2 + 17, y + 1, { color: gl ? PAL.ink1 : PAL.paper4 });
  button(c, r.x + 8, r.y + r.h - 58, r.w - 16, 28, L(['PLAY', 'SPELA']), () => { G.close(); view = -1; startRun(s, { niva }); }, { kind: 'red', icon: 'play' });
  const hw = (r.w - 6) / 2;
  button(c, r.x, r.y + r.h - 24, hw, 22, L(['Quick storm 30 s', 'Snabbstorm 30 s']), () => { G.close(); view = -1; startRun(s, { niva, kort: true }); }, { kind: 'sea', icon: 'daily' });
  button(c, r.x + hw + 6, r.y + r.h - 24, hw, 22, L(['Practice 75 %', 'Öva 75 %']), () => { G.close(); view = -1; startRun(s, { niva, practice: true }); }, { kind: 'brass', icon: 'calib' });
};

// ---------- resultatet ----------
const GRADE_COL = { S: PAL.lamp, A: PAL.grn1, B: PAL.sea2, C: PAL.paper4, D: PAL.red1 };
// Grims replik följer skeppen (m5, u6): alla i hamn → beröm även med få stjärnor
function grimLine(song, res, t0) {
  const all = res.saved === res.ships, most = res.saved >= res.ships * 0.6;
  const g = all ? (res.stars >= 3 ? GRIM.good : GRIM.alla) : most ? GRIM.ok : GRIM.bad;
  return L(g[(hash(song.id + (t0 || 0)) >>> 0) % g.length], res.ships);
}
M.result = (c, d) => {
  const { song, r: res, cargo } = d, t0 = d.t0 || 0, age = G.t - t0;
  const title = d.daily ? L(["Today's storm", 'Dagens storm']) : d.practice ? L(['Practice: {0}', 'Övning: {0}'], songName(song)) : d.kort ? L(['Quick storm: {0}', 'Snabbstorm: {0}'], songName(song)) : songName(song);
  const r = modal(c, 240, 284, fit(title, 200), null);
  // betyget och stjärnorna. Poängen räknas upp, sedan hoppar stjärnorna in (a8).
  const k = Math.min(1, age / 0.9);
  glow(c, r.x + 30, r.y + 22, 24, GRADE_COL[res.grade], 0.9 * k);
  if (k >= 1) text(c, res.grade, r.x + 30, r.y + 8, { align: 'c', scale: 3, color: GRADE_COL[res.grade], outline: PAL.ink0 });
  for (let i = 0; i < 3; i++) { const on = i < res.stars && age > 0.9 + i * 0.25, pop = on ? Math.max(0, 1 - (age - 0.9 - i * 0.25) * 4) : 0; if (on && pop > 0.9 && !d['s' + i]) { d['s' + i] = 1; play('stjarna', 0.6, 1 + i * 0.1); } text(c, on ? '★' : '☆', r.x + 76 + i * 22, r.y + 6 - pop * 4, { scale: 2, color: on ? PAL.lamp : PAL.paper3, outline: PAL.ink0 }); }
  text(c, String(Math.round(res.score * (1 - (1 - k) * (1 - k)))), r.x + 76, r.y + 28, { color: PAL.ink1, scale: 1 });
  if (d.res?.newBest && !d.res.first && k >= 1) text(c, L(['New best!', 'Nytt rekord!']), r.x + r.w - 2, r.y + 28, { align: 'r', color: PAL.red2 });
  let y = r.y + 46;
  // skeppen tänds ett i taget
  const per = Math.min(19, Math.floor((r.w - 8) / res.ships));
  for (let i = 0; i < res.ships; i++) spr(c, 'i_ship', r.x + 2 + i * per, y, i < res.saved && age > 0.2 + i * 0.08 ? {} : { alpha: 0.25 });
  y += 18;
  text(c, L(['{0} of {1} ships saved', '{0} av {1} skepp räddade'], res.saved, res.ships), r.x + 2, y, { color: PAL.ink1 });
  text(c, L(['{0}% in time · combo {1}', '{0}% i takt · combo {1}'], Math.round(res.acc * 100), res.maxCombo), r.x + 2, y + 12, { color: PAL.ink3 });
  y += 26;
  // en ny medalj (s2)
  const md = d.res?.medal;
  if (md) { if (md === 'krona') crown(c, r.x, y - 1); else goldLamp(c, r.x, y - 2); text(c, md === 'krona' ? L(['Crown! Full combo', 'Krona! Full combo']) : L(['Gold lamp! Every buoy perfect', 'Guldlampan! Varje boj perfekt']), r.x + 14, y, { color: PAL.red2 }); y += 13; }
  if (d.practice) { para(c, L(['Practice gives no stars or cargo. Play it for real when you are ready.', 'Övningen ger inga stjärnor eller last. Spela på riktigt när du är redo.']), r.x + 2, y, r.w - 4, { color: PAL.ink3 }); y += 24; }
  else {
    icon(c, 'cargo', r.x, y - 2); text(c, L(['+{0} cargo for the harbour', '+{0} last till hamnen'], cargo), r.x + 18, y + 2, { color: PAL.wood1 });
    if (cargoMul() > 1) text(c, '×2', r.x + r.w - 2, y + 2, { align: 'r', color: PAL.lamp3 });
    // lasten flyger iväg till hamnen
    if (age > 1.0 && age < 1.8) for (let i = 0; i < 4; i++) { const u = Math.min(1, (age - 1.0 - i * 0.1) / 0.6); if (u > 0 && u < 1) icon(c, 'cargo', r.x + 2 + u * (r.w - 10), y - 2 - u * 70 - Math.sin(u * Math.PI) * 14, { alpha: 1 - u }); }
    if (age > 1.0 && !d.lastLjud) { d.lastLjud = 1; play('last', 0.5); }
    // passet där spelaren är (p4): vad dubbel last hade gett nu
    if (!owns('pass') && cargo > 0) { const s2 = L(["With the Master's Pass: +{0} more cargo", 'Med Fyrmästarens pass: +{0} last till'], cargo); text(c, s2, r.x + 18, y + 13, { color: PAL.sea2 }); hit(r.x, y + 10, r.w, 12, () => { G.close(); G.show('shop', { mark: 'pass', fran: 'resultat' }); }); }
    y += 26;
  }
  spr(c, 'grim', r.x - 2, y - 4, { f: Math.floor(G.t * 4) % 2 });
  para(c, '«' + grimLine(song, res, t0) + '»', r.x + 24, y + 2, r.w - 26, { color: PAL.ink2 });
  y = r.y + r.h - 58;
  const nr = nextRun(), nx = nr.song, niva = d.niva || 'n';
  const share = () => shareResult(d.daily ? { ...dailyStorm(today()), rec: S.daily[today()] } : { song, rec: { stars: res.stars, score: res.score } });
  if (d.daily) {
    button(c, r.x, y, r.w / 2 - 3, 26, L(['Again', 'Igen']), () => { G.close(); playDaily(); }, { kind: 'red', icon: 'restore' });
    button(c, r.x + r.w / 2 + 3, y, r.w / 2 - 3, 26, L(['Share', 'Dela']), share, { kind: 'sea', icon: 'share' });
  } else if (d.practice) {
    button(c, r.x, y, r.w, 26, L(['Play it for real', 'Spela på riktigt']), () => { G.close(); startRun(song, { niva }); }, { kind: 'red', icon: 'play' });
  } else if (d.kort) {
    button(c, r.x, y, r.w, 26, L(['Play the whole song', 'Spela hela låten']), () => { G.close(); startRun(song, { niva }); }, { kind: 'red', icon: 'play' });
  } else if (res.stars >= 1 && nx.id !== song.id) {
    button(c, r.x, y, r.w, 26, L(['NEXT: {0}', 'NÄSTA: {0}'], songName(nx)), () => { G.close(); startRun(nx, { niva: nr.niva }); }, { kind: 'red', icon: 'play' });
  } else button(c, r.x, y, r.w, 26, L(['Try again', 'Försök igen']), () => { G.close(); startRun(song, { niva }); }, { kind: 'red', icon: 'restore' });
  y += 32;
  const tw = (r.w - 8) / 3;
  if (!d.daily && !d.practice && (d.kort || (res.stars >= 1 && nx.id !== song.id))) {
    button(c, r.x, y, tw, 22, L(['Again', 'Igen']), () => { G.close(); startRun(song, { niva, kort: !!d.kort }); }, { kind: 'brass', icon: 'restore' });
    button(c, r.x + tw + 4, y, tw, 22, L(['Chart', 'Sjökort']), () => { G.close(); goHome(); }, { kind: 'sea', icon: 'map' });
    button(c, r.x + (tw + 4) * 2, y, tw, 22, L(['Share', 'Dela']), share, { kind: 'sea', icon: 'share' });
  } else if (!d.daily && !d.practice) {
    button(c, r.x, y, r.w / 2 - 3, 22, L(['Sea chart', 'Sjökortet']), () => { G.close(); goHome(); }, { kind: 'sea', icon: 'map' });
    button(c, r.x + r.w / 2 + 3, y, r.w / 2 - 3, 22, L(['Share', 'Dela']), share, { kind: 'sea', icon: 'share' });
  } else button(c, r.x, y, r.w, 22, L(['Sea chart', 'Sjökortet']), () => { G.close(); goHome(); }, { kind: 'sea', icon: 'map' });
};

// Grims berättelse när en ö är klar (s8): fyren där tänds
M.story = (c, d) => {
  const ii = d.ii, st = STORY[ISLANDS[ii].id];
  const r = modal(c, 226, 230, L(['The light on {0}', 'Fyren på {0}'], islandName(ii)), G.close, 'night');
  glow(c, r.x + r.w / 2, r.y + 22, 26 + Math.sin(G.t * 3) * 4, PAL.lamp, 1.4);
  const a = G.t * 1.2; beam(c, r.x + r.w / 2, r.y + 14, r.x + r.w / 2 + Math.cos(a) * 80, r.y + 20 + Math.sin(a) * 14, 14, 0.6, PAL.lamp0);
  spr(c, 'fyr_' + ISLANDS[ii].id, r.x + r.w / 2 - 8, r.y + 24);
  spr(c, 'grim', r.x, r.y + 48, { f: Math.floor(G.t * 4) % 2 });
  para(c, st ? L(st) : '', r.x + 26, r.y + 50, r.w - 30, { color: PAL.paper });
  button(c, r.x + 30, r.y + r.h - 26, r.w - 60, 22, L(['The light is lit', 'Fyren är tänd']), G.close, { kind: 'red' });
};

// ---------- hamnen på Sillholmen ----------
function drawBuilding(c, i, x, y) {
  const b = BUILDINGS[i].id;
  c.drawImage(byggnad(b), Math.round(x) - 4, Math.round(y) - 36);
  if (b === 'rokeri') for (let k = 0; k < 4; k++) { const u = (G.t * 0.5 + k / 4) % 1; c.save(); c.globalAlpha = 0.6 * (1 - u); disc(c, x + 11 + Math.sin(G.t * 1.4 + k) * 2 + u * 5, y - 24 - u * 16, 1.5 + u * 2.5, '#dfe6ea'); c.restore(); }
  else if (b === 'krog') glow(c, x + 23, y - 9, 9, PAL.lamp, 0.8);
  else if (b === 'museum') glow(c, x + 11, y - 16, 8, PAL.lamp, 0.7);
  else if (b === 'fyrgard') for (let q = 0; q < 5; q++) { const l = 8 + Math.round(Math.sin(G.t * 5 + q * 0.6)); rect(c, x + 26, y - 25 + q, l, 1, q === 2 ? PAL.lamp : PAL.sea2); rect(c, x + 28, y - 25 + q, 1, 1, PAL.lamp); }
}
// platserna i hamnen (från bryggan och uppåt) i en ruta 200 × 96
const SPOTS = [[16, 86], [52, 72], [86, 68], [122, 64], [156, 72], [36, 56], [96, 52], [134, 48], [66, 44], [170, 54], [114, 38], [148, 40], [44, 42], [80, 34]];
function harborScene(c, x, y, w, h) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.drawImage(hamnmark(Math.round(w), Math.round(h)), Math.round(x), Math.round(y));
  sea(c, y + h * 0.8, y + h, G.t, 0.15, 'natt');
  spr(c, 'fyren', x + w - 22, y + h * 0.42 - 16); glow(c, x + w - 14, y + h * 0.42 - 25, 12, PAL.lamp, 1.3);
  const sx = w / 200, sy = h / 96;
  // bakifrån och fram, så att husen längre ner står framför
  const ordning = BUILDINGS.map((_, i) => i).filter((i) => i < S.built).sort((a, b) => SPOTS[a][1] - SPOTS[b][1]);
  for (const i of ordning) {
    const bx = x + SPOTS[i][0] * sx, by = y + SPOTS[i][1] * sy, ny = G.byggd && G.byggd.i === i ? G.t - G.byggd.t0 : 9;
    // en ny byggnad reser sig ur marken med damm och en flagga (a9)
    if (ny < 1.0) { const u = ny / 1.0, e = 1 - (1 - u) * (1 - u); c.save(); c.beginPath(); c.rect(bx - 8, by - 40, 50, 41); c.clip(); c.translate(0, Math.round((1 - e) * 30)); drawBuilding(c, i, bx, by); c.restore();
      for (let q = 0; q < 10; q++) { const a = q / 10 * Math.PI, rr = 4 + u * 18; rect(c, bx + 8 + Math.cos(a) * rr * (q % 2 ? 1 : -1), by - Math.sin(a) * rr * 0.4, 2, 2, `rgba(220,205,170,${1 - u})`); } }
    else drawBuilding(c, i, bx, by);
    // en liten lykta per utbyggnad längs husets fot
    for (let q = 1; q < nivaAv(i); q++) rect(c, bx + (q - 1) * 3, by + 1, 2, 2, PAL.lamp);
    if (ny < 2.5 && ny > 0.8) { const fx = bx + 4, fy = by - 30; rect(c, fx, fy, 1, 12, PAL.ink1); for (let q = 0; q < 5; q++) rect(c, fx + 1, fy + q, 6 + Math.round(Math.sin(G.t * 8 + q) * 1), 1, q < 2 ? PAL.red1 : q === 2 ? PAL.paper : PAL.red1); }
  }
  // nästa plats blinkar
  const nb = S.built;
  if (nb < BUILDINGS.length && !nextBuilding()?.niva && Math.floor(G.t * 2) % 2) { const px = x + SPOTS[nb][0] * sx, py = y + SPOTS[nb][1] * sy; rect(c, px, py - 1, 10, 1, PAL.lamp); rect(c, px, py - 10, 1, 9, PAL.lamp); rect(c, px + 9, py - 10, 1, 9, PAL.lamp); }
  c.restore();
}
const KROG = BUILDINGS.findIndex((b) => b.id === 'krog');
M.harbor = (c) => {
  const krog = S.built > KROG;
  const r = modal(c, 236, krog ? 290 : 262, L(['Herring Holm harbour', 'Hamnen på Sillholmen']), G.close);
  // krogens jukebox (s6): menymusiken blir en låt du har spelat
  if (krog) {
    const list = ['meny', ...SONGS.filter((q) => played(q.id)).map((q) => q.id)], cur = menyMusik();
    const lab = cur === 'meny' ? L(['The inn plays: the sea shanty', 'Krogen spelar: sjömansvisan']) : L(['The inn plays: {0}', 'Krogen spelar: {0}'], songName(SONGS.find((q) => q.id === cur)));
    button(c, r.x + 8, r.y + r.h - 24, r.w - 16, 22, lab, () => { const i = list.indexOf(cur); S.jukebox = list[(i + 1) % list.length]; persist(); music(menyMusik()); G.st8('jukebox'); }, { kind: 'sea', icon: 'music' });
  }
  harborScene(c, r.x, r.y, r.w, 104);
  let y = r.y + 110;
  icon(c, 'cargo', r.x, y); text(c, L(['{0} cargo', '{0} last'], S.cargo), r.x + 18, y + 4, { color: PAL.wood1 });
  text(c, L(['{0}/{1} built', '{0}/{1} byggda'], S.built, BUILDINGS.length), r.x + r.w - 2, y + 4, { align: 'r', color: PAL.ink3 });
  y += 20;
  const nb = nextBuilding();
  if (!nb) { para(c, L(['Every building is up! The island is alive again, and the inn sings your songs every night.', 'Allt är byggt! Ön lever igen, och krogen sjunger dina låtar varje kväll.']), r.x + 2, y, r.w - 4, { color: PAL.ink1, align: 'c' }); return; }
  text(c, L(['Next: {0}', 'Nästa: {0}'], stegNamn(nb)), r.x + 2, y, { color: PAL.red2 });
  para(c, nb.niva ? L(['Every upgrade brings 1% more cargo from each song. Now: +{0}%.', 'Varje utbyggnad ger 1 % mer last från varje låt. Nu: +{0} %.'], uppAntal()) : L(nb.about), r.x + 2, y + 12, r.w - 4, { color: PAL.ink2 });
  y += 38;
  bar(c, r.x, y, r.w, S.cargo / nb.cost, PAL.rope0);
  text(c, `${Math.min(S.cargo, nb.cost)}/${nb.cost}`, r.x + r.w / 2, y + 10, { align: 'c', color: PAL.ink2 });
  y += 24;
  // bygget: rutan står kvar så att byggnaden syns resa sig (a9)
  if (canBuild()) {
    button(c, r.x + 8, y, r.w - 16, 28, L(['BUILD: {0}', 'BYGG: {0}'], stegNamn(nb)), () => { const b = build(); if (!b) return; play('bygga'); G.st8(b.niva ? 'utbygg_' + uppAntal() : 'bygg_' + S.built); G.byggd = { i: b.niva ? b.i : S.built - 1, t0: G.t }; say1(L(['Built: {0}! {1}', 'Byggt: {0}! {1}'], stegNamn(b), b.niva ? '' : L(b.about)).trim()); G.kolla?.(); }, { kind: 'green', icon: 'harbor' });
    if (G.tour === 'bygg') drawHandDown(c, r.x + r.w / 2 - 7, y - 26 - Math.round(Math.abs(Math.sin(G.t * 5)) * 4));
  }
  else para(c, L(['Save {0} more cargo. Every ship you guide home brings {1}.', 'Spara {0} last till. Varje skepp du lotsar hem ger {1}.'], nb.cost - S.cargo, Math.round(lastPerSkepp())), r.x + 2, y, r.w - 4, { color: PAL.ink3, align: 'c' });
};

M.streak = (c) => {
  const r = modal(c, 214, 168, L(['Lamp streak', 'Lampsviten']), G.close);
  icon(c, 'flame', r.x + 2, r.y + 4);
  text(c, L(['{0} nights with the lamp lit', '{0} nätter med lampan tänd'], streakNow()), r.x + 22, r.y + 8, { color: PAL.red2 });
  para(c, L(['Every night with a song adds one. A missed night never takes any away. One a week even counts as lit, and storm shields from the daily gift cover more.', 'Varje natt med en låt lägger till en. En missad natt tar aldrig bort någon. En i veckan räknas till och med som tänd, och stormskydd från dagens gåva täcker fler.']), r.x + 2, r.y + 26, r.w - 4, { color: PAL.ink1 });
  icon(c, 'freeze', r.x + 2, r.y + r.h - 30); text(c, L(['Storm shields: {0}', 'Stormskydd: {0}'], S.freezes | 0), r.x + 22, r.y + r.h - 26, { color: PAL.sea2 });
  text(c, L(['Best: {0}', 'Bäst: {0}'], S.streak.best), r.x + 2, r.y + r.h - 10, { color: PAL.ink3 });
};

// dagens gåva: sju kort
M.gift = (c) => {
  const r = modal(c, 236, 236, L(["Today's gift", 'Dagens gåva']), G.close);
  para(c, L(['One gift for every day you visit. Missing a day never takes anything away.', 'En gåva för varje dag du kommer. En missad dag tar aldrig bort något.']), r.x + 2, r.y, r.w - 4, { color: PAL.ink3, align: 'c' });
  const cw = Math.floor((r.w - 12) / 4), ch = 52, cur = S.gift.i % 7;
  GIFTS.forEach((g, i) => {
    const big = i === 6, col = big ? 2 : i % 4, row = big ? 1 : Math.floor(i / 4);
    const x = r.x + col * (cw + 4), y = r.y + 28 + row * (ch + 6), w = big ? cw * 2 + 4 : cw;
    const took = i < cur || (i === cur && !giftReady()), now = i === cur && giftReady();
    panel(c, x, y, w, ch, now ? 'brass' : took ? 'sea' : 'night', false);
    text(c, L(['Day {0}', 'Dag {0}'], i + 1), x + w / 2, y + 4, { align: 'c', color: now ? PAL.ink1 : PAL.paper1 });
    icon(c, g.chest ? 'chest' : g.freeze && !g.cargo ? 'freeze' : 'cargo', x + w / 2 - 8 - (g.freeze && g.cargo ? 9 : 0), y + 15);
    if (g.freeze && g.cargo) icon(c, 'freeze', x + w / 2 + 1, y + 15);
    text(c, g.chest ? L(['Chest', 'Kista']) : `+${g.cargo}`, x + w / 2, y + 36, { align: 'c', color: now ? PAL.ink1 : PAL.paper });
    if (took) icon(c, 'check', x + w - 16, y + ch - 16);
  });
  if (giftReady() && G.tour === 'tagava') drawHandDown(c, r.x + r.w / 2 - 7, r.y + r.h - 56 - Math.round(Math.abs(Math.sin(G.t * 5)) * 4));
  if (giftReady()) button(c, r.x + 10, r.y + r.h - 28, r.w - 20, 26, L(['TAKE IT', 'TA EMOT']), () => {
    const g = takeGift(); if (!g) return;
    play(g.chest ? 'kista' : 'gava'); G.st8('gava');
    G.close();
    const parts = [L(['{0} cargo', '{0} last'], g.cargo)];
    if (g.bonus) parts[0] += L([' (streak +{0}%)', ' (sviten +{0}%)'], Math.round(g.bonus * 100));
    if (g.freeze) parts.push(L(['a storm shield', 'ett stormskydd']));
    G.show('reward', { icon: g.chest ? 'chest' : 'cargo', title: L(['Day {0}', 'Dag {0}'], g.day), body: parts.join(L([' and ', ' och '])) }); G.kolla?.();
  }, { kind: 'red', icon: 'gift' });
  else text(c, L(['Come back tomorrow!', 'Kom tillbaka i morgon!']), r.x + r.w / 2, r.y + r.h - 18, { align: 'c', color: PAL.ink3 });
};

// belöningsruta: { icon | island, title, body }
M.reward = (c, d) => {
  const r = modal(c, 206, 160, null, G.close);
  for (let i = 0; i < 14; i++) { const a = G.t * 2 + i * 0.45; rect(c, r.x + r.w / 2 + Math.cos(a) * (40 + (i % 3) * 6), r.y + 30 + Math.sin(a) * 22, 2, 2, [PAL.red1, PAL.lamp, PAL.sea2, PAL.grn1][i % 4]); }
  glow(c, r.x + r.w / 2, r.y + 30, 30, PAL.lamp, 1.2);
  if (d.island != null) spr(c, 'fyr_' + ISLANDS[d.island].id, r.x + r.w / 2 - 8, r.y + 30);
  else if (d.glas) lins(c, r.x + r.w / 2, r.y + 30, 10, d.glas);
  else if (d.djur) spr(c, 'd_' + d.djur, r.x + r.w / 2 - 8, r.y + 20);
  else icon(c, d.icon || 'gift', r.x + r.w / 2 - 8, r.y + 22);
  text(c, d.title || '', r.x + r.w / 2, r.y + 52, { align: 'c', color: PAL.red2 });
  para(c, d.body || '', r.x + 4, r.y + 66, r.w - 8, { color: PAL.ink1, align: 'c' });
  button(c, r.x + 30, r.y + r.h - 26, r.w - 60, 22, 'OK', G.close, { kind: 'green' });
};

// ---------- butiken ----------
const PTEXT = {
  pass: { name: ['Lighthouse Master\'s Pass', 'Fyrmästarens pass'], what: ['Every island now and every new island later, and double cargo for the harbour.', 'Alla öar nu och varje ny ö som kommer, och dubbel last till hamnen.'] },
  stormnatten: { name: ['Storm Night', 'Stormnatten'], what: ['Open Storm Night now: six dark synth songs with thunder and black waves.', 'Öppna Stormnatten nu: sex mörka synthlåtar med åska och svarta vågor.'] },
  lotsen: { name: ['Pilot\'s Starter Pack', 'Startpaket Lotsen'], what: ['Open Mist Skerry now and get 300 cargo for the harbour.', 'Öppna Dimskär direkt och få 300 last till hamnen.'] },
  valfjarden: { name: ['Whale Fjord', 'Valfjärden'], what: ['Open Whale Fjord now: five of the hardest songs, whales and the northern lights.', 'Öppna Valfjärden nu: fem av de svåraste låtarna, valar och norrsken.'] },
  norrsken: { name: ['Northern Lights Lamp', 'Norrskenslampan'], what: ['All six lamp glasses now and the shifting northern lights. Looks only.', 'Alla sex lampglas nu och norrskensljuset som skiftar. Bara utseende.'] },
  // 1.2 (p5)
  allt: { name: ['Everything in the Lighthouse', 'Allt i fyren'], what: ["The Master's Pass, the Northern Lights Lamp and 3,000 cargo for the harbour.", 'Fyrmästarens pass, Norrskenslampan och 3 000 last till hamnen.'] },
  glaspaket: { name: ['Lamp Glass Pack', 'Lampglaspaketet'], what: ['Ruby, emerald and sapphire glass for your lamp right away.', 'Rubin-, smaragd- och safirglaset till din lampa direkt.'] },
};
// erbjudandets text per köp (p2)
const OFFER_TEXT = {
  lotsen: ['Grim\'s old pilot charts: sail to Mist Skerry right away, and 300 cargo to start building the harbour.', 'Grims gamla lotskartor: segla till Dimskär direkt, och 300 last att börja bygga hamnen med.'],
  stormnatten: ['Grim\'s thunder chart: sail into Storm Night right away. Six dark synth songs, lightning and black waves.', 'Grims åskkarta: segla in i Stormnatten direkt. Sex mörka synthlåtar, blixtar och svarta vågor.'],
  valfjarden: ['The whale charts: sail into Whale Fjord right away. Five of the hardest songs under the northern lights.', 'Valkartorna: segla in i Valfjärden direkt. Fem av de svåraste låtarna under norrskenet.'],
};
// bilden till varje köp i butiken och erbjudandet
function kopBild(c, k, x, y) {
  if (k === 'pass') { spr(c, 'fyren', x + 11, y + 26); glow(c, x + 19, y + 17, 15, PAL.lamp, 1.4); }
  else if (k === 'allt') { spr(c, 'fyren', x + 5, y + 24); glow(c, x + 13, y + 15, 14, PAL.lamp, 1.4); icon(c, 'chest', x + 19, y + 28); }
  else if (k === 'glaspaket') { for (let q = 0; q < 3; q++) lins(c, x + 10 + q * 9, y + 18 + (q % 2) * 9, 5, GLASPAKET[q]); }
  else if (k === 'stormnatten') { icon(c, 'daily', x + 11, y + 6); spr(c, 'skepp_s', x + 11, y + 28); }
  else if (k === 'valfjarden') { c.save(); c.beginPath(); c.rect(x + 2, y + 3, 35, 44); c.clip(); norrsken(c, x + 2, y + 26, 35, G.t, 1.4); c.restore(); spr(c, 'd_val', x + 11, y + 26); }
  else if (k === 'norrsken') { const [a] = lampCol(G.t); glow(c, x + 19, y + 16, 15, a, 1.4); icon(c, 'lamp', x + 11, y + 8); for (let q = 0; q < 3; q++) lins(c, x + 10 + q * 9, y + 36, 3, ['rubin', 'smaragd', 'safir'][q]); }
  else { spr(c, 'skepp_s', x + 11, y + 8); icon(c, 'cargo', x + 11, y + 28); }
}
let busy = false;
async function doBuy(k) {
  if (busy) return;
  if (!canBuy()) { say1(L(['Purchases are made in the iPhone app.', 'Köp görs i iPhone-appen.'])); return; }
  busy = true;
  const res = await buy(k);
  busy = false;
  if (res === 'ok') { play('kop'); G.close(); G.show('reward', { icon: PRODUCTS[k].icon, title: productName(k), body: L(['Thank you! Your purchase is ready.', 'Tack! Ditt köp är klart.']) }); }
  else if (res === 'pending') say1(L(['The purchase is waiting for approval.', 'Köpet väntar på godkännande.']));
  else if (res === 'error') say1(L(['Could not reach the App Store.', 'Kunde inte nå App Store.']), 'bad');
}
const restoreSay = (n) => say1(n === 'web' ? L(['Purchases are made in the iPhone app.', 'Köp görs i iPhone-appen.']) : n === 'error' ? L(['Could not reach the App Store.', 'Kunde inte nå App Store.']) : n > 0 ? L(['Purchases restored.', 'Köpen är återställda.']) : L(['Nothing to restore.', 'Inget att återställa.']));
// butiken (u5): erbjudandet först medan det gäller, Allt i fyren «Bäst värde» (G3), och listan tonar ut nertill så att man ser att den fortsätter
M.shop = (c, d) => {
  const r = modal(c, 244, 340, L(['Shop', 'Butik']), G.close);
  let y = r.y;
  if (d.pitch || passPitch()) y += para(c, d.pitch || L(['A week at the lamp! The master\'s pass opens every island for good.', 'En vecka vid lampan! Fyrmästarens pass öppnar alla öar för gott.']), r.x + 2, y, r.w - 4, { color: PAL.red2, align: 'c' }) * LINE + 4;
  const order = shopOrder().filter(synligIButik), offK = offerLeft() > 0 ? offerKey() : null;
  const rader = (k) => wrap(L(PTEXT[k].what), r.w - 48).length;
  const hojd = (k) => 18 + rader(k) * LINE + 30;
  const y0 = y, listH = r.y + r.h - 50 - y0, hs = order.map((k) => hojd(k) + 6);
  if (d.mark && !d.rullad) { d.rullad = 1; const i = order.indexOf(d.mark); scrollTo('shop', hs.slice(0, Math.max(0, i)).reduce((a, b) => a + b, 0)); }
  const total = hs.reduce((a, b) => a + b, 0) + 16;
  const off = scroll(c, 'shop', r.x, y0, r.w, listH, total);
  y -= off;
  for (const k of order) {
    const h = hojd(k), mark = d.mark === k, own = owns(k), offer = k === offK && !own, big = k === 'pass' || k === 'allt';
    if (y > y0 + listH || y + h < y0) { y += h + 6; continue; }
    panel(c, r.x, y, r.w - 2, h, mark || big || offer ? 'night' : 'sea', false);
    if (mark || offer) { rect(c, r.x - 1, y - 1, r.w, 1, PAL.lamp); rect(c, r.x - 1, y + h, r.w, 1, PAL.lamp); }
    kopBild(c, k, r.x, y);
    const badge = PRODUCTS[k].badge;
    if (badge && !own) { const bs = L(badge), bw = textW(bs) + 6; rect(c, r.x + r.w - bw - 6, y + 3, bw + 2, 11, PAL.ink0); rect(c, r.x + r.w - bw - 5, y + 4, bw, 9, k === 'allt' ? PAL.red1 : PAL.grn1); text(c, bs, r.x + r.w - bw - 2, y + 5, { color: k === 'allt' ? PAL.paper : PAL.ink0 }); }
    else if (PRODUCTS[k].nytt && !own) nyMarke(c, r.x + r.w - 30, y + 4);
    text(c, fit(productName(k), r.w - 48 - (badge ? textW(L(badge)) + 10 : 0)), r.x + 40, y + 6, { color: PAL.lamp });
    para(c, L(PTEXT[k].what), r.x + 40, y + 18, r.w - 48, { color: PAL.paper });
    button(c, r.x + 40, y + h - 26, r.w - 48, 22, own ? L(['✓ Unlocked', '✓ Upplåst']) : priceText(k), () => doBuy(k), { kind: own ? 'night' : 'red', disabled: own, onDisabled: () => {} });
    y += h + 6;
  }
  // listan fortsätter: en kant som tonar ut
  if (off < total - listH - 2) for (let q = 0; q < 8; q++) rect(c, r.x, y0 + listH - 8 + q, r.w, 1, `rgba(233,220,192,${q / 9})`);
  endScroll(c);
  para(c, L(['One-time purchases. No ads, no tracking. Every island can be opened with stars, without paying.', 'Engångsköp. Inga annonser, ingen spårning. Alla öar går att öppna med stjärnor, utan att betala.']), r.x + 2, r.y + r.h - 46, r.w - 4, { color: PAL.ink3, align: 'c' });
  button(c, r.x + 30, r.y + r.h - 22, r.w - 60, 20, L(['Restore purchases', 'Återställ köp']), async () => restoreSay(await restore()), { kind: 'paper', icon: 'restore' });
};
// erbjudandet, spelets egen ruta en gång, utan nedräkning (p2: Lotsen bara medan Dimskär är låst, annars nästa låsta ö)
M.offer = (c, d) => {
  const k = d.k || offerKey();
  const r = modal(c, 222, 206, productName(k), G.close);
  panel(c, r.x, r.y, r.w, 46, k === 'stormnatten' ? 'night' : 'sea', false);
  // en liten målad scen i stället för en tom platta
  c.save(); c.beginPath(); c.rect(r.x + 2, r.y + 2, r.w - 4, 42); c.clip();
  const sid = { lotsen: 'dim', stormnatten: 'storm', valfjarden: 'val' }[k] || 'natt';
  sky(c, r.y - 26, r.y + 24, G.t, 0.5, sid); if (k === 'valfjarden') norrsken(c, r.x, r.y + 16, r.w, G.t, 1.2);
  sea(c, r.y + 24, r.y + 50, G.t, 0.5, sid);
  if (k === 'lotsen') { spr(c, 'skepp', r.x + 16, r.y + 8 + Math.sin(G.t * 1.6)); spr(c, 'skepp', r.x + 62, r.y + 4 + Math.sin(G.t * 1.4 + 1), { f: 1, lage: 'sil' }); fog(c, r.x, r.y + 10, r.w, 32, G.t, 0.3); }
  else if (k === 'stormnatten') { if (Math.floor(G.t * 1.5) % 3 === 0) { rect(c, r.x, r.y, r.w, 24, 'rgba(220,235,255,0.35)'); let bx = r.x + 62; for (let q = 0; q < 24; q++) { bx += Math.sin(q * 2.4 + Math.floor(G.t * 1.5)) * 1.6; rect(c, bx, r.y + q, 2, 1, PAL.white); } } spr(c, 'skepp', r.x + r.w - 58, r.y + 8 + Math.sin(G.t * 2) * 1.5, { f: 2 }); }
  else if (k === 'valfjarden') spr(c, 'd_val', r.x + r.w / 2 - 8, r.y + 20 + Math.sin(G.t * 1.3) * 1.5);
  c.restore();
  if (k === 'lotsen') { icon(c, 'cargo', r.x + r.w - 62, r.y + 14); text(c, '+300', r.x + r.w - 42, r.y + 18, { color: PAL.lamp, outline: PAL.ink0 }); }
  else if (k === 'stormnatten' || k === 'valfjarden') { /* scenen räcker */ }
  else kopBild(c, k, r.x + r.w / 2 - 20, r.y + 2);
  para(c, L(OFFER_TEXT[k] || PTEXT[k].what), r.x + 2, r.y + 52, r.w - 4, { color: PAL.ink1, align: 'c' });
  text(c, L(['Always in the shop, same price', 'Finns alltid i butiken, samma pris']), r.x + r.w / 2, r.y + r.h - 46, { align: 'c', color: PAL.ink3 });
  button(c, r.x + 10, r.y + r.h - 32, r.w - 20, 26, priceText(k), () => doBuy(k), { kind: 'red' });
};

// ---------- 1.1: lanterninen (lampglasen och djuren vid fyren) ----------
// ett lampglas: en rund lins i glasets färg (norrskenet byter färg)
function lins(c, x, y, r, id, dim = false) {
  const col = id === NORRSKEN.id ? [`hsl(${(G.t * 60) % 360},85%,60%)`, `hsl(${(G.t * 60 + 40) % 360},100%,85%)`] : (GLAS.find((g) => g.id === id) || GLAS[0]).col;
  // mässingsinfattning, slipat glas med skugga nertill och två glansdagrar
  disc(c, x, y, r + 2, PAL.brass4); disc(c, x, y, r + 1, PAL.brass1); disc(c, x + 0.5, y + 0.5, r, PAL.brass3); disc(c, x, y, r - 0.5, dim ? PAL.paper3 : col[0]);
  if (dim) return;
  c.save(); c.globalAlpha = 0.28; disc(c, x + r * 0.22, y + r * 0.3, r * 0.68, PAL.ink0); c.restore(); disc(c, x, y, r * 0.55, col[0]);
  disc(c, x - r * 0.34, y - r * 0.36, r * 0.34, col[1]); rect(c, x - r * 0.45, y - r * 0.5, Math.max(1, Math.round(r * 0.22)), 1, PAL.white); rect(c, x + r * 0.35, y + r * 0.35, 1, 1, col[1]);
  glow(c, x, y, r + 6, col[0], 0.6);
}
const KORT_GLAS = { guld: ['Gold', 'Guld'], rubin: ['Ruby', 'Rubin'], smaragd: ['Emerald', 'Smaragd'], safir: ['Sapphire', 'Safir'], ametist: ['Amethyst', 'Ametist'], parla: ['Pearl', 'Pärla'], norrsken: ['Aurora', 'Norrsken'] };
const KORT_DJUR = { mas: ['Gull', 'Måsen'], katt: ['Cat', 'Katten'], sal: ['Seal', 'Sälen'], lunne: ['Puffin', 'Lunnen'], val: ['Whale', 'Valen'] };
const kortGlas = (id) => L(KORT_GLAS[id]);
export const glasName = (id) => L(id === NORRSKEN.id ? NORRSKEN.name : (GLAS.find((g) => g.id === id) || GLAS[0]).name);
export const djurName = (id) => L((DJUR.find((d) => d.id === id) || DJUR[0]).name);
M.fyren = (c) => {
  const r = modal(c, 240, gcFinns() ? 316 : 290, L(['The lamp room', 'Lanterninen']), G.close);
  let y = r.y;
  // lampglasen: samlingen
  text(c, L(['Lamp glass {0}/{1}', 'Lampglas {0}/{1}'], glasCount(), GLAS.length), r.x + 2, y, { color: PAL.red2 });
  text(c, fit(samlingKlar() ? L(['Complete!', 'Komplett!']) : L(['All six: aurora + {0} cargo', 'Alla sex: norrsken + {0} last'], SAMLING_LAST), r.w - 8 - textW(L(['Lamp glass {0}/{1}', 'Lampglas {0}/{1}'], glasCount(), GLAS.length))), r.x + r.w - 2, y, { align: 'r', color: samlingKlar() ? PAL.grn2 : PAL.ink3 });
  y += 14;
  const items = [...GLAS.map((g) => g.id), NORRSKEN.id], cw = Math.floor(r.w / 4);
  items.forEach((id, i) => {
    const x = r.x + (i % 4) * cw + cw / 2, yy = y + Math.floor(i / 4) * 42 + 14;
    const own = id === NORRSKEN.id ? hasNorrsken() : hasGlas(id), on = S.lampa === id;
    if (on) { panel(c, x - 17, yy - 15, 34, 38, 'brass', false); }
    lins(c, x, yy, 9, id, !own);
    if (!own) icon(c, 'lock', x - 8, yy - 8, { alpha: 0.85 });
    text(c, fit(kortGlas(id), cw - 2), x, yy + 13, { align: 'c', color: own ? PAL.ink1 : PAL.paper4 });
    hit(x - 16, yy - 15, 32, 38, () => {
      if (own) { valjLampa(id); play('klick'); say1(L(['The lamp now shines with {0}.', 'Lampan lyser nu med {0}.'], glasName(id).toLowerCase())); }
      else say1(id === NORRSKEN.id ? L(['Collect all six glasses, or get the Northern Lights Lamp in the shop.', 'Samla alla sex glasen, eller ta Norrskenslampan i butiken.']) : L((GLAS.find((g) => g.id === id)).how));
    });
  });
  y += 92;
  // djuren vid fyren
  rect(c, r.x, y, r.w, 1, PAL.paper3); y += 6;
  text(c, L(['Friends at the lighthouse {0}/{1}', 'Djuren vid fyren {0}/{1}'], djurCount(), DJUR.length), r.x + 2, y, { color: PAL.red2 });
  y += 14;
  const dw = Math.floor(r.w / 5);
  DJUR.forEach((d, i) => {
    const x = r.x + i * dw + dw / 2, own = hasDjur(d.id), on = S.djurVal === d.id;
    if (on) { panel(c, x - 20, y - 4, 40, 40, 'brass', false); }
    spr(c, 'd_' + d.id, x - 8, y + 2, own ? {} : { lage: 'papper' });
    text(c, fit(L(KORT_DJUR[d.id]), dw), x, y + 24, { align: 'c', color: own ? PAL.ink1 : PAL.paper4 });
    hit(x - 20, y - 2, 40, 40, () => { if (own) { valjDjur(d.id); play('klick'); say1(S.djurVal === d.id ? L(['{0}: {1}', '{0}: {1}'], L(d.name), L(d.about)) : L(['No friend on the gallery.', 'Inget djur på galleriet.'])); } else say1(L(d.how)); });
  });
  y += 46;
  para(c, L(['Tap a glass or a friend you have to use it. The friend sits by the lighthouse while you play.', 'Tryck på ett glas eller ett djur du har för att välja det. Djuret sitter vid fyren när du spelar.']), r.x + 2, y, r.w - 4, { color: PAL.ink3, align: 'c' });
  if (gcFinns()) button(c, r.x + 10, r.y + r.h - 50, r.w - 20, 22, 'Game Center', () => gcVisa(), { kind: 'sea', icon: 'trophy' });
  button(c, r.x + 10, r.y + r.h - 24, r.w - 20, 22, L(['Shop', 'Butik']), () => { G.close(); G.show('shop', { mark: 'norrsken' }); }, { kind: 'brass', icon: 'shop' });
};

// Norrskensveckan (händelsen i spelet, 1.1)
M.event = (c) => {
  const r = modal(c, 226, 218, L(EVENT.name), G.close, 'night');
  c.save(); c.beginPath(); c.rect(r.x - 3, r.y - 2, r.w + 6, 46); c.clip(); sky(c, r.y - 30, r.y + 30, G.t, 0.1, 'val'); norrsken(c, r.x - 3, r.y + 18, r.w + 6, G.t, 1.3); sea(c, r.y + 30, r.y + 50, G.t, 0.2, 'val'); c.restore();
  spr(c, 'd_val', r.x + r.w / 2 - 8, r.y + 24);
  para(c, L(EVENT.about, EVENT.mal, EVENT.last), r.x + 4, r.y + 46, r.w - 8, { color: PAL.paper, align: 'c' });
  const n = Math.min(dayShips(), EVENT.mal);
  text(c, L(['Ships saved today', 'Räddade skepp i dag']), r.x + 4, r.y + 96, { color: PAL.sea4 });
  bar(c, r.x + 4, r.y + 108, r.w - 8, n / EVENT.mal, PAL.lamp);
  text(c, eventKlartIdag() ? L(['Done for today! +{0} cargo', 'Klart för i dag! +{0} last'], EVENT.last) : `${n}/${EVENT.mal}`, r.x + r.w / 2, r.y + 120, { align: 'c', color: PAL.lamp });
  text(c, L(['Days done: {0}/{1}', 'Klarade dagar: {0}/{1}'], Math.min(eventDagar(), EVENT.dagar), EVENT.dagar), r.x + 4, r.y + 138, { color: PAL.paper1 });
  lins(c, r.x + r.w - 18, r.y + 142, 7, 'parla', !hasGlas('parla'));
  text(c, L(['Until {0}', 'Till {0}'], EVENT.end.slice(5).split('-').reverse().join('/')), r.x + 4, r.y + 152, { color: PAL.sea3 });
  button(c, r.x + 10, r.y + r.h - 30, r.w - 20, 26, L(['PLAY', 'SPELA']), () => { G.close(); view = -1; playNext(); }, { kind: 'red', icon: 'play' });
};

// ---------- dagens storm ----------
let lb = { list: null, t: -99, busy: false, flik: 'dag' };
// ISO-veckan för «2026-12-18» → «2026-W51», samma räkning som servern
function veckaAv(dag) {
  const d = new Date(dag + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + 3);
  const y = d.getUTCFullYear();
  return `${y}-W${String(1 + Math.floor((d - Date.UTC(y, 0, 1)) / 6048e5)).padStart(2, '0')}`;
}
function friendsToday() {
  if (G.t - lb.t > 20 && !lb.busy) { lb.t = G.t; lb.busy = true; vanner.lista(today()).then((l) => { lb.list = l?.vanner || vanner.cachad?.()?.vanner || []; lb.busy = false; }).catch(() => { lb.busy = false; }); }
  return lb.list || vanner.cachad?.()?.vanner || [];
}
M.daily = (c) => {
  if (G.mdata?.flik) { lb.flik = G.mdata.flik; G.mdata.flik = null; } // «gick förbi»-pushen öppnar veckans storm
  const ds = dailyStorm(today()), rec = S.daily[today()];
  const r = modal(c, 236, 270, L(["Today's storm #{0}", 'Dagens storm #{0}'], ds.n), G.close);
  panel(c, r.x, r.y, r.w, 44, 'night', false);
  text(c, songName(ds.song), r.x + 8, r.y + 7, { color: PAL.lamp });
  text(c, islandName(ds.song.ii) + ' · ' + L(['harder, darker', 'svårare, mörkare']), r.x + 8, r.y + 19, { color: PAL.sea4 });
  text(c, L(['Same storm for everyone. ×1.5 cargo.', 'Samma storm för alla. ×1,5 last.']), r.x + 8, r.y + 31, { color: PAL.paper2 });
  let y = r.y + 50;
  if (rec?.done) { stars(c, rec.stars | 0, r.x + 2, y + 2, { outline: PAL.brass4 }); text(c, L(['Your best: {0}', 'Ditt bästa: {0}'], rec.score), r.x + 34, y + 2, { color: PAL.red2 }); }
  button(c, r.x, y + 14, rec?.done ? r.w / 2 - 3 : r.w, 26, rec?.done ? L(['Again', 'Igen']) : L(['SAIL INTO THE STORM', 'SEGLA IN I STORMEN']), () => { G.close(); playDaily(); }, { kind: 'red', icon: 'play' });
  if (rec?.done) button(c, r.x + r.w / 2 + 3, y + 14, r.w / 2 - 3, 26, L(['Share', 'Dela']), () => shareResult({ ...ds, rec }), { kind: 'sea', icon: 'share' });
  // kompisarna: i dag eller veckans storm (s5, summan av varje dags bästa poäng måndag–söndag)
  const y0 = y + 46, tw2 = r.w / 2 - 2;
  button(c, r.x, y0 - 4, tw2, 16, L(['Today', 'I dag']), () => { lb.flik = 'dag'; }, { kind: lb.flik === 'vecka' ? 'paper' : 'brass' });
  button(c, r.x + r.w / 2 + 2, y0 - 4, tw2, 16, L(["This week's storm", 'Veckans storm']), () => { if (lb.flik !== 'vecka') G.st8('vecka_oppnad'); lb.flik = 'vecka'; }, { kind: lb.flik === 'vecka' ? 'brass' : 'paper' });
  const vecka = lb.flik === 'vecka', vk = veckaAv(today());
  const minVecka = Object.keys(S.daily || {}).filter((d) => veckaAv(d) === vk).reduce((n, d) => n + (S.daily[d]?.score | 0), 0);
  const list = (vecka
    ? [{ namn: nick() + ' ★', v: minVecka || null }, ...friendsToday().map((f) => ({ namn: f.namn, v: f.vecka?.tips || null }))]
    : [{ namn: nick() + ' ★', idag: rec?.done ? { stjarnor: rec.stars, tips: rec.score } : null }, ...friendsToday()])
    .sort((a, b) => (vecka ? (b.v ?? -1) - (a.v ?? -1) : (b.idag ? b.idag.tips : -1) - (a.idag ? a.idag.tips : -1)));
  list.slice(0, vecka ? 7 : 8).forEach((f, i) => {
    const yy = y0 + 18 + i * 15;
    text(c, `${i + 1}. ${fit(f.namn || '?', r.w - 70)}`, r.x + 4, yy, { color: PAL.ink1 });
    if (vecka) text(c, f.v ? String(f.v) : L(['not yet', 'inte än']), r.x + r.w - 4, yy, { align: 'r', color: f.v ? PAL.ink3 : PAL.paper3 });
    else if (f.idag) { stars(c, f.idag.stjarnor | 0, r.x + r.w - 92, yy); text(c, String(f.idag.tips | 0), r.x + r.w - 4, yy, { align: 'r', color: PAL.ink3 }); } else text(c, L(['not yet', 'inte än']), r.x + r.w - 4, yy, { align: 'r', color: PAL.paper3 });
  });
  if (vecka && list.length >= 2) { const vt = L(['Week {0} · every day counts · new week on Monday', 'Vecka {0} · varje dag räknas · ny vecka på måndag'], +vk.slice(6)); para(c, vt, r.x + 2, r.y + r.h - 36 - (wrap(vt, r.w - 4).length - 1) * LINE, r.w - 4, { align: 'c', color: PAL.ink3 }); }
  if (list.length < 2) para(c, L(['Add friends with a code and compare your storms.', 'Lägg till kompisar med en kod och jämför era stormar.']), r.x + 2, y0 + 34, r.w - 4, { color: PAL.ink3, align: 'c' });
  button(c, r.x, r.y + r.h - 24, r.w, 22, L(['Friends', 'Vänner']), () => { G.modal = 'friends'; }, { kind: 'brass', icon: 'friends' });
};

// ---------- kompisar: sexsiffrig kod, smeknamn ur en fast lista, ingen inloggning ----------
let fr = { list: null, t: -99, code: '', busy: false, entering: false };
M.friends = (c) => {
  const r = modal(c, 240, 340, L(['Friends', 'Vänner']), () => { fr.entering = false; G.close(); });
  if (G.t - fr.t > 20 && !fr.busy) { fr.t = G.t; fr.busy = true; vanner.reg({ namn: nick(), sprak: LANG, rang: totalStars(), streak: streakNow() }).then(() => vanner.lista(today())).then((l) => { fr.list = l?.vanner || vanner.cachad?.()?.vanner || fr.list || []; fr.busy = false; }).catch(() => { fr.busy = false; }); }
  const kod = vanner.kod();
  let y = r.y;
  panel(c, r.x, y, r.w, 54, 'night', false);
  text(c, L(['Your lighthouse code', 'Din fyrkod']), r.x + 8, y + 5, { color: PAL.sea4 });
  text(c, kod ? kod.slice(0, 3) + ' ' + kod.slice(3) : '· · ·', r.x + 8, y + 17, { scale: 2, color: PAL.lamp });
  text(c, nick(), r.x + 8, y + 40, { color: PAL.paper });
  iconButton(c, r.x + r.w - 52, y + 28, 'restore', () => { rollNick(); fr.t = -99; }, { size: 20 });
  iconButton(c, r.x + r.w - 26, y + 28, 'share', () => G.invite?.(), { size: 20, on: true });
  y += 60;
  if (fr.entering) {
    text(c, L(["Enter a friend's code", 'Skriv en kompis kod']), r.x + r.w / 2, y + 2, { align: 'c', color: PAL.red2 });
    const shown = (fr.code + '------').slice(0, 6);
    text(c, shown.slice(0, 3) + ' ' + shown.slice(3), r.x + r.w / 2, y + 14, { align: 'c', scale: 2, color: PAL.ink1 });
    const kw = Math.floor((r.w - 8) / 3), kh = 24;
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '<', '0', 'OK'].forEach((k, i) => {
      const kx = r.x + (i % 3) * (kw + 4), ky = y + 40 + Math.floor(i / 3) * (kh + 4);
      button(c, kx, ky, kw, kh, k, async () => {
        if (k === '<') fr.code = fr.code.slice(0, -1);
        else if (k === 'OK') {
          if (fr.code.length !== 6) return;
          const res = await vanner.laggTill(fr.code);
          if (res?.ok) { fr.list = res.vanner || fr.list; fr.entering = false; fr.code = ''; play('gava'); say1(L(['Friend added!', 'Kompis tillagd!'])); G.st8('kompis'); } else { play('fel'); say1(res?.fel === 'kod' ? L(['No player has that code.', 'Ingen spelare har den koden.']) : res?.fel === 'egen' ? L(['That is your own code.', 'Det är din egen kod.']) : L(['Could not reach the server.', 'Kunde inte nå servern.']), 'bad'); }
        } else if (fr.code.length < 6) fr.code += k;
      }, { kind: k === 'OK' ? (fr.code.length === 6 ? 'red' : 'night') : 'paper' });
    });
    button(c, r.x + 40, y + 40 + 4 * (kh + 4) + 2, r.w - 80, 20, L(['Cancel', 'Avbryt']), () => { fr.entering = false; fr.code = ''; }, { kind: 'brass' });
    return;
  }
  button(c, r.x, y, r.w, 22, L(['Add a friend with a code', 'Lägg till kompis med kod']), () => { fr.entering = true; fr.code = ''; }, { kind: 'sea', icon: 'friends' });
  y += 28;
  const list = fr.list || vanner.cachad?.()?.vanner || [];
  if (!list.length) { para(c, fr.busy && !fr.list ? L(['Looking for your friends …', 'Letar efter dina kompisar …']) : L(["No friends yet. Share your code, and you will see each other's daily storm and who is at the lamp.", 'Inga kompisar än. Dela din kod, så ser ni varandras dagliga storm och vem som är vid lampan.']), r.x + 6, y + 8, r.w - 12, { color: PAL.ink3, align: 'c' }); return; }
  const rowH = 30, off = scroll(c, 'friends', r.x, y, r.w, r.y + r.h - y, list.length * rowH);
  list.forEach((f, i) => {
    const yy = y + i * rowH - off;
    panel(c, r.x, yy, r.w - 4, rowH - 3, 'sea', false);
    rect(c, r.x + 6, yy + 10, 6, 6, PAL.ink0); rect(c, r.x + 7, yy + 11, 4, 4, f.inne ? PAL.lamp : PAL.ink3);
    text(c, f.namn || '?', r.x + 18, yy + 5, { color: PAL.paper });
    text(c, L(['{0} ★', '{0} ★'], f.rang | 0) + (f.streak ? ` · ${f.streak} ` + L(['nights', 'nätter']) : ''), r.x + 18, yy + 15, { color: PAL.sea4 });
    if (f.idag) { stars(c, f.idag.stjarnor | 0, r.x + r.w - 38, yy + 5); text(c, String(f.idag.tips | 0), r.x + r.w - 10, yy + 15, { align: 'r', color: PAL.lamp }); } else text(c, L(['no storm yet', 'ingen storm än']), r.x + r.w - 10, yy + 10, { align: 'r', color: PAL.sea3 });
  });
  endScroll(c);
};

// ---------- inställningar ----------
function toggle(c, x, y, w, label, on, fn, ic) {
  icon(c, ic, x, y + 2);
  text(c, label, x + 20, y + 6, { color: PAL.ink1 });
  const bx = x + w - 30;
  hit(x, y, w, 20, fn);
  rect(c, bx + 1, y + 4, 28, 13, PAL.ink0); rect(c, bx, y + 5, 30, 11, PAL.ink0); rect(c, bx + 1, y + 5, 28, 11, on ? PAL.grn2 : PAL.paper3); rect(c, bx + 1, y + 7, 28, 9, on ? PAL.grn1 : PAL.paper2);
  const kx = bx + (on ? 23.5 : 6.5); disc(c, kx, y + 10.5, 6, PAL.brass4); disc(c, kx, y + 10.5, 5, PAL.brass1); disc(c, kx - 0.5, y + 10, 3, PAL.brass0);
}
// språkväljaren: språkets eget namn i en ruta med pilar; ett tryck på raden tar nästa språk, vänsterpilen föregående
function sprakRad(c, x, y, w) {
  const i = Math.max(0, SPRAK.findIndex(([k]) => k === LANG)), byt = (d) => { setLang(SPRAK[(i + d + SPRAK.length) % SPRAK.length][0]); G.st8?.('sprak_' + LANG); };
  icon(c, 'language', x, y + 2);
  const bw = 96, bx = x + w - bw;
  hit(x, y, w, 20, () => byt(1));
  hit(bx, y, 22, 20, () => byt(-1));
  rect(c, bx, y + 3, bw, 15, PAL.ink0); rect(c, bx + 1, y + 4, bw - 2, 13, PAL.paper2);
  text(c, '<', bx + 5, y + 6, { color: PAL.ink1 }); text(c, '>', bx + bw - 8, y + 6, { color: PAL.ink1 });
  text(c, SPRAK[i][1], bx + bw / 2, y + 6, { align: 'c', color: PAL.ink0 });
  text(c, L(['Language', 'Språk']), x + 20, y + 6, { color: PAL.ink1 });
}
M.settings = (c) => {
  const r = modal(c, 232, 384, L(['Settings', 'Inställningar']), G.close);
  let y = r.y;
  toggle(c, r.x + 2, y, r.w - 4, L(['Music', 'Musik']), musicOn(), () => setMusic(!musicOn()), musicOn() ? 'music' : 'music_off'); y += 23;
  toggle(c, r.x + 2, y, r.w - 4, L(['Sound', 'Ljud']), soundOn(), () => setSfx(!soundOn()), soundOn() ? 'sound' : 'sound_off'); y += 23;
  toggle(c, r.x + 2, y, r.w - 4, L(['Reminders', 'Påminnelser']), notisOn(), () => setNotis(!notisOn()), notisOn() ? 'bell' : 'bell_off'); y += 23;
  sprakRad(c, r.x + 2, y, r.w - 4); y += 28;
  const b = (label, ic, fn, kind = 'paper') => { button(c, r.x, y, r.w, 22, label, fn, { kind, icon: ic }); y += 27; };
  b(L(['Timing ({0} ms)', 'Takt ({0} ms)'], S.offset | 0), 'calib', () => { G.modal = 'calib'; calib = null; }, 'brass');
  b(L(['How to play', 'Så spelar du']), 'info', () => { G.modal = 'guide'; G.guideStep = 0; }, 'brass');
  b(L(['More games from 8bitcat', 'Fler spel från 8bitcat']), 'more', () => { G.modal = 'more'; G.st8('fler_spel'); }, 'sea');
  b(L(['Restore purchases', 'Återställ köp']), 'restore', async () => restoreSay(await restore()));
  b(L(['Rate the game', 'Betygsätt spelet']), 'rate', () => openUrl(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`));
  b(L(['Reset my lighthouse code', 'Nollställ min fyrkod']), 'friends', async () => {
    if (G.resetAsk !== Math.floor(G.t / 8)) { G.resetAsk = Math.floor(G.t / 8); say1(L(['Tap again to erase your code and friends from the server.', 'Tryck igen för att radera din kod och dina vänner från servern.'])); return; }
    const q = await vanner.nollstall(); G.resetAsk = null;
    say1(q.ok ? L(['Erased. You have a new code.', 'Raderat. Du har fått en ny kod.']) : L(['Could not reach the server. Try again later.', 'Kunde inte nå servern. Försök igen senare.']), q.ok ? 'good' : 'bad');
  });
  b(L(['Privacy', 'Integritet']), 'info', () => openUrl(WEB + 'privacy.html'));
  b(L(['Support', 'Support']), 'info', () => openUrl(WEB + 'support.html'));
  text(c, `Beacon Beat ${VERSION}${G.appinfo ? ' · ' + G.appinfo : ''}`, r.x + r.w / 2, r.y + r.h - 10, { align: 'c', color: PAL.paper4 });
  text(c, '8bitcat', r.x + r.w / 2, r.y + r.h - 21, { align: 'c', color: PAL.paper4 });
};

// ---------- kalibrering: tryck i takt med klicket, så räknas skärmens och ljudets fördröjning bort ----------
let calib = null;
const CAL_GAP = 0.6, CAL_N = 10;
M.calib = (c) => {
  const r = modal(c, 226, 262, L(['Timing', 'Takt']), () => { calib = null; G.modal = 'settings'; });
  if (!calib) calib = { t0: ctxNow() + 0.8, next: 0, taps: [], done: false };
  const now = ctxNow();
  // klicken schemaläggs på ljudklockan en bit i förväg
  while (!calib.done && calib.t0 + calib.next * CAL_GAP < now + 0.3) { play(calib.next % 4 ? 'slag1' : 'slag2', 0.8, 1, calib.t0 + calib.next * CAL_GAP); calib.next++; }
  para(c, L(['Tap the big button exactly on each click. If notes feel early or late, this fixes it for your phone and headphones.', 'Tryck på den stora knappen exakt på varje klick. Känns bojarna tidiga eller sena rättar det här till det för din telefon och dina hörlurar.']), r.x + 2, r.y, r.w - 4, { color: PAL.ink2, align: 'c' });
  const ph = ((now - calib.t0) / CAL_GAP) % 1, cx = r.x + r.w / 2, cy = r.y + 96;
  glow(c, cx, cy, 30, PAL.lamp, ph < 0.2 && now > calib.t0 ? 1.6 : 0.4);
  hit(cx - 40, cy - 34, 80, 68, () => {
    if (calib.done) return;
    const t = heardAt(pointer.t0), k = Math.round((t - calib.t0) / CAL_GAP);
    if (k < 0) return;
    const d = t - (calib.t0 + k * CAL_GAP);
    if (Math.abs(d) < 0.25) calib.taps.push(d);
    if (calib.taps.length >= CAL_N) {
      const s = calib.taps.slice(2).sort((a, b) => a - b), med = s[Math.floor(s.length / 2)];
      S.offset = Math.max(-250, Math.min(250, Math.round(med * 1000))); persist(); calib.done = true; play('perfekt');
    }
  }, { quiet: true });
  spr(c, 'ring_l', cx, cy, { center: true });
  text(c, calib.done ? L(['Done!', 'Klart!']) : `${calib.taps.length}/${CAL_N}`, cx, cy + 36, { align: 'c', color: PAL.ink1 });
  const y = r.y + r.h - 54;
  button(c, r.x, y, 36, 22, '-', () => { S.offset = (S.offset | 0) - 5; persist(); }, { kind: 'paper' });
  text(c, L(['{0} ms', '{0} ms'], S.offset | 0), cx, y + 7, { align: 'c', color: PAL.red2 });
  button(c, r.x + r.w - 36, y, 36, 22, '+', () => { S.offset = (S.offset | 0) + 5; persist(); }, { kind: 'paper' });
  button(c, r.x, y + 28, r.w / 2 - 3, 22, L(['Again', 'Igen']), () => { calib = null; }, { kind: 'brass', icon: 'restore' });
  button(c, r.x + r.w / 2 + 3, y + 28, r.w / 2 - 3, 22, L(['Done', 'Klar']), () => { calib = null; G.modal = 'settings'; }, { kind: 'red' });
};

// ---------- så spelar du (guiden: visas efter första låten och öppnas igen från inställningarna) ----------
const GUIDE = [
  ['ton', ['Tap in time', 'Tryck i takt'], ['Buoys float along the rope. Tap anywhere when a buoy reaches the lifebuoy. Each tap flashes the lighthouse.', 'Bojar flyter längs repet. Tryck var som helst när en boj når livbojen. Varje tryck blinkar fyren.']],
  ['ton_hall', ['Hold the blue', 'Håll de blå'], ['A blue buoy with a long rope: hold your finger down until the rope has passed, then let go.', 'En blå boj med långt rep: håll kvar fingret tills repet har passerat, släpp sedan.']],
  ['ton_svep', ['Swipe the red', 'Svep de röda'], ['A red buoy with an arrow: swipe your finger in time, in any direction.', 'En röd boj med pil: svep med fingret i takt, åt vilket håll som helst.']],
  ['skepp', ['Save the ships', 'Rädda skeppen'], ['Every song guides a few ships through the storm. Hit enough of a ship\'s notes and it reaches the harbour. Stars open new islands.', 'Varje låt lotsar några skepp genom stormen. Träffa tillräckligt av ett skepps toner så når det hamnen. Stjärnor öppnar nya öar.']],
  ['i_harbor', ['Every day', 'Varje dag'], ['Saved ships bring cargo to build the harbour. Sail into today\'s storm, keep your lamp streak lit and take the daily gift.', 'Räddade skepp ger last att bygga hamnen med. Segla in i dagens storm, håll lampsviten tänd och ta dagens gåva.']],
];
M.guide = (c) => {
  const n = GUIDE.length, i = Math.max(0, Math.min(n - 1, G.guideStep | 0)), [sp, t, body] = GUIDE[i];
  const done = () => { G.close(); S.seen.guide = 1; persist(); G.st8('guide_klar'); };
  const r = modal(c, 222, 178, L(['How to play', 'Så spelar du']), done);
  panel(c, r.x + r.w / 2 - 26, r.y + 2, 52, 36, 'sea', false);
  spr(c, sp, r.x + r.w / 2, r.y + 20, { center: true });
  text(c, L(t), r.x + r.w / 2, r.y + 46, { align: 'c', color: PAL.red2 });
  para(c, L(body), r.x + 4, r.y + 62, r.w - 8, { color: PAL.ink1 });
  for (let k = 0; k < n; k++) { const dx = Math.round(r.x + r.w / 2 - (n - 1) * 5 + k * 10 - 3); rect(c, dx, r.y + r.h - 40, 6, 6, PAL.ink0); rect(c, dx + 1, r.y + r.h - 39, 4, 4, k === i ? PAL.red1 : PAL.paper2); }
  const bw = (r.w - 8) / 2, by = r.y + r.h - 26;
  if (i > 0) button(c, r.x, by, bw, 22, L(['Back', 'Tillbaka']), () => { G.guideStep = i - 1; }, { kind: 'paper' });
  else button(c, r.x, by, bw, 22, L(['Skip', 'Hoppa över']), done, { kind: 'paper' });
  button(c, r.x + bw + 8, by, bw, 22, i < n - 1 ? L(['Next', 'Nästa']) : L(['Done', 'Klar']), () => { if (i < n - 1) G.guideStep = i + 1; else done(); }, { kind: 'red' });
};

// ---------- fler spel ----------
// Listan kommer från appar.8bitcat.io/flerspel (våra spel som är ute i App Store just nu, Apples ikoner) via
// js/flerspel8.js. Utan nät: den sparade listan, annars MORE i data.js med ikonerna i img/more/<id>.jpg.
const moreIcons = {};
function moreIcon(src) { if (!(src in moreIcons)) { const i = new Image(); moreIcons[src] = null; i.crossOrigin = 'anonymous'; i.onload = () => { moreIcons[src] = i; }; i.onerror = () => { moreIcons[src] = false; }; i.src = src; } return moreIcons[src]; }
const lokalIkon = new Set(MORE.map((g) => g.id));
const reservLista = () => MORE.filter((g) => g.id !== APP_STORE_ID && (!g.bara || g.bara === LANG))
  .map((g) => ({ id: g.id, bundle: '', namn: g[LANG] || g.en || g.sv, genre: '', ikon: '', url: `https://apps.apple.com/app/id${g.id}?pt=129555837&ct=beaconbeat-flerspel&mt=8` }));
const fler = { list: null, hamtad: false };
function hamtaFler() {
  if (fler.hamtad) return; fler.hamtad = true;
  if (!window.flerspel8) { fler.list = reservLista(); return; }
  window.flerspel8.hamta({ app: 'beaconbeat', bundle: 'io.eightbitcat.beaconbeat', reserv: reservLista() })
    .then((l) => { fler.list = (l || []).filter((g) => g && String(g.id) !== APP_STORE_ID); })
    .catch(() => { fler.list = reservLista(); });
}
M.more = (c) => {
  hamtaFler();
  const r = modal(c, 236, 340, L(['More games', 'Fler spel']), G.close);
  const list = fler.list || [];
  const y0 = r.y + para(c, L(['More games from 8bitcat. A tap opens the App Store.', 'Fler spel från 8bitcat. Ett tryck öppnar App Store.']), r.x + 2, r.y, r.w - 4, { color: PAL.ink3 }) * LINE + 4;
  if (!fler.list) { para(c, L(['Looking for games …', 'Letar efter spel …']), r.x + 6, y0 + 20, r.w - 12, { color: PAL.ink3, align: 'c' }); return; }
  const rowH = 38, off = scroll(c, 'more', r.x, y0, r.w, r.y + r.h - y0, list.length * rowH);
  list.forEach((g, i) => {
    const yy = y0 + i * rowH - off;
    if (yy < y0 - rowH || yy > r.y + r.h) return;
    panel(c, r.x, yy, r.w - 4, rowH - 4, 'sea', false);
    // Apples ikon; utan nät spelets egen kopia om den finns, annars bara den mörka rutan
    let im = g.ikon ? moreIcon(g.ikon) : null;
    if (!im && lokalIkon.has(String(g.id))) im = moreIcon(`img/more/${g.id}.jpg`);
    rect(c, r.x + 3, yy + 2, 30, 30, PAL.ink0);
    if (im) { c.save(); c.imageSmoothingEnabled = true; c.drawImage(im, r.x + 4, yy + 3, 28, 28); c.restore(); }
    const rader = para(c, g.namn, r.x + 38, yy + 4, r.w - 64, { color: PAL.paper });
    if (g.genre && rader < 2) text(c, g.genre, r.x + 38, yy + 4 + LINE, { color: PAL.sea4 });
    icon(c, 'play', r.x + r.w - 24, yy + 9);
    hit(r.x, yy, r.w - 4, rowH - 4, () => { G.st8('fler_spel_tryck'); openUrl(g.url || `https://apps.apple.com/app/id${g.id}`); });
  });
  endScroll(c);
};

// spelets egen ruta före Apples fråga om notiser (efter första låten med stjärnor)
M.notis = (c) => {
  const r = modal(c, 222, 196, L(['Storm warning', 'Stormvarning']), null);
  spr(c, 'grim', r.x, r.y + 2, { f: Math.floor(G.t * 4) % 2 });
  para(c, L(['Well played, apprentice! A new storm rolls in every day, and your friends can challenge you. Shall I ring the bell when it comes?', 'Bra spelat, lärling! En ny storm drar in varje dag, och dina kompisar kan utmana dig. Ska jag ringa i klockan när den kommer?']), r.x + 26, r.y + 2, r.w - 28, { color: PAL.ink1 });
  para(c, L(['At most one reminder a day. Turn it off in the settings.', 'Högst en påminnelse om dagen. Stäng av i inställningarna.']), r.x + 2, r.y + 90, r.w - 4, { color: PAL.ink3, align: 'c' });
  button(c, r.x, r.y + r.h - 52, r.w, 24, L(['Yes, remind me', 'Ja, påminn mig']), () => { G.close(); askOnce(); }, { kind: 'red', icon: 'bell' });
  button(c, r.x + 30, r.y + r.h - 22, r.w - 60, 20, L(['Not now', 'Inte nu']), () => { declineAsk(); G.close(); }, { kind: 'paper' });
};
export { islandDone };
