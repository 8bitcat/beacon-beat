// Gränssnittets grund: tryck, rullning och knappar. Allt ritas om varje bildruta; varje knapp anmäler sin yta
// med hit(), och ett tryck går till den yta som anmäldes sist (överst). block() spärrar allt under en ruta.
import { V, PAL, rect, panel, icon } from './gfx.js';
import { Bild, T, by, bland } from './form.js';
import { text, textW, fit } from './font.js';
import { play } from './sound.js';
import { G } from './app.js';

const P = { x: -1, y: -1, down: false, sx: 0, sy: 0, moved: false, tap: null, scrollId: null, t0: 0 };
let hits = [], barrier = 0;
const scrolls = new Map();

export function initInput(cv) {
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (V.W / r.width), y: (e.clientY - r.top) * (V.H / r.height) }; };
  cv.addEventListener('pointerdown', (e) => { const p = pos(e); Object.assign(P, { x: p.x, y: p.y, sx: p.x, sy: p.y, down: true, moved: false, scrollId: null, t0: performance.now() });
    for (const [id, s] of scrolls) if (s.live && p.x >= s.x && p.x < s.x + s.w && p.y >= s.y && p.y < s.y + s.h) { P.scrollId = id; s.v = 0; }
    try { cv.setPointerCapture(e.pointerId); } catch { /* ok */ } e.preventDefault(); });
  cv.addEventListener('pointermove', (e) => { if (!P.down) return; const p = pos(e), dy = p.y - P.y; P.x = p.x; P.y = p.y;
    if (Math.abs(p.x - P.sx) + Math.abs(p.y - P.sy) > 5) P.moved = true;
    const s = P.scrollId && scrolls.get(P.scrollId);
    if (s && P.moved) { s.off -= dy; s.v = -dy; } });
  const up = () => { if (!P.down) return; P.down = false; if (!P.moved) P.tap = { x: P.x, y: P.y }; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { P.down = false; });
}
export const pointer = P;
export function begin() { hits = []; barrier = 0; for (const s of scrolls.values()) s.live = false; }
// anmäl en tryckyta. → true om fingret hålls nere på den just nu (för nedtryckt utseende)
export function hit(x, y, w, h, fn, o = {}) {
  hits.push({ x, y, w, h, fn, clip: clipStack[clipStack.length - 1] || null, quiet: o.quiet });
  return P.down && !P.moved && inside(P.x, P.y, x, y, w, h);
}
const inside = (px, py, x, y, w, h) => px >= x && px < x + w && py >= y && py < y + h;
export function block() { barrier = hits.length; }
export function end() {
  const tp = P.tap; P.tap = null;
  if (window.__prov && window.__bb) window.__bb.hits = hits.slice(barrier).map((h) => ({ x: h.x, y: h.y, w: h.w, h: h.h }));
  if (!tp) return;
  for (let i = hits.length - 1; i >= barrier; i--) {
    const h = hits[i];
    if (!inside(tp.x, tp.y, h.x, h.y, h.w, h.h)) continue;
    if (h.clip && !inside(tp.x, tp.y, h.clip.x, h.clip.y, h.clip.w, h.clip.h)) continue;
    if (!h.quiet) play('klick');
    h.fn?.(tp);
    return;
  }
}
// rullyta: → förskjutning i y. Anropa endScroll() efteråt.
const clipStack = [];
export function scroll(c, id, x, y, w, h, contentH) {
  let s = scrolls.get(id);
  if (!s) { s = { off: 0, v: 0 }; scrolls.set(id, s); }
  Object.assign(s, { x, y, w, h, live: true });
  const max = Math.max(0, contentH - h);
  if (!(P.down && P.scrollId === id)) { s.off += s.v; s.v *= 0.92; if (Math.abs(s.v) < 0.1) s.v = 0; }
  s.off = Math.max(0, Math.min(max, s.off));
  c.save(); c.beginPath(); c.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); c.clip();
  clipStack.push({ x, y, w, h });
  if (max > 0) { const bh = Math.max(8, Math.round(h * h / contentH)); rect(c, x + w - 2, y + Math.round((h - bh) * s.off / max), 2, bh, 'rgba(122,111,80,0.8)'); }
  return Math.round(s.off);
}
export function endScroll(c) { clipStack.pop(); c.restore(); }
export function resetScroll(id) { scrolls.delete(id); }
export function scrollTo(id, off) { const s = scrolls.get(id) || { off: 0, v: 0 }; s.off = off; scrolls.set(id, s); }

// Knapparna i Beacon Beat: huvudknappen är röd med fyrens vita rand, de andra är mässingsplåtar med nitar,
// havsblå eller sjökortspapper. Ikonknapparna är runda ventiler (skeppsfönster) i mässing.
// o: { kind: 'red' | 'brass' | 'sea' | 'paper' | 'night' | 'green', icon, disabled, dot }
const KINDS = {
  red: { k: T.rod, ink: PAL.paper, stripe: 1 }, brass: { k: T.massing, ink: PAL.ink1 }, sea: { k: T.hav, ink: PAL.paper },
  paper: { k: [0x2b2430, 0xb9a878, 0xe6dcba, 0xf6f0dc, 0xffffff], ink: PAL.ink1 }, green: { k: T.gron, ink: PAL.ink0 }, night: { k: T.natt, ink: PAL.sea4 },
};
const knappar = new Map();
function malaKnapp(w, h, kind) {
  const K = KINDS[kind], k = K.k, b = new Bild(w, h + 1), rod = kind === 'red', natt = kind === 'night';
  const kropp = natt ? [k[1], k[2], bland(k[2], k[3], 0.6), k[4]] : kind === 'paper' ? [k[1], k[2], k[3], k[4]] : [k[1], k[2], k[3], k[4]];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = Math.min(x, w - 1 - x), dy = Math.min(y, h - 1 - y);
    if (dx + dy < 2) continue;
    if (dx === 0 || dy === 0 || dx + dy === 2) { b.p(x, y, k[0]); continue; }
    const v = (y - 1) / (h - 5);
    b.p(x, y, y >= h - 4 ? kropp[0] : y === 1 || (x === 1 && y < h - 4) ? kropp[3] : by(x, y) < (v - 0.38) * 2.2 ? kropp[1] : kropp[2]);
  }
  if (rod && h >= 20) { const y = Math.round(h * 0.62); b.r(1, y, w - 2, 2, T.vit[3]).r(1, y, w - 2, 1, T.vit[4]).r(1, y + 2, w - 2, 1, k[1]); }
  if (kind === 'brass' && w > 30 && h >= 18) for (const x of [4, w - 6]) for (const y of h > 30 ? [4] : [4, h - 8]) b.r(x, y, 2, 2, k[0]).p(x, y, k[4]);
  if (kind === 'sea' && h >= 18) b.r(3, h - 6, w - 6, 1, bland(k[2], k[3], 0.5));
  return b.duk();
}
export function button(c, x, y, w, h, label, fn, o = {}) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const kind = o.disabled ? 'night' : o.kind || 'brass', K = KINDS[kind];
  const down = hit(x, y - 2, w, h + 2, o.disabled ? o.onDisabled || null : fn, { quiet: o.quiet || (o.disabled && !o.onDisabled) }) && !o.disabled;
  const dy = down ? 1 : 0, nyckel = w + '|' + h + '|' + kind;
  let k = knappar.get(nyckel);
  if (!k) { if (knappar.size > 200) knappar.clear(); k = malaKnapp(w, h, kind); knappar.set(nyckel, k); }
  rect(c, x + 2, y + h - 1, w - 4, 2, 'rgba(4,10,18,0.55)');
  c.drawImage(k, x, y + dy);
  if (o.icon && label && textW(label) > w - 24) o = { ...o, icon: null };   // hellre hela ordet än ikonen (pt «Compartilhar»)
  if (label) label = fit(label, w - 6 - (o.icon ? 18 : 0));
  const tw = textW(label) + (o.icon ? (label ? 18 : 16) : 0), tx = x + Math.round((w - tw) / 2), ty = y + Math.round((h - 9) / 2) + dy - (K.stripe && h >= 20 ? 2 : 0);
  if (o.icon) icon(c, o.icon, tx, y + Math.round((h - 16) / 2) + dy - (K.stripe && h >= 20 ? 2 : 0));
  text(c, label, tx + (o.icon ? 18 : 0), ty, { color: o.disabled ? PAL.ink4 : K.ink, shadow: K.stripe && !o.disabled ? PAL.red3 : null });
  if (o.dot) dot(c, x + w - 5, y - 2);
}
const PRICK = (() => { const b = new Bild(8, 8); b.ell(4, 4, 3, 3, T.rod, { lo: 1 }); b.kontur(0.85); return b.duk(); })();
export function dot(c, x, y) { c.drawImage(PRICK, Math.round(x) - 1, Math.round(y) - 1); }
// ventilen: en rund mässingsring med nitar runt mörkt glas (eller rött när något väntar)
const ventiler = new Map();
function ventil(s, on, sea) {
  const key = s + '|' + on + '|' + sea; let k = ventiler.get(key); if (k) return k;
  const b = new Bild(s + 2, s + 2), m = (s + 2) / 2, R = s / 2, ring = on ? T.rod : T.massing, glas = on ? [T.rod[0], T.rod[1], T.rod[1], T.rod[2]] : sea ? [T.hav[0], T.hav[1], T.hav[1], T.hav[2]] : [T.natt[1], T.natt[2], T.natt[2], T.natt[3]];
  b.ell(m, m, R, R, ring, { lo: 1 });
  for (let y = 0; y < s + 2; y++) for (let x = 0; x < s + 2; x++) { const d = Math.hypot(x + 0.5 - m, y + 0.5 - m); if (d < R - 2.4) b.p(x, y, d > R - 3.4 ? ring[0] : glas[x + y < s * 0.62 ? 3 : x + y < s * 1.3 ? 2 : 0]); }
  if (!on) for (let i = 0; i < 4; i++) { const a = (i + 0.5) / 4 * Math.PI * 2; b.p(m - 0.5 + Math.cos(a) * (R - 1.3), m - 0.5 + Math.sin(a) * (R - 1.3), ring[0]); }
  b.kontur(0.85); k = b.duk(); ventiler.set(key, k); return k;
}
// rund ikonknapp: ett skeppsfönster i mässing
export function iconButton(c, x, y, name, fn, o = {}) {
  x = Math.round(x); y = Math.round(y);
  const s = o.size || 22, down = hit(x - 3, y - 3, s + 6, s + 6, fn), dy = down ? 1 : 0;
  c.drawImage(ventil(s, !!o.on, o.kind === 'sea'), x - 1, y - 1 + dy);
  icon(c, name, x + ((s - 16) >> 1), y + ((s - 16) >> 1) + dy);
  if (o.dot) dot(c, x + s - 5, y - 2);
  if (o.badge != null) { const tw = textW(String(o.badge)); rect(c, x + s - tw - 3, y + s - 9, tw + 4, 9, PAL.ink0); text(c, String(o.badge), x + s - tw - 1, y + s - 8, { color: PAL.lamp }); }
}
// mörk slöja + centrerat sjökort för en meny. → { x, y, w, h } för innehållet
export function modal(c, w, h, title, onClose, kind = 'chart') {
  rect(c, 0, 0, V.W, V.H, 'rgba(4,10,18,0.72)');
  block();
  hit(0, 0, V.W, V.H, onClose || null, { quiet: true });
  w = Math.min(w, V.cw - 8); h = Math.min(h, V.H - V.top - V.bot - 20);
  const x = Math.round((V.W - w) / 2), y = Math.round(V.top + 4 + (V.H - V.top - V.bot - h) / 2);
  hit(x, y, w, h, null, { quiet: true });
  // rutan vecklas ut på 0,15 s och fälls ihop på 0,12 s (a7). drawModal() i screens.js sparar och återställer klippet.
  const u = G.drawingClosed ? Math.max(0, 1 - (G.t - G.closing.t) / 0.12) : Math.min(1, (G.t - (G.mT || 0)) / 0.15);
  if (u < 1) { const e = 1 - (1 - u) * (1 - u), hh = Math.max(4, Math.round((h + 40) * e)); c.beginPath(); c.rect(0, Math.round(y + h / 2 - hh / 2), V.W, hh); c.clip(); }
  panel(c, x, y, w, h, kind);
  if (title) {
    // rubriken på ett band med fyrens ränder i ändarna
    const tw = textW(title) + 22, tx = Math.round(V.W / 2 - tw / 2);
    panel(c, tx, y - 8, tw, 18, 'night', false);
    for (const ex of [tx + 2, tx + tw - 7]) for (let i = 0; i < 5; i++) for (const [q, l] of [[0, 3], [3, 7], [10, 4]]) rect(c, ex + i, y - 6 + q, 1, l, i % 2 ? [PAL.white, PAL.paper, PAL.paper2][q ? (q > 5 ? 2 : 1) : 0] : [PAL.red0, PAL.red1, PAL.red2][q ? (q > 5 ? 2 : 1) : 0]);
    text(c, title, V.W / 2, y - 3, { align: 'c', color: PAL.lamp });
  }
  if (onClose) iconButton(c, x + w - 16, y - 8, 'close', onClose, { size: 18, on: true });
  return kind === 'chart' ? { x: x + 8, y: y + 14, w: w - 16, h: h - 20 } : { x: x + 6, y: y + 12, w: w - 12, h: h - 18 };
}
