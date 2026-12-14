// Ritytan och grafiken för Beacon Beat. Canvas i heltalsskala, logisk bredd 216–264 px, stående.
// All grafik är handpixlad i koden (js/sprites.js) – inga bildfiler behövs, så spelet startar direkt och utan nät.
// Formspråket: stormnatt till havs. Sjökort av papper med repkant, mässingsplåtar med nitar, fyrens röda och vita
// ränder på huvudknapparna, lampgult ljus som rastreras (ingen mjuk gradient).
import { text, textW } from './font.js';
import { SPR } from './sprites.js';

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

// ---------- sprites: teckenrader + palett, förrenderade ----------
// SPR[namn] = { p: { tecken: färg }, f: [ram, ram …] } där en ram är en lista av strängar ('.' = genomskinligt).
const sprCache = new Map();
function build(name, fi, swap, flip) {
  const s = SPR[name]; if (!s) return null;
  const fr = s.f[Math.max(0, Math.min(fi | 0, s.f.length - 1))];
  if (!fr) return null;
  const h = fr.length, w = Math.max(...fr.map((r) => r.length));
  const k = document.createElement('canvas'); k.width = w; k.height = h;
  const g = k.getContext('2d');
  for (let y = 0; y < h; y++) for (let x = 0; x < fr[y].length; x++) {
    const ch = fr[y][x]; if (ch === '.' || ch === ' ') continue;
    const col = (swap && swap[ch]) || s.p[ch] || PAL[ch];
    if (!col) continue;
    g.fillStyle = col; g.fillRect(flip ? w - 1 - x : x, y, 1, 1);
  }
  return k;
}
export function sprite(name, fi = 0, swap = null, flip = false) {
  const key = name + '|' + fi + '|' + (swap ? JSON.stringify(swap) : '') + '|' + (flip ? 1 : 0);
  let k = sprCache.get(key);
  if (k === undefined) { k = build(name, fi, swap, flip); sprCache.set(key, k); }
  return k;
}
export const frames = (name) => SPR[name]?.f.length || 0;
// o: { f, swap, flip, alpha, center, scale }
export function spr(c, name, x, y, o = {}) {
  const k = sprite(name, o.f | 0, o.swap || null, !!o.flip);
  if (!k) return;
  const s = o.scale || 1, w = k.width * s, h = k.height * s;
  if (o.alpha != null) { c.save(); c.globalAlpha = o.alpha; }
  c.drawImage(k, Math.round(o.center ? x - w / 2 : x), Math.round(o.center ? y - h / 2 : y), w, h);
  if (o.alpha != null) c.restore();
}
export const sprSize = (name) => { const k = sprite(name); return k ? { w: k.width, h: k.height } : { w: 0, h: 0 }; };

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
export function glow(c, x, y, r, color = PAL.lamp, strength = 1) {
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
  c.save(); c.globalAlpha = Math.min(1, 0.22 * strength); c.globalCompositeOperation = 'lighter';
  c.drawImage(g, Math.round(x - r), Math.round(y - r)); c.restore();
}

// ljuskäglan: en rastrerad kil från lampan (x0,y0) mot (x1,y1), bredd w vid målet. strength 0..1.5
export function beam(c, x0, y0, x1, y1, w, strength = 1, color = PAL.lamp0) {
  const len = Math.hypot(x1 - x0, y1 - y0); if (len < 4) return;
  const ux = (x1 - x0) / len, uy = (y1 - y0) / len, nx = -uy, ny = ux;
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = color;
  const steps = Math.ceil(len / 2);
  for (let i = 0; i < steps; i++) {
    const u = i / steps, half = 1 + (w / 2) * u, cx = x0 + ux * len * u, cy = y0 + uy * len * u;
    c.globalAlpha = Math.min(0.5, 0.06 + 0.2 * strength * (1 - u * 0.55));
    for (let k = -half; k <= half; k += 2) {
      const px = Math.round(cx + nx * k), py = Math.round(cy + ny * k);
      if ((BAYER[(px & 3) + (py & 3) * 4] + Math.abs(k) / half * 9) < 13 * strength) c.fillRect(px, py, 1, 1);
    }
  }
  c.restore();
}

// ---------- havet, regnet och dimman ----------
// vågor: rader av rastrerade krön som rör sig i sidled. top..bot, t = tid, storm 0..1
export function sea(c, top, bot, t, storm = 0.4) {
  const h = bot - top;
  const bands = [PAL.sea0, PAL.sea1, PAL.sea2];
  for (let i = 0; i < 3; i++) rect(c, 0, top + Math.round(h * i / 3), V.W, Math.ceil(h / 3) + 1, bands[i]);
  for (let row = 0; row < 14; row++) {
    const y = top + Math.round((row / 14) ** 1.3 * h), amp = 1 + row * 0.25 * (0.6 + storm), sp = (row % 2 ? 1 : -1) * (6 + row) * (0.5 + storm);
    const col = row < 5 ? PAL.sea1 : row < 10 ? PAL.sea3 : PAL.sea4;
    for (let x = -8; x < V.W + 8; x += 2) {
      const wy = Math.sin((x + t * sp) * (0.08 - row * 0.003) + row) * amp;
      if (Math.sin((x + t * sp) * 0.05 + row * 1.7) > 0.35 - storm * 0.3) rect(c, x, y + wy, 2, 1, col);
      if (row > 8 && Math.sin((x + t * sp) * 0.05 + row * 1.7) > 0.85 - storm * 0.2) rect(c, x, y + wy - 1, 2, 1, PAL.foam);
    }
  }
}
const drops = Array.from({ length: 90 }, (_, i) => ({ x: rnd(i * 7 + 1), y: rnd(i * 13 + 2), s: 0.6 + rnd(i * 3 + 5) * 0.8 }));
export function rain(c, x, y, w, h, t, amount = 1, wind = 0.35) {
  if (amount <= 0) return;
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.globalAlpha = 0.35 + 0.25 * Math.min(1, amount);
  const n = Math.round(drops.length * Math.min(1, amount));
  for (let i = 0; i < n; i++) {
    const d = drops[i], fy = y + (((d.y * h + t * 260 * d.s) % h) + h) % h, fx = x + (((d.x * w + (fy - y) * wind + t * 30 * wind) % w) + w) % w;
    rect(c, fx, fy, 1, 3, PAL.sea4); rect(c, fx + 1, fy + 3, 1, 2, PAL.sea3);
  }
  c.restore();
}
let fogTex = null;
function makeFog() {
  const w = 256, h = 40, g = document.createElement('canvas'); g.width = w; g.height = h;
  const k = g.getContext('2d'); k.fillStyle = '#9fb7c8';
  const blobs = [];
  for (let i = 0; i < 14; i++) { const hh = hashStr('fog' + i); blobs.push([hh % w, 6 + (hh >> 8) % (h - 12), 20 + (hh >> 14) % 30, 4 + (hh >> 20) % 8]); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let v = 0;
    for (const [bx, by, rx, ry] of blobs) { let dx = Math.abs(x - bx); dx = Math.min(dx, w - dx); const d = (dx / rx) ** 2 + ((y - by) / ry) ** 2; if (d < 1) v = Math.max(v, 1 - d); }
    if (v * 16 > BAYER[(x & 3) + (y & 3) * 4] + 1) k.fillRect(x, y, 1, 1);
  }
  return g;
}
export function fog(c, x, y, w, h, t, alpha = 0.2) {
  if (!fogTex) fogTex = makeFog();
  c.save(); c.beginPath(); c.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); c.clip();
  c.globalAlpha = alpha;
  for (const [fy, sp, off] of [[0.2, 5, 0], [0.6, -7, 97], [0.95, 3.5, 180]]) {
    const ox = ((t * sp + off) % 256 + 256) % 256, yy = Math.round(y + h * fy - 20);
    for (let xx = Math.round(x) - ox; xx < x + w; xx += 256) c.drawImage(fogTex, Math.round(xx), yy);
  }
  c.restore();
}
// stjärnhimmel med molnband
export function sky(c, top, bot, t, storm = 0.4) {
  rect(c, 0, top, V.W, bot - top, PAL.ink1);
  rect(c, 0, top, V.W, Math.round((bot - top) * 0.35), PAL.ink0);
  for (let i = 0; i < 50; i++) { const x = Math.floor(rnd(i * 3 + 1) * V.W), y = top + Math.floor(rnd(i * 5 + 2) * (bot - top) * 0.8); if (rnd(i * 11) > storm * 0.9) rect(c, x, y, 1, 1, (Math.floor(t * 1.5 + i) % 11) ? PAL.sea3 : PAL.paper); }
  // molnband som driver
  for (let b = 0; b < 4; b++) {
    const y = top + Math.round((bot - top) * (0.15 + b * 0.2)), sp = 3 + b * 2;
    for (let x = 0; x < V.W; x += 2) { const v = Math.sin((x + t * sp) * 0.03 + b * 2) + Math.sin((x - t * sp * 0.6) * 0.07 + b); if (v > 1.1 - storm * 0.5) { rect(c, x, y, 2, 2 + Math.round(v * 2), b % 2 ? PAL.ink3 : PAL.ink2); } }
  }
}

// ---------- paneler i spelets stil ----------
// 'chart' = sjökortspapper med repkant, 'night' = mörk plåt med nitar, 'brass' = mässingsplåt, 'sea' = havsblå
const PANEL = {
  chart: { a: PAL.paper, b: PAL.paper1, edge: PAL.ink1, hi: PAL.white, lo: PAL.paper2 },
  night: { a: PAL.ink2, b: PAL.ink3, edge: PAL.ink0, hi: PAL.ink4, lo: PAL.ink1 },
  brass: { a: PAL.brass1, b: PAL.brass2, edge: PAL.brass4, hi: PAL.brass0, lo: PAL.brass3 },
  sea: { a: PAL.sea1, b: PAL.sea0, edge: PAL.ink0, hi: PAL.sea3, lo: PAL.ink2 },
};
// repkant: två tvinnade färger växlar var tredje pixel
export function rope(c, x, y, w, h) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const seg = (px, py, i) => rect(c, px, py, 1, 1, i % 3 === 0 ? PAL.rope2 : i % 3 === 1 ? PAL.rope0 : PAL.rope1);
  for (let i = 0; i < w; i++) { seg(x + i, y, i); seg(x + i, y + 1, i + 1); seg(x + i, y + h - 2, i); seg(x + i, y + h - 1, i + 1); }
  for (let i = 0; i < h; i++) { seg(x, y + i, i); seg(x + 1, y + i, i + 1); seg(x + w - 2, y + i, i); seg(x + w - 1, y + i, i + 1); }
}
export function rivet(c, x, y) { rect(c, x, y, 2, 2, PAL.brass4); rect(c, x, y, 1, 1, PAL.brass0); }
export function panel(c, x, y, w, h, kind = 'chart', deco = true) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const K = PANEL[kind] || PANEL.chart;
  rect(c, x + 2, y + h, w - 2, 2, 'rgba(4,10,18,0.5)');
  rect(c, x + 1, y, w - 2, h, K.edge); rect(c, x, y + 1, w, h - 2, K.edge);
  rect(c, x + 1, y + 1, w - 2, h - 2, K.a);
  if (kind === 'chart') {   // sjökortets rutnät och lite fläckar
    for (let gx = x + 12; gx < x + w - 4; gx += 16) rect(c, gx, y + 2, 1, h - 4, PAL.paper1);
    for (let gy = y + 12; gy < y + h - 4; gy += 16) rect(c, x + 2, gy, w - 4, 1, PAL.paper1);
    for (let i = 0; i < Math.floor(w * h / 900); i++) { const v = hashStr('f' + x + ',' + y + ',' + i); rect(c, x + 3 + v % Math.max(1, w - 6), y + 3 + (v >> 9) % Math.max(1, h - 6), 1 + (v >> 20) % 2, 1, PAL.paper2); }
  } else if (kind === 'brass' || kind === 'night') {
    rect(c, x + 3, y + Math.round(h / 2), w - 6, 1, K.b);
  }
  rect(c, x + 2, y + 1, w - 4, 1, K.hi); rect(c, x + 1, y + 2, 1, h - 4, K.hi);
  rect(c, x + 2, y + h - 2, w - 4, 1, K.lo); rect(c, x + w - 2, y + 2, 1, h - 4, K.lo);
  if (deco && kind === 'chart' && w > 30 && h > 20) rope(c, x + 2, y + 2, w - 4, h - 4);
  if (deco && (kind === 'night' || kind === 'brass') && w > 20 && h > 14) { rivet(c, x + 3, y + 3); rivet(c, x + w - 5, y + 3); rivet(c, x + 3, y + h - 5); rivet(c, x + w - 5, y + h - 5); }
}

// en ikon ur sprite-arket (16×16)
export function icon(c, name, x, y, o = {}) {
  if (SPR['i_' + name]) { spr(c, 'i_' + name, x, y, o); return; }
  rect(c, x + 2, y + 2, 12, 12, PAL.ink3); text(c, name[0].toUpperCase(), x + 8, y + 4, { align: 'c', color: PAL.lamp });
}
export { textW };
