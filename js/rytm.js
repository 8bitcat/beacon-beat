// Notmotorn: bygger notbanan ur låtens beatkarta och bedömer trycken. Ingen ritning här (den ligger i spel.js).
// Beatkartan (data/kartor/<låt>.json) görs av ai-ljud/bb_beat.py: { bpm, beats: [s…], str: [0..1 per slag],
// half: [0..1 per halvslag efter slaget], first: index för första taktslaget, meter, dur }.
// Saknas kartan byggs slagen ur låtens takt (bpm) – samma notbana varje gång, eftersom allt slumpas ur ett frö.
import { rnd } from './gfx.js';

export const WIN = { perfekt: 0.055, bra: 0.11, sen: 0.14, tidig: 0.16 };
export const POINTS = { perfekt: 300, bra: 120, hall: 100 };

const kartor = new Map();
export async function loadMap(id) {
  if (kartor.has(id)) return kartor.get(id);
  let m = null;
  try { const r = await fetch(`data/kartor/${id}.json`, { cache: 'no-cache' }); if (r.ok) m = await r.json(); } catch { /* ingen karta */ }
  kartor.set(id, m);
  return m;
}
// en karta ur takten när ingen uppmätt karta finns (och när låten saknas: då spelas klick på slagen)
export function synthMap(song, dur) {
  const sp = 60 / song.bpm, beats = [];
  for (let t = 1.0; t < dur - 0.5; t += sp) beats.push(+t.toFixed(4));
  const str = beats.map((_, i) => (i % song.meter === 0 ? 1 : i % 2 === 0 ? 0.7 : 0.5));
  const half = beats.map((_, i) => 0.3 + 0.4 * rnd(i * 31 + song.bpm));
  return { bpm: song.bpm, beats, str, half, first: 0, meter: song.meter, dur, synth: true };
}

// ---------- notbanan ----------
// → [{ t, type: 'tap'|'hold'|'swipe', end?, i }] sorterad på tid.
// opts: { diff 0–6 (0 = Lätt på en lätt låt, 6 = Fyrmästare på en svår), tutorial, seed }
// Låten kan ha egna värden för mellannivån (m3, 18 dec): halv = gräns för halvslag, gap = minsta avstånd mellan tonerna.
export function buildChart(song, map, opts = {}) {
  const diff = Math.max(0, Math.min(6, opts.diff ?? song.diff)), meter = map.meter || song.meter || 4;
  const beats = map.beats, n = beats.length, seed = opts.seed || 1, tut = opts.tutorial;
  const sp = n > 1 ? (beats[n - 1] - beats[0]) / (n - 1) : 0.5;
  // guiden (första låten för en ny spelare) är 40 s i stället för hela låten (m1, 18 dec)
  const tEnd = Math.min((map.dur || beats[n - 1] + 2) - 1.8, tut ? 38 : 1e9);
  const minGap = song.gap && diff === song.diff ? song.gap : diff <= 2 ? 0.3 : diff === 3 ? 0.22 : diff === 4 ? 0.18 : diff === 5 ? 0.18 : 0.16;
  const first = Math.max(0, map.first | 0);
  const notes = [];
  let blockUntil = -1, count = 0;
  const add = (t, type, end) => { if (t < blockUntil || t > tEnd) return false; const last = notes[notes.length - 1]; if (last && t - (last.end || last.t) < minGap) return false; notes.push({ t, type, ...(end ? { end } : {}) }); count++; if (end) blockUntil = end + minGap; return true; };
  // de första slagen är upptakt: banan börjar på första taktslaget efter 1,5 s.
  // Guiden börjar på första slaget efter 1 s, så att första bojen syns inom två sekunder (u1, 18 dec).
  let start = first;
  if (tut) { start = 0; while (start < n && beats[start] < 1.0) start++; } else while (start < n && beats[start] < 1.5) start += meter;
  for (let i = start; i < n; i++) {
    const t = beats[i], rel = i - start, bar = Math.floor(rel / meter), p = rel % meter;
    const s = map.str?.[i] ?? 0.6, h = map.half?.[i] ?? 0.4, r = rnd(seed * 7919 + i * 13);
    // tyst slag (inget anslag i musiken, styrka under 0,05): ingen ton, så att varje ton landar på ett hörbart slag
    if (map.str && s < 0.05) continue;
    // fras: var åttonde takt slutar med en hållton över resten av takten (inte i början av guiden)
    const phraseEnd = bar % 8 === 7 && p === 0;
    const holdOk = !tut || count >= 10;
    if (phraseEnd && holdOk && i + meter - 1 < n) {
      add(t, 'hold', beats[Math.min(n - 1, i + meter - 1)]);
      continue;
    }
    // vilka slag som får en ton. Guiden: varannat slag de första åtta, sedan varje slag (tätare mot slutet).
    let on;
    if (tut) on = count < 8 ? p % 2 === 0 : true;
    else if (diff === 0) on = p % 2 === 0 && (p === 0 || s > 0.3);
    else if (diff === 1) on = meter === 3 ? p === 0 || (p === 1 && s > 0.75) : p % 2 === 0 || s > 0.8;
    else if (diff === 2) on = !(p === meter - 1 && s < 0.35 && r < 0.6);
    else on = true;
    if (on) {
      // svep på taktslaget: var fjärde takt (svårighet 2–3), varannan (4–6). Inga svep i guiden.
      const swEvery = diff >= 4 ? 2 : diff >= 2 ? 4 : 0;
      const swipe = !tut && swEvery && p === 0 && bar > 0 && bar % swEvery === 0;
      add(t, swipe ? 'swipe' : 'tap');
    }
    // halvslag när musiken har något där (svårighet 3+). Guiden får halvslag de sista 14 sekunderna.
    let hThr = diff === 3 ? 0.6 : diff === 4 ? 0.45 : diff === 5 ? 0.3 : diff >= 6 ? 0.18 : 9;
    if (song.halv && diff === song.diff) hThr = song.halv;
    if (tut) hThr = t > 24 ? 0.3 : 9;
    // halvTakt: halvslag bara i varannan takt (mellannivån)
    if (song.halvTakt && diff === song.diff && bar % song.halvTakt !== 1) hThr = 9;
    if (h > hThr && sp > 0.36 && !(bar % 8 === 6 && p === meter - 1)) add(t + sp / 2, 'tap');
  }
  notes.forEach((nt, i) => { nt.i = i; });
  return notes;
}
// Snabbstormen (s4): de 30 tätaste sekunderna av notbanan → { off, notes } där off = var fönstret börjar
export function windowChart(notes, len = 30) {
  let best = 0, bi = 0, j = 0;
  for (let i = 0; i < notes.length; i++) {
    while (j < notes.length && notes[j].t < notes[i].t + len) j++;
    if (j - i > best) { best = j - i; bi = i; }
  }
  const t0 = notes[bi]?.t || 0;
  const out = notes.filter((n) => n.t >= t0 && (n.end || n.t) < t0 + len).map((n, i) => ({ ...n, i }));
  return { off: Math.max(0, t0 - 2.5), notes: out };
}

// ---------- bedömningen ----------
// En omgång: notbanan + skeppen. Skeppen delar på tonerna i lika stora bitar; ett skepp räddas om spelaren
// får minst 60 % i sin bit (perfekt = 1, bra = 0,6).
export function newRun(notes, ships) {
  const per = Math.max(1, Math.ceil(notes.length / ships));
  notes.forEach((nt) => { nt.ship = Math.min(ships - 1, Math.floor(nt.i / per)); nt.res = null; });
  return {
    notes, ships, per, next: 0, combo: 0, maxCombo: 0, score: 0, hits: { perfekt: 0, bra: 0, miss: 0 }, holdOk: 0, holdN: 0,
    shipPts: Array(ships).fill(0), shipN: Array(ships).fill(0), shipDone: Array(ships).fill(null), holding: null, last: null,
  };
}
export const mult = (combo) => 1 + Math.min(3, Math.floor(combo / 10));
function judgeAt(run, nt, dt, kind) {
  const a = Math.abs(dt);
  const res = kind === 'miss' || a > WIN.bra ? 'miss' : a <= WIN.perfekt ? 'perfekt' : 'bra';
  nt.res = res; nt.dt = dt;
  run.hits[res]++;
  run.shipN[nt.ship]++;
  if (res === 'miss') { run.combo = 0; } else {
    run.combo++; run.maxCombo = Math.max(run.maxCombo, run.combo);
    run.score += POINTS[res] * mult(run.combo);
    run.shipPts[nt.ship] += res === 'perfekt' ? 1 : 0.6;
  }
  run.last = { res, t: nt.t, dt, type: nt.type, at: performance.now() };
  checkShip(run, nt.ship);
  return res;
}
// skeppets öde avgörs när alla dess toner är bedömda
function checkShip(run, k) {
  if (run.shipDone[k] != null) return;
  const total = run.notes.filter((x) => x.ship === k).length;
  if (run.shipN[k] < total) return;
  run.shipDone[k] = run.shipPts[k] / Math.max(1, total) >= 0.6 ? 'saved' : 'lost';
  run.shipEvent = { k, fate: run.shipDone[k], at: performance.now() };
}
// den tidigaste obedömda tonen
function pending(run) { while (run.next < run.notes.length && run.notes[run.next].res) run.next++; return run.notes[run.next] || null; }

// tryck ned vid låttiden t → { res, note } | null (ett tryck utan ton i närheten räknas inte)
export function press(run, t) {
  const nt = pending(run);
  if (!nt) return null;
  const dt = t - nt.t;
  if (dt < -WIN.tidig) return null;
  if (nt.type === 'swipe') { run.swipeWait = { nt, t }; return { res: 'wait', note: nt }; }
  const res = judgeAt(run, nt, dt);
  if (nt.type === 'hold' && res !== 'miss') { run.holding = nt; run.holdN++; }
  return { res, note: nt };
}
// fingret rörde sig (svep) – bedöm ett väntande svep med tiden då fingret gick ned
export function swipe(run) {
  const w = run.swipeWait; if (!w) return null;
  run.swipeWait = null;
  if (w.nt.res) return null;
  return { res: judgeAt(run, w.nt, w.t - w.nt.t), note: w.nt };
}
// fingret släpptes vid låttiden t
export function release(run, t) {
  if (run.swipeWait && !run.swipeWait.nt.res) { const nt = run.swipeWait.nt; run.swipeWait = null; judgeAt(run, nt, 0, 'miss'); run.last.hint = 'swipe'; }
  const h = run.holding; if (!h) return null;
  run.holding = null;
  if (t >= h.end - 0.12) return finishHold(run, h);
  run.combo = 0; h.broke = true; run.last = { res: 'slapp', t: h.end, at: performance.now(), type: 'hold' };
  return { res: 'slapp', note: h };
}
function finishHold(run, h) {
  run.holdOk++; h.held = true;
  run.score += POINTS.hall * mult(run.combo);
  run.last = { res: 'hall', t: h.end, at: performance.now(), type: 'hold' };
  return { res: 'hall', note: h };
}
// varje bildruta: hållna toner som nått slutet, missade toner, och svep som aldrig kom
export function tick(run, t) {
  const out = [];
  if (run.holding && t >= run.holding.end) { out.push(finishHold(run, run.holding)); run.holding = null; }
  if (run.swipeWait && t - run.swipeWait.t > 0.25) { const nt = run.swipeWait.nt; run.swipeWait = null; if (!nt.res) { judgeAt(run, nt, 0, 'miss'); run.last.hint = 'swipe'; out.push({ res: 'miss', note: nt }); } }
  for (let i = run.next; i < run.notes.length; i++) {
    const nt = run.notes[i];
    if (nt.t > t - WIN.sen) break;
    if (!nt.res && !(run.swipeWait && run.swipeWait.nt === nt)) { judgeAt(run, nt, t - nt.t, 'miss'); out.push({ res: 'miss', note: nt }); }
  }
  return out;
}
// slutresultatet
export function summary(run) {
  const n = run.notes.length || 1, h = run.hits;
  const acc = (h.perfekt + h.bra * 0.6 + run.holdOk * 0.2) / (n + run.holdN * 0.2);
  const saved = run.shipDone.filter((x) => x === 'saved').length;
  const stars = acc >= 0.93 ? 3 : acc >= 0.8 ? 2 : acc >= 0.55 ? 1 : 0;
  const grade = acc >= 0.97 ? 'S' : acc >= 0.9 ? 'A' : acc >= 0.8 ? 'B' : acc >= 0.6 ? 'C' : 'D';
  const full = h.miss === 0 && !run.notes.some((x) => x.broke);
  // medaljerna (s2): kronan för full combo, guldlampan när varje boj är perfekt
  const perfect = full && h.bra === 0 && run.notes.length > 0;
  return { score: run.score, acc: Math.round(acc * 1000) / 1000, stars, grade, saved, ships: run.ships, maxCombo: run.maxCombo, hits: { ...h }, full, perfect };
}
