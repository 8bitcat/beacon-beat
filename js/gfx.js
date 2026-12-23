// Ritytan och grafiken för Beacon Beat. Canvas i heltalsskala, logisk bredd 216–264 px, stående.
// All grafik är ritad i koden (js/figurer.js, js/ikoner.js, js/scen.js) – inga bildfiler behövs, så spelet startar direkt och utan nät.
// Formspråket: stormnatt till havs. Sjökort av papper med repkant, mässingsplåtar med nitar, fyrens röda och vita
// ränder på huvudknapparna, lampgult ljus som rastreras (ingen mjuk gradient).
import { text, textW } from './font.js';
import { Bild, T, by, bland } from './form.js';
import { himmel, havet, dimma } from './scen.js';
import { SPR } from './figurer.js';
import './ikoner.js';

// konceptets palett (#0d1b2a #33658a #f6f4e8 #ffd23f #e63946) med toner runt omkring
export const PAL = {
  ink0: '#070f19', ink1: '#0d1b2a', ink2: '#16293d', ink3: '#213a54', ink4: '#3a5672',
  sea0: '#1b3a5a', sea1: '#24496b', sea2: '#33658a', sea3: '#4f84aa', sea4: '#86b3cf', foam: '#cfe3ee',
  paper: '#f6f4e8', paper1: '#e7e1c8', paper2: '#cfc6a2', paper3: '#a89d77', paper4: '#7a6f50',
  lamp: '#ffd23f', lamp0: '#fff3b0', lamp1: '#ffe27a', lamp2: '#e8a91f', lamp3: '#a8700f',
  red0: '#ff8a8f', red1: '#e63946', red2: '#b22636', red3: '#6e1622',
  brass0: '#ffe9a8', brass1: '#e8c26a', brass2: '#c29437', brass3: '#8a6420', brass4: '#4d3612',
  rope0: '#e9d3a0', rope1: '#c9a96a', rope2: '#8f7240',
  rock0: '#5d6b7a', rock1: '#3e4a57', rock2: '#262f3a',
  grn0: '#a8e08a', grn1: '#5fae5a', grn2: '#2f6e3c',
  wood0: '#c98e5a', wood1: '#9a6438', wood2: '#5e3a20',
  white: '#ffffff',
};

export const cv = document.getElementById('game');
export const ctx = cv.getContext('2d');
// V: logisk storlek, skala, säkra marginaler (notch/hemindikator) och innehållskolumnen (högst 264 bred)
export const V = { W: 216, H: 400, S: 5, top: 0, bot: 0, cx: 0, cw: 216 };

let probe = null;
function insets() {
  if (!probe) {
    probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
    document.body.appendChild(probe);
  }
  const cs = getComputedStyle(probe);
  return { top: parseFloat(cs.paddingTop) || 0, bot: parseFloat(cs.paddingBottom) || 0 };
}
export function resize() {
  const dpr = window.devicePixelRatio || 1, iw = window.innerWidth, ih = window.innerHeight;
  const dw = Math.round(iw * dpr), dh = Math.round(ih * dpr);
  const S = Math.max(1, Math.min(Math.floor(dw / 216), Math.floor(dh / 400)));
  V.S = S; V.W = Math.ceil(dw / S); V.H = Math.ceil(dh / S);
  cv.width = V.W; cv.height = V.H;
  cv.style.width = (V.W * S / dpr) + 'px'; cv.style.height = (V.H * S / dpr) + 'px';
  ctx.imageSmoothingEnabled = false;
  const ins = insets();
  let top = ins.top, bot = ins.bot;
  const native = !!window.Capacitor?.isNativePlatform?.();
  if (native && top === 0 && ih / iw > 2) { top = 50; bot = 30; }
  const q = new URLSearchParams(location.search);
  if (q.has('notch')) { top = 59; bot = 34; }
  V.top = Math.ceil(top * dpr / S); V.bot = Math.ceil(bot * dpr / S);
  V.cw = Math.min(V.W, 264); V.cx = Math.floor((V.W - V.cw) / 2);
  V.cssPerPx = S / dpr;
}

// ---------- små hjälpare ----------
export function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export const hash = hashStr;
// deterministiskt slumptal 0..1 ur ett heltal
export const rnd = (n) => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
export const lerp = (a, b, u) => a + (b - a) * u;

// ---------- bilderna ur js/figurer.js och js/ikoner.js, ritade en gång och sparade ----------
const sprCache = new Map();
// lage: null | 'sil' (mörk siluett) | 'papper' (låst, i sjökortets toner)
export function sprite(name, fi = 0, lage = null, flip = false) {
  const s = SPR[name]; if (!s) return null;
  fi = Math.max(0, Math.min(fi | 0, s.n - 1));
  const key = name + '|' + fi + '|' + (lage || '') + '|' + (flip ? 1 : 0);
  let k = sprCache.get(key);
  if (!k) { const b = new Bild(s.w, s.h); s.rita(b, fi); k = b.duk(flip, lage); sprCache.set(key, k); }
  return k;
}
export const frames = (name) => SPR[name]?.n || 0;
// o: { f, lage, flip, alpha, center }. Bilden förstoras aldrig: en bildpunkt är lika stor överallt.
export function spr(c, name, x, y, o = {}) {
  const k = sprite(name, o.f | 0, o.lage || null, !!o.flip), s = SPR[name];
  if (!k) return;
  if (o.alpha != null) { c.save(); c.globalAlpha = o.alpha; }
  c.drawImage(k, Math.round(o.center ? x - k.width / 2 : x + s.ox), Math.round(o.center ? y - k.height / 2 : y + s.oy));
  if (o.alpha != null) c.restore();
}

// ---------- pixelcirklar (förrenderade masker) ----------
const discs = new Map();
export function disc(c, cx, cy, r, col) {
  const key = r + col;
  let k = discs.get(key);
  if (!k) {
    const d = Math.ceil(r * 2) + 1; k = document.createElement('canvas'); k.width = k.height = d;
    const g = k.getContext('2d'); g.fillStyle = col;
    const m = d / 2;
    for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) if ((x + 0.5 - m) ** 2 + (y + 0.5 - m) ** 2 <= r * r) g.fillRect(x, y, 1, 1);
    discs.set(key, k);
  }
  c.drawImage(k, Math.round(cx - k.width / 2), Math.round(cy - k.height / 2));
}

// rastrerat ljussken (ingen mjuk gradient): cachas per radie och färg
const glows = new Map();
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x, y) => BAYER[(x & 3) + (y & 3) * 4];
export function glow(c, x, y, r, color = PAL.lamp, strength = 1, papper = 0) {
  r = Math.max(2, Math.round(r));
  const key = r + color;
  let g = glows.get(key);
  if (!g) {
    g = document.createElement('canvas'); g.width = g.height = r * 2;
    const k = g.getContext('2d'); k.fillStyle = color;
    for (let py = 0; py < r * 2; py++) for (let px = 0; px < r * 2; px++) {
      const d = Math.hypot(px - r + 0.5, py - r + 0.5) / r;
      if (d >= 1) continue;
      const v = (1 - d) * (1 - d) * 1.25;
      if (v * 16 > BAYER[(px & 3) + (py & 3) * 4] + 0.5) k.fillRect(px, py, 1, 1);
    }
    glows.set(key, g);
  }
  c.save(); c.globalAlpha = Math.min(1, 0.22 * strength * (papper ? 2.4 : 1)); if (!papper) c.globalCompositeOperation = 'lighter';
  c.drawImage(g, Math.round(x - r), Math.round(y - r)); c.restore();
}

// ljuskäglan: tre genomskinliga kilar i varandra med pixliga kanter. strength 0..1.5
function kil(c, x0, y0, x1, y1, w0, w1) {
  const l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l, ny = (x1 - x0) / l;
  const P = [[x0 + nx * w0, y0 + ny * w0], [x1 + nx * w1, y1 + ny * w1], [x1 - nx * w1, y1 - ny * w1], [x0 - nx * w0, y0 - ny * w0]];
  const a = Math.floor(Math.min(...P.map((p) => p[1]))), b = Math.ceil(Math.max(...P.map((p) => p[1])));
  for (let y = a; y <= b; y++) {
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < 4; i++) { const [ax, ay] = P[i], [bx, by2] = P[(i + 1) % 4], yy = y + 0.5; if ((ay <= yy) !== (by2 <= yy)) { const x = ax + (yy - ay) / (by2 - ay) * (bx - ax); lo = Math.min(lo, x); hi = Math.max(hi, x); } }
    if (hi > lo) c.fillRect(Math.round(lo), y, Math.max(1, Math.round(hi) - Math.round(lo)), 1);
  }
}
// papper = 1: på sjökortets ljusa papper går ljuset inte att addera, där läggs en gul ton ovanpå
export function beam(c, x0, y0, x1, y1, w, strength = 1, color = PAL.lamp0, papper = 0) {
  if (Math.hypot(x1 - x0, y1 - y0) < 4) return;
  const dx = x1 - x0, dy = y1 - y0, N = 7;
  c.save(); if (!papper) c.globalCompositeOperation = 'lighter'; c.fillStyle = papper ? PAL.lamp : color;
  // sju bitar som tonar ut mot spetsen, och en smalare kärna i mitten
  for (const [k, a] of [[0.5, 0.13], [0.26, 0.12]]) for (let i = 0; i < N; i++) {
    const u0 = i / N, u1 = (i + 1) / N;
    c.globalAlpha = Math.min(0.42, a * (0.5 + strength) * (1 - u0 * 0.8)) * (papper ? 1.6 : 1);
    kil(c, x0 + dx * u0, y0 + dy * u0, x0 + dx * u1, y0 + dy * u1, 1.5 + w * k * u0, 1.5 + w * k * u1);
  }
  c.restore();
}

// ---------- havet, regnet och dimman ----------
// miljöerna målas i js/scen.js; id = ön (natt, dim, storm, val, sal)
export const sky = (c, top, bot, t, storm = 0.4, id = 'natt') => himmel(c, V.W, top, bot, t, storm, id);
export const sea = (c, top, bot, t, storm = 0.4, id = 'natt') => havet(c, V.W, top, bot, t, storm, id);
export const fog = dimma;
const drops = Array.from({ length: 90 }, (_, i) => ({ x: rnd(i * 7 + 1), y: rnd(i * 13 + 2), s: 0.6 + rnd(i * 3 + 5) * 0.8 }));
export function rain(c, x, y, w, h, t, amount = 1, wind = 0.35) {
  if (amount <= 0) return;
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.globalAlpha = 0.35 + 0.25 * Math.min(1, amount);
  const n = Math.round(drops.length * Math.min(1, amount));
  for (let i = 0; i < n; i++) {
    const d = drops[i], fy = y + (((d.y * h + t * 260 * d.s) % h) + h) % h, fx = x + (((d.x * w + (fy - y) * wind + t * 30 * wind) % w) + w) % w;
    const l = d.s > 1 ? 4 : 2; rect(c, fx, fy, 1, l, d.s > 1 ? PAL.foam : PAL.sea4); rect(c, fx + 1, fy + l, 1, l, PAL.sea4);
  }
  c.restore();
}
// ---------- paneler i spelets stil ----------
// 'chart' = sjökortspapper med repkant, 'night' = mörk plåt med nitar, 'brass' = mässingsplåt, 'sea' = havsblå
const PAN = { night: T.natt, brass: T.massing, sea: T.hav };
export function rivet(c, x, y) { rect(c, x, y, 2, 2, PAL.brass4); rect(c, x, y, 1, 1, PAL.brass0); }
const panCache = new Map();
function malaPanel(w, h, kind, deco) {
  const b = new Bild(w, h + 2), hrn = (x, y) => (x === 0 || x === w - 1) && (y === 0 || y === h - 1);
  const papper = kind === 'chart' || !PAN[kind], k = PAN[kind];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (hrn(x, y)) continue;
    const d = Math.min(x, y, w - 1 - x, h - 1 - y);
    if (d === 0) { b.p(x, y, papper ? 0x2b2430 : k[0]); continue; }
    if (papper) {   // sjökort: gulnat i kanten, tunt rutnät
      let c = 0xf6f0dc; if ((x - 12) % 16 === 0 || (y - 12) % 16 === 0) c = 0xe9e1c6;
      const kant = d < 14 ? (14 - d) / 14 : 0; if (kant && by(x, y) < kant * 0.75) c = bland(c, 0xd9c08a, 0.38);
      b.p(x, y, c);
    } else if (kind === 'brass') b.p(x, y, k[y === 1 || x === 1 ? 4 : y === h - 2 || x === w - 2 ? 1 : by(x, y) < (y / h - 0.35) * 1.4 ? 2 : 3]);
    else b.p(x, y, kind === 'sea' ? (y === 1 || x === 1 ? k[3] : y === h - 2 || x === w - 2 ? k[0] : by(x, y) < (y / h - 0.25) * 1.3 ? k[1] : bland(k[1], k[2], 0.5)) : y === 1 || x === 1 ? k[4] : y === h - 2 || x === w - 2 ? k[1] : by(x, y) < (y / h - 0.2) * 1.2 ? bland(k[1], k[2], 0.5) : bland(k[2], k[3], 0.45));
  }
  if (papper && deco && w > 30 && h > 20) {   // repkanten: tvinnat rep med knopar i hörnen
    const S = T.sand, seg = (x, y, i) => b.p(x, y, S[[1, 3, 4, 2][((i % 4) + 4) % 4]]);
    for (let i = 2; i < w - 2; i++) for (let q = 0; q < 3; q++) { seg(i, 2 + q, i + q); seg(i, h - 5 + q, i + q); }
    for (let i = 2; i < h - 2; i++) for (let q = 0; q < 3; q++) { seg(2 + q, i, i + q); seg(w - 5 + q, i, i + q); }
    for (let i = 5; i < w - 5; i++) b.p(i, 5, bland(b.g(i, 5), 0x7a5a30, 0.35)); for (let i = 5; i < h - 5; i++) b.p(5, i, bland(b.g(5, i), 0x7a5a30, 0.25));
    for (const [x, y] of [[4.5, 4.5], [w - 4.5, 4.5], [4.5, h - 4.5], [w - 4.5, h - 4.5]]) { b.ell(x, y, 3.6, 3.6, [S[0]]); b.ell(x, y, 2.7, 2.7, S); }
  }
  if (!papper && deco && w > 20 && h > 14) for (const [x, y] of [[2, 2], [w - 4, 2], [2, h - 4], [w - 4, h - 4]]) b.r(x, y, 2, 2, T.massing[2]).p(x, y, T.massing[4]).p(x + 1, y + 1, T.massing[0]);
  return b.duk();
}
export function panel(c, x, y, w, h, kind = 'chart', deco = true) {
  x = Math.round(x); y = Math.round(y); w = Math.max(3, Math.round(w)); h = Math.max(3, Math.round(h));
  const key = `${kind}|${w}|${h}|${deco ? 1 : 0}`;
  let k = panCache.get(key);
  if (!k) { if (panCache.size > 160) panCache.clear(); k = malaPanel(w, h, kind, deco); panCache.set(key, k); }
  rect(c, x + 2, y + h, w - 2, 2, 'rgba(4,10,18,0.5)');
  c.drawImage(k, x, y);
}

// en ikon ur sprite-arket (16×16)
export function icon(c, name, x, y, o = {}) {
  if (SPR['i_' + name]) { spr(c, 'i_' + name, x, y, o); return; }
  rect(c, x + 2, y + 2, 12, 12, PAL.ink3); text(c, name[0].toUpperCase(), x + 8, y + 4, { align: 'c', color: PAL.lamp });
}
export { textW };
