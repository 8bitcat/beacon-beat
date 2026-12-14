// Spelskärmen: stormen, skeppen i dimman, fyren med ljuskäglan och notbandet (repet med lysande bojar).
// Tiden kommer från ljudklockan (sound.js heardAt), aldrig från bildrutorna. Trycken bedöms med tryckets egen
// tidsstämpel, så att en tappad bildruta inte flyttar trycket.
import { V, PAL, rect, spr, glow, beam, sea, sky, rain, fog, disc, rnd, panel, hash } from './gfx.js';
import { text, para, textW, LINE } from './font.js';
import { hit, iconButton } from './ui.js';
import { G } from './app.js';
import { L } from './i18n.js';
import { S, persist } from './state.js';
import { lampCol, hasDjur } from './samling.js';
import { ISLANDS, GRIM } from './data.js';
import { loadMap, synthMap, buildChart, newRun, press, swipe, release, tick, summary, mult } from './rytm.js';
import { loadSong, startSong, stopSong, heardAt, play, pauseAudio, resumeAudio, ambience } from './sound.js';

let R = null;
export const currentRun = () => R;
const songT = (ts) => heardAt(ts) - R.t0 - (S.offset || 0) / 1000;

// ---------- start ----------
// o: { daily, tutorial, seed }
export async function startRun(song, o = {}) {
  G.go('spel'); G.modal = null; G.queue = [];
  const tok = {};
  R = { song, o, tok, island: ISLANDS[song.ii], storm: o.daily ? 0.9 : ISLANDS[song.ii].sea, daily: !!o.daily, tut: !!o.tutorial, state: 'load', fx: [], gone: [], flash: 0, shake: 0, tips: {}, tip: null, introI: 0, lightning: 0 };
  const [map0, buf] = await Promise.all([loadMap(song.id), loadSong(song.id)]);
  if (!R || R.tok !== tok) return;
  const dur = buf ? buf.duration : map0?.dur || 75;
  const map = map0 || synthMap(song, dur);
  const diff = Math.min(5, song.diff + (o.daily ? 1 : 0));
  const notes = buildChart(song, map, { diff, tutorial: R.tut, seed: o.seed || hash(song.id) % 100000 });
  Object.assign(R, { map, buf, dur, diff, run: newRun(notes, song.ships), island: ISLANDS[song.ii], travel: [0, 1.8, 1.65, 1.5, 1.36, 1.24][diff] });
  R.storm = o.daily ? 0.9 : R.island.sea;
  R.lastT = notes.length ? notes[notes.length - 1].end || notes[notes.length - 1].t : 0;
  G.st8(o.daily ? 'storm_start' : 'lat_start');
  if (R.tut) R.state = 'intro'; else begin();
}
function begin() {
  R.t0 = startSong(R.buf, 2.2);
  R.state = 'play'; R.clickI = 0; R.beatI = 0;
  ambience(R.storm > 0.6 ? 'amb_storm' : 'amb_hav');
}
export function restartRun() { if (!R) return; const { song, o } = R; stopSong(); startRun(song, { ...o, tutorial: false }); }
// för proven: låttiden nu och att avsluta låten direkt
export const songNow = () => (R && R.state === 'play' && !R.paused ? songT(performance.now()) : null);
export function finishNow() { if (R?.state === 'play') finish(); }
export function quitRun() { stopSong(0.3); R = null; }
// paus: ljudklockan stannar, låten och bojarna står still tillsammans
export function pauseRun() { if (R?.state === 'play' && !R.paused) { R.paused = true; pauseAudio(); } }
export function resumeRun() { if (R?.paused) R.resumeAt = performance.now() + 1500; }

// ---------- trycken ----------
let ptr = null;
export function initPlayInput(cv) {
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (V.W / r.width), y: (e.clientY - r.top) * (V.H / r.height) }; };
  const stamp = (e) => { const ts = e.timeStamp, now = performance.now(); return ts > 0 && Math.abs(now - ts) < 1000 ? ts : now; };
  cv.addEventListener('pointerdown', (e) => {
    if (!R || R.state !== 'play' || R.paused || G.modal || G.screen !== 'spel') return;
    const p = pos(e);
    if (p.y < V.top + 30 && p.x > V.W - 40) return;   // pausknappen
    ptr = { id: e.pointerId, x: p.x, y: p.y, moved: false };
    feedback(press(R.run, songT(stamp(e))));
  });
  cv.addEventListener('pointermove', (e) => {
    if (!R || !ptr || ptr.id !== e.pointerId || ptr.moved) return;
    const p = pos(e);
    if (Math.abs(p.x - ptr.x) + Math.abs(p.y - ptr.y) > 9) { ptr.moved = true; feedback(swipe(R.run)); }
  });
  const up = (e) => { if (!R || !ptr || ptr.id !== e.pointerId) return; ptr = null; if (R.state === 'play') feedback(release(R.run, songT(stamp(e)))); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
}
const SLAG = (m) => (m >= 3 ? 'slag3' : m === 2 ? 'slag2' : 'slag1');
function feedback(r) {
  if (!r || r.res === 'wait') return;
  const run = R.run;
  if (r.res === 'perfekt' || r.res === 'bra') {
    play(SLAG(mult(run.combo)), r.res === 'perfekt' ? 0.9 : 0.7, 1 + Math.min(0.12, run.combo * 0.002));
    R.flash = r.res === 'perfekt' ? 1 : 0.7;
    R.fx.push({ k: 'burst', t0: G.t, big: r.res === 'perfekt' });
  } else if (r.res === 'hall') { play('slag3', 0.7, 1.2); R.flash = 1; R.fx.push({ k: 'burst', t0: G.t, big: true }); }
  else if (r.res === 'miss' || r.res === 'slapp') { play('miss', 0.45); R.shake = 0.25; }
  R.pop = { res: r.res, t0: G.t, hint: run.last?.hint };
}

// ---------- varje bildruta ----------
export function drawPlay(c, dt) {
  if (!R) { rect(c, 0, 0, V.W, V.H, PAL.ink1); return; }
  const top = V.top, bot = V.H - V.bot, hgt = bot - top;
  const horizon = top + Math.round(hgt * 0.2), seaBot = top + Math.round(hgt * 0.64), ropeY = top + Math.round(hgt * 0.76);
  const ringX = V.cx + V.cw - 30, ropeX0 = V.cx + 2;
  const LX = V.cx + V.cw - 42, lampY = horizon + Math.round((seaBot - horizon) * 0.18);
  // låttiden
  if (R.paused && R.resumeAt && performance.now() >= R.resumeAt) { R.paused = false; R.resumeAt = 0; resumeAudio(); }
  const st = R.state === 'play' ? songT(performance.now()) : -2;
  if (R.state === 'play' && !R.paused) step(st);
  R.flash = Math.max(0, R.flash - dt * 3); R.shake = Math.max(0, R.shake - dt); R.lightning = Math.max(0, R.lightning - dt * 6);
  const sx = R.shake > 0 ? Math.round(Math.sin(G.t * 90) * 2 * R.shake * 4) : 0;
  c.save(); c.translate(sx, 0);

  // himmel, hav, regn, dimma
  sky(c, top - 20, horizon + 2, G.t, R.storm);
  if (R.lightning > 0) rect(c, 0, top - 20, V.W, horizon - top + 22, `rgba(220,235,255,${0.45 * R.lightning})`);
  sea(c, horizon, seaBot + 30, G.t, R.storm);
  // klipporna där skeppen driver vid missar
  spr(c, 'klippa', LX - 60, seaBot - 10); spr(c, 'klippa', LX - 44, seaBot - 4, { flip: true });

  // skeppen
  drawShips(c, st, horizon, seaBot, LX);
  fog(c, 0, horizon - 4, V.W, (seaBot - horizon) * 0.7, G.t, 0.16 + R.storm * 0.1);

  // fyren och ljuskäglan
  const tgt = shipPos(R.run ? currentShip() : 0, st, horizon, seaBot);
  const idle = Math.sin(G.t * 0.7) * 0.5 + 0.5;
  const bx = R.flash > 0.05 && tgt ? tgt.x + 8 : V.cx + 10 + idle * (V.cw * 0.5), by = R.flash > 0.05 && tgt ? tgt.y + 8 : horizon + 6 + idle * 10;
  const combo = R.run ? R.run.combo : 0;
  const lc = lampa();
  beam(c, LX, lampY, bx, by, 26 + Math.min(20, combo * 0.6), 0.35 + R.flash * 0.8 + Math.min(0.4, combo * 0.012), lc[1]);
  drawLighthouse(c, LX, lampY, seaBot, lc);
  glow(c, LX, lampY, 16 + R.flash * 10 + Math.min(10, combo * 0.3), lc[0], 1 + R.flash * 2);
  rain(c, 0, top - 20, V.W, seaBot - top + 20, G.t, R.storm, 0.3);

  // bandet nedanför havet: fyrens galleri med plankgolv och räcke
  rect(c, 0, seaBot + 6, V.W, bot - seaBot + V.bot, PAL.ink1);
  for (let x = 0; x < V.W; x += 2) rect(c, x, seaBot + 6 + Math.round(Math.sin(x * 0.2 + G.t * 2) * 1.5), 2, 2, PAL.sea0);
  const deck = ropeY + 22;
  for (let yy = deck, k = 0; yy < V.H; yy += 7, k++) { rect(c, 0, yy, V.W, 6, k % 2 ? PAL.ink2 : PAL.ink3); rect(c, 0, yy + 6, V.W, 1, PAL.ink0); for (let x = (k * 23) % 37; x < V.W; x += 37) rect(c, x, yy, 1, 6, PAL.ink0); }
  rect(c, 0, deck - 2, V.W, 2, PAL.ink4);
  for (let x = 4; x < V.W; x += 18) rect(c, x, ropeY + 8, 2, deck - ropeY - 8, PAL.ink3);
  drawRope(c, st, ropeX0, ringX, ropeY);
  drawPopups(c, ringX, ropeY);
  drawHud(c, st, top, bot, ropeY);
  c.restore();

  if (R.state === 'load') { text(c, L(['The storm is coming …', 'Stormen kommer …']), V.W / 2, ropeY - 30, { align: 'c', color: PAL.paper, outline: PAL.ink0 }); }
  if (R.state === 'intro') drawIntro(c, bot);
  if (R.tip && G.t - R.tip.t0 < 3) drawTip(c, R.tip, ringX, ropeY);
  if (R.paused && R.resumeAt) { const n = Math.ceil((R.resumeAt - performance.now()) / 500); text(c, String(Math.max(1, n)), V.W / 2, ropeY - 46, { align: 'c', scale: 3, color: PAL.lamp, outline: PAL.ink0 }); }
  // pausknappen
  if (R.state === 'play' && !R.paused) iconButton(c, V.W - V.cx - 28, top + 6, 'pause', () => { pauseRun(); G.show('pause'); }, { size: 22 });
}

function step(st) {
  const run = R.run;
  for (const r of tick(run, st)) feedback(r);
  if (run.shipEvent) {
    const e = run.shipEvent; run.shipEvent = null;
    R.gone.push({ ...e, t0: G.t, from: shipPosCache[e.k] });
    play(e.fate === 'saved' ? 'skepp_raddat' : 'skepp_kras', 0.5);
  }
  // reservklick på slagen när låten inte finns (bara under utveckling)
  if (!R.buf) for (; R.clickI < R.map.beats.length && R.map.beats[R.clickI] < st + 0.25; R.clickI++) if (R.map.beats[R.clickI] > st) play('slag1', 0.2, 0.7, R.t0 + R.map.beats[R.clickI]);
  // blixtar på starka taktslag i stormen
  for (; R.beatI < R.map.beats.length && R.map.beats[R.beatI] < st; R.beatI++) {
    const s = R.map.str?.[R.beatI] ?? 0.5;
    if (R.storm > 0.6 && s > 0.85 && rnd(R.beatI * 17 + 3) < 0.25) R.lightning = 1;
  }
  // guidens tips första gången en sorts boj närmar sig
  if (R.tut) {
    const nt = run.notes.find((n) => !n.res && n.t - st < R.travel * 0.75 && !R.tips[n.type]);
    if (nt) { R.tips[nt.type] = 1; R.tip = { type: nt.type, t0: G.t }; }
  }
  // låten är slut
  if (st > Math.max(R.lastT + 1.2, R.dur - 0.2) || (st > R.dur + 0.5)) finish();
}
function finish() {
  if (R.state !== 'play') return;
  R.state = 'end';
  stopSong(0.8);
  const res = summary(R.run);
  G.onSongOver?.({ song: R.song, r: res, daily: R.daily, o: R.o });
}

// ---------- skeppen ----------
const currentShip = () => { const n = R.run.notes.find((x) => !x.res) || R.run.notes[R.run.notes.length - 1]; return n ? n.ship : 0; };
const shipPosCache = {};
function segTimes(k) { const ns = R.run.notes.filter((x) => x.ship === k); return ns.length ? [ns[0].t, ns[ns.length - 1].end || ns[ns.length - 1].t] : [0, 1]; }
function shipPos(k, st, horizon, seaBot) {
  if (!R.run) return null;
  const [a, b] = segTimes(k), u = Math.max(0, Math.min(1, (st - a + 2.5) / (b - a + 2.5)));
  const p = { x: Math.round(V.cx + 8 + u * V.cw * 0.5), y: Math.round(horizon + 6 + u * (seaBot - horizon) * 0.42 + Math.sin(G.t * 2 + k) * 1.5) };
  shipPosCache[k] = p;
  return p;
}
const SIL = { k: PAL.ink0, B: PAL.ink2, s: PAL.ink2, p: PAL.ink3, y: PAL.ink3, r: PAL.ink3, w: PAL.ink3 };
function drawShips(c, st, horizon, seaBot, LX) {
  if (!R.run) return;
  const k = currentShip();
  // nästa skepp skymtar i dimman
  if (k + 1 < R.run.ships) spr(c, 'skepp', V.cx + 2, horizon - 2 + Math.sin(G.t * 1.6) * 1, { swap: SIL, alpha: 0.45 });
  if (R.run.shipDone[k] == null && R.state === 'play') {
    const p = shipPos(k, st, horizon, seaBot);
    spr(c, 'skepp', p.x, p.y, R.flash > 0.25 ? {} : { swap: SIL });
    // svallvåg
    rect(c, p.x - 2, p.y + 15, 6, 1, PAL.foam); rect(c, p.x + 14, p.y + 15, 3, 1, PAL.foam);
  }
  // räddade skepp går mot hamnen (till vänster), förlorade driver mot klipporna
  R.gone = R.gone.filter((g) => G.t - g.t0 < 3);
  for (const g of R.gone) {
    const u = (G.t - g.t0) / 3, f = g.from || { x: V.cx + 40, y: horizon + 20 };
    if (g.fate === 'saved') { spr(c, 'skepp', f.x - u * 70, f.y + u * 34, { alpha: 1 - u * 0.8, flip: true }); if (u < 0.5) text(c, L(['SAVED!', 'RÄDDAT!']), f.x + 8, f.y - 10 - u * 12, { align: 'c', color: PAL.lamp, outline: PAL.ink0 }); }
    else {
      const x = f.x + (LX - 60 - f.x) * Math.min(1, u * 1.6), y = f.y + (seaBot - 20 - f.y) * Math.min(1, u * 1.6) + Math.max(0, u - 0.6) * 30;
      c.save(); c.beginPath(); c.rect(0, 0, V.W, seaBot - 4); c.clip(); spr(c, 'skepp', x, y, { swap: SIL, alpha: 1 - u * 0.6 }); c.restore();
      if (u > 0.55 && u < 0.8) for (let i = 0; i < 5; i++) rect(c, x + 4 + i * 2, seaBot - 10 - Math.abs(Math.sin(i + G.t * 9)) * 6, 1, 2, PAL.foam);
    }
  }
}

// lampans färg: guldglaset ser ut som förut, de andra glasen färgar ljuset (1.1)
const lampa = () => (S.lampa && S.lampa !== 'guld' ? lampCol(G.t) : [PAL.lamp, PAL.lamp0]);

// ---------- fyren (ritad i kod: röda och vita band, galleri, lanternin och tak) ----------
function drawLighthouse(c, x, lampY, seaBot, lc = [PAL.lamp, PAL.lamp0]) {
  const baseY = seaBot + 2, towerTop = lampY + 9, h = baseY - towerTop;
  // klippan under fyren
  for (let i = 0; i < 4; i++) disc(c, x - 10 + i * 7, baseY + 2, 10 - i, i % 2 ? PAL.rock1 : PAL.rock0);
  rect(c, x - 22, baseY + 2, 44, 6, PAL.rock1);
  for (let yy = 0; yy < h; yy++) {
    const u = yy / h, w = Math.round(8 + u * 6), band = Math.floor((yy) / 10) % 2;
    const y = towerTop + yy;
    rect(c, x - w - 1, y, 1, 1, PAL.ink0); rect(c, x + w, y, 1, 1, PAL.ink0);
    rect(c, x - w, y, w * 2, 1, band ? PAL.red1 : PAL.paper);
    rect(c, x + w - 3, y, 3, 1, band ? PAL.red2 : PAL.paper2);
    rect(c, x - w, y, 1, 1, band ? PAL.red0 : PAL.white);
  }
  // djuret spelaren valt sitter på en sten vid fyren och hoppar till när lampan blinkar (1.1)
  if (S.djurVal && hasDjur(S.djurVal)) { disc(c, x - 24, baseY + 3, 7, PAL.rock1); disc(c, x - 25, baseY + 2, 5, PAL.rock0); spr(c, 'd_' + S.djurVal, x - 33, baseY - 13 - (R.flash > 0.3 ? 2 : 0)); }
  // fönster och dörr
  rect(c, x - 1, towerTop + Math.round(h * 0.35), 3, 4, PAL.ink1); rect(c, x - 1, towerTop + Math.round(h * 0.62), 3, 4, PAL.ink1);
  rect(c, x - 3, baseY - 8, 6, 8, PAL.ink1); rect(c, x - 2, baseY - 7, 4, 7, PAL.wood1);
  // galleriet
  rect(c, x - 13, towerTop - 2, 26, 3, PAL.ink0); rect(c, x - 12, towerTop - 1, 24, 1, PAL.ink3);
  for (let i = -11; i <= 11; i += 3) rect(c, x + i, towerTop - 6, 1, 4, PAL.ink0);
  rect(c, x - 12, towerTop - 7, 24, 1, PAL.ink0);
  // lanterninen med lampan och lärlingen
  rect(c, x - 8, lampY - 6, 16, 11, PAL.ink0);
  rect(c, x - 7, lampY - 5, 14, 9, R.flash > 0.3 ? lc[1] : lc[0]);
  rect(c, x - 2, lampY - 3, 5, 5, PAL.white);
  rect(c, x - 7, lampY - 5, 1, 9, PAL.ink1); rect(c, x + 6, lampY - 5, 1, 9, PAL.ink1); rect(c, x - 1, lampY - 5, 1, 9, PAL.ink2);
  // lärlingen i gul regnrock vid lampan
  rect(c, x + 3, lampY - 1, 3, 4, PAL.lamp2); rect(c, x + 3, lampY - 3, 3, 2, PAL.wood0);
  // taket
  for (let i = 0; i < 6; i++) rect(c, x - 8 + i, lampY - 7 - i, 16 - i * 2, 1, i % 2 ? PAL.red2 : PAL.red1);
  rect(c, x - 1, lampY - 15, 2, 3, PAL.ink0);
}

// ---------- repet och bojarna ----------
function drawRope(c, st, x0, ringX, y) {
  // repet: tvinnat i två färger, med pålar
  for (let x = x0; x < ringX + 14; x++) { const k = (x + Math.floor(G.t * 0)) % 4; rect(c, x, y - 1, 1, 1, k < 2 ? PAL.rope0 : PAL.rope1); rect(c, x, y, 1, 1, k < 2 ? PAL.rope1 : PAL.rope2); rect(c, x, y + 1, 1, 1, PAL.rope2); }
  // takten: små märken på repet där slagen ligger
  if (R.map) {
    for (let i = 0; i < R.map.beats.length; i++) {
      const d = R.map.beats[i] - st; if (d < 0) continue; if (d > R.travel) break;
      const bx = Math.round(ringX - d / R.travel * (ringX - x0));
      rect(c, bx, y + 3, 1, 2, PAL.ink4);
    }
  }
  // livbojen där tonerna ska träffas, med ett sken som pulserar i takt
  const beatPulse = R.map ? beatPhase(st) : 0;
  glow(c, ringX, y, 18, PAL.lamp, 0.6 + (1 - beatPulse) * 0.8 + R.flash);
  spr(c, 'ring', ringX, y, { center: true });
  if (!R.run) return;
  const span = ringX - x0;
  const xOf = (t) => Math.round(ringX - (t - st) / R.travel * span);
  // bojarna (sena först så att de tidiga ligger överst)
  for (let i = R.run.notes.length - 1; i >= R.run.next - 2 && i >= 0; i--) {
    const nt = R.run.notes[i];
    if (nt.t - st > R.travel + 0.15) continue;
    if (nt.res && !(nt.type === 'hold' && R.run.holding === nt)) continue;
    const held = R.run.holding === nt;
    const hx = held ? ringX : xOf(nt.t);
    if (nt.type === 'hold') {
      const ex = Math.max(x0, xOf(nt.end));
      if (ex < hx) { rect(c, ex, y - 3, hx - ex, 6, PAL.ink0); rect(c, ex, y - 2, hx - ex, 4, held ? PAL.sea4 : PAL.sea2); rect(c, ex, y - 2, hx - ex, 1, PAL.foam); }
      spr(c, 'ton_hall', ex, y, { center: true });
      if (held) glow(c, ringX, y, 14, PAL.foam, 1.5);
      spr(c, 'ton_hall', hx, y, { center: true });
    } else if (nt.type === 'swipe') {
      spr(c, 'ton_svep', hx, y, { center: true });
      // pilen
      const ay = y - 12 - Math.round(Math.abs(Math.sin(G.t * 6)) * 2);
      rect(c, hx - 1, ay, 2, 5, PAL.red1); rect(c, hx - 3, ay + 1, 6, 1, PAL.red1); rect(c, hx - 2, ay, 4, 1, PAL.red0);
    } else spr(c, 'ton', hx, y, { center: true });
  }
}
function beatPhase(st) {
  const b = R.map.beats; if (!b.length) return 0;
  let lo = 0, hi = b.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (b[m] <= st) lo = m; else hi = m - 1; }
  const a = b[lo], nx = b[lo + 1] || a + 0.5;
  return st < a ? 1 : Math.min(1, (st - a) / (nx - a));
}

// ---------- texter: PERFEKT, BRA, MISS, combo ----------
const POP = {
  perfekt: [['PERFECT!', 'PERFEKT!'], PAL.lamp], bra: [['GOOD', 'BRA'], PAL.paper], miss: [['MISS', 'MISS'], PAL.red0],
  hall: [['HELD!', 'HÅLLET!'], PAL.foam], slapp: [['LET GO', 'SLÄPPTE'], PAL.red0],
};
function drawPopups(c, ringX, ropeY) {
  // ringar som sprider sig från livbojen
  R.fx = R.fx.filter((f) => G.t - f.t0 < 0.35);
  for (const f of R.fx) { const u = (G.t - f.t0) / 0.35, r = 9 + u * (f.big ? 16 : 11); for (let a = 0; a < 16; a++) { const an = a / 16 * Math.PI * 2; rect(c, ringX + Math.cos(an) * r, ropeY + Math.sin(an) * r, 1, 1, f.big ? PAL.lamp0 : PAL.paper); } }
  const p = R.pop;
  if (p && G.t - p.t0 < 0.6) {
    const [lab, col] = POP[p.res] || POP.bra, u = (G.t - p.t0) / 0.6;
    text(c, L(lab), V.W / 2, ropeY + 14 - Math.round(u * 4), { align: 'c', color: col, outline: PAL.ink0, scale: p.res === 'perfekt' ? 2 : 1 });
    if (p.hint === 'swipe') text(c, L(['Swipe on red buoys!', 'Svep på röda bojar!']), V.W / 2, ropeY + 34, { align: 'c', color: PAL.red0, outline: PAL.ink0 });
  }
}

// ---------- överst och nederst ----------
function drawHud(c, st, top, bot, ropeY) {
  const run = R.run;
  panel(c, V.cx + 3, top + 3, V.cw - 40, 26, 'night');
  text(c, L(R.island.name) + ': ' + L(R.song.name), V.cx + 9, top + 8, { color: PAL.lamp });
  text(c, R.daily ? L(["Today's storm", 'Dagens storm']) : '★'.repeat(R.song.diff) , V.cx + 9, top + 18, { color: R.daily ? PAL.red0 : PAL.brass1 });
  if (run) text(c, String(run.score), V.cx + V.cw - 44, top + 18, { align: 'r', color: PAL.paper });
  if (!run) return;
  // combo och ljusets styrka
  const m = mult(run.combo);
  if (run.combo >= 3) {
    text(c, L(['Combo {0}', 'Combo {0}'], run.combo), V.cx + 8, ropeY + 32, { color: PAL.paper, outline: PAL.ink0 });
    if (m > 1) text(c, '×' + m, V.cx + 8 + textW(L(['Combo {0}', 'Combo {0}'], run.combo)) + 6, ropeY + 32, { color: PAL.lamp, outline: PAL.ink0, scale: 1 });
  }
  // räddade skepp och hur långt låten kommit
  const saved = run.shipDone.filter((x) => x === 'saved').length, done = run.shipDone.filter((x) => x != null).length;
  const by = bot - 20;
  spr(c, 'i_ship', V.cx + 6, by - 4);
  text(c, L(['Saved {0}/{1} ships', 'Räddade {0}/{1} skepp'], saved, run.ships), V.cx + 24, by + 1, { color: PAL.paper });
  if (done > saved) text(c, L(['{0} on the rocks', '{0} på klipporna'], done - saved), V.cx + V.cw - 6, by + 1, { align: 'r', color: PAL.red0 });
  const u = Math.max(0, Math.min(1, st / Math.max(1, R.dur))), pw = V.cw - 12;
  rect(c, V.cx + 6, by + 13, pw, 3, PAL.ink0); rect(c, V.cx + 7, by + 14, Math.round((pw - 2) * u), 1, PAL.rope0);
}

// ---------- guiden ----------
function drawIntro(c, bot) {
  const lines = GRIM.intro, i = Math.min(R.introI, lines.length - 1);
  const h = 74, y = bot - h - 30, x = V.cx + 6, w = V.cw - 12;
  rect(c, 0, 0, V.W, V.H, 'rgba(4,10,18,0.35)');
  panel(c, x, y, w, h, 'chart');
  rect(c, x + 6, y - 14, 44, 44, PAL.ink0); rect(c, x + 7, y - 13, 42, 42, PAL.sea1);
  spr(c, 'grim', x + 8, y - 12, { scale: 2, f: Math.floor(G.t * 6) % 2 });
  text(c, 'Grim', x + 56, y + 6, { color: PAL.red2 });
  para(c, L(lines[i][0]), x + 56, y + 18, w - 62, { color: PAL.ink1 });
  if (Math.floor(G.t * 2) % 2) text(c, L(['Tap to continue', 'Tryck för att fortsätta']), x + w - 8, y + h - 12, { align: 'r', color: PAL.paper4 });
  hit(0, 0, V.W, V.H, () => { R.introI++; if (R.introI >= lines.length) { S.seen.intro = 1; persist(); G.st8('intro_klar'); begin(); } }, { quiet: true });
}
const TIPS = {
  tap: ['Tap when the buoy reaches the lifebuoy.', 'Tryck när bojen når livbojen.'],
  hold: ['Blue buoy: hold your finger down until the rope ends.', 'Blå boj: håll kvar fingret tills repet tar slut.'],
  swipe: ['Red buoy: swipe your finger in time.', 'Röd boj: svep med fingret i takt.'],
};
function drawTip(c, tip, ringX, ropeY) {
  const s = L(TIPS[tip.type]), w = Math.min(V.cw - 20, textW(s) + 16), lines = Math.ceil((textW(s) + 16) / w);
  const h = lines * LINE + 10, x = Math.round(V.W / 2 - w / 2), y = ropeY - 46 - h;
  panel(c, x, y, w, h, 'chart', false);
  para(c, s, x + 8, y + 6, w - 16, { color: PAL.ink1 });
  // pil mot livbojen
  for (let i = 0; i < 6; i++) rect(c, ringX - 2 + Math.round(i * 0.3), y + h + i * 3 + Math.round(Math.sin(G.t * 8) * 2), 3, 2, PAL.lamp);
}
