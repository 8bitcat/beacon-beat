// Beacon Beats miljöer: himlen med moln och måne, havet i lager, fyren på sin klippa, däcket under notrepet, de fem öarna
// på sjökortet och hamnens byggnader. Allt målas en gång med js/form.js och sparas som dukar som sedan rullas och gungar.
import { Bild, T, F, slump, by, bland, cylton } from './form.js';
const { rod, vit, lampa, massing, sten, tra, gron, hav, natt, gra, sand, sno, kol, granit, ljung, basalt } = T;
const minne = new Map();
const spara = (nyckel, gor) => { let v = minne.get(nyckel); if (!v) { if (minne.size > 260) minne.clear(); v = gor(); minne.set(nyckel, v); } return v; };
const hx = (...h) => h.map(F);

// ---------- stämningen per ö ----------
// himmel: uppifrån till horisonten. hav: långt bort, nära, ljusa kammar. moln: skugga, kropp, kant
const TEMA = {
  natt: { himmel: hx('#050c18', '#0a182c', '#112843', '#1b3d5e', '#2d5a7c', '#4f7f98'), hav: hx('#2f6288', '#0f2c49', '#9cc6dc'), moln: hx('#0c1c30', '#19324c', '#4b7793'), land: hx('#16324a', '#0f263b'), mane: 1 },
  dim: { himmel: hx('#0a141c', '#142630', '#213b45', '#33535b', '#4d7075', '#7d9b9a'), hav: hx('#4d7a80', '#12303a', '#b9d6d2'), moln: hx('#16292f', '#2a454c', '#6b8b8c'), land: hx('#2a4a51', '#1c373e'), mane: 1 },
  storm: { himmel: hx('#05060f', '#0c0d20', '#181735', '#28244c', '#3d3563', '#5c4c7c'), hav: hx('#3a4274', '#0f1431', '#b9c2ec'), moln: hx('#0b0b1b', '#1d1b38', '#5b5287'), land: hx('#1b1a38', '#111127') },
  val: { himmel: hx('#040a1c', '#081634', '#0d264c', '#133d62', '#1c5a74', '#3a8288'), hav: hx('#23607e', '#0a2342', '#a6e4dc'), moln: hx('#0a1b36', '#16355a', '#3f7d90'), land: hx('#2a4d70', '#17324f'), sno: 1, mane: 1 },
  sal: { himmel: hx('#12132c', '#2a1f45', '#512c55', '#8a4258', '#c76a50', '#f4ab5c'), hav: hx('#a8604f', '#1c2745', '#ffd08a'), moln: hx('#2b1d3f', '#5f3354', '#e58a5c'), land: hx('#4a2a4a', '#321f3c'), sol: 1 },
};
export const tema = (id) => TEMA[id] || TEMA.natt;
const steg = (v, x, y, bredd = 0.34) => { const i = Math.floor(v), f = v - i; return f > 1 - bredd && by(x, y) < (f - 1 + bredd) / bredd ? i + 1 : i; };

function malaHimmel(id, W, H) {
  const t = tema(id), b = new Bild(W, H), n = t.himmel.length;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) b.p(x, y, t.himmel[Math.min(n - 1, steg(Math.pow((y + 0.5) / H, 1.25) * (n - 0.35), x, y))]);
  for (let i = 0; i < W * H / 260; i++) { const x = Math.floor(slump(i * 3 + 1) * W), y = Math.floor(slump(i * 5 + 2) ** 1.4 * H * 0.7), l = slump(i * 11); b.p(x, y, bland(b.g(x, y), 0xffffff, l > 0.86 ? 0.85 : 0.18 + l * 0.3)); }
  const mx = Math.round(W * (t.sol ? 0.6 : 0.36)), my = t.sol ? H - 5 : H - 31;
  if (t.mane || t.sol) {
    const R = t.sol ? 11 : 8;
    for (let y = -34; y <= 34; y++) for (let x = -34; x <= 34; x++) { const d = Math.hypot(x, y), q = b.g(mx + x, my + y); if (q >= 0 && d > R && d < 34 && by(mx + x, my + y) < (1 - (d - R) / (34 - R)) * 0.8) b.p(mx + x, my + y, bland(q, t.sol ? 0xffd08a : 0xcfe3ee, 0.2)); }
    b.ell(mx, my, R, R, t.sol ? hx('#f08a48', '#ffb45c', '#ffd684', '#ffe9ae', '#fff6d6') : hx('#a9bccb', '#cfdde2', '#e8eee6', '#f6f4e8', '#ffffff'));
    if (!t.sol) for (const [x, y] of [[2, -2], [3, -2], [-3, 2], [-2, 3], [1, 4], [4, 2]]) b.p(mx + x, my + y, 0xb9cad3);
  }
  // landet långt borta: två lager, med snö på Valfjärden och ett par tända fönster
  const land = (bas, amp, c, seed, topp) => { for (let x = 0; x < W; x++) { const h = Math.max(0, bas + Math.sin(x * 0.031 + seed) * amp + Math.sin(x * 0.083 + seed * 2.1) * amp * 0.45 + Math.abs(Math.sin(x * 0.19 + seed)) * amp * 0.2); for (let k = 0; k < h; k++) b.p(x, H - 1 - k, topp && k > h - 3 - (x % 5) && h > bas ? 0xb7d0e0 : k > h - 1 ? bland(c, t.himmel[5], 0.35) : c); } };
  land(t.sno ? 13 : 5, t.sno ? 11 : 5, bland(t.land[0], t.himmel[4], 0.3), 1.3, t.sno); land(t.sno ? 5 : 1.5, t.sno ? 6 : 4, t.land[1], 4.1, false);
  for (let i = 0; i < 5; i++) { const x = Math.floor(slump(i * 17 + id.length) * W); if (b.g(x, H - 3) === t.land[1]) b.p(x, H - 3, 0xffd27a); }
  return b.duk();
}
// molnbankar: ovaler med platt undersida, ljus kant uppåt vänster
function malaMoln(id, s, lager) {
  const t = tema(id), W = 384, H = 46, b = new Bild(W, H), antal = 6 + lager * 2;
  const pl = []; for (let i = 0; i < antal; i++) { const x0 = slump(s + i * 31) * W, y0 = 30 + slump(s + i * 7) * 8, br = 26 + slump(s + i * 13) * 34; const nk = 9; for (let k = 0; k < nk; k++) { const u = (k + 0.5) / nk; pl.push([x0 + (u - 0.5) * br * 2, y0 - Math.sin(u * Math.PI) * (3 + slump(s + i * 5 + k) * 9), 5 + Math.sin(u * Math.PI) * (5 + slump(s + i * 9 + k * 3) * 6), y0 + 3]); } }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let v = -9, hojd = -1; for (const [px, py, r, bot] of pl) { if (y > bot) continue; let dx = x - px; if (dx > W / 2) dx -= W; if (dx < -W / 2) dx += W; const ny = (y - py) / (r * 0.8), q = (dx / r) ** 2 + ny ** 2; if (q >= 1) continue; const z = Math.sqrt(1 - q) * r - (y - py) * 0.25; if (z > hojd) { hojd = z; v = -0.42 * dx / r - 0.8 * ny + (bot - y) * 0.012; } }
    if (v > -9) { const d = v + (by(x, y) - 0.5) * 0.22; b.p(x, y, d > 0.72 ? t.moln[2] : d > 0.5 ? bland(t.moln[1], t.moln[2], 0.45) : d > -0.02 ? t.moln[1] : t.moln[0]); }
  }
  return b.duk();
}
export function himmel(c, W, top, bot, t, storm = 0.4, id = 'natt') {
  top = Math.round(top); const H = Math.max(24, Math.round(bot) - top);
  c.drawImage(spara(`him${id}|${W}|${H}`, () => malaHimmel(id, W, H)), 0, top);
  for (let i = 0; i < 9; i++) if (Math.sin(t * (1 + i * 0.13) + i * 2) > 0.86) { c.fillStyle = '#ffffff'; c.fillRect(Math.floor(slump(i * 7 + 3) * W), top + Math.floor(slump(i * 9 + 1) * H * 0.55), 1, 1); }
  c.save(); c.beginPath(); c.rect(0, top, W, H); c.clip();
  for (let l = 0; l < 3; l++) { if (l > 0 && storm < l * 0.28) break; const k = spara(`moln${id}|${l}`, () => malaMoln(id, 40 + l * 77, l)), ox = Math.floor(t * (2.2 + l * 2)) % 384; const y = top + Math.round(H * [0.42, 0.02, -0.16][l]) - 6; for (let x = -ox; x < W; x += 384) c.drawImage(k, x, y); }
  c.restore();
}

// ---------- havet: vågrader bakifrån och fram, varje rad täcker den bakom ----------
const RADER = 11, VL = 256;
function malaVag(id, i, h, skum) {
  const t = tema(id), u = i / (RADER - 1), A = 1.6 + u * 4.2 + skum * 1.6, n = 11 - Math.round(u * 6), H = Math.ceil(h + A + 4), b = new Bild(VL, H);
  const kropp = bland(t.hav[0], t.hav[1], Math.pow(u, 0.7)), ljus = bland(kropp, t.hav[2], 0.62 - u * 0.12), mel = bland(kropp, t.hav[2], 0.2), mork = bland(kropp, t.hav[1], 0.5), djup = bland(kropp, 0x060d1a, 0.34);
  for (let x = 0; x < VL; x++) {
    const p = (x / VL * n + slump(i * 7) + Math.sin(x / VL * Math.PI * 4 + i) * 0.16) % 1, f = 1 - Math.pow(Math.abs(Math.sin(p * Math.PI)), 0.62), y0 = Math.round((1 - f) * A) + 1, bryt = slump(i * 91 + Math.floor(x / VL * n + slump(i * 7)) * 13);
    for (let y = y0; y < H; y++) { const d = y - y0, v = d / (h + 2); b.p(x, y, d === 0 ? (f > 0.24 || bryt > 0.62 ? ljus : mel) : d < 2 + f * 2.4 ? mel : v < 0.55 || by(x, y) > (v - 0.55) * 2.4 ? (v > 0.3 && f < 0.12 && by(x, y) < 0.4 ? mork : kropp) : djup); }
    if (skum > 0.5 ? bryt > 0.25 : bryt > 0.72 && u > 0.25) { const l = Math.round((f - 0.42) * 5 * (0.5 + skum)); for (let k = 0; k < l; k++) b.p(x, y0 + k - 1, k === 0 ? 0xffffff : bland(t.hav[2], 0xffffff, 0.4)); if (l > 0 && slump(x * 3 + i) > 0.6) b.p(x, y0 + l + 1, ljus); }
  }
  return b.duk();
}
export function havet(c, W, top, bot, t, storm = 0.4, id = 'natt') {
  top = Math.round(top); const h = Math.round(bot) - top, skum = id === 'storm' ? 1 : storm > 0.55 ? 0.7 : 0.2, T0 = tema(id);
  c.fillStyle = '#' + T0.hav[0].toString(16).padStart(6, '0'); c.fillRect(0, top, W, h);
  c.save(); c.beginPath(); c.rect(0, top, W, h); c.clip();
  for (let i = 0; i < RADER; i++) {
    const y = Math.pow(i / RADER, 1.35) * h, ny = Math.pow((i + 1) / RADER, 1.35) * h, k = spara(`vag${id}|${i}|${h}|${skum}`, () => malaVag(id, i, ny - y, skum));
    const ox = (((t * (i % 2 ? 1 : -0.7) * (3 + i) * (0.5 + storm) + i * 53) % VL) + VL) % VL, dy = Math.round(Math.sin(t * (0.9 + storm * 0.5) + i * 1.9) * (0.6 + i * 0.16 * (0.6 + storm)));
    for (let x = -Math.floor(ox); x < W; x += VL) c.drawImage(k, x, Math.round(top + y - 2 + (i ? dy : 0)));
  }
  // månens eller solens väg i vattnet
  if (T0.mane || T0.sol) { const mx = Math.round(W * (T0.sol ? 0.6 : 0.36)); c.fillStyle = T0.sol ? '#ffd68a' : '#dcebef'; for (let i = 0; i < 22; i++) { const yy = 2 + i * i * 0.16 + i * 1.4, w = 2 + Math.floor(slump(i * 5) * (3 + i * 0.35)); if (yy < h * 0.62 && Math.sin(t * 2.2 + i * 2.4) > -0.15) { c.globalAlpha = 0.8 - i * 0.032; c.fillRect(Math.round(mx - w / 2 + Math.sin(i * 9 + t * 0.6) * (1.5 + i * 0.35)), top + Math.round(yy), w, 1); } } }
  c.restore();
}

// dimman: mjuka bankar i två genomskinliga toner
function malaDimma() {
  const W = 288, H = 40, b = new Bild(W, H), pl = [];
  for (let i = 0; i < 15; i++) pl.push([slump(i * 3 + 9) * W, 20 + (slump(i * 5) - 0.5) * 22, 14 + slump(i * 7) * 34, 2 + slump(i * 11) * 5]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 0; for (const [px, py, rx, ry] of pl) { let dx = Math.abs(x - px); dx = Math.min(dx, W - dx); const q = (dx / rx) ** 2 + ((y - py) / ry) ** 2; if (q < 1) v += 1 - q; } if (v > 0.55 || (v > 0.06 && by(x, y) < v * 1.6)) b.p(x, y, v > 0.95 ? 0xd3e2e6 : 0xa9c0ca); }
  return b.duk();
}
export function dimma(c, x, y, w, h, t, alpha) {
  const k = spara('dimma', malaDimma);
  c.save(); c.beginPath(); c.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); c.clip(); c.globalAlpha = alpha;
  for (const [fy, sp, off] of [[0.2, 5, 0], [0.6, -7, 97], [0.95, 3.5, 180]]) { const ox = Math.floor((((t * sp + off) % 288) + 288) % 288); for (let xx = Math.round(x) - ox; xx < x + w; xx += 288) c.drawImage(k, xx, Math.round(y + h * fy - 20)); }
  c.restore();
}

// ---------- husen (hamnen och öarna) ----------
// y = marken. tak: 'gavel' (spets mot oss) eller 'lang' (takfallet mot oss)
export function hus(b, x, y, w, h, vagg, takk, o = {}) {
  const rh = o.rh ?? Math.round(w * (o.tak === 'lang' ? 0.34 : 0.55));
  for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) b.p(x + i, y - h + j, vagg[i === 0 ? 4 : i === w - 1 ? 1 : j < 2 ? 1 : o.sten ? ((i + (j >> 1) * 2) % 4 === 0 ? 2 : 3) : i % 3 === 0 ? 2 : 3]);
  if (o.knut !== false) { b.r(x, y - h, 1, h, vit[3]); b.r(x + w - 1, y - h, 1, h, vit[1]); }
  b.r(x, y - 1, w, 1, sten[1]);
  if (o.tak === 'lang') { for (let j = 0; j < rh; j++) { const ind = Math.round((rh - 1 - j) * 0.7); for (let i = -1 + ind; i < w + 1 - ind; i++) b.p(x + i, y - h - rh + j, takk[j === 0 ? 4 : (i + (j >> 1)) % 3 === 0 ? 1 : j % 2 ? 2 : 3]); } b.r(x - 1, y - h, w + 2, 1, takk[0]); }
  else { for (let j = 0; j < rh + 1; j++) { const l = Math.round((w / 2 + 1) * j / rh); for (let i = Math.round(x + w / 2 - l); i < x + w / 2 + l; i++) b.p(i, y - h - rh + j, i < x + w / 2 - l + 2 ? takk[4] : i > x + w / 2 + l - 3 ? takk[1] : j < rh * 0.45 ? takk[2] : vagg[i % 3 === 0 ? 2 : 3]); } b.r(Math.round(x + w / 2) - 1, y - h - rh + Math.round(rh * 0.62), 2, 2, o.mork ? kol[2] : lampa[3]); }
  if (o.skorsten) { const s = x + Math.round(w * 0.72); b.r(s, y - h - rh - 1, 3, Math.round(rh * 0.7) + 2, rod[1]).r(s, y - h - rh - 1, 1, 5, rod[2]).r(s - 1, y - h - rh - 2, 5, 1, sten[3]); }
  const dx = x + (o.dorr ?? Math.floor(w / 2) - 1); if (o.dorr !== null) { b.r(dx, y - 6, 3, 6, o.dk?.[2] ?? tra[2]).r(dx, y - 7, 3, 1, vit[2]).p(dx + 2, y - 3, massing[4]); }
  for (const fx of o.fon ?? (w > 11 ? [2, w - 5] : [])) { b.r(x + fx - 1, y - h + 2, 5, 5, vit[2]); b.r(x + fx, y - h + 3, 3, 3, o.mork ? natt[2] : lampa[3]); b.p(x + fx + 1, y - h + 3, vit[2]).p(x + fx + 1, y - h + 4, vit[2]).p(x + fx + 1, y - h + 5, vit[2]); }
}
const gran = (b, x, y, h, k = gron, topp = null) => { b.r(x, y - 2, 1, 2, tra[1]); for (let j = 0; j < h; j++) { const l = Math.floor((j % 4) * 0.7 + j * 0.28); for (let i = -l; i <= l; i++) b.p(x + i, y - 2 - h + j, topp && (j % 4 < 2 || j < 3) ? topp[i < 1 ? 4 : 2] : k[i < 0 ? 2 : i === 0 ? 3 : 1]); } };
const trad = (b, x, y, r, k = gron) => { b.r(x, y - 3, 2, 3, tra[1]); b.ell(x + 0.5, y - 3 - r * 0.8, r, r * 0.9, k, { ras: 0.2 }); };
const bumling = (b, x, y, r, k = sten) => b.ell(x, y - r * 0.5, r, r * 0.7, k, { mask: (a, c) => c < y });

const BYGG = {
  brygga: (b, y) => { for (const x of [3, 11, 19, 27]) b.r(x, y, 2, 7, tra[0]).r(x, y, 1, 7, tra[2]); b.r(0, y - 2, 32, 1, tra[4]).r(0, y - 1, 32, 2, tra[3]); for (let x = 2; x < 32; x += 4) b.r(x, y - 2, 1, 3, tra[1]); for (const x of [2, 28]) b.r(x, y - 7, 2, 6, tra[2]).r(x, y - 7, 2, 1, tra[4]); b.lada(9, y - 7, 6, 5, tra); b.cyl(17, y - 6, 5, 4, tra); b.r(17, y - 5, 5, 1, massing[2]); },
  bod: (b, y) => { hus(b, 4, y, 14, 9, rod, natt, { mork: 1 }); b.l(20, y, 24, y - 10, tra[3]).l(24, y, 20, y - 10, tra[2]); b.r(19, y - 8, 6, 4, hav[2]); for (let i = 0; i < 6; i++) b.p(19 + i, y - 8 + (i % 2) * 2, hav[4]); },
  lager: (b, y) => { hus(b, 3, y, 24, 12, rod, natt, { tak: 'lang', rh: 9, fon: [2, 18], dorr: 10 }); b.r(11, y - 8, 6, 8, tra[1]).l(11, y - 8, 16, y - 1, tra[3]).l(16, y - 8, 11, y - 1, tra[3]); b.lada(28, y - 5, 5, 5, tra); },
  stuga: (b, y) => { hus(b, 4, y, 16, 10, lampa, rod, { tak: 'lang', skorsten: 1 }); b.r(3, y - 1, 5, 1, gron[3]).r(16, y - 1, 5, 1, gron[3]).p(4, y - 2, rod[4]).p(18, y - 2, rod[4]); },
  rokeri: (b, y) => { hus(b, 4, y, 14, 9, tra, kol, { mork: 1, knut: false }); b.cyl(13, y - 22, 4, 9, sten); b.r(12, y - 23, 6, 1, sten[4]); b.r(20, y - 9, 1, 9, tra[2]).r(27, y - 9, 1, 9, tra[1]).r(20, y - 9, 8, 1, tra[4]); for (let i = 0; i < 3; i++) b.r(22 + i * 2, y - 8, 1, 4, gra[3 + (i % 2)]); },
  krog: (b, y) => { hus(b, 2, y, 21, 13, hav, rod, { tak: 'lang', skorsten: 1, rh: 9 }); b.r(23, y - 13, 6, 1, kol[2]); b.lada(24, y - 12, 6, 6, massing); b.r(26, y - 10, 2, 3, tra[1]).p(28, y - 9, tra[1]).r(26, y - 11, 2, 1, vit[4]); b.lada(24, y - 4, 7, 2, tra); },
  varv: (b, y) => { b.l(1, y - 1, 32, y - 1, tra[2], 2); b.r(2, y - 21, 2, 20, tra[3]).r(29, y - 21, 2, 20, tra[2]).r(1, y - 22, 31, 2, tra[4]).r(1, y - 20, 31, 1, tra[1]); b.l(16, y - 20, 16, y - 13, gra[2]); for (let x = 6; x < 28; x++) { const u = (x - 6) / 21, t = y - 11 - Math.round(3 * Math.max(0, u - 0.55)), h = Math.round(8 * Math.sin(Math.min(1, (u + 0.12) * 1.1) * Math.PI) ** 0.5); for (let k = 0; k < h; k++) b.p(x, t + k, k === 0 ? tra[4] : k % 2 ? tra[2] : tra[3]); } b.l(9, y, 12, y - 5, tra[1]).l(24, y, 21, y - 5, tra[1]); },
  marknad: (b, y) => { [rod, hav, gron].forEach((k, i) => { const x = 1 + i * 11; b.r(x, y - 9, 1, 9, tra[3]).r(x + 9, y - 9, 1, 9, tra[1]); b.lada(x + 1, y - 5, 8, 4, tra); for (let q = 0; q < 4; q++) b.r(x + 1 + q * 2, y - 6, 2, 1, [lampa[2], rod[3], gron[3], gra[4]][(q + i) % 4]); for (let q = 0; q < 10; q++) { const kk = q & 2 ? vit : k; b.r(x + q, y - 14, 1, 1, kk[4]).r(x + q, y - 13, 1, 3, kk[3]).p(x + q, y - 10, kk[(q & 2) ? 2 : 1]); } }); },
  kapell: (b, y) => { hus(b, 4, y, 16, 11, vit, natt, { tak: 'lang', dorr: null }); hus(b, 14, y, 10, 18, vit, natt, { rh: 9, fon: [], mork: 1 }); b.r(18, y - 14, 2, 4, lampa[3]); b.r(18, y - 32, 1, 5, massing[4]).r(17, y - 31, 3, 1, massing[4]); },
  utkik: (b, y) => { b.l(5, y, 9, y - 21, tra[3], 2).l(19, y, 15, y - 21, tra[1], 2); for (let j = 0; j < 3; j++) { b.r(6 + j, y - 5 - j * 6, 13 - j * 2, 1, tra[2]); b.l(7 + j, y - j * 6, 17 - j, y - 6 - j * 6, tra[2]); } b.r(4, y - 22, 17, 2, tra[4]).r(4, y - 21, 17, 1, tra[1]); hus(b, 7, y - 22, 11, 6, rod, natt, { fon: [4], dorr: null, rh: 6 }); },
  isbod: (b, y) => { hus(b, 3, y, 15, 9, hav, sno, { tak: 'lang' }); for (const [x, yy] of [[20, 0], [25, 0], [22, 5]]) { b.lada(x, y - 5 - yy, 5, 5, sno); b.p(x + 1, y - 4 - yy, 0xffffff); } },
  raddning: (b, y) => { hus(b, 1, y, 20, 12, rod, gra, { fon: [], dorr: null, rh: 9 }); b.r(5, y - 9, 12, 9, kol[1]).r(5, y - 9, 12, 1, vit[3]); b.ell(11, y - 4, 5, 3, lampa); b.r(6, y - 5, 10, 1, vit[4]); b.l(16, y, 32, y + 2, tra[3], 2); b.r(10, y - 18, 3, 1, vit[4]).r(11, y - 19, 1, 3, vit[4]); },
  museum: (b, y) => { hus(b, 1, y, 28, 13, sand, hav, { knut: false, fon: [], dorr: 13, rh: 11, mork: 1 }); for (const x of [3, 8, 20, 25]) b.cyl(x, y - 12, 3, 11, vit).r(x - 1, y - 13, 5, 1, vit[4]); b.r(0, y - 1, 30, 1, vit[2]); b.ell(15, y - 17, 2.4, 2.4, massing); },
  fyrgard: (b, y) => { hus(b, 1, y, 24, 14, vit, rod, { tak: 'lang', skorsten: 1, fon: [2, 18], dorr: 10, rh: 9 }); hus(b, 8, y - 14, 9, 5, vit, rod, { fon: [3], dorr: null, rh: 5 }); b.r(29, y - 26, 1, 26, vit[3]).p(29, y - 27, massing[4]); b.r(1, y - 1, 7, 1, gron[3]).r(17, y - 1, 8, 1, gron[3]); },
};
export const byggnad = (id) => spara('bygg' + id, () => { const b = new Bild(36, 46); BYGG[id]?.(b, 37); b.kontur(0.72, false); return b.duk(); });

// ---------- hamnen på Sillholmen: skymning, kulle, stig, kaj ----------
export const hamnmark = (w, h) => spara(`hamn${w}|${h}`, () => {
  const b = new Bild(w, h), k = Math.round(h * 0.8), topp = (x) => h * 0.36 + Math.sin(x * 0.04) * 4 + Math.sin(x * 0.11) * 2 + Math.max(0, 34 - x) * 0.9;
  const him = hx('#1a2547', '#33335f', '#5f4470', '#9a5a72', '#d6826a', '#f7b872');
  for (let y = 0; y < k; y++) for (let x = 0; x < w; x++) b.p(x, y, him[Math.min(5, steg(y / (h * 0.5) * 5.4, x, y))]);
  for (let i = 0; i < 26; i++) b.p(slump(i * 3) * w, slump(i * 7) * h * 0.2, 0xe8d8ff);
  for (const [x, y, r] of [[34, 15, 15], [48, 13, 11], [122, 21, 17], [140, 18, 12], [178, 12, 11]]) b.ell(x, y, r, r * 0.34, hx('#6d4a78', '#8c5a7e', '#c57c80', '#f0a886', '#ffd2a4'), { mask: (a, c) => c < y + 3 });
  for (let x = 0; x < w; x++) { const t = Math.round(topp(x)); for (let y = t; y < k; y++) { const v = (y - t) / (k - t), s = Math.sin(x * 0.07 + y * 0.16) * 0.5 + Math.sin(x * 0.021 - y * 0.05) * 0.6; b.p(x, y, gron[y === t ? 4 : Math.max(0, Math.min(4, steg(3.5 - v * 2 + s * 0.6, x, y, 0.4)))]); } }
  // stigen från kajen upp mellan husen
  for (let i = 0; i < 160; i++) { const u = i / 159, x = w * (0.1 + 0.72 * u), y = h * (0.77 - 0.34 * u + Math.sin(u * 9) * 0.045); b.r(Math.round(x), Math.round(y), 4, 2, sand[2]); if (i % 3 === 0) b.p(x + 1, y, sand[4]); if (i % 4 === 0) b.p(x + 2, y + 2, sand[0]); }
  for (let i = 0; i < 90; i++) { const x = Math.floor(slump(i * 13 + 5) * w), y = Math.floor(topp(x) + 4 + slump(i * 5) * (k - topp(x) - 8)); if (gron.includes(b.g(x, y))) { b.p(x, y, gron[4]).p(x + 1, y + 1, gron[1]); if (i % 6 === 0) b.p(x, y - 1, [rod[4], 0xffffff, lampa[3]][i % 3]); } }
  for (const [x, y, s] of [[6, 0.66, 8], [70, 0.33, 9], [128, 0.36, 10], [184, 0.42, 9], [196, 0.47, 11], [205, 0.44, 8], [24, 0.54, 9]]) gran(b, Math.round(x / 220 * w), Math.round(y * h) + 3, s);
  for (let x = 0; x < w; x++) for (let y = k - 5; y < k; y++) b.p(x, y, y === k - 5 ? sten[4] : (x + (y & 2) * 3) % 8 === 0 || (y - k + 5) % 2 === 0 ? sten[1] : sten[2]);
  return b.duk();
});

// ---------- öarna på sjökortet: grunt vatten, strand, klippkant och hed i vinkel ovanifrån ----------
const O = [
  { topp: gron, kant: sten, R: [0.1, 0.09, 0.05, 1] }, { topp: ljung, kant: sten, R: [0.13, 0.05, 0.08, 4] },
  { topp: basalt, kant: basalt, R: [0.08, 0.12, 0.09, 2.2] }, { topp: sno, kant: sten, R: [0.12, 0.1, 0.04, 5.1] }, { topp: granit, kant: granit, R: [0.16, 0.06, 0.05, 0.4] },
];
export const OW = 156, OH = 136;
const OX = 78, OY = 76;
export const FYRPLATS = { x: 0, y: -23 };            // fyrens fot, räknat från öns mitt
export const oduk = (ii, byggt, lage) => spara(`o${ii}|${byggt}|${lage || ''}`, () => {
  const b = new Bild(OW, OH), o = O[ii], [a1, a2, a3, f] = o.R, H = ii === 4 ? 6 : ii === 2 ? 13 : 10;
  const form = (x, y, rx, ry, cx = OX, cy = OY) => { const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, t = Math.atan2(dy, dx); return Math.hypot(dx, dy) / (1 + a1 * Math.sin(2 * t + f) + a2 * Math.sin(3 * t + f * 2.3) + a3 * Math.sin(5 * t + f * 3.1)); };
  const RX = 48, RY = 33, kulle = (x, y, d) => form(x, y + d, 21, 12, OX - 1, OY - 11) <= 1;
  for (let y = 0; y < OH; y++) for (let x = 0; x < OW; x++) {
    const q = form(x, y, RX, RY), topp = form(x, y + H, RX * 0.93, RY * 0.9) <= 1;
    let vagg = false, vh = 0; if (!topp) for (let d = 0; d < H; d++) if (form(x, y + d, RX * 0.93, RY * 0.9) <= 1) { vagg = true; break; }
    if (vagg) while (vh < H && form(x, y + vh, RX * 0.93, RY * 0.9) <= 1) vh++;
    let kv = -1; if (topp && ii !== 4 && !kulle(x, y, H + 9)) for (let d = 0; d < 9; d++) if (kulle(x, y, H + d)) { kv = d; break; }
    const br = Math.sin(x * 0.19 + y * 0.11 + ii) * 0.5 + Math.sin(x * 0.07 - y * 0.21) * 0.6, ljus = (OX - x) / RX * 0.5 + (OY - y) / RY * 0.35;
    if (kv >= 0) b.p(x, y, o.kant[(x * 7 + (y >> 1)) % 5 === 0 ? 1 : kv > 6 ? 3 : x < OX - 6 ? 3 : 2]);
    else if (topp) b.p(x, y, o.topp[Math.max(ii === 3 ? 1 : 0, Math.min(4, steg((ii === 3 ? 3.2 : 2.4) + br * 0.55 + ljus * 0.7 + (kulle(x, y, H + 9) ? 0.7 : 0), x, y, 0.5)))]);
    else if (vagg) b.p(x, y, vh < 2 ? (slump(x * 7) > 0.3 ? sno[4] : o.kant[1]) : o.kant[slump(x * 13 + ii) < 0.22 ? 0 : slump(Math.floor(x / 3) * 5) * 0.8 + (OX - x) / RX * 0.5 + vh / H * 0.7 > 0.75 ? 3 : 2]);
    else if (q < 1.06) b.p(x, y, sand[q < 0.99 ? 3 : by(x, y) < 0.5 ? 3 : 2]);
    else if (q < 1.1) b.p(x, y, 0xffffff);
    else if (q < 1.2) b.p(x, y, by(x, y) < (1.2 - q) * 14 ? 0x86c3cf : 0x9fd0d6);
    else if (q < 1.33) b.p(x, y, 0xb9dcdc);
    else if (q < 1.45) { if (by(x, y) < (1.45 - q) * 7) b.p(x, y, 0xd3e6df); }
  }
  // kanten där heden bryter ner mot klippan
  for (let y = 1; y < OH - 1; y++) for (let x = 0; x < OW; x++) if (o.topp.includes(b.g(x, y)) && o.kant.includes(b.g(x, y + 1)) && !(ii === 2 || ii === 4)) b.p(x, y, o.topp[1]);
  const P = [];                                       // allt på ön, ritas bakifrån och fram
  const s = (x, y, rita) => P.push([OY - H + y, () => rita(OX + x, OY - H + y)]);
  const stig = (pts, k) => { for (let i = 0; i + 1 < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.hypot(x1 - x0, y1 - y0) * 2; for (let j = 0; j < n; j++) { const x = OX + x0 + (x1 - x0) * j / n, y = OY - H + y0 + (y1 - y0) * j / n; b.r(Math.round(x), Math.round(y), 3, 2, k[(j >> 1) % 3 ? 2 : 3]); } } };
  if (ii === 0) {
    stig([[0, -2], [3, 6], [-8, 12], [4, 20], [2, 26]], sand);
    [[-34, 4], [-40, 9], [-31, 11], [30, -4], [37, 2], [32, 6], [-24, -10], [24, -12], [40, 10]].forEach(([x, y], i) => s(x, y, (a, c) => (i % 3 === 2 ? trad(b, a, c, 4) : gran(b, a, c, 9 + (i % 3) * 2))));
    [[-20, 9, rod], [12, 10, rod], [-30, 19, lampa], [22, 18, rod], [-14, 21, vit], [6, 25, hav]].slice(0, Math.max(1, Math.min(6, byggt))).forEach(([x, y, k], i) => s(x, y, (a, c) => { hus(b, a, c, 12, 6, k, i % 2 ? natt : tra, { tak: 'lang', fon: [], dorr: null, rh: 5, skorsten: i % 3 === 0 }); b.r(a + 5, c - 4, 2, 4, tra[0]).r(a + 2, c - 4, 2, 2, lampa[3]).r(a + 8, c - 4, 2, 2, lampa[3]); }));
    s(36, 20, (a, c) => { for (const q of [0, 5]) { b.ell(a + q, c - 2, 2.6, 1.8, vit); b.p(a + q - 3, c - 3, kol[1]); } });
    b.r(OX + 46, OY + 8, 16, 1, tra[4]).r(OX + 46, OY + 9, 16, 2, tra[2]); for (const x of [48, 54, 60]) b.r(OX + x, OY + 10, 1, 4, tra[0]);
  } else if (ii === 1) {
    stig([[0, -2], [-6, 8], [6, 18], [0, 27]], ljung);
    [[-30, 2, 12], [-22, 7, 9], [-36, 10, 10], [-27, 15, 11], [-17, 14, 8]].forEach(([x, y, h]) => s(x, y, (a, c) => { b.r(a, c - h, 4, h, gra[2]).r(a, c - h, 1, h, gra[4]).r(a + 3, c - h + 1, 1, h - 1, gra[0]).r(a + 1, c - h, 2, 1, gra[4]); b.r(a, c - 2, 2, 1, gron[3]); }));
    [[26, 0], [34, 8], [20, 12], [38, 0]].forEach(([x, y], i) => s(x, y, (a, c) => { b.r(a, c - 11, 1, 11, kol[3]); b.l(a, c - 6, a - 4, c - 10, kol[3]).l(a, c - 8, a + 4, c - 12, kol[3]).l(a, c - 4, a + 3 + (i % 2), c - 6, kol[4]); }));
    s(30, 22, (a, c) => { b.ell(a, c - 1, 7, 3, hav); b.r(a - 4, c - 2, 6, 1, hav[4]); });
    s(-6, 24, (a, c) => bumling(b, a, c, 4)); s(44, 14, (a, c) => bumling(b, a, c, 4));
    // vraket vid stranden
    for (let x = 0; x < 18; x++) b.r(14 + x, OY + 26 - Math.round(x * 0.35), 1, 6 - Math.round(Math.abs(x - 9) * 0.3), tra[x % 4 === 0 ? 0 : 2]); b.l(24, OY + 22, 19, OY + 8, tra[1]); b.poly([[20, OY + 11], [28, OY + 17], [23, OY + 20]], vit[1]);
  } else if (ii === 2) {
    [[-30, 6, 20], [-22, 12, 13], [-38, 14, 12], [28, 2, 22], [36, 10, 15], [22, 14, 12], [-10, 22, 9], [12, 23, 10], [42, 16, 8]].forEach(([x, y, h]) => s(x, y, (a, c) => b.poly([[a - 5, c], [a - 2, c - h * 0.7], [a, c - h], [a + 3, c - h * 0.5], [a + 6, c]], (q, r) => basalt[q < a - 1 ? 4 : q < a + 2 ? 3 : 1])));
    for (const pts of [[[-4, 4], [-12, 12], [-8, 18], [-20, 26]], [[8, 6], [14, 12], [10, 20], [20, 28]]]) for (let i = 0; i + 1 < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; b.l(OX + x0, OY - H + y0, OX + x1, OY - H + y1, T.lila[2], 2); b.l(OX + x0, OY - H + y0, OX + x1, OY - H + y1, T.lila[4]); }
    s(0, 14, (a, c) => { b.ell(a, c, 6, 3, T.lila); b.r(a - 3, c - 1, 4, 1, 0xffffff); });
  } else if (ii === 3) {
    stig([[0, -2], [6, 9], [-4, 17], [4, 25]], hx('#86a5c4', '#86a5c4', '#9db9d2', '#bcd2e2', '#ffffff'));
    [[-34, 3], [-28, 9], [-40, 11], [-33, 16], [26, -5], [34, 1], [40, 9], [-22, 18], [20, 21]].forEach(([x, y], i) => s(x, y, (a, c) => gran(b, a, c, 10 + (i % 3) * 3, gron, sno)));
    s(20, 9, (a, c) => { hus(b, a, c, 13, 6, rod, sno, { tak: 'lang', fon: [], dorr: null, skorsten: 1 }); b.r(a + 6, c - 4, 2, 4, tra[0]).r(a + 2, c - 4, 2, 2, lampa[3]).r(a + 9, c - 4, 2, 2, lampa[3]); });
    s(-14, 10, (a, c) => b.poly([[a - 12, c], [a - 5, c - 17], [a - 1, c - 12], [a + 2, c - 15], [a + 9, c]], (q, r) => (r < c - 9 + (q % 3) ? sno[q < a - 3 ? 4 : 2] : sten[q < a - 2 ? 3 : 2])));
    s(36, 20, (a, c) => { b.ell(a, c - 1, 6, 2.6, hav); b.r(a - 3, c - 2, 4, 1, 0xffffff); });
  } else {
    for (const [x, y, rx, ry] of [[-20, 6, 17, 9], [18, 4, 19, 10], [0, 18, 20, 8], [2, -6, 16, 9]]) s(x, y, (a, c) => b.ell(a, c, rx, ry, granit, { ras: 0.22, lo: 1 }));
    for (const [x, y] of [[-12, 14], [26, 14], [-34, 8]]) s(x, y + 6, (a, c) => { b.ell(a, c - 4, 6, 2.4, hav); b.r(a - 3, c - 5, 4, 1, sno[4]); });
    for (let i = 0; i < 34; i++) s((slump(i * 3) - 0.5) * 70, 26 + i * 0.01, (a, c) => { const y = c - slump(i * 7) * 30; if (granit.includes(b.g(Math.round(a), Math.round(y)))) b.r(Math.round(a), Math.round(y), 2, 1, i % 3 ? lampa[1] : gron[3]); });
    for (const [x, y] of [[-26, 2], [14, 17], [34, 6]]) s(x, y + 9, (a, c) => { b.ell(a, c - 11, 6, 2.6, gra, { hi: 3 }); b.ell(a + 5, c - 14, 2.6, 2.6, gra); b.p(a + 6, c - 15, kol[0]); b.r(a - 7, c - 11, 2, 1, gra[1]); });
    for (const [x, y, r] of [[18, 104, 7], [132, 98, 9], [124, 30, 6], [30, 34, 5]]) { b.ell(x, y, r + 3, r * 0.6 + 2, [0x9fd0d6]); b.ell(x, y - 1, r, r * 0.55, granit); }
  }
  P.sort((p, q) => p[0] - q[0]).forEach((p) => p[1]());
  return b.duk(false, lage);
});

// ---------- fyren i spelet på sin klippa, med vaktarstugan bredvid ----------
export const TX = 54, TT = 28;                       // tornets mitt och tornets överkant i duken
export const torn = (h, TW) => spara(`torn${h}|${TW}`, () => {
  const b = new Bild(TW, TT + h + 16), bas = TT + h, band = h / 7;
  // klippan: från vattnet till vänster och ut genom bildens högra kant
  const prof = (x) => bas + 13 - Math.min(13, Math.max(0, (x - 6) * 0.62)) + Math.round(Math.sin(x * 0.5) * 1.4 + Math.sin(x * 1.3) * 0.8) - (x > 80 ? 2 : 0);
  for (let x = 4; x < TW; x++) for (let y = Math.round(prof(x)); y < bas + 16; y++) { const d = y - prof(x), k = slump(Math.floor((x + d * 0.5) / 4) * 7 + Math.floor(d / 4) * 3); b.p(x, y, sten[d < 1 ? 4 : k > 0.72 ? 3 : k < 0.22 ? 1 : 2]); }
  for (let i = 0; i < 22; i++) { const x = 22 + Math.floor(slump(i * 5) * (TW - 26)); b.p(x, Math.round(prof(x)) - 1, gron[2 + (i % 3)]).p(x + 1, Math.round(prof(x)), gron[2]); }
  // vaktarstugan
  hus(b, TX + 21, bas + 1, 24, 13, rod, natt, { tak: 'lang', rh: 10, skorsten: 1, fon: [3, 17], dorr: 10 });
  // tornet: rundade band, murfogar och ljus från vänster
  for (let yy = 0; yy < h; yy++) {
    const u = yy / h, w = 8 + Math.pow(u, 1.25) * 7, X0 = Math.round(TX - w), X1 = Math.round(TX + w);
    for (let x = X0; x < X1; x++) {
      const n = (x + 0.5 - TX) / w, y = TT + yy, bi = Math.floor((yy - Math.sqrt(Math.max(0, 1 - n * n)) * 2.4 + 3) / band), k = bi % 2 ? rod : vit, fog = (yy + Math.round(2 * n * n)) % 6 === 5 && slump(x * 3 + yy * 7) > 0.45;
      b.p(x, y, k[Math.max(0, cylton((n + 1) / 2, x, y, 0.2) - (fog ? 1 : 0))]);
    }
  }
  const fonster = (y) => { b.r(TX - 3, y - 1, 5, 8, vit[1]).r(TX - 2, y, 3, 6, lampa[3]).r(TX - 2, y, 1, 6, lampa[4]).p(TX - 1, y + 2, vit[1]).r(TX - 2, y + 3, 3, 1, vit[1]).r(TX - 3, y + 6, 6, 1, sten[3]); };
  fonster(TT + Math.round(h * 0.2)); fonster(TT + Math.round(h * 0.45)); fonster(TT + Math.round(h * 0.68));
  b.r(TX - 5, bas - 12, 9, 12, vit[1]).r(TX - 4, bas - 11, 7, 11, tra[2]).r(TX - 4, bas - 11, 1, 11, tra[4]).r(TX - 1, bas - 11, 1, 11, tra[1]).p(TX + 1, bas - 5, massing[4]); b.r(TX - 7, bas, 13, 1, sten[4]).r(TX - 8, bas + 1, 15, 2, sten[3]);
  // galleriet på konsoler
  for (const [x, w] of [[-10, 3], [-5, 3], [2, 3], [7, 3]]) b.r(TX + x, TT + 1, w, 3, gra[x < 0 ? 2 : 1]).r(TX + x, TT + 4, w - 1, 1, gra[0]);
  b.r(TX - 14, TT - 2, 28, 1, gra[4]).r(TX - 14, TT - 1, 28, 1, gra[2]).r(TX - 13, TT, 26, 1, gra[0]);
  for (let i = -13; i <= 13; i += 4) b.r(TX + i, TT - 8, 1, 6, kol[4]); b.r(TX - 14, TT - 8, 28, 1, gra[3]).r(TX - 14, TT - 5, 28, 1, kol[4]);
  // lanterninens ram (glaset lyser igenom) och kupolen
  b.r(TX - 8, TT - 15, 1, 13, kol[3]).r(TX - 3, TT - 15, 1, 13, kol[2]).r(TX + 2, TT - 15, 1, 13, kol[2]).r(TX + 7, TT - 15, 1, 13, kol[2]); b.r(TX - 8, TT - 9, 16, 1, kol[3]);
  b.r(TX - 10, TT - 16, 20, 1, massing[3]).r(TX - 10, TT - 15, 20, 1, massing[1]);
  b.ell(TX, TT - 15.5, 9.4, 8, rod, { mask: (x, y) => y < TT - 16 }); b.r(TX - 1, TT - 25, 2, 2, massing[4]).r(TX, TT - 24, 1, 1, massing[2]);
  b.kontur(0.76, false);
  return b.duk();
});

// ---------- däcket: räcket bakom notrepet och plankorna i perspektiv ----------
const NATTTRA = hx('#13151d', '#24242d', '#37343c', '#4f484c', '#75685f');
export const dack = (W, H, D, R) => spara(`dack${W}|${H}|${D}|${R}`, () => {   // H = höjd, D = plankornas överkant, R = repets höjd
  const b = new Bild(W, H), m = W / 2;
  for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) b.p(x, y, natt[Math.max(0, 1 - steg(y / D * 1.3, x, y, 0.8))]);
  for (let i = 0; i < 26; i++) { const x = Math.floor(slump(i * 9) * W), y = 4 + Math.floor(slump(i * 5) * (D - 12)); b.r(x, y, 3 + (i % 5), 1, natt[2]); }
  for (let x = 8; x < W; x += 41) { b.cyl(x, R + 11, 5, D - R - 11, NATTTRA); b.r(x - 1, R + 10, 7, 2, NATTTRA[3]).r(x - 1, R + 10, 7, 1, NATTTRA[4]); }
  b.r(0, D - 9, W, 3, NATTTRA[2]).r(0, D - 9, W, 1, NATTTRA[4]).r(0, D - 6, W, 1, natt[0]);
  for (let y = D; y < H; y++) { const z = 0.62 + (y - D) / (H - D) * 0.75; for (let x = 0; x < W; x++) {
    const px = (x - m) / z + 400, i = Math.floor(px / 15), f = px - i * 15, s = slump(i * 17), g = Math.sin(f * 1.7 + (y - D) * 0.05 + s * 9) * 0.5 + slump(i * 31 + Math.floor(f * 1.5) * 7 + ((y / 11) | 0)) * 0.6, led = Math.floor((y - D) / z + s * 60) % 58 === 0;
    const l = 1.5 + s * 1.1 + g * 0.6 - (y - D) / (H - D) * 0.7;
    b.p(x, y, f < 1 || led ? NATTTRA[0] : f < 2 ? NATTTRA[3] : NATTTRA[Math.max(1, Math.min(3, steg(l, x, y, 0.3)))]);
  } }
  b.r(0, D, W, 2, NATTTRA[4]).r(0, D + 2, W, 2, NATTTRA[1]).r(0, D + 4, W, 1, NATTTRA[0]);
  // tågvirke, tunna och lykta på däcket
  const y0 = D + 17;
  b.cyl(W - 34, y0 - 12, 15, 17, tra, { ras: 0.2 }); b.r(W - 34, y0 - 9, 15, 2, gra[1]).r(W - 34, y0 + 1, 15, 2, gra[1]); b.ell(W - 26.5, y0 - 12, 7.5, 2.4, [tra[1], tra[2], tra[3]]);
  for (let q = 0; q < 3; q++) for (let a = 0; a < 70; a++) { const t = a / 70 * Math.PI * 2; b.p(26 + Math.cos(t) * (12 - q * 1.6), y0 + 1 - q * 3 + Math.sin(t) * (4 - q * 0.4), sand[(a + q) % 3 + (Math.sin(t) > 0 ? 1 : 0)]); b.p(26 + Math.cos(t) * (12 - q * 1.6), y0 + 2 - q * 3 + Math.sin(t) * (4 - q * 0.4), sand[(a + q) % 3 === 0 ? 0 : 1]); }
  return b.duk();
});
// notrepet: tvinnat, sex punkter tjockt
export const repduk = (W) => spara('rep' + W, () => { const b = new Bild(W, 8); for (let x = 0; x < W; x++) for (let y = 0; y < 6; y++) { const s = (x + y * 1.4) % 7; b.p(x, y + 1, sand[s < 1 ? 0 : y === 0 ? 3 : y < 3 ? (s < 4 ? 4 : 3) : y < 5 ? 2 : 1]); } for (let x = 0; x < W; x++) b.p(x, 0, natt[0]).p(x, 7, natt[0]); return b.duk(); });
void hav; void Bild;

// kompassrosen på sjökortet
let ros = null;
export function kompassros() {
  if (ros) return ros;
  const b = new Bild(29, 29);
  for (let a = 0; a < 80; a++) { const t = a / 80 * Math.PI * 2; b.p(14 + Math.cos(t) * 9.5, 14 + Math.sin(t) * 9.5, sand[a % 4 ? 1 : 0]); }
  for (const [l, br, fas] of [[8, 2.2, Math.PI / 4], [13.5, 3, 0]]) for (let i = 0; i < 4; i++) { const t = i / 4 * Math.PI * 2 + fas, X = 14.5 + Math.cos(t) * l, Y = 14.5 + Math.sin(t) * l, nord = fas === 0 && i === 3; for (const s of [1, -1]) b.poly([[14.5, 14.5], [X, Y], [14.5 + Math.cos(t + s * 0.78) * br * 1.3, 14.5 + Math.sin(t + s * 0.78) * br * 1.3]], s > 0 ? (nord ? rod[1] : tra[0]) : nord ? rod[3] : sand[1]); }
  b.r(13, 13, 3, 3, massing[3]).p(13, 13, massing[4]);
  return (ros = b.duk());
}
