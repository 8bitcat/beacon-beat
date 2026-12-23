// Ikonerna (16 × 16), ritade med js/form.js: samma ljus uppifrån vänster och samma toner som resten av spelet.
import { T } from './form.js';
import { SPR } from './figurer.js';
const { rod, vit, lampa, massing, sten, tra, gron, hav, natt, hud, gra, sand, sno, kol, lila } = T;
const V = 0xffffff;
const mynt = (b, x, y, r, k = lampa) => { b.ell(x, y, r, r, massing); b.ell(x, y, r - 1.2, r - 1.2, k); };
const STJ = [[8, 0.6], [10.4, 5.4], [15.6, 6], [11.8, 9.8], [12.8, 15], [8, 12.4], [3.2, 15], [4.2, 9.8], [0.4, 6], [5.6, 5.4]];
const stjarna = (b) => { b.poly(STJ, (x, y) => lampa[x + y < 11 ? 4 : x + y < 17 ? 3 : x < 9 ? 2 : 1]); b.p(7, 4, V).p(6, 6, V); };
const klocka = (b, k) => { b.ell(8, 8, 5, 6, k, { mask: (x, y) => y < 11 }); b.r(2, 11, 12, 2, k[2]).r(2, 11, 12, 1, k[4]).r(11, 12, 3, 1, k[1]); b.r(7, 13, 2, 2, k[1]); b.r(7, 1, 2, 2, k[3]); };
const not = (b, k) => { b.r(6, 2, 1, 10, k[3]).r(13, 1, 1, 9, k[2]); b.poly([[6, 2], [14, 0.6], [14, 4], [6, 5.4]], k[2]); b.l(6, 2, 13, 1, k[4]); b.ell(4.5, 12.5, 2.8, 2.4, k); b.ell(11.5, 10.8, 2.8, 2.4, k); };
const hogtalare = (b, k) => { b.r(1, 6, 3, 5, k[3]).r(1, 10, 3, 1, k[1]); b.poly([[4, 6], [8.6, 2], [8.6, 15], [4, 11]], (x, y) => k[y < 7 ? 4 : y < 11 ? 3 : 1]); };
const streck = (b) => { b.l(2, 2, 13, 13, rod[3], 2); b.l(2, 2, 12, 12, rod[4]); };
const kryss = (b, k) => { b.l(3, 3, 11, 11, k[3], 2).l(11, 3, 3, 11, k[3], 2); b.l(3, 3, 7, 7, k[4]).l(12, 3, 9, 6, k[4]).l(4, 12, 6, 10, k[2]); };
const huvud = (b, x, y, mossa, troja) => { b.ell(x, y + 12, 4.4, 5.2, troja, { mask: (a, c) => c < 15 }); b.ell(x, y + 3.4, 2.9, 3, hud, { lo: 1 }); b.ell(x, y + 1.4, 3.2, 2.4, mossa, { mask: (a, c) => c < y + 2 }); b.r(Math.round(x - 3.4), y + 2, 7, 1, mossa[1]); b.p(x - 1.5, y + 4, kol[0]).p(x + 0.8, y + 4, kol[0]); };
const vag = (b, y) => { for (let x = 0; x < 16; x++) { b.p(x, y + ((x >> 1) % 3 === 0 ? 0 : 1), hav[4]); b.r(x, y + 2, 1, 1, hav[2]); } };

const IKON = {
  play: (b) => { b.poly([[4, 1.5], [14, 8], [4, 14.5]], (x, y) => lampa[y < 6 ? 4 : y < 9 ? 3 : 2]); b.l(4, 2, 4, 13, V); },
  gift: (b) => { b.lada(2, 6, 12, 9, tra); b.r(3, 10, 10, 1, tra[1]); b.ell(8, 6, 6.4, 4, tra, { mask: (x, y) => y < 6 }); b.r(1, 6, 14, 1, massing[3]).r(1, 7, 14, 1, massing[1]); b.r(7, 2, 2, 13, rod[3]).r(7, 2, 1, 13, rod[4]).r(8, 8, 1, 7, rod[2]); b.lada(6, 6, 4, 4, massing); b.p(7, 8, kol[0]).p(8, 8, kol[0]); },
  shop: (b) => { b.lada(2, 7, 12, 8, tra); b.r(9, 9, 3, 6, kol[2]).r(9, 9, 3, 1, massing[3]); b.r(4, 9, 4, 3, lampa[3]).r(4, 9, 4, 1, lampa[4]); for (let i = 0; i < 7; i++) { const k = i % 2 ? vit : rod; b.r(1 + i * 2, 2, 2, 4, k[3]).r(1 + i * 2, 2, 2, 1, k[4]).r(1 + i * 2, 6, 2, 1, k[2]); if (i % 2 === 0) b.r(1 + i * 2, 7, 2, 1, k[1]); } },
  friends: (b) => { huvud(b, 11, 0, lampa, lampa); huvud(b, 5, 1, hav, rod); },
  settings: (b) => { for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); b.l(8 + c * 2, 8 + s * 2, 7.6 + c * 6.8, 7.6 + s * 6.8, tra[c + s < 0 ? 4 : 2]); b.p(7.6 + c * 7.4, 7.6 + s * 7.4, massing[c + s < 0 ? 4 : 2]); } for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = Math.hypot(x - 7.5, y - 7.5); if (d > 3.7 && d < 5.6) b.p(x, y, tra[x + y < 12 ? 4 : x + y < 18 ? 3 : 2]); } mynt(b, 8, 8, 2.3); },
  more: (b) => { b.ell(4.5, 9.5, 4.2, 4.6, hav); b.ell(11.5, 9.5, 4.2, 4.6, hav, { hi: 3 }); b.r(4, 5, 8, 6, hav[3]).r(4, 5, 8, 1, hav[4]).r(4, 10, 8, 1, hav[2]); b.r(4, 7, 1, 3, V).r(3, 8, 3, 1, V); b.r(10, 9, 2, 1, lampa[3]).r(12, 7, 1, 2, rod[3]); },
  lock: (b) => { for (let y = 1; y < 8; y++) for (let x = 3; x < 13; x++) { const d = Math.hypot(x - 7.5, (y - 5.5)); if ((d > 2.6 && d < 4.6 && y < 6) || (y >= 6 && (x === 4 || x === 5 || x === 10 || x === 11))) b.p(x, y, gra[x < 7 ? 4 : 2]); } b.lada(3, 7, 10, 8, massing); b.r(3, 7, 10, 1, massing[4]); b.r(7, 9, 2, 2, kol[0]).r(7, 11, 2, 2, kol[1]); },
  star: stjarna, rate: stjarna,
  chest: (b) => { b.ell(8, 7, 7, 5, tra, { mask: (x, y) => y < 7 }); b.lada(1, 7, 14, 7, tra); b.r(1, 6, 14, 1, massing[4]).r(1, 7, 14, 1, massing[1]); b.r(3, 3, 2, 11, massing[2]).r(3, 3, 1, 11, massing[4]).r(11, 3, 2, 11, massing[2]).r(11, 3, 1, 11, massing[3]); b.lada(6, 6, 4, 4, massing); b.p(7, 8, kol[0]).p(8, 8, kol[0]); },
  flame: (b) => { b.r(7, 0, 2, 1, massing[3]); b.r(5, 1, 6, 1, massing[4]).r(4, 2, 8, 1, massing[2]); b.r(4, 3, 8, 9, natt[3]); b.ell(8, 8, 2.8, 4, [rod[3], lampa[1], lampa[2], lampa[3], lampa[4]]); b.r(7, 8, 2, 3, V); b.p(8, 3, lampa[2]); b.r(4, 3, 1, 9, massing[4]).r(11, 3, 1, 9, massing[2]); b.r(3, 12, 10, 1, massing[4]).r(3, 13, 10, 2, massing[2]).r(3, 14, 10, 1, massing[1]); },
  check: (b) => { b.l(2, 8, 6, 12, gron[3], 2).l(6, 12, 13, 3, gron[3], 2); b.l(2, 8, 6, 12, gron[4]).l(7, 11, 13, 3, gron[4]); },
  close: (b) => kryss(b, vit),
  pause: (b) => { b.lada(4, 3, 3, 10, vit); b.lada(9, 3, 3, 10, vit); },
  music: (b) => not(b, lampa), music_off: (b) => { not(b, gra); streck(b); },
  sound: (b) => { hogtalare(b, lampa); for (const [r, c] of [[3.2, 4], [6, 3]]) for (let i = -5; i <= 5; i++) { const a = i / 5 * 0.85; b.p(7.5 + Math.cos(a) * r + 1, 8 + Math.sin(a) * r, lampa[c]); } },
  sound_off: (b) => { hogtalare(b, gra); b.l(10, 6, 14, 10, rod[3]).l(14, 6, 10, 10, rod[3]).l(11, 6, 14, 9, rod[4]); },
  bell: (b) => klocka(b, lampa), bell_off: (b) => { klocka(b, gra); streck(b); },
  language: (b) => { b.ell(8, 8, 7, 7, hav); b.poly([[3, 4], [7, 2], [8, 5], [6, 8], [3, 8]], gron[3]); b.poly([[9, 7], [13, 6], [14, 9], [11, 13], [9, 11]], gron[2]); b.r(4, 4, 2, 1, gron[4]).r(10, 7, 2, 1, gron[4]).p(5, 12, gron[2]).p(6, 12, gron[2]); b.p(4, 3, V); },
  info: (b) => { mynt(b, 8, 8, 7.4, vit); b.poly([[8, 2.4], [10, 8], [6, 8]], rod[3]); b.l(7, 4, 7, 7, rod[4]); b.poly([[6, 8], [10, 8], [8, 13.6]], hav[2]); b.r(7, 7, 2, 2, lampa[3]); },
  restore: (b) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const dx = x - 7.5, dy = y - 7.5, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx); if (d > 3.8 && d < 6.4 && !(a > -0.95 && a < 0.1)) b.p(x, y, hav[x + y < 11 ? 4 : x + y < 18 ? 3 : 2]); } b.poly([[8.5, 7.5], [16, 7.5], [12.4, 2.6]], hav[4]); },
  share: (b) => { b.lada(2, 7, 12, 8, vit); b.r(5, 7, 6, 4, natt[3]); b.r(7, 4, 2, 8, gron[3]).r(7, 4, 1, 8, gron[4]); b.poly([[3.5, 6], [8, 0.8], [12.5, 6]], (x) => gron[x < 8 ? 4 : 2]); },
  daily: (b) => { b.ell(5, 6, 4.4, 3.8, sten); b.ell(10, 5, 4.6, 4.4, sten); b.ell(8, 7, 7.4, 2.8, sten, { hi: 3 }); b.poly([[9, 7], [4.5, 12], [7.5, 12], [5.5, 16], [12, 10], [8.8, 10], [11.4, 7]], (x, y) => lampa[y < 9 ? 4 : y < 12 ? 3 : 2]); },
  harbor: (b) => { b.lada(3, 6, 9, 6, rod); b.r(4, 8, 7, 1, rod[2]).r(4, 10, 7, 1, rod[2]); b.poly([[1, 7], [7.5, 0.5], [14, 7]], (x, y) => natt[x < 7 ? 4 : 3]); b.l(2, 6, 7, 1, sno[2]); b.r(5, 8, 2, 2, lampa[3]); b.r(9, 8, 2, 4, kol[1]); b.r(0, 12, 16, 1, tra[4]).r(0, 13, 16, 1, tra[2]); for (const x of [1, 6, 11, 14]) b.r(x, 14, 1, 2, tra[1]); },
  map: (b) => { b.r(1, 3, 14, 10, sand[4]); b.r(5, 3, 1, 10, sand[2]).r(10, 3, 1, 10, sand[2]); b.r(1, 12, 14, 1, sand[2]); b.ell(5, 7.5, 2.8, 2.2, gron); b.p(9, 9, rod[3]).p(10, 7, rod[3]).p(11, 5, rod[3]).p(8, 10, rod[3]); b.l(12, 9, 13, 10, rod[3]).l(13, 9, 12, 10, rod[3]); b.r(1, 2, 14, 1, tra[3]).r(1, 13, 14, 1, tra[1]); },
  back: (b) => { b.poly([[1, 8], [8, 1.5], [8, 5.5], [15, 5.5], [15, 10.5], [8, 10.5], [8, 14.5]], (x, y) => vit[y < 7 ? 4 : y < 10 ? 3 : 2]); },
  cargo: (b) => { b.r(2, 2, 12, 12, tra[3]); for (let x = 2; x < 14; x += 3) b.r(x, 2, 1, 12, tra[2]); b.l(3, 11, 11, 3, tra[4], 2); b.l(4, 12, 12, 4, tra[1]); b.r(1, 1, 14, 2, tra[4]).r(1, 2, 14, 1, tra[2]).r(1, 13, 14, 2, tra[3]).r(1, 14, 14, 1, tra[1]); b.r(1, 1, 2, 14, tra[4]).r(2, 3, 1, 11, tra[2]).r(13, 2, 2, 13, tra[2]).r(14, 2, 1, 13, tra[1]); for (const [x, y] of [[1, 1], [14, 1], [1, 14], [14, 14]]) b.p(x, y, massing[4]); },
  freeze: (b) => { b.poly([[8, 0.6], [14.4, 3], [14, 9], [8, 15.4], [2, 9], [1.6, 3]], (x, y) => (x < 8 ? hav[4] : hav[3])); b.l(3, 4, 3, 8, sno[3]); for (const [dx, dy] of [[0, 1], [1, 0.5], [1, -0.5]]) b.l(8 - dx * 4 - 0.5, 7.5 - dy * 4, 7.5 + dx * 4, 7.5 + dy * 4, V); b.p(6, 4, V).p(9, 4, V).p(6, 11, V).p(9, 11, V); },
  calib: (b) => { b.poly([[6, 1], [10, 1], [13.5, 14], [2.5, 14]], (x) => tra[x < 6 ? 4 : x < 10 ? 3 : 2]); b.poly([[7, 3], [9, 3], [11, 11], [5, 11]], sand[4]); b.l(8, 11, 13, 2, kol[3]); b.lada(10, 4, 3, 3, massing); b.r(2, 12, 12, 3, tra[1]).r(2, 12, 12, 1, tra[4]); b.p(8, 11, rod[3]); },
  trophy: (b) => { for (const x of [1, 11]) for (let y = 2; y < 8; y++) for (let i = 0; i < 4; i++) { const d = Math.hypot(i - 1.5, y - 4.5); if (d > 1 && d < 2.6) b.p(x + i, y, lampa[x < 8 ? 3 : 1]); } b.ell(8, 4, 4.6, 6, lampa, { mask: (x, y) => y > 1 }); b.r(3, 1, 10, 1, lampa[4]).r(3, 2, 10, 1, lampa[2]); b.r(7, 9, 2, 3, lampa[1]); b.lada(4, 12, 8, 3, tra); b.r(6, 13, 4, 1, massing[3]); b.p(7, 5, V).p(8, 5, V).p(7, 6, V); },
  lamp: (b) => { b.r(7, 0, 2, 1, massing[4]); b.poly([[3, 5], [8, 0.6], [13, 5]], (x) => rod[x < 8 ? 4 : 2]); b.r(4, 5, 8, 6, lampa[2]).r(5, 5, 6, 6, lampa[3]).r(6, 6, 4, 4, V); b.r(4, 5, 1, 6, kol[3]).r(11, 5, 1, 6, kol[2]); b.r(2, 11, 12, 1, gra[4]).r(2, 12, 12, 1, gra[1]); b.cyl(4, 13, 8, 3, rod); b.r(4, 14, 8, 1, vit[3]); },
  ship: (b) => { b.l(8, 0, 8, 10, tra[2]); b.poly([[7, 1], [7, 9], [2, 9]], vit[3]); b.poly([[9, 2], [9, 9], [14, 9]], rod[3]); b.l(9, 3, 9, 9, rod[4]); b.poly([[0, 10], [16, 10], [13, 15], [3, 15]], (x, y) => tra[y < 11 ? 4 : y < 13 ? 3 : 1]); b.r(3, 12, 10, 1, vit[3]); },
  whale: (b) => { b.ell(7, 10, 6.6, 4.4, hav); b.ell(5.6, 12.4, 5, 2, sno, { lo: 1, hi: 3 }); b.stav(12, 9, 2, 14, 5, 0.8, hav, { hi: 3 }); b.poly([[11, 2], [14, 4.4], [16, 1.5], [16, 5], [13, 6]], hav[3]); b.p(3, 9, kol[0]).p(3, 8, V); b.p(6, 4, hav[4]).p(5, 2, V).p(7, 2, V).p(6, 3, V); vag(b, 13); },
};
for (const [id, rita] of Object.entries(IKON)) SPR['i_' + id] = { w: 16, h: 16, ox: 0, oy: 0, n: 1, rita: (b) => { rita(b); b.kontur(0.8); } };
void sten; void lila;
