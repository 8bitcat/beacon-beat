// Spelskärmen: stormen, skeppen i dimman, fyren med ljuskäglan och notbandet (repet med lysande bojar).
// Tiden kommer från ljudklockan (sound.js heardAt), aldrig från bildrutorna. Trycken bedöms med tryckets egen
// tidsstämpel, så att en tappad bildruta inte flyttar trycket.
// 1.2 (apprapporten 18 dec): Grim pratar medan första låten går (u1), större rep och bojar (u2), tips första gången
// varje sorts boj kommer (m2), skeppen glider mot klipporna vid missar (m4), riktig blixt (a1), ett slut på låten (a2),
// skepp som syns (a3), combon firas (a4), varje ö sin egen storm (a5), seglatsen in i stormen (a6),
// svårighetsval (s1), övningsläge i 75 % tempo (s3) och snabbstorm på 30 s (s4).
import { V, PAL, rect, spr, glow, beam, sea, sky, rain, fog, disc, rnd, panel, hash } from './gfx.js';
import { text, para, textW, wrap, LINE } from './font.js';
import { iconButton } from './ui.js';
import { G } from './app.js';
import { L } from './i18n.js';
import { S, persist } from './state.js';
import { lampCol, hasDjur } from './samling.js';
import { ISLANDS, GRIM } from './data.js';
import { loadMap, synthMap, buildChart, windowChart, newRun, press, swipe, release, tick, summary, mult } from './rytm.js';
import { loadSong, startSong, stopSong, heardAt, play, pauseAudio, resumeAudio, ambience } from './sound.js';

let R = null;
export const currentRun = () => R;
// låttiden: var i låten (i sekunder) ljudet som hörs vid tidpunkten ts är. off = snabbstormens start, rate = övningens tempo.
const songT = (ts) => (heardAt(ts) - R.t0) * R.rate + R.off - (S.offset || 0) / 1000;
// svårighetsnivåerna (s1): Lätt = en svårighet lägre, Fyrmästare = en högre
export const NIVA = { l: -1, n: 0, f: 1 };
export const nivaDiff = (song, niva = 'n') => Math.max(0, Math.min(6, song.diff + (NIVA[niva] || 0)));
const TRAVEL = [1.9, 1.8, 1.65, 1.5, 1.36, 1.24, 1.14];

// ---------- start ----------
// o: { daily, tutorial, seed, niva: 'l'|'n'|'f', practice, kort }
export async function startRun(song, o = {}) {
  G.go('spel'); G.modal = null; G.queue = [];
  const tok = {};
  R = { song, o, tok, island: ISLANDS[song.ii], storm: o.daily ? 0.9 : ISLANDS[song.ii].sea, daily: !!o.daily, tut: !!o.tutorial, practice: !!o.practice, kort: !!o.kort,
    niva: o.niva || 'n', state: 'load', loadT0: G.t, fx: [], gone: [], flash: 0, shake: 0, tip: null, lightning: 0, bolt: null, off: 0, rate: o.practice ? 0.75 : 1, drift: 0, comboFx: null, lit: 0 };
  const [map0, buf] = await Promise.all([loadMap(song.id), loadSong(song.id)]);
  if (!R || R.tok !== tok) return;
  const dur = buf ? buf.duration : map0?.dur || 75;
  const map = map0 || synthMap(song, dur);
  const diff = Math.min(6, nivaDiff(song, R.niva) + (o.daily ? 1 : 0));
  let notes = buildChart(song, map, { diff, tutorial: R.tut, seed: o.seed || hash(song.id) % 100000 });
  let ships = song.ships;
  if (R.kort) { const w = windowChart(notes, 30); notes = w.notes; R.off = w.off; ships = Math.max(3, Math.round(song.ships * 30 / dur)); }
  if (R.tut) ships = Math.max(4, Math.round(song.ships * 40 / dur) + 1);
  Object.assign(R, { map, buf, dur, diff, run: newRun(notes, ships), travel: TRAVEL[diff] });
  R.storm = o.daily ? 0.9 : R.island.sea;
  R.lastT = notes.length ? Math.max(...notes.map((n) => n.end || n.t)) : 0;
  G.st8(o.daily ? 'storm_start' : R.kort ? 'snabb_start' : R.practice ? 'ova_start' : 'lat_start');
  R.ready = true;
}
function begin() {
  R.t0 = startSong(R.buf, 2.2, R.off, R.rate);
  R.state = 'play'; R.playT0 = G.t; R.clickI = 0; R.beatI = 0;
  while (R.beatI < R.map.beats.length && R.map.beats[R.beatI] < R.off) R.beatI++;
  R.clickI = R.beatI;
  ambience(R.storm > 0.6 ? 'amb_storm' : 'amb_hav');
  if (R.island.id === 'dim') play('mistlur', 0.25, 1, 0);
  if (R.tut) { S.seen.intro = 1; persist(); G.st8('intro_bubbla_1'); }
}
export function restartRun() { if (!R) return; const { song, o } = R; stopSong(); startRun(song, { ...o, tutorial: false }); }
// för proven: låttiden nu och att avsluta låten direkt
export const songNow = () => (R && R.state === 'play' && !R.paused ? songT(performance.now()) : null);
export function finishNow() { if (R?.state === 'play' || R?.state === 'outro') finish(); }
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
    if (!R || G.modal || G.screen !== 'spel') return;
    // slutet på låten: ett tryck går direkt till resultatet
    if (R.state === 'outro' && G.t - R.outT0 > 0.4) { finish(); return; }
    if (R.state !== 'play' || R.paused) return;
    const p = pos(e);
    if (p.y < V.top + 30 && p.x > V.W - 40) return;   // pausknappen
    ptr = { id: e.pointerId, x: p.x, y: p.y, moved: false };
    if (R.tut && !R.pressed) { R.pressed = 1; G.st8('forsta_tryck'); }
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
const COMBO_FEST = [10, 25, 50, 100];
function feedback(r) {
  if (!r || r.res === 'wait') return;
  const run = R.run;
  if (r.res === 'perfekt' || r.res === 'bra') {
    play(SLAG(mult(run.combo)), r.res === 'perfekt' ? 0.9 : 0.7, 1 + Math.min(0.12, run.combo * 0.002));
    R.flash = r.res === 'perfekt' ? 1 : 0.7; R.lit = G.t;
    R.fx.push({ k: 'burst', t0: G.t, big: r.res === 'perfekt' });
    if (R.tut && !R.traff) { R.traff = 1; G.st8('forsta_traff'); }
    if (R.tut && run.combo >= 3) R.handDone = true;
    // combon firas vid 10, 25, 50 och 100 i rad (a4)
    if (COMBO_FEST.includes(run.combo)) { R.comboFx = { n: run.combo, t0: G.t }; play('stjarna', 0.6); }
  } else if (r.res === 'hall') { play('slag3', 0.7, 1.2); R.flash = 1; R.lit = G.t; R.fx.push({ k: 'burst', t0: G.t, big: true }); }
  else if (r.res === 'miss' || r.res === 'slapp') { play('miss', 0.45); R.shake = 0.25; }
  R.pop = { res: r.res, t0: G.t, hint: run.last?.hint };
}

// ---------- layouten (u2: repet högre upp och tjockare, bojarna dubbelt så stora) ----------
function layout() {
  const top = V.top, bot = V.H - V.bot, hgt = bot - top;
  const horizon = top + Math.round(hgt * 0.2), seaBot = top + Math.round(hgt * 0.6), ropeY = top + Math.round(hgt * 0.71);
  return { top, bot, hgt, horizon, seaBot, ropeY, ringX: V.cx + V.cw - 30, ropeX0: V.cx + 2, LX: V.cx + V.cw - 42, lampY: horizon + Math.round((seaBot - horizon) * 0.18) };
}

// ---------- varje bildruta ----------
export function drawPlay(c, dt) {
  if (!R) { rect(c, 0, 0, V.W, V.H, PAL.ink1); return; }
  const Lo = layout(), { top, bot, horizon, seaBot, ropeY, ringX, ropeX0, LX, lampY } = Lo;
  // seglatsen in i stormen (a6) får ta minst 0,8 s innan låten börjar
  if (R.state === 'load' && R.ready && G.t - R.loadT0 >= 0.8) begin();
  // låttiden
  if (R.paused && R.resumeAt && performance.now() >= R.resumeAt) { R.paused = false; R.resumeAt = 0; resumeAudio(); }
  const st = R.state === 'play' || R.state === 'outro' ? songT(performance.now()) : -2;
  if (R.state === 'play' && !R.paused) step(st);
  if (R.state === 'outro' && G.t - R.outT0 > 2.3) finish();
  R.flash = Math.max(0, R.flash - dt * 3); R.shake = Math.max(0, R.shake - dt); R.lightning = Math.max(0, R.lightning - dt * 4);
  const sx = R.shake > 0 ? Math.round(Math.sin(G.t * 90) * 2 * R.shake * 4) : 0;
  rect(c, 0, 0, V.W, V.H, PAL.ink0);
  // låtens slut (a2): stormen lägger sig, molnen spricker upp
  const ou = R.state === 'outro' ? Math.min(1, (G.t - R.outT0) / 1.6) : 0;
  const storm = R.storm * (1 - ou * 0.8);
  c.save(); c.translate(sx, 0);

  // himmel, ö-stämning, hav, regn, dimma
  sky(c, top - 20, horizon + 2, G.t, storm);
  if (ou > 0) for (let i = 0; i < 14; i++) { const x = rnd(i * 7 + 1) * V.W, y = top + rnd(i * 13 + 5) * (horizon - top - 6); if (rnd(i + Math.floor(G.t * 3)) < ou) rect(c, x, y, 1, 1, PAL.paper); }
  islandSky(c, top, horizon, ou);
  drawBolt(c, top, horizon, seaBot);
  sea(c, horizon, seaBot + 30, G.t, storm);
  islandSea(c, horizon, seaBot, ou);
  // klipporna där skeppen driver vid missar
  spr(c, 'klippa', LX - 60, seaBot - 10); spr(c, 'klippa', LX - 44, seaBot - 4, { flip: true });

  // skeppen
  drawShips(c, st, horizon, seaBot, LX, ou);
  fog(c, 0, horizon - 4, V.W, (seaBot - horizon) * 0.7, G.t, (0.16 + storm * 0.1) * (R.island.id === 'dim' ? 1.8 : 1));
  if (R.island.id === 'dim') fog(c, 0, horizon + (seaBot - horizon) * 0.3, V.W, (seaBot - horizon) * 0.5, G.t * 0.7 + 3, 0.18 * (1 - ou));

  // fyren och ljuskäglan
  const tgt = R.run && R.state === 'play' ? shipPos(currentShip(), st, horizon, seaBot, LX) : null;
  const idle = Math.sin(G.t * 0.7) * 0.5 + 0.5;
  const bx = R.flash > 0.05 && tgt ? tgt.x + 16 : V.cx + 10 + idle * (V.cw * 0.5), by = R.flash > 0.05 && tgt ? tgt.y + 14 : horizon + 6 + idle * 10;
  const combo = R.run ? R.run.combo : 0;
  const cf = R.comboFx && G.t - R.comboFx.t0 < 1.2 ? 1 - (G.t - R.comboFx.t0) / 1.2 : 0;
  const lc = lampa();
  beam(c, LX, lampY, bx, by, 26 + Math.min(20, combo * 0.6) + cf * 24 + ou * 16, 0.35 + R.flash * 0.8 + Math.min(0.4, combo * 0.012) + cf * 0.6 + ou * 0.5, lc[1]);
  drawLighthouse(c, LX, lampY, seaBot, lc);
  glow(c, LX, lampY, 16 + R.flash * 10 + Math.min(10, combo * 0.3) + cf * 12 + ou * 10, lc[0], 1 + R.flash * 2 + cf * 2);
  rain(c, 0, top - 20, V.W, seaBot - top + 20, G.t, storm, 0.3);

  // bandet nedanför havet: fyrens galleri med plankgolv och räcke
  rect(c, 0, seaBot + 6, V.W, bot - seaBot + V.bot, PAL.ink1);
  for (let x = 0; x < V.W; x += 2) rect(c, x, seaBot + 6 + Math.round(Math.sin(x * 0.2 + G.t * 2) * 1.5), 2, 2, PAL.sea0);
  const deck = ropeY + 34;
  for (let yy = deck, k = 0; yy < V.H; yy += 7, k++) { rect(c, 0, yy, V.W, 6, k % 2 ? PAL.ink2 : PAL.ink3); rect(c, 0, yy + 6, V.W, 1, PAL.ink0); for (let x = (k * 23) % 37; x < V.W; x += 37) rect(c, x, yy, 1, 6, PAL.ink0); }
  rect(c, 0, deck - 2, V.W, 2, PAL.ink4);
  for (let x = 4; x < V.W; x += 18) rect(c, x, ropeY + 14, 2, deck - ropeY - 14, PAL.ink3);
  drawRope(c, st, ropeX0, ringX, ropeY);
  drawPopups(c, ringX, ropeY);
  drawHud(c, st, top, bot, ropeY);
  c.restore();

  if (R.state === 'load' || (R.playT0 != null && G.t - R.playT0 < 0.7)) drawSail(c);
  if (R.tut && R.state === 'play') drawGrim(c, top, ringX, ropeY);
  if (R.tip && G.t - R.tip.t0 < 3) drawTip(c, R.tip, ringX, ropeY);
  if (cf > 0) drawComboFest(c, ropeY, cf);
  if (R.state === 'outro') drawOutroText(c, ropeY, ou);
  if (R.paused && R.resumeAt) { const n = Math.ceil((R.resumeAt - performance.now()) / 500); text(c, String(Math.max(1, n)), V.W / 2, ropeY - 56, { align: 'c', scale: 3, color: PAL.lamp, outline: PAL.ink0 }); }
  // pausknappen
  if (R.state === 'play' && !R.paused) iconButton(c, V.W - V.cx - 28, top + 6, 'pause', () => { pauseRun(); G.show('pause'); }, { size: 22 });
}

// tipset första gången en sorts boj kommer, i vilken låt som helst (m2). I guiden visar Grim och handen trycket.
const tipSeen = (type) => S.seen['tip_' + type] || (type === 'tap' && (R.tut || (S.plays | 0) > 0));
function step(st) {
  const run = R.run;
  for (const r of tick(run, st)) feedback(r);
  if (run.shipEvent) {
    const e = run.shipEvent; run.shipEvent = null;
    R.gone.push({ ...e, t0: G.t, from: shipPosCache[e.k] });
    play(e.fate === 'saved' ? 'skepp_raddat' : 'skepp_kras', 0.5);
  }
  // reservklick på slagen när låten inte finns (bara under utveckling)
  if (!R.buf) for (; R.clickI < R.map.beats.length && R.map.beats[R.clickI] < st + 0.25; R.clickI++) if (R.map.beats[R.clickI] > st) play('slag1', 0.2, 0.7, R.t0 + (R.map.beats[R.clickI] - R.off) / R.rate);
  // blixtar på starka taktslag i stormen (a1, a5: oftare i Stormnatten)
  const chance = R.island.id === 'storm' || R.daily ? 0.4 : 0.25;
  for (; R.beatI < R.map.beats.length && R.map.beats[R.beatI] < st; R.beatI++) {
    const s = R.map.str?.[R.beatI] ?? 0.5;
    if (R.storm > 0.6 && s > 0.85 && rnd(R.beatI * 17 + 3) < chance && G.t - (R.bolt?.t0 || -9) > 2.5) strike(R.beatI);
  }
  // guidens tips första gången en sorts boj närmar sig
  const nt = run.notes.find((n) => !n.res && n.t - st < R.travel * 0.75 && n.t > st && !tipSeen(n.type));
  if (nt) { S.seen['tip_' + nt.type] = 1; persist(); R.tip = { type: nt.type, t0: G.t }; }
  // Grim har pratat klart i guiden
  if (R.tut && !R.introKlar && G.t - R.playT0 > 7.5) { R.introKlar = 1; G.st8('intro_klar'); }
  // låten är slut: alla bojar bedömda → två sekunders slut i stormen (a2)
  const allDone = !run.holding && !run.swipeWait && run.notes.every((n) => n.res);
  if ((allDone && st > R.lastT + 0.8) || st > R.dur + 0.5 || (R.kort && st > R.lastT + 1.5)) outro();
}
function outro() {
  if (R.state !== 'play') return;
  R.state = 'outro'; R.outT0 = G.t;
  stopSong(2.0);
  if (R.run.shipDone.some((x) => x === 'saved')) play('skepp_raddat', 0.4);
}
function finish() {
  if (R.state !== 'play' && R.state !== 'outro') return;
  if (R.state === 'play') stopSong(0.8);
  R.state = 'end';
  const res = summary(R.run);
  G.onSongOver?.({ song: R.song, r: res, daily: R.daily, o: R.o, niva: R.niva, practice: R.practice, kort: R.kort, tut: R.tut });
}

// ---------- blixten (a1): en taggig blixt från molnen ner i havet, en vit blink och åskan ----------
function strike(seed) {
  const L0 = layout(), x0 = V.cx + 20 + rnd(seed * 3 + 1) * (V.cw * 0.6), segs = [];
  let x = x0, y = L0.top - 20;
  const yEnd = L0.horizon + 4 + rnd(seed + 9) * 12;
  while (y < yEnd) { const ny = y + 5 + rnd(seed + y) * 7, nx = x + (rnd(seed * 7 + y) - 0.5) * 14; segs.push([x, y, nx, ny]); if (rnd(seed + y * 3) < 0.18) segs.push([nx, ny, nx + (rnd(y) - 0.5) * 20, ny + 10, 1]); x = nx; y = ny; }
  R.bolt = { segs, t0: G.t };
  R.lightning = 1;
  play('aska', 0.35, 1, 0);
}
function line(c, x0, y0, x1, y1, w, col) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) rect(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, w, col);
}
function drawBolt(c, top, horizon) {
  const b = R.bolt; if (!b) return;
  const age = G.t - b.t0;
  if (age > 0.35) { R.bolt = null; return; }
  // hela himlen blinkar vitt i ett ögonblick, sedan syns bara blixten
  if (age < 0.08) rect(c, 0, top - 20, V.W, horizon - top + 24, 'rgba(235,245,255,0.55)');
  const flick = age < 0.12 || (age > 0.18 && age < 0.24);
  if (!flick) return;
  for (const [x0, y0, x1, y1, gren] of b.segs) { line(c, x0 - 1, y0, x1 - 1, y1, gren ? 1 : 3, 'rgba(150,190,255,0.55)'); line(c, x0, y0, x1, y1, gren ? 1 : 2, PAL.white); }
  glow(c, b.segs[b.segs.length - 1]?.[2] || V.W / 2, horizon + 4, 18, PAL.foam, 1.4);
}

// ---------- varje ö sin egen storm (a5) ----------
function islandSky(c, top, horizon, ou) {
  const id = R.island.id;
  if (id === 'val') for (let xx = 0; xx < V.W; xx += 2) { const yy = top + 4 + Math.sin(xx * 0.05 + G.t * 0.8) * 5 + Math.sin(xx * 0.013) * 6; rect(c, xx, yy, 2, 8, `hsla(${130 + Math.sin(xx * 0.02 + G.t * 0.5) * 50},80%,60%,${0.28 + ou * 0.2})`); }
  // Sälskären: en låg kvällssol vid horisonten
  if (id === 'sal') glow(c, V.cx + V.cw - 44, horizon - 4, 20, PAL.lamp0, 0.55 + ou * 0.3);
  if (id === 'sill') for (let i = 0; i < 3; i++) { const u = (G.t * 0.04 + i * 0.37) % 1, x = -10 + u * (V.W + 20), y = top + 14 + i * 9 + Math.sin(G.t * 2 + i) * 2, w = Math.floor(G.t * 6 + i) % 2; rect(c, x, y, 2, 1, PAL.paper2); rect(c, x + 2, y + 1 - w, 1, 1, PAL.paper2); rect(c, x - 1, y + 1 - w, 1, 1, PAL.paper2); }
}
function islandSea(c, horizon, seaBot) {
  const id = R.island.id;
  // Dimskär: mistlurens sken som pulserar i dimman långt borta
  if (id === 'dim') { const ph = (G.t % 6) / 6; if (ph < 0.3) glow(c, V.cx + 30, horizon + 3, 10, PAL.lamp0, Math.sin(ph / 0.3 * Math.PI) * 1.2); }
  // Valfjärden: en val som dyker upp, blåser och dyker igen
  if (id === 'val') { const ph = (G.t % 14) / 14; if (ph < 0.25) { const u = ph / 0.25, x = V.cx + 40 + u * 40, y = horizon + 14 - Math.sin(u * Math.PI) * 6; c.save(); c.beginPath(); c.rect(0, 0, V.W, horizon + 16); c.clip(); spr(c, 'd_val', x, y); c.restore(); if (u > 0.3 && u < 0.6) for (let i = 0; i < 4; i++) rect(c, x + 6 + (i - 1.5) * 2, y - 4 - i * 2 - (u - 0.3) * 10, 1, 2, PAL.foam); } }
  // Sälskären: skär vid horisonten med sälar som vilar, och ett sälhuvud som tittar upp ur vattnet
  if (id === 'sal') {
    for (const [x, w] of [[V.cx + 14, 22], [V.cx + 52, 14], [V.cx + V.cw - 70, 26]]) {
      rect(c, x, horizon + 3, w, 4, PAL.ink1); rect(c, x + 3, horizon + 1, w - 6, 2, PAL.ink1); rect(c, x + 4, horizon + 1, w - 10, 1, PAL.ink2);
      if (w > 18) spr(c, 'd_sal', x + w / 2, horizon - 1, { center: true });
    }
    const ph = (G.t % 9) / 9;
    if (ph < 0.4) { const x = V.cx + 70 + ph * 30, y = horizon + 18 - Math.round(Math.sin(ph / 0.4 * Math.PI) * 3); rect(c, x, y, 5, 4, PAL.ink2); rect(c, x + 1, y - 1, 3, 1, PAL.ink2); rect(c, x + 1, y + 1, 1, 1, PAL.ink0); rect(c, x + 3, y + 1, 1, 1, PAL.ink0); rect(c, x - 1, y + 4, 7, 1, PAL.foam); }
  }
  // Stormnatten: höga vågkammar med skum
  if (id === 'storm' || R.daily) for (let i = 0; i < 6; i++) { const x = ((i * 47 + G.t * 22) % (V.W + 30)) - 15, y = horizon + 10 + (i % 3) * ((seaBot - horizon) / 3.2); rect(c, x, y, 8, 1, PAL.foam); rect(c, x + 2, y - 1, 4, 1, PAL.foam); }
}

// ---------- seglatsen in i stormen (a6): sjökortet rullas upp och båten seglar ut ----------
function drawSail(c) {
  const u = R.state === 'load' ? 0 : Math.min(1, (G.t - R.playT0) / 0.7), y = -Math.round(u * u * V.H);
  rect(c, 0, y, V.W, V.H, PAL.paper);
  for (let gx = 0; gx < V.W; gx += 12) rect(c, gx, y, 1, V.H, PAL.paper2);
  for (let gy = 0; gy < V.H; gy += 12) rect(c, 0, y + gy, V.W, 1, PAL.paper2);
  rect(c, 0, y + V.H - 3, V.W, 3, PAL.brass2);
  const k = Math.min(1, (G.t - R.loadT0) / 0.9), cy = y + V.H * 0.48;
  // den streckade kursen ut mot fyren
  for (let i = 0; i < 20; i++) if (i % 2 === 0 && i / 20 < k) rect(c, V.W * 0.15 + i * (V.W * 0.7 / 20), cy + Math.sin(i * 0.6) * 6, 4, 1, PAL.red2);
  spr(c, 'fyren', V.W * 0.85 - 6, cy - 26);
  spr(c, 'skepp', V.W * 0.15 + k * V.W * 0.62 - 8, cy - 10 + Math.sin(G.t * 3));
  text(c, L(R.island.name), V.W / 2, cy - 44, { align: 'c', color: PAL.ink1, scale: 2 });
  text(c, L(['Sailing into the storm …', 'Seglar in i stormen …']), V.W / 2, cy + 24, { align: 'c', color: PAL.ink3 });
}

// ---------- skeppen (a3: dubbelt så stora med tända lanternor, m4: de glider mot klipporna vid missar) ----------
const currentShip = () => { const n = R.run.notes.find((x) => !x.res) || R.run.notes[R.run.notes.length - 1]; return n ? n.ship : 0; };
const shipPosCache = {};
function segTimes(k) { const ns = R.run.notes.filter((x) => x.ship === k); return ns.length ? [ns[0].t, ns[ns.length - 1].end || ns[ns.length - 1].t] : [0, 1]; }
function shipPos(k, st, horizon, seaBot, LX) {
  if (!R.run) return null;
  const [a, b] = segTimes(k), u = Math.max(0, Math.min(1, (st - a + 2.5) / (b - a + 2.5)));
  let x = V.cx + 4 + u * V.cw * 0.42, y = horizon + 4 + u * (seaBot - horizon) * 0.34 + Math.sin(G.t * 2 + k) * 1.5;
  // skeppets läge: hur stor del av dess bojar som har träffats. Under 75 % glider det mot klipporna.
  const n = R.run.shipN[k], ratio = n ? R.run.shipPts[k] / n : 1;
  const want = n >= 2 ? Math.max(0, Math.min(1, (0.78 - ratio) / 0.45)) : 0;
  if (k === currentShip()) R.drift += (want - R.drift) * 0.04;
  const d = k === currentShip() ? R.drift : 0;
  x += (LX - 70 - x) * 0.45 * d; y += (seaBot - 30 - y) * 0.45 * d;
  const p = { x: Math.round(x), y: Math.round(y) };
  shipPosCache[k] = p;
  return p;
}
// mörkare siluett när fyren inte lyser på skeppet, men ljusare än förr så att det syns mot havet
const SIL = { k: PAL.ink0, B: PAL.ink3, s: PAL.ink3, p: PAL.ink4, y: PAL.ink4, r: PAL.ink4, w: PAL.ink4 };
function lanterns(c, x, y, flip) {
  const blink = Math.floor(G.t * 3) % 4 ? 1 : 0.7;
  const bow = flip ? x + 2 : x + 28, stern = flip ? x + 28 : x + 2;
  rect(c, bow, y + 16, 2, 2, PAL.grn0); rect(c, stern, y + 16, 2, 2, PAL.red0);
  rect(c, x + 15, y + 2, 2, 2, PAL.lamp);
  glow(c, x + 16, y + 3, 5, PAL.lamp, 0.5 * blink);
}
function drawShip(c, x, y, o = {}) {
  spr(c, 'skepp', x, y, { scale: 2, ...o });
  if (o.alpha == null || o.alpha > 0.5) lanterns(c, x, y, o.flip);
}
function drawShips(c, st, horizon, seaBot, LX, ou) {
  if (!R.run) return;
  const k = currentShip();
  // nästa skepp skymtar i dimman
  if (k + 1 < R.run.ships && R.state === 'play') spr(c, 'skepp', V.cx + 2, horizon - 6 + Math.sin(G.t * 1.6) * 1, { swap: SIL, alpha: 0.5, scale: 2 });
  if (R.run.shipDone[k] == null && R.state === 'play') {
    const p = shipPos(k, st, horizon, seaBot, LX);
    const lit = R.flash > 0.25 || G.t - R.lit < 0.35;
    drawShip(c, p.x, p.y, lit ? {} : { swap: SIL });
    // svallvåg
    rect(c, p.x - 3, p.y + 31, 10, 1, PAL.foam); rect(c, p.x + 26, p.y + 31, 5, 1, PAL.foam);
    // i fara: ett rött utropstecken som blinkar
    if (R.drift > 0.45 && Math.floor(G.t * 4) % 2) text(c, '!', p.x + 16, p.y - 10, { align: 'c', color: PAL.red0, outline: PAL.ink0, scale: 2 });
  }
  // räddade skepp går mot hamnen (till vänster), förlorade driver mot klipporna
  R.gone = R.gone.filter((g) => G.t - g.t0 < 3);
  for (const g of R.gone) {
    const u = (G.t - g.t0) / 3, f = g.from || { x: V.cx + 40, y: horizon + 20 };
    if (g.fate === 'saved') { drawShip(c, f.x - u * 80, f.y + u * 30, { alpha: 1 - u * 0.8, flip: true }); if (u < 0.5) text(c, L(['SAVED!', 'RÄDDAT!']), f.x + 16, f.y - 12 - u * 12, { align: 'c', color: PAL.lamp, outline: PAL.ink0, scale: 2 }); }
    else {
      const x = f.x + (LX - 70 - f.x) * Math.min(1, u * 1.6), y = f.y + (seaBot - 30 - f.y) * Math.min(1, u * 1.6) + Math.max(0, u - 0.6) * 40;
      c.save(); c.beginPath(); c.rect(0, 0, V.W, seaBot - 4); c.clip(); spr(c, 'skepp', x, y, { swap: SIL, alpha: 1 - u * 0.6, scale: 2 }); c.restore();
      if (u > 0.55 && u < 0.8) for (let i = 0; i < 7; i++) rect(c, x + 6 + i * 3, seaBot - 10 - Math.abs(Math.sin(i + G.t * 9)) * 8, 1, 2, PAL.foam);
    }
  }
  // låtens slut (a2): de räddade skeppen glider in i hamnen i en rad
  if (ou > 0) {
    const saved = R.run.shipDone.filter((x) => x === 'saved').length;
    for (let i = 0; i < Math.min(saved, 6); i++) {
      const u = Math.min(1, ou * 1.2 - i * 0.08);
      if (u <= 0) continue;
      drawShip(c, V.cx + V.cw * 0.5 - u * V.cw * 0.55 + i * 22, horizon + 12 + (i % 2) * 10 + u * 14, { flip: true });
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

// ---------- repet och bojarna (u2: dubbelt så stora) ----------
function drawRope(c, st, x0, ringX, y) {
  // repet: tvinnat i två färger, fyra punkter tjockt
  for (let x = x0; x < ringX + 20; x++) { const k = (x + Math.floor(x / 3)) % 4; rect(c, x, y - 2, 1, 1, PAL.rope0); rect(c, x, y - 1, 1, 1, k < 2 ? PAL.rope0 : PAL.rope1); rect(c, x, y, 1, 1, k < 2 ? PAL.rope1 : PAL.rope2); rect(c, x, y + 1, 1, 1, PAL.rope2); rect(c, x, y + 2, 1, 1, PAL.ink0); }
  // takten: små märken på repet där slagen ligger
  if (R.map) {
    for (let i = 0; i < R.map.beats.length; i++) {
      const d = R.map.beats[i] - st; if (d < 0) continue; if (d > R.travel) break;
      const bx = Math.round(ringX - d / R.travel * (ringX - x0));
      rect(c, bx, y + 4, 1, 3, PAL.ink4);
    }
  }
  // livbojen där tonerna ska träffas, med ett sken som pulserar i takt
  const beatPulse = R.map ? beatPhase(st) : 0;
  glow(c, ringX, y, 26, PAL.lamp, 0.6 + (1 - beatPulse) * 0.8 + R.flash);
  spr(c, 'ring', ringX, y, { center: true, scale: 2 });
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
      if (ex < hx) { rect(c, ex, y - 5, hx - ex, 10, PAL.ink0); rect(c, ex, y - 4, hx - ex, 8, held ? PAL.sea4 : PAL.sea2); rect(c, ex, y - 4, hx - ex, 2, PAL.foam); }
      spr(c, 'ton_hall', ex, y, { center: true, scale: 2 });
      if (held) glow(c, ringX, y, 20, PAL.foam, 1.5);
      spr(c, 'ton_hall', hx, y, { center: true, scale: 2 });
    } else if (nt.type === 'swipe') {
      spr(c, 'ton_svep', hx, y, { center: true, scale: 2 });
      // pilen
      const ay = y - 24 - Math.round(Math.abs(Math.sin(G.t * 6)) * 3);
      rect(c, hx - 1, ay, 3, 8, PAL.red1); rect(c, hx - 4, ay + 2, 9, 2, PAL.red1); rect(c, hx - 2, ay, 5, 2, PAL.red0); rect(c, hx - 1, ay - 1, 3, 1, PAL.red0);
    } else spr(c, 'ton', hx, y, { center: true, scale: 2 });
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
  for (const f of R.fx) { const u = (G.t - f.t0) / 0.35, r = 16 + u * (f.big ? 22 : 14); for (let a = 0; a < 24; a++) { const an = a / 24 * Math.PI * 2; rect(c, ringX + Math.cos(an) * r, ropeY + Math.sin(an) * r, 1, 1, f.big ? PAL.lamp0 : PAL.paper); } }
  const p = R.pop;
  if (p && G.t - p.t0 < 0.6) {
    const [lab, col] = POP[p.res] || POP.bra, u = (G.t - p.t0) / 0.6;
    text(c, L(lab), V.W / 2, ropeY + 22 - Math.round(u * 4), { align: 'c', color: col, outline: PAL.ink0, scale: p.res === 'perfekt' ? 2 : 1 });
    if (p.hint === 'swipe') text(c, L(['Swipe on red buoys!', 'Svep på röda bojar!']), V.W / 2, ropeY + 44, { align: 'c', color: PAL.red0, outline: PAL.ink0 });
  }
}
// combofesten (a4): stor text vid 10, 25, 50 och 100 i rad
function drawComboFest(c, ropeY, u) {
  const n = R.comboFx.n, s = n >= 50 ? 3 : 2, y = ropeY - 70 - Math.round((1 - u) * 10);
  text(c, L(['{0} IN A ROW!', '{0} I RAD!'], n), V.W / 2, y, { align: 'c', scale: s, color: PAL.lamp, outline: PAL.ink0 });
  text(c, L(['The storm gives way!', 'Stormen viker!']), V.W / 2, y + 9 * s + 4, { align: 'c', color: PAL.paper, outline: PAL.ink0 });
}
function drawOutroText(c, ropeY, ou) {
  if (ou < 0.2) return;
  const saved = R.run.shipDone.filter((x) => x === 'saved').length;
  text(c, L(['{0} of {1} ships in harbour', '{0} av {1} skepp i hamn'], saved, R.run.ships), V.W / 2, ropeY - 64, { align: 'c', color: PAL.lamp, outline: PAL.ink0 });
}

// ---------- överst och nederst ----------
function drawHud(c, st, top, bot, ropeY) {
  const run = R.run;
  panel(c, V.cx + 3, top + 3, V.cw - 40, 26, 'night');
  const head = R.kort ? L(['Quick storm', 'Snabbstorm']) + ': ' + L(R.song.name) : L(R.island.name) + ': ' + L(R.song.name);
  text(c, head, V.cx + 9, top + 8, { color: PAL.lamp });
  // svårigheten som lampor (u2), inte som stjärnor: ★ betyder resultat överallt annars i spelet
  if (R.daily) text(c, L(["Today's storm", 'Dagens storm']), V.cx + 9, top + 18, { color: PAL.red0 });
  else if (R.practice) text(c, L(['Practice · 75 % tempo', 'Övning · 75 % tempo']), V.cx + 9, top + 18, { color: PAL.sea4 });
  else {
    const lab = L(['Difficulty', 'Svårighet']) + ' ', w0 = textW(lab);
    text(c, lab, V.cx + 9, top + 18, { color: PAL.sea4 });
    const nd = Math.max(1, Math.min(5, R.diff));
    for (let i = 0; i < 5; i++) text(c, '●', V.cx + 9 + w0 + i * 6, top + 18, { color: i < nd ? PAL.lamp : PAL.ink4 });
    if (R.niva !== 'n') text(c, L(R.niva === 'l' ? ['Easy', 'Lätt'] : ['Master', 'Fyrmästare']), V.cx + 9 + w0 + 34, top + 18, { color: R.niva === 'f' ? PAL.red0 : PAL.grn0 });
  }
  if (run) text(c, String(run.score), V.cx + V.cw - 44, top + 18, { align: 'r', color: PAL.paper });
  if (!run) return;
  // skeppen som en rad överst: tänds när de räddas, röda när de går förlorade (u2)
  const sw = Math.min(12, Math.floor((V.cw - 12) / run.ships));
  for (let i = 0; i < run.ships; i++) {
    const d = run.shipDone[i];
    miniShip(c, V.cx + 6 + i * sw, top + 33, d === 'saved' ? 'saved' : d === 'lost' ? 'lost' : i === currentShip() && R.state === 'play' ? 'now' : 'wait');
  }
  // combo och ljusets styrka (studsar vid varje träff, a4)
  const m = mult(run.combo);
  if (run.combo >= 3) {
    const age = R.pop ? G.t - R.pop.t0 : 9, bump = age < 0.12 && R.pop.res !== 'miss' ? 1 : 0;
    const s = L(['Combo {0}', 'Combo {0}'], run.combo), cy = ropeY + 40 - bump;
    text(c, s, V.cx + 8, cy, { color: PAL.paper, outline: PAL.ink0, scale: run.combo >= 25 ? 2 : 1 });
    if (m > 1) text(c, '×' + m, V.cx + 8 + textW(s, run.combo >= 25 ? 2 : 1) + 6, cy, { color: PAL.lamp, outline: PAL.ink0, scale: run.combo >= 25 ? 2 : 1 });
  }
  // räddade skepp och hur långt låten kommit
  const saved = run.shipDone.filter((x) => x === 'saved').length, done = run.shipDone.filter((x) => x != null).length;
  const by = bot - 20;
  spr(c, 'i_ship', V.cx + 6, by - 4);
  text(c, L(['Saved {0}/{1} ships', 'Räddade {0}/{1} skepp'], saved, run.ships), V.cx + 24, by + 1, { color: PAL.paper });
  if (done > saved) text(c, L(['{0} on the rocks', '{0} på klipporna'], done - saved), V.cx + V.cw - 6, by + 1, { align: 'r', color: PAL.red0 });
  const a = R.off, len = Math.max(1, (R.kort || R.tut ? R.lastT + 1 : R.dur) - a);
  const u = Math.max(0, Math.min(1, (st - a) / len)), pw = V.cw - 12;
  rect(c, V.cx + 6, by + 13, pw, 3, PAL.ink0); rect(c, V.cx + 7, by + 14, Math.round((pw - 2) * u), 1, PAL.rope0);
}

// litet skepp (9 × 8) i raden överst: väntar (mörkt), seglar nu (konturen lyser), räddat (tänt), förlorat (rött kryss)
function miniShip(c, x, y, k) {
  const hull = k === 'saved' ? PAL.wood1 : k === 'lost' ? PAL.ink2 : PAL.ink3, sail = k === 'saved' ? PAL.paper : k === 'lost' ? PAL.ink3 : PAL.ink4;
  if (k === 'now') { rect(c, x - 1, y - 1, 11, 10, PAL.lamp0); }
  rect(c, x + 4, y, 1, 6, PAL.ink0); rect(c, x + 1, y + 1, 3, 4, sail); rect(c, x + 5, y + 2, 2, 3, sail);
  rect(c, x, y + 5, 9, 2, PAL.ink0); rect(c, x + 1, y + 5, 7, 1, hull);
  if (k === 'saved') rect(c, x + 4, y - 1, 1, 1, PAL.lamp);
  if (k === 'lost') { for (let i = 0; i < 6; i++) { rect(c, x + 1 + i, y + 1 + i, 1, 1, PAL.red0); rect(c, x + 6 - i, y + 1 + i, 1, 1, PAL.red0); } }
}

// ---------- guiden (u1): Grim pratar uppe i himlen medan låten går, en hand pekar på livbojen ----------
function drawGrim(c, top, ringX, ropeY) {
  const lines = GRIM.intro, age = G.t - R.playT0, i = Math.floor(age / 3.6);
  if (i < lines.length) {
    const x = V.cx + 6, w = V.cw - 12, y = top + 46;
    const s = L(lines[i][0]), rows = wrap(s, w - 46).length;
    const h = Math.max(36, rows * LINE + 18);
    panel(c, x, y, w, h, 'chart', false);
    rect(c, x + 4, y + 4, 30, 28, PAL.ink0); rect(c, x + 5, y + 5, 28, 26, PAL.sea1);
    spr(c, 'grim', x + 11, y + 9, { f: Math.floor(G.t * 6) % 2 });
    text(c, 'Grim', x + 40, y + 4, { color: PAL.red2 });
    para(c, s, x + 40, y + 14, w - 46, { color: PAL.ink1 });
  }
  // handen pekar på livbojen tills spelaren har träffat tre i rad
  if (!R.handDone) {
    const run = R.run, st = songT(performance.now()), nt = run.notes[run.next];
    const near = nt && nt.t - st < 0.45 && nt.t - st > -0.12;
    const bob = Math.round(Math.abs(Math.sin(G.t * 5)) * 4);
    c.save(); c.translate(ringX - 14, ropeY + 22 + bob); c.scale(2, 2); drawHand(c, 0, 0); c.restore();
    if (near) text(c, L(['Tap now!', 'Tryck nu!']), ringX - 40, ropeY + 30, { align: 'c', color: PAL.lamp, outline: PAL.ink0, scale: 2 });
  }
}
// en pekande hand i pixlar (pekfingret uppåt)
export function drawHand(c, x, y) {
  const K = PAL.ink0, H = PAL.paper, Sh = PAL.paper3;
  rect(c, x + 4, y, 4, 10, K); rect(c, x + 5, y + 1, 2, 9, H);
  rect(c, x, y + 8, 14, 10, K); rect(c, x + 1, y + 9, 12, 8, H); rect(c, x + 1, y + 15, 12, 2, Sh);
  rect(c, x + 8, y + 9, 1, 3, Sh); rect(c, x + 11, y + 9, 1, 3, Sh);
  rect(c, x + 2, y + 18, 10, 3, K); rect(c, x + 3, y + 18, 8, 2, PAL.sea2);
}
const TIPS = {
  tap: ['Tap when the buoy reaches the lifebuoy.', 'Tryck när bojen når livbojen.'],
  hold: ['Blue buoy: hold your finger down until the rope ends.', 'Blå boj: håll kvar fingret tills repet tar slut.'],
  swipe: ['Red buoy: swipe your finger in time.', 'Röd boj: svep med fingret i takt.'],
};
function drawTip(c, tip, ringX, ropeY) {
  const s = L(TIPS[tip.type]), w = Math.min(V.cw - 20, textW(s) + 16), lines = Math.ceil((textW(s) + 16) / w);
  const h = lines * LINE + 10, x = Math.round(V.W / 2 - w / 2), y = ropeY - 64 - h;
  panel(c, x, y, w, h, 'chart', false);
  para(c, s, x + 8, y + 6, w - 16, { color: PAL.ink1 });
  // pil mot livbojen
  for (let i = 0; i < 8; i++) rect(c, ringX - 2 + Math.round(i * 0.3), y + h + i * 3 + Math.round(Math.sin(G.t * 8) * 2), 3, 2, PAL.lamp);
}
