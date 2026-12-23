// Beacon Beats eget pixeltypsnitt: versalhöjd 7 px, underhäng 2 px, varierande bredd. Ritat för hand (rader med # och .).
// Varje färg får en egen atlas (en liten canvas med alla tecken), så att text ritas med drawImage per tecken.
const G = {
  A: '.##./#..#/#..#/####/#..#/#..#/#..#', B: '###./#..#/#..#/###./#..#/#..#/###.', C: '.###/#.../#.../#.../#.../#.../.###',
  D: '###./#..#/#..#/#..#/#..#/#..#/###.', E: '####/#.../#.../###./#.../#.../####', F: '####/#.../#.../###./#.../#.../#...',
  G: '.###/#.../#.../#.##/#..#/#..#/.###', H: '#..#/#..#/#..#/####/#..#/#..#/#..#', I: '###/.#./.#./.#./.#./.#./###',
  J: '..##/...#/...#/...#/...#/#..#/.##.', K: '#..#/#.#./##../##../#.#./#..#/#..#', L: '#.../#.../#.../#.../#.../#.../####',
  M: '#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#', N: '#..#/##.#/##.#/#.##/#.##/#..#/#..#', O: '.##./#..#/#..#/#..#/#..#/#..#/.##.',
  P: '###./#..#/#..#/###./#.../#.../#...', Q: '.##./#..#/#..#/#..#/#..#/#.#./.#.#', R: '###./#..#/#..#/###./#.#./#..#/#..#',
  S: '.###/#.../#.../.##./...#/...#/###.', T: '#####/..#../..#../..#../..#../..#../..#..', U: '#..#/#..#/#..#/#..#/#..#/#..#/.##.',
  V: '#...#/#...#/#...#/#...#/.#.#./.#.#./..#..', W: '#...#/#...#/#...#/#.#.#/#.#.#/##.##/#...#',
  X: '#...#/#...#/.#.#./..#../.#.#./#...#/#...#', Y: '#...#/#...#/.#.#./..#../..#../..#../..#..', Z: '####/...#/..#./.#../#.../#.../####',
  a: '..../..../.##./...#/.###/#..#/.###', b: '#.../#.../###./#..#/#..#/#..#/###.', c: '.../.../.##/#../#../#../.##',
  d: '...#/...#/.###/#..#/#..#/#..#/.###', e: '..../..../.##./#..#/####/#.../.###', f: '.##/#../###/#../#../#../#..',
  g: '..../..../.###/#..#/#..#/#..#/.###/...#/.##.', h: '#.../#.../###./#..#/#..#/#..#/#..#', i: '#/./#/#/#/#/#',
  j: '.#/../.#/.#/.#/.#/.#/.#/#.', k: '#.../#.../#..#/#.#./##../#.#./#..#', l: '#/#/#/#/#/#/#',
  m: '...../...../##.#./#.#.#/#.#.#/#.#.#/#.#.#', n: '..../..../###./#..#/#..#/#..#/#..#', o: '..../..../.##./#..#/#..#/#..#/.##.',
  p: '..../..../###./#..#/#..#/#..#/###./#.../#...', q: '..../..../.###/#..#/#..#/#..#/.###/...#/...#', r: '.../.../#.#/##./#../#../#..',
  s: '..../..../.###/#.../.##./...#/###.', t: '#../#../###/#../#../#../.##', u: '..../..../#..#/#..#/#..#/#..#/.###',
  v: '...../...../#...#/#...#/.#.#./.#.#./..#..', w: '...../...../#...#/#.#.#/#.#.#/#.#.#/.#.#.', x: '..../..../#..#/#..#/.##./#..#/#..#',
  y: '..../..../#..#/#..#/#..#/#..#/.###/...#/.##.', z: '..../..../####/..#./.#../#.../####',
  0: '.##./#..#/#.##/##.#/#..#/#..#/.##.', 1: '.#./##./.#./.#./.#./.#./###', 2: '.##./#..#/...#/..#./.#../#.../####',
  3: '###./...#/...#/.##./...#/...#/###.', 4: '#..#/#..#/#..#/####/...#/...#/...#', 5: '####/#.../###./...#/...#/#..#/.##.',
  6: '.##./#.../#.../###./#..#/#..#/.##.', 7: '####/...#/..#./..#./.#../.#../.#..', 8: '.##./#..#/#..#/.##./#..#/#..#/.##.',
  9: '.##./#..#/#..#/.###/...#/...#/.##.',
  '.': './././././#/#', ',': '../../../../../.#/.#/#.', '!': '#/#/#/#/#/./#', '?': '.##./#..#/...#/..#./.#../..../.#..',
  ':': './././#/./#/.', ';': '../../../.#/../.#/.#/#.', "'": '#/#/././././.', '’': '.#/.#/#./../../../..', '‘': '#./#./.#/../../../..',
  '"': '#.#/#.#/.../.../.../.../...', '“': '.#.#/#.#./..../..../..../..../....', '”': '#.#./.#.#/..../..../..../..../....',
  '-': '.../.../.../###/.../.../...', '–': '..../..../..../####/..../..../....', '—': '....../....../....../######/....../....../......',
  '(': '.#/#./#./#./#./#./.#', ')': '#./.#/.#/.#/.#/.#/#.', '/': '...#/...#/..#./..#./.#../#.../#...', '+': '.../.../.#./###/.#./.../...',
  '=': '.../.../###/.../###/.../...', '%': '#..#/#..#/..#./..#./.#../#..#/#..#', '&': '.#../#.#./#.#./.#../#.#.#/#..#./.##.#',
  '#': '.#.#./.#.#./#####/.#.#./#####/.#.#./.#.#.', '*': '.../#.#/.#./#.#/.../.../...', '«': '..../..../.#.#/#.#./.#.#/..../....',
  '»': '..../..../#.#./.#.#/#.#./..../....', '…': '...../...../...../...../...../...../#.#.#', '<': '..#/.#./#../#../.#./..#/...',
  '>': '#../.#./..#/..#/.#./#../...', '_': '..../..../..../..../..../..../####', '×': '.../.../#.#/.#./#.#/.../...', '·': './././#/././.',
  '°': '.#./#.#/.#./.../.../.../...', '[': '##/#./#./#./#./#./##', ']': '##/.#/.#/.#/.#/.#/##', '@': '.###./#...#/#.###/#.#.#/#.###/#..../.###.',
  'å': '.##./..../.##./...#/.###/#..#/.###', 'ä': '#..#/..../.##./...#/.###/#..#/.###', 'ö': '#..#/..../.##./#..#/#..#/#..#/.##.',
  'Å': '.##./#..#/.##./#..#/####/#..#/#..#', 'Ä': '#..#/.##./#..#/#..#/####/#..#/#..#', 'Ö': '#..#/.##./#..#/#..#/#..#/#..#/.##.',
  'é': '..#./.#../.##./#..#/####/#.../.###', 'É': '..#./.#../####/#.../###./#.../####', 'ü': '#..#/..../#..#/#..#/#..#/#..#/.###',
  '$': '.#./.###/#.#./.##./.#.#/###./.#.', '€': '..##/.#../###./.#../###./.#../..##', '£': '..##/.#../.#../###./.#../.#../####', '¥': '#...#/.#.#./..#../.###./..#../.###./..#..',
  '₹': '####/...#/####/..#./###./..#./...#', '₩': '#...#/#...#/#####/#.#.#/#####/.#.#./.#.#.', '₽': '###./#..#/#..#/###./#.../###./#...', '₺': '.#../.#.#/.##./##../.##./.#.#/.##.',
  '₫': '...#/..###/.###/#..#/#..#/.###/..../####', '₪': '###..#/#..#.#/#.#..#/#.#..#/#.#..#/#.#..#/#..###', '₱': '###./#..#/####/#..#/####/#.../#...', '฿': '.#../###./#.##/###./#.##/###./.#..',
  'ł': '.#./.#./.##/##./.#./.#./.##', 'č': '#.#/.#./.##/#../#../#../.##', 'ñ': '.##./#.../###./#..#/#..#/#..#/#..#', 'ç': '.../.../.##/#../#../#../.##/.#./#..',
  // egna symboler: ★ stjärna, ☆ tom stjärna, ♥, ♪, → pil, ✓, ✗, ● punkt
  '★': '...#.../...#.../.#####./..###../..###../.#...#./.......', '☆': '...#.../..#.#../##...##/.#...#./.#.#.#./.##.##./.......',
  '♥': '.#.#./#####/#####/.###./..#../...../.....', '♪': '..##/..#./..#./..#./###./###./....', '→': '...../..#../...#./#####/...#./..#../.....',
  '✓': '...../....#/...#./#.#../.#.../...../.....', '✗': '...../#...#/.#.#./..#../.#.#./#...#/.....', '●': '..../.##./####/####/.##./..../....',
};
// Tecken som inte decomponeras (NFD) ritas för hand.
Object.assign(G, {
  'ß': '.##./#..#/#.#./#..#/#..#/#..#/#.#.', 'æ': '...../...../.###./...##/.####/#..#./.####', 'Æ': '.####/#.#../#.#../#####/#.#../#.#../#.###',
  'ø': '..../...#/.##./#.##/##.#/#..#/.##.', 'Ø': '.###/#..#/#.##/##.#/#..#/#..#/###.', 'œ': '...../...../.#.#./#.#.#/#.###/#.#../.#.##',
  'Œ': '.####/#.#../#.#../#.###/#.#../#.#../.####', 'ı': './././#/#/#/#/#', 'Ł': '.#.../.#.../.##../##.../.#.../.#.../.####',
  'đ': '...#./..###/.###./#..#./#..#./#..#./.###.', 'Đ': '.###./.#..#/.#..#/####.#/.#..#/.#..#/.###.',
  '¿': '..#./..../.#../#.../#..#/.##./....', '¡': '#/./#/#/#/#/#', '„': '..../..../..../..../..../.#.#/#.#.',
});
// Accenter byggs av grundbokstaven + ett märke (Unicode NFD): ovanför (2 rader), under (rad 7–8) och vietnamesiskans horn.
const OVER = { '́': '.#/#.', '̀': '#./.#', '̂': '.#./#.#', '̌': '#.#/.#.', '̃': '.#.#/#.#.', '̆': '#..#/.##.',
  '̇': '#', '̊': '.#./#.#', '̉': '##/.#', '̈': ':', '̋': '.#.#/#.#.' };
const UNDER = { '̧': 1, '̨': 1, '̣': 1 };
function compose(ch) {
  const d = ch.normalize('NFD'), marks = [...d.slice(1)];
  let base = d[0];
  if (!marks.length || !G[base]) return null;
  if (marks.some((m) => !OVER[m] && !UNDER[m] && m !== '̛')) return null;
  const over = marks.filter((m) => OVER[m]);
  if (over.length && (base === 'i' || base === 'j')) base = base === 'i' ? 'ı' : 'ȷ';
  const src = (G[base] || (base === 'ȷ' ? '.#/../../.#/.#/.#/.#/.#/#.' : '')).split('/');
  let w = Math.max(...src.map((r) => r.length));
  const grid = Array.from({ length: 9 }, (_, y) => [...(src[y] || '').padEnd(w, '.')]);
  const cap = base === base.toUpperCase() && base !== 'ı' && base !== 'ȷ';
  let top = cap ? 0 : grid.findIndex((r) => r.includes('#'));
  if (base === 'ı' || base === 'ȷ') top = 2;
  const up = cap && over.length ? 2 : 0;
  if (over.length && top - 2 + up < 0) return null; // ď, ĥ m.fl.: inget av våra språk
  const rows = [...Array.from({ length: up }, () => Array(w).fill('.')), ...grid];
  const set = (x, y, on = true) => { const yy = y + up; while (rows[yy].length <= x) rows.forEach((r) => r.push('.')); if (on) rows[yy][x] = '#'; };
  // horn: en prick uppe till höger
  if (marks.includes('̛')) { set(w, top); set(w, top + 1); }
  let mx = null;
  for (const m of over) {
    let mk = OVER[m].split('/');
    if (m === '̈') mk = ['.'.repeat(w), '#' + '.'.repeat(Math.max(0, w - 2)) + '#'];
    const mw = Math.max(...mk.map((r) => r.length)), mh = mk.length;
    const x0 = mx == null ? Math.max(0, Math.floor((w - mw) / 2)) : mx;
    mk.forEach((r, i) => { for (let x = 0; x < r.length; x++) if (r[x] === '#') set(x0 + x, top - mh + i); });
    mx = x0 + mw + 1; // ett andra märke (vietnamesiska ấ) läggs till höger om det första
  }
  for (const m of marks.filter((mm) => UNDER[mm])) {
    const c = Math.floor((w - 1) / 2);
    if (m === '̧') { set(c, 7); set(c - 1 < 0 ? 0 : c - 1, 8); }
    if (m === '̨') { set(w - 2, 7); set(w - 1, 8); }
    if (m === '̣') set(c, 8);
  }
  return { rows: rows.map((r) => r.join('')), up };
}
const TOP = 2, ROWS = 9 + TOP; // två tomma rader överst i atlasen för accenter på versaler
const glyphs = {};
let atlasW = 0;
const addGlyph = (ch, rows, up = 0) => { const w = Math.max(...rows.map((r) => r.length)); glyphs[ch] = { w, rows, up, x: atlasW }; atlasW += w + 1; };
for (const [ch, def] of Object.entries(G)) addGlyph(ch, def.split('/'));
// latinska bokstäver med accenter för de 15 språken (Latin-1, Latin Extended-A/B och vietnamesiskans block)
for (const [a, b] of [[0xC0, 0x24F], [0x1EA0, 0x1EF9]]) for (let cp = a; cp <= b; cp++) {
  const ch = String.fromCodePoint(cp);
  if (glyphs[ch]) continue;
  const g = compose(ch);
  if (g) addGlyph(ch, g.rows, g.up);
}
const SPACE = 3;
const atlases = new Map();
// stora tecken: hörnen rundas med Scale2x/Scale3x, så att bildpunkten är lika stor som i resten av spelet
function skala(rows, n) {
  const p = (x, y) => rows[y]?.[x] === '#', H = rows.length, W = Math.max(...rows.map((r) => r.length)), ut = Array.from({ length: H * n }, () => Array(W * n).fill(false));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const e = p(x, y), B = p(x, y - 1), D = p(x - 1, y), R = p(x + 1, y), N = p(x, y + 1), dif = B !== N && D !== R;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      let v = e;
      if (dif) { if (i === 0 && j === 0 && D === B) v = D; else if (i === n - 1 && j === 0 && B === R) v = R; else if (i === 0 && j === n - 1 && D === N) v = D; else if (i === n - 1 && j === n - 1 && N === R) v = R; }
      ut[y * n + j][x * n + i] = v;
    }
  }
  return ut;
}
function atlas(color, n = 1) {
  const key = color + '|' + n;
  let a = atlases.get(key);
  if (a) return a;
  a = document.createElement('canvas'); a.width = atlasW * n; a.height = ROWS * n;
  const c = a.getContext('2d'); c.fillStyle = color;
  for (const g of Object.values(glyphs)) {
    if (n === 1) g.rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '#') c.fillRect(g.x + x, TOP - g.up + y, 1, 1); });
    else skala(g.rows, n).forEach((r, y) => r.forEach((v, x) => { if (v) c.fillRect(g.x * n + x, (TOP - g.up) * n + y, 1, 1); }));
  }
  atlases.set(key, a);
  return a;
}
// Arabiska (högerifrån, sammanbundna tecken) ritas med systemets typsnitt och görs om till hela pixlar (1 bit), så att den
// passar ihop med pixeltypsnittet. Webbläsaren sköter formerna och läsriktningen.
const AR = /[֐-ࣿיִ-﷿ﹰ-﻿]/;
const AR_FONT = '10px "Geeza Pro", "Noto Sans Arabic", "Noto Naskh Arabic", Tahoma, sans-serif';
const arCache = new Map();
let arCtx = null;
function arW(s) {
  arCtx = arCtx || document.createElement('canvas').getContext('2d');
  arCtx.font = AR_FONT;
  return Math.ceil(arCtx.measureText(s).width);
}
function arBitmap(s, color) {
  const key = color + '\u0000' + s;
  let b = arCache.get(key);
  if (b) return b;
  const w = Math.max(1, arW(s)), cv = document.createElement('canvas'); cv.width = w; cv.height = ROWS;
  const c = cv.getContext('2d');
  c.font = AR_FONT; c.direction = 'rtl'; c.textAlign = 'right'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff';
  c.fillText(s, w, TOP + 7);
  const img = c.getImageData(0, 0, w, ROWS), out = c.createImageData(w, ROWS);
  const m = /^#([0-9a-f]{6})$/i.exec(color), rgb = m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) : [233, 220, 192];
  for (let i = 0; i < img.data.length; i += 4) if (img.data[i + 3] > 140) { out.data[i] = rgb[0]; out.data[i + 1] = rgb[1]; out.data[i + 2] = rgb[2]; out.data[i + 3] = 255; }
  c.clearRect(0, 0, w, ROWS); c.putImageData(out, 0, 0);
  if (!m) { c.globalCompositeOperation = 'source-in'; c.fillStyle = color; c.fillRect(0, 0, w, ROWS); }
  b = { cv, w };
  if (arCache.size > 600) arCache.clear();
  arCache.set(key, b);
  return b;
}
export const LINE = 11;
const KONT1 = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]], KONT2 = [...KONT1, [-2, 0], [2, 0], [0, -2], [0, 2], [-2, 1], [2, 1], [-1, 2], [1, 2], [0, 3], [-1, 3], [1, 3]];
// finns alla tecken i typsnittet? (priser från App Store kan ha valutatecken vi inte ritat)
export const known = (s) => [...String(s)].every((ch) => ch === ' ' || glyphs[ch]);
export function textW(s, scale = 1) {
  s = String(s);
  if (AR.test(s)) return arW(s) * scale;
  let w = 0;
  for (const ch of s) w += (ch === ' ' ? SPACE : (glyphs[ch] || glyphs['?']).w + 1);
  return Math.max(0, w - 1) * scale;
}
function raw(c, s, x, y, color, scale) {
  s = String(s);
  if (AR.test(s)) { const b = arBitmap(s, color); c.drawImage(b.cv, 0, 0, b.w, ROWS, x, y - TOP * scale, b.w * scale, ROWS * scale); return; }
  const n = Number.isInteger(scale) ? scale : 1, a = atlas(color, n);
  for (const ch of s) {
    if (ch === ' ') { x += SPACE * scale; continue; }
    const g = glyphs[ch] || glyphs['?'];
    c.drawImage(a, g.x * n, 0, g.w * n, ROWS * n, x, y - TOP * scale, g.w * scale, ROWS * scale);
    x += (g.w + 1) * scale;
  }
}
// o: { color, scale, align: 'l'|'c'|'r', shadow: färg, outline: färg }
export function text(c, s, x, y, o = {}) {
  const scale = o.scale || 1, color = o.color || '#e9dcc0';
  s = String(s);
  if (o.align === 'c') x -= Math.round(textW(s, scale) / 2); else if (o.align === 'r') x -= textW(s, scale);
  x = Math.round(x); y = Math.round(y);
  // arabiskan blir en klump med åtta konturer: bara skugga och kontur åt höger/nedåt
  if (o.outline && AR.test(s)) { raw(c, s, x + scale, y + scale, o.outline, scale); raw(c, s, x, y + scale, o.outline, scale); }
  else if (o.outline) for (const [dx, dy] of scale > 1 ? KONT2 : KONT1) raw(c, s, x + dx, y + dy, o.outline, scale);
  if (o.shadow) raw(c, s, x, y + scale, o.shadow, scale);
  raw(c, s, x, y, color, scale);
}
export function wrap(s, maxW, scale = 1) {
  const out = [];
  for (const para of String(s).split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const test = line ? line + ' ' + word : word;
      if (textW(test, scale) <= maxW || !line) line = test; else { out.push(line); line = word; }
    }
    out.push(line);
  }
  return out;
}
// ritar radbruten text; n = högst så många tecken (skrivmaskinseffekt). → antal rader
export function para(c, s, x, y, maxW, o = {}) {
  const lines = wrap(s, maxW, o.scale || 1), lh = (o.lh || LINE) * (o.scale || 1);
  let left = o.n == null ? Infinity : o.n;
  lines.forEach((ln, i) => {
    if (left <= 0) return;
    const shown = left >= ln.length ? ln : ln.slice(0, left);
    left -= ln.length + 1;
    text(c, shown, o.align === 'c' ? x + maxW / 2 : x, y + i * lh, o);
  });
  return lines.length;
}
// får texten plats på maxW? Annars kortas den med … och noteras i window.__trangt (tools/sprakkoll.mjs läser listan),
// så att översättningen kan göras kortare. Ett skyddsnät: texten ska inte rinna ut över knappen på något språk.
export function fit(s, maxW, scale = 1) {
  s = String(s);
  if (textW(s, scale) <= maxW) return s;
  try { (window.__trangt ||= new Set()).add(s); } catch { /* ok */ }
  if (AR.test(s)) return s;
  let t = s;
  while (t.length > 2 && textW(t + '…', scale) > maxW) t = t.slice(0, -1);
  return t.trimEnd() + '…';
}
