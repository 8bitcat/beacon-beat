// Beacon Beats figurer: skeppen, bojarna, livbojen, Grim, djuren, fyrarna, händerna och medaljerna. Allt ritas i kod med
// js/form.js. SPR[namn] = { w, h, ox, oy, n, rita(b, ram) }; ox/oy flyttar bilden så att den står på samma fotpunkt som förut.
import { Bild, T, F, slump, cylton, by, bland } from './form.js';
const { rod, vit, lampa, massing, sten, tra, gron, hav, natt, hud, gra, sand, sno, kol } = T;

// ---------- skeppen ----------
// skrov i sidvy med fören åt höger: språng, ljus reling, rand och mörk botten
function skrov(b, x0, x1, y, h, k, rand, botten, bog = 4) {
  for (let x = x0; x <= x1; x++) {
    const u = (x - x0) / (x1 - x0), top = y - Math.round(bog * Math.max(0, (u - 0.5) / 0.5) ** 2 + 1.5 * Math.max(0, (0.18 - u) / 0.18));
    const bot = y + h - Math.round(h * 0.95 * Math.max(0, (u - 0.78) / 0.22) ** 1.7 + h * 0.45 * Math.max(0, (0.12 - u) / 0.12) ** 2);
    for (let yy = top; yy < Math.max(top + 1, bot); yy++) {
      const d = yy - top, v = (yy - top) / Math.max(1, y + h - top);
      b.p(x, yy, d === 0 ? k[4] : yy >= y + h - 2 ? botten[u > 0.7 ? 1 : 2] : d === 3 && rand ? rand[u > 0.75 ? 2 : 3] : k[v < 0.3 ? 3 : v < 0.65 ? (u > 0.82 ? 1 : 2) : 1]);
    }
  }
}
const ruta = (b, x, y, w = 3, h = 3) => { b.r(x, y, w, h, lampa[3]); b.p(x, y, lampa[4]); b.r(x, y + h - 1, w, 1, lampa[2]); };
const SKEPP = [
  // trålaren
  (b) => {
    b.l(23, 4, 23, 22, tra[2]).l(24, 5, 24, 22, tra[1]);
    b.l(24, 6, 34, 17, gra[1]).l(22, 6, 9, 11, gra[1]);
    b.l(24, 17, 32, 9, tra[3]);
    b.cyl(5, 13, 5, 10, rod); b.r(5, 13, 5, 2, kol[2]); b.r(5, 17, 5, 1, vit[3]);
    b.lada(10, 14, 11, 9, vit); b.r(9, 12, 13, 2, rod[2]); b.r(9, 12, 13, 1, rod[4]);
    ruta(b, 12, 16); ruta(b, 16, 16, 4, 3); b.r(11, 21, 9, 1, vit[1]);
    b.lada(25, 18, 5, 5, tra); b.r(26, 20, 3, 1, tra[1]);
    skrov(b, 2, 35, 23, 11, rod, vit, natt); b.r(23, 2, 2, 2, lampa[4]);
    b.r(6, 26, 2, 2, kol[2]); b.r(29, 23, 2, 2, kol[1]);
  },
  // ketchen
  (b) => {
    b.l(18, 1, 18, 25, tra[3]).l(19, 2, 19, 25, tra[1]);
    b.poly([[17, 3], [17, 23], [3, 23]], (x, y) => { const u = (x - 3 - (23 - y) * 0.7) / 9; return (y % 6 === 0 ? vit[1] : u > 0.75 ? vit[2] : u > 0.25 ? vit[3] : vit[4]); });
    b.poly([[21, 5], [21, 23], [34, 23]], (x, y) => { const u = (x - 21) / 13; return y % 6 === 0 ? rod[1] : u < 0.28 ? rod[4] : u < 0.55 ? rod[3] : rod[2]; });
    b.l(3, 24, 17, 24, tra[3]); b.l(19, 3, 36, 23, gra[1]);
    b.r(12, 1, 6, 2, rod[3]); b.r(12, 3, 3, 1, rod[2]);
    skrov(b, 2, 35, 26, 8, tra, vit, natt, 3); ruta(b, 9, 30, 2, 2); ruta(b, 15, 30, 2, 2); ruta(b, 21, 30, 2, 2);
  },
  // ångaren
  (b) => {
    b.l(29, 6, 29, 21, tra[2]); b.l(29, 7, 17, 11, gra[1]); b.l(29, 7, 35, 19, gra[1]);
    b.cyl(12, 3, 6, 12, rod); b.r(12, 3, 6, 3, kol[2]); b.r(12, 3, 6, 1, kol[4]); b.r(12, 8, 6, 2, vit[3]); b.r(16, 8, 2, 2, vit[1]);
    b.lada(6, 18, 20, 5, vit); b.lada(9, 13, 14, 5, vit); b.r(8, 12, 16, 1, tra[3]);
    ruta(b, 11, 14, 2, 2); ruta(b, 15, 14, 2, 2); ruta(b, 19, 14, 3, 3);
    for (let i = 0; i < 5; i++) ruta(b, 8 + i * 4, 20, 2, 2);
    skrov(b, 1, 35, 23, 11, hav, vit, rod); for (let i = 0; i < 5; i++) b.p(8 + i * 4, 28, lampa[3]);
    b.r(29, 4, 1, 2, lampa[4]);
  },
];
// lanternornas plats per skepp: [masttopp, för, akter]
export const LANTERNOR = [[[21, 1], [33, 18], [1, 20]], [[17, 0], [33, 22], [1, 23]], [[27, 3], [33, 18], [0, 20]]];

// ---------- livbojen: en ring med rund profil i rött och vitt och ett rep runt om ----------
function livboj(b, R, r) {
  const m = b.w / 2;
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
    const dx = x + 0.5 - m, dy = y + 0.5 - m, d = Math.hypot(dx, dy), q = (d - R) / r;
    if (Math.abs(q) > 1) continue;
    const nx = dx / d * q, ny = dy / d * q, v = (-0.5 * nx - 0.62 * ny + 0.62 * Math.sqrt(1 - q * q)) * 0.62 + 0.38;
    const a = Math.atan2(dy, dx) / Math.PI * 4 + 8.5, k = Math.floor(a) % 2 ? rod : vit, kant = a % 1;
    b.p(x, y, k[Math.max(0, Math.min(4, Math.floor(v * 5.2) - (kant < 0.06 ? 1 : 0)))]);
  }
  if (R > 9) for (let i = 0; i < 4; i++) { const a = (i / 4 + 0.125) * Math.PI * 2, x = m + Math.cos(a) * (R + r * 0.4), y = m + Math.sin(a) * (R + r * 0.4); b.r(Math.round(x) - 1, Math.round(y) - 1, 2, 2, massing[4]); b.p(x, y, massing[1]); }
  b.kontur(0.8);
}

// ---------- notbandets bojar: lampboj, hållboj och svepboj ----------
function tonboj(b, k, tecken) {
  b.ell(13, 13, 11.6, 11.6, massing); b.ell(13, 13, 9.6, 9.6, [k[0], k[1], k[2], k[2], k[3]], { ras: 0.12 });
  tecken(b);
  b.p(8, 7, 0xffffff).p(9, 6, 0xffffff).p(9, 7, 0xffffff).p(8, 8, k[4]).p(10, 6, k[4]);
  b.kontur(0.82);
}
const PIL = ['...aa...', '..aaaa..', '.aaaaaa.', 'aaaaaaaa', '...aa...', '...aa...', '...bb...', '...bb...'];

// ---------- fyrarna på sjökortet och i hamnen ----------
export function liten(b, x, bas, h, k1, k2, tak = rod) {
  const topp = bas - h;
  for (let y = 0; y < h; y++) { const w = 3 + Math.round(y / h * 3), band = Math.floor(y / (h / 5)) % 2; for (let i = -w; i < w; i++) b.p(x + i, topp + y, (band ? k1 : k2)[cylton((i + w + 0.5) / (w * 2), x + i, y)]); }
  b.r(x - 1, topp + Math.round(h * 0.3), 1, 2, natt[1]); b.r(x - 1, bas - 4, 2, 4, tra[1]); b.p(x - 1, bas - 4, tra[3]);
  b.r(x - 5, topp - 1, 10, 1, gra[3]); b.r(x - 5, topp, 10, 1, gra[1]);
  b.r(x - 3, topp - 6, 6, 5, lampa[3]); b.r(x - 1, topp - 5, 2, 3, 0xffffff); b.r(x - 3, topp - 6, 1, 5, kol[3]); b.r(x + 2, topp - 6, 1, 5, kol[2]);
  b.r(x - 4, topp - 7, 8, 1, tak[2]); b.r(x - 3, topp - 8, 6, 1, tak[3]); b.r(x - 2, topp - 9, 3, 1, tak[4]); b.p(x, topp - 9, tak[2]).p(x + 1, topp - 9, tak[2]); b.p(x - 1, topp - 10, massing[3]);
}
export const FYRFARG = { sill: [rod, vit, rod], dim: [gron, vit, gron], storm: [T.basalt, gra, rod], val: [hav, vit, hav], sal: [lampa, vit, tra] };

// ---------- Grim (sydväst, yvigt skägg, pipa) ----------
function grim(b, ram) {
  b.poly([[1, 24], [3, 20], [21, 20], [23, 24]], hav[1]); b.r(2, 22, 20, 2, hav[0]); b.r(11, 20, 2, 4, massing[3]);
  b.ell(12, 13, 7.5, 7, hud, { lo: 1 });
  b.ell(5, 13, 1.8, 2.2, hud); b.ell(12, 18, 8.4, 6, gra, { mask: (x, y) => y > 13 + Math.abs(x - 11.5) * -0.25 + 2.4, lo: 1 });
  for (const [x, y] of [[6, 18], [9, 20], [12, 21], [15, 20], [8, 22], [14, 22], [17, 18]]) b.p(x, y, gra[1]).p(x, y - 1, gra[4]);
  b.r(7, 15, 4, 1, gra[4]).r(13, 15, 4, 1, gra[3]).r(6, 16, 5, 1, gra[3]).r(13, 16, 5, 1, gra[2]);
  b.r(11, 12, 3, 4, hud[2]).r(11, 12, 1, 3, hud[4]).r(12, 13, 1, 2, hud[3]).r(11, 15, 3, 1, hud[1]).p(13, 14, rod[4]);
  if (ram) b.r(8, 12, 2, 1, hud[0]).r(15, 12, 2, 1, hud[0]); else b.r(8, 11, 2, 2, kol[0]).r(15, 11, 2, 2, kol[0]).p(8, 11, 0xffffff).p(15, 11, 0xffffff);
  b.r(7, 10, 4, 1, gra[4]).r(14, 10, 4, 1, gra[3]);
  if (ram) b.r(10, 17, 5, 2, kol[0]).r(11, 18, 3, 1, rod[2]); else b.r(10, 17, 5, 1, gra[0]);
  b.l(14, 17, 19, 19, tra[1]); b.lada(19, 16, 4, 4, tra); b.r(20, 16, 2, 1, lampa[1]);
  b.ell(12, 6.5, 7.6, 5.6, lampa, { mask: (x, y) => y < 9 }); b.r(1, 8, 22, 2, lampa[2]); b.r(1, 8, 17, 1, lampa[3]); b.r(2, 10, 20, 1, lampa[0]); b.r(5, 7, 14, 1, lampa[1]); b.r(11, 4, 3, 3, massing[1]); b.p(12, 5, massing[4]);
  b.kontur(0.8);
}

// ---------- djuren vid fyren ----------
const DJUR = {
  mas(b) { b.ell(10, 11.5, 5.4, 4.4, vit, { lo: 1 }); b.poly([[8, 8], [19, 11], [17, 14], [9, 13]], (x, y) => (x > 15 ? kol[2] : gra[y < 11 ? 3 : 2])); b.ell(6.5, 6, 3.6, 3.5, vit, { lo: 1 }); b.p(5, 5, kol[0]); b.r(1, 6, 3, 1, lampa[2]).r(1, 7, 3, 1, lampa[1]).p(2, 7, rod[3]); b.r(8, 16, 1, 2, lampa[1]).r(11, 16, 1, 2, lampa[1]).r(7, 18, 2, 1, lampa[2]).r(10, 18, 2, 1, lampa[2]); },
  katt(b) { const o = T.tra; b.stav(15, 16, 1.4, 18, 8, 1.2, gra); b.ell(10, 14.5, 5.6, 4.6, gra); b.ell(9, 15.5, 2.6, 3.4, vit, { lo: 2 }); b.ell(8, 7.5, 5, 4.4, gra); b.poly([[3, 6], [3, 0], [7, 4]], gra[2]).poly([[9, 4], [13, 0], [13, 6]], gra[1]); b.p(4, 3, 0xf0a0a8).p(12, 3, 0xc07880); b.r(5, 7, 2, 2, lampa[3]).r(9, 7, 2, 2, lampa[3]).p(6, 7, kol[0]).p(10, 7, kol[0]).p(6, 8, kol[0]).p(10, 8, kol[0]); b.r(7, 10, 2, 1, 0xf0a0a8); b.r(7, 3, 1, 2, gra[1]).r(9, 3, 1, 2, gra[1]); b.r(6, 18, 3, 1, vit[3]).r(10, 18, 3, 1, vit[2]); void o; },
  sal(b) { b.ell(9, 13.5, 8, 4.2, gra, { hi: 3 }); b.ell(14, 7.5, 4.2, 4.2, gra, { hi: 4 }); b.stav(13, 10, 3.6, 11, 13, 4, gra, { hi: 3 }); b.poly([[0, 12], [3, 13], [2, 17], [0, 16]], gra[1]); b.poly([[10, 15], [15, 16], [13, 18], [8, 18]], gra[1]); b.r(14, 6, 2, 2, kol[0]).p(14, 6, 0xffffff); b.r(17, 8, 2, 1, kol[0]); b.r(15, 10, 3, 1, gra[4]); b.p(6, 12, gra[1]).p(8, 14, gra[1]).p(4, 14, gra[1]).p(10, 12, gra[1]); },
  lunne(b) { b.ell(10, 12, 5.4, 6.4, kol, { lo: 1 }); b.ell(9, 13, 3.8, 5, vit, { lo: 1 }); b.ell(9.5, 5.5, 4.6, 4.4, kol, { lo: 1 }); b.ell(8, 6, 3, 3, vit, { lo: 2 }); b.r(7, 5, 1, 2, kol[0]).p(6, 4, rod[2]).p(8, 7, rod[2]); b.poly([[1, 6], [6, 4], [6, 9], [3, 9]], (x) => (x < 3 ? lampa[2] : x < 4 ? lampa[3] : x < 5 ? rod[3] : hav[1])); b.r(6, 18, 3, 1, lampa[1]).r(10, 18, 3, 1, lampa[1]); b.l(14, 9, 15, 14, kol[3]); },
  val(b) { b.ell(9, 12, 8, 5.4, hav, { hi: 3 }); b.ell(7, 15, 6, 2.6, sno, { lo: 1, hi: 3 }); b.stav(15, 12, 2.6, 18, 8, 1, hav, { hi: 3 }); b.poly([[14, 3], [18, 7], [20, 3], [20, 8], [17, 9]], hav[2]); b.r(4, 11, 2, 2, kol[0]).p(4, 11, 0xffffff); for (let i = 0; i < 3; i++) b.l(2 + i * 2, 15, 5 + i * 2, 17, hav[3]); b.p(9, 5, hav[4]).p(8, 3, hav[4]).p(10, 3, hav[4]).p(7, 2, 0xffffff).p(11, 2, 0xffffff).p(9, 4, 0xffffff); },
};

// ---------- klipporna i vattnet ----------
function klippa(b) {
  const topp = [16, 13, 11, 8, 6, 4, 3, 2, 3, 5, 6, 5, 7, 9, 8, 7, 9, 11, 13, 14, 16, 17];
  topp.forEach((t, i) => { for (let y = t; y < 19; y++) { const kant = (topp[i + 1] ?? 19) > t, v = y - t; b.p(i + 1, y, sten[v === 0 ? 4 : kant ? (v < 3 ? 2 : 1) : v < 5 ? 3 : 2]); } });
  b.l(8, 3, 6, 11, sten[4]).l(9, 5, 11, 15, sten[0]).l(15, 9, 14, 17, sten[0]); b.kontur(0.7, false);
  for (let x = 0; x < 24; x++) if (slump(x) > 0.25) b.p(x, 18 + (x % 3 === 0 ? 1 : 0), sno[3 + (x % 2)]);
}
// händerna i guiden: pekfingret uppåt, tröjärm i blått
function hand(b) {
  b.r(5, 9, 11, 9, hud[3]).r(5, 16, 11, 2, hud[1]).r(15, 10, 1, 7, hud[2]);
  b.r(5, 1, 4, 10, hud[3]).r(5, 1, 1, 14, hud[4]).r(8, 2, 1, 9, hud[2]).r(6, 1, 2, 2, hud[4]);
  for (const x of [9, 12, 15]) b.r(x, 10, 1, 4, hud[1]); for (const x of [9, 12]) b.r(x + 1, 9, 2, 1, hud[4]).r(x + 1, 13, 2, 1, hud[2]);
  b.r(2, 11, 4, 4, hud[3]).r(2, 11, 3, 1, hud[4]).r(3, 14, 6, 1, hud[1]).r(5, 12, 4, 2, hud[3]);
  b.lada(4, 18, 11, 4, hav); b.r(4, 20, 11, 1, vit[3]); b.kontur(0.85);
}
const spegla = (rita, w, h) => (b) => { const k = new Bild(w, h); rita(k); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (k.g(x, y) >= 0) b.p(x, h - 1 - y, k.g(x, y)); };
const m = (w, h, ox, oy, rita, n = 1) => ({ w, h, ox, oy, rita, n });

export const SPR = {
  skepp: m(38, 36, -3, -3, (b, r) => { SKEPP[r % 3](b); b.kontur(0.78); }, 3),
  skepp_s: m(20, 20, -2, -3, (b) => { b.l(9, 1, 9, 13, tra[2]); b.poly([[8, 2], [8, 12], [2, 12]], (x) => vit[x > 6 ? 2 : 3]); b.poly([[11, 3], [11, 12], [17, 12]], (x) => rod[x < 13 ? 4 : 3]); skrov(b, 1, 18, 14, 5, tra, vit, natt, 2); b.kontur(0.78); }),
  ring: m(40, 40, 0, 0, (b) => livboj(b, 14, 4.8)), ring_s: m(20, 20, 0, 0, (b) => livboj(b, 6.4, 2.8)), ring_l: m(62, 62, 0, 0, (b) => livboj(b, 22.5, 7)),
  ton: m(26, 26, 0, 0, (b) => tonboj(b, lampa, (q) => { q.ell(13, 13.5, 4.4, 4.4, [lampa[3], lampa[4], 0xffffff, 0xffffff, 0xffffff]); })),
  ton_hall: m(26, 26, 0, 0, (b) => tonboj(b, hav, (q) => { q.r(6, 12, 14, 4, sno[4]).r(7, 11, 12, 6, sno[4]).r(7, 15, 12, 2, sno[2]).r(6, 15, 1, 1, sno[2]).r(19, 13, 1, 3, sno[2]); q.r(9, 13, 2, 2, hav[2]).r(12, 13, 2, 2, hav[2]).r(15, 13, 2, 2, hav[2]); })),
  ton_svep: m(26, 26, 0, 0, (b) => tonboj(b, rod, (q) => { q.rad(9, 9, PIL, { a: vit[4], b: vit[2] }); })),
  grim: m(24, 24, 0, 0, grim, 2), klippa: m(24, 20, -2, -4, klippa),
  fyren: m(16, 34, 0, -18, (b) => { liten(b, 8, 33, 22, rod, vit); b.kontur(0.78); }),
  ...Object.fromEntries(Object.entries(FYRFARG).map(([id, f]) => ['fyr_' + id, m(16, 34, 0, -18, (b) => { liten(b, 8, 33, 22, ...f); b.kontur(0.78); })])),
  hand_stor: m(36, 48, 0, 0, (b) => { const k = new Bild(18, 24); hand(k); b.d = k.dubbel().d; }),
  hand: m(18, 24, -2, -1, hand), hand_ner: m(18, 24, -2, -3, spegla(hand, 18, 24)),
  ...Object.fromEntries(Object.entries(DJUR).map(([id, f]) => ['d_' + id, m(20, 20, -2, -3, (b) => { f(b); b.kontur(0.76); })])),
  krona: m(13, 10, -2, -1, (b) => { b.poly([[1, 9], [1, 2], [4, 5], [6.5, 1], [9, 5], [12, 2], [12, 9]], (x, y) => lampa[y > 6 ? 1 : x < 5 ? 3 : 2]); b.r(1, 8, 11, 1, lampa[0]); b.p(6, 6, rod[3]).p(3, 6, hav[4]).p(9, 6, hav[4]).p(1, 2, lampa[4]).p(6, 1, lampa[4]).p(11, 2, lampa[4]); b.kontur(0.8); }),
  guldlampa: m(11, 12, -2, -2, (b) => { b.r(4, 1, 3, 1, massing[3]); b.r(2, 2, 7, 1, massing[4]); b.r(2, 3, 7, 5, lampa[2]).r(3, 3, 5, 5, lampa[3]).r(4, 4, 3, 3, 0xffffff); b.r(2, 3, 1, 5, massing[2]).r(8, 3, 1, 5, massing[1]); b.r(1, 8, 9, 2, massing[2]).r(1, 8, 9, 1, massing[4]); b.kontur(0.8); }),
  // skär vid horisonten med en vilande säl, och en säl som tittar upp ur vattnet
  skar: m(34, 13, 0, 0, (b) => { b.ell(17, 13, 16, 6, T.granit, { hi: 3, mask: (x, y) => y < 12 }); b.ell(9, 13, 8, 4, T.granit, { hi: 2, mask: (x, y) => y < 12 }); b.ell(18, 6, 6, 2.6, gra, { hi: 3 }); b.ell(24, 4, 2.6, 2.6, gra); b.p(25, 3, kol[0]); b.r(11, 6, 2, 1, gra[1]); b.kontur(0.6, false); for (let x = 1; x < 33; x++) if (x % 5) b.p(x, 12, sno[4]); }),
  salhuvud: m(12, 9, -3, -2, (b) => { b.ell(6, 5, 4, 4, gra, { hi: 3, mask: (x, y) => y < 8 }); b.p(4, 4, kol[0]).p(7, 4, kol[0]).r(5, 6, 2, 1, kol[1]); b.kontur(0.7, false); b.r(1, 8, 10, 1, sno[4]); }),
  bat: m(20, 12, -2, -3, (b) => { b.l(9, 0, 9, 7, tra[2]); b.poly([[10, 1], [10, 7], [15, 7]], (x) => vit[x < 12 ? 3 : 2]); skrov(b, 1, 18, 7, 4, tra, null, tra, 1); b.kontur(0.76); }),
};
const MINI = ['....m....', '...am....', '..aambb..', '.aaambbb.', '....m....', 'ssssssss.', '.tttttt..'];
for (const [id, p] of Object.entries({ wait: ['#2c4763', '#24394f', '#3a5672', '#33506c', '#213a54'], now: ['#ffe27a', '#ffc52e', '#fffbe0', '#ffe27a', '#d98a14'], saved: ['#f6f4e8', '#e63946', '#8a5730', '#b97c48', '#5e3a20'], lost: ['#4b2a35', '#3b2029', '#59303c', '#59303c', '#3b2029'] }))
  SPR['mini_' + id] = m(11, 9, -1, -1, (b) => { b.rad(1, 1, MINI, { a: F(p[0]), b: F(p[1]), m: F(p[2]), s: F(p[3]), t: F(p[4]) }); b.kontur(0.85); if (id === 'lost') b.l(2, 1, 8, 7, rod[4]).l(8, 1, 2, 7, rod[4]); });
void F; void by; void bland; void sand; void gron; void sten;
