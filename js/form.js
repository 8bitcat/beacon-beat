// Ritverktyget för Beacon Beat (omritningen 23 dec): en bild byggs av formade ytor med toner, inte av teckenrader.
// Ljuset kommer uppifrån vänster. Varje material är en ramp med fem toner (mörkast först) som drar mot blått i skuggan
// och mot gult i ljuset. Konturen är en mörkare ton av grannfärgen. En bildpunkt i bilden = en bildpunkt i spelet.
const hex = (s) => parseInt(s.slice(1), 16);
const ramp = (...h) => h.map(hex);
export const T = {
  rod: ramp('#4f0f22', '#8c1c30', '#c42a3c', '#e63946', '#ff8a8f'), vit: ramp('#66778f', '#a3afbb', '#d9d8cc', '#f6f4e8', '#ffffff'),
  lampa: ramp('#8a4f0c', '#d98a14', '#ffc52e', '#ffe27a', '#fffbe0'), massing: ramp('#4d3612', '#8a6420', '#c29437', '#e8c26a', '#ffe9a8'),
  sten: ramp('#151e2b', '#28323f', '#3e4a57', '#5d6b7a', '#8f9daa'), tra: ramp('#341e14', '#5e3a20', '#8a5730', '#b97c48', '#e0ab72'),
  gron: ramp('#143a30', '#2a6139', '#48904c', '#79bd61', '#b8e592'), hav: ramp('#122c49', '#1b3a5a', '#2c5a80', '#4f84aa', '#86b3cf'),
  natt: ramp('#070f19', '#0d1b2a', '#16293d', '#213a54', '#3a5672'), hud: ramp('#6f3b26', '#a8663c', '#d49463', '#f0bd8c', '#ffdcb4'),
  gra: ramp('#29313b', '#4b5663', '#7b8896', '#a9b4be', '#dce4e8'), sand: ramp('#7c6238', '#b08e54', '#d6b97c', '#ecd9a6', '#fbf0cf'),
  sno: ramp('#4a6485', '#86a5c4', '#bcd2e2', '#e6eff2', '#ffffff'), granit: ramp('#4a3a44', '#76606a', '#a78a8a', '#cdb0a6', '#ecd6c6'),
  ljung: ramp('#2d2b3a', '#4a4356', '#6d6072', '#8f8590', '#b9b2b4'), lila: ramp('#2a1a4a', '#4a2f7c', '#7650b4', '#a884e0', '#dcc4ff'),
  basalt: ramp('#0d0f1c', '#1a1e30', '#2c3148', '#454c68', '#6c7694'), kol: ramp('#05080e', '#0d141d', '#1a232e', '#2c3743', '#4c5a68'),
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const by = (x, y) => (BAYER[(x & 3) + (y & 3) * 4] + 0.5) / 16;
export const slump = (n) => { let x = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
export const bland = (a, b, u) => { let o = 0; for (const s of [16, 8, 0]) o |= Math.round(((a >> s) & 255) * (1 - u) + ((b >> s) & 255) * u) << s; return o; };
const ljushet = (c) => (((c >> 16) & 255) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11) / 255;
export const F = (c) => (typeof c === 'string' ? hex(c) : c);
// färglägen: 'sil' = skepp i mörkret, 'papper' = låst (sepia på sjökortet)
const LAGEN = { sil: ramp('#070f19', '#0f1e30', '#1a3049', '#294762', '#3d6080', '#557c9b'), papper: ramp('#7a6f50', '#8f845f', '#a89d77', '#bcb18a', '#cfc6a2', '#ddd5b8') };
const lage = (c, l) => { const k = LAGEN[l]; return k ? k[Math.min(k.length - 1, Math.floor(ljushet(c) * k.length))] : c; };

export class Bild {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Int32Array(w * h).fill(-1); }
  g(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? -1 : this.d[y * this.w + x]; }
  p(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = F(c); return this; }
  r(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, c); return this; }
  l(x0, y0, x1, y1, c, w = 1) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) this.r(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, w, c); return this; }
  // fylld månghörning; c = färg eller (x, y) => färg
  poly(pts, c) {
    const ys = pts.map((q) => q[1]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
    for (let y = y0; y <= y1; y++) {
      const xs = [], yy = y + 0.5;
      pts.forEach(([ax, ay], i) => { const [bx, bry] = pts[(i + 1) % pts.length]; if ((ay <= yy) !== (bry <= yy)) xs.push(ax + (yy - ay) / (bry - ay) * (bx - ax)); });
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) this.p(x, y, typeof c === 'function' ? c(x, y) : c);
    }
    return this;
  }
  // klot eller oval med ljus uppifrån vänster. o: { lo, hi: tonomfång, ras: raster mellan tonerna, mask(x, y) }
  ell(cx, cy, rx, ry, k, o = {}) {
    const lo = o.lo ?? 0, hi = o.hi ?? k.length - 1;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1 || (o.mask && !o.mask(x, y))) continue;
      const v = (-0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(1 - q)) * 0.6 + 0.4 + (o.ras ? (by(x, y) - 0.5) * o.ras : 0);
      this.p(x, y, k[Math.max(lo, Math.min(hi, lo + Math.floor(v * (hi - lo + 1))))]);
    }
    return this;
  }
  // stående cylinder (torn, tunna, skorsten): ljusast en tredjedel in från vänster
  cyl(x, y, w, h, k, o = {}) { for (let i = 0; i < w; i++) { const u = (i + 0.5) / w; for (let j = 0; j < h; j++) this.p(x + i, y + j, k[cylton(u, x + i, y + j, o.ras ?? 0)]); } return this; }
  // arm, stam eller ben: rundad stav mellan två punkter
  stav(x0, y0, r0, x1, y1, r1, k, o = {}) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) + 1; for (let i = 0; i <= n; i++) { const u = i / n, r = r0 + (r1 - r0) * u; this.ell(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, r, r, k, o); } return this; }
  // låda med ljus överkant och skugga till höger
  lada(x, y, w, h, k) { this.r(x, y, w, h, k[2]); this.r(x, y, w, 1, k[4]); this.r(x, y + 1, 1, h - 1, k[3]); this.r(x + w - 1, y + 1, 1, h - 1, k[1]); this.r(x, y + h - 1, w, 1, k[1]); return this; }
  // teckenrader för små detaljer: { tecken: färg }
  rad(x, y, rows, pal) { rows.forEach((r, j) => [...r].forEach((ch, i) => { if (pal[ch] != null) this.p(x + i, y + j, pal[ch]); })); return this; }
  // konturen: genomskinliga grannar till formen får en mörk ton av grannens färg
  kontur(styrka = 0.74, ner = true) {
    const ny = [], bas = 0x070d18;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.g(x, y) >= 0) continue;
      const n = [this.g(x - 1, y), this.g(x + 1, y), this.g(x, y - 1), ner ? this.g(x, y + 1) : -1].filter((c) => c >= 0);
      if (n.length) ny.push([y * this.w + x, bland(n.reduce((a, b) => (ljushet(a) < ljushet(b) ? a : b)), bas, styrka)]);
    }
    for (const [i, c] of ny) this.d[i] = c;
    return this;
  }
  lagg(b, x, y) { for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) { const c = b.d[j * b.w + i]; if (c >= 0) this.p(x + i, y + j, c); } return this; }
  // dubbel storlek med rundade hörn (Scale2x): konturen blir jämn i stället för trappig
  dubbel() {
    const u = new Bild(this.w * 2, this.h * 2);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const e = this.g(x, y), B = this.g(x, y - 1), D = this.g(x - 1, y), R = this.g(x + 1, y), N = this.g(x, y + 1), d = B !== N && D !== R;
      [[d && D === B ? D : e, 0, 0], [d && B === R ? R : e, 1, 0], [d && D === N ? D : e, 0, 1], [d && N === R ? R : e, 1, 1]].forEach(([c, i, j]) => { u.d[(y * 2 + j) * u.w + x * 2 + i] = c; });
    }
    return u;
  }
  duk(flip = false, l = null) {
    const k = document.createElement('canvas'); k.width = this.w; k.height = this.h;
    const g = k.getContext('2d'), im = g.createImageData(this.w, this.h);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      let c = this.d[y * this.w + x]; if (c < 0) continue; if (l) c = lage(c, l);
      const i = (y * this.w + (flip ? this.w - 1 - x : x)) * 4; im.data[i] = c >> 16; im.data[i + 1] = (c >> 8) & 255; im.data[i + 2] = c & 255; im.data[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    return k;
  }
}
export const cylton = (u, x, y, ras = 0) => { const v = u + (ras ? (by(x, y) - 0.5) * ras : 0); return v < 0.1 ? 3 : v < 0.4 ? 4 : v < 0.62 ? 3 : v < 0.82 ? 2 : 1; };
