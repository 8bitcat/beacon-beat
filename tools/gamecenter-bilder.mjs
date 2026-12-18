// Prestationsbilderna till Game Center (1024×1024 PNG, utan genomskinlighet): node tools/gamecenter-bilder.mjs
// Ritas med spelets egna figurer (js/sprites.js) i en rund mässingsplåt mot natthimmel, 128 punkter som skalas ×8
// utan utjämning → app/store/gamecenter/<namn>.png (namnet = id:t efter sista punkten, som asc-gamecenter.mjs vill ha).
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const UT = path.join(ROOT, 'app', 'store', 'gamecenter');
fs.mkdirSync(UT, { recursive: true });
const PORT = 9400 + Math.floor(Math.random() * 400);
const srv = await startServer(PORT);
const br = await chromium.launch();
const pg = await br.newPage();
await pg.goto(`http://127.0.0.1:${PORT}/?lang=en`);
await pg.waitForFunction(() => window.__bb?.ready, null, { timeout: 20000 });
// [namn, figurer: [typ, namn, x, y, skala] i 128-rutan, ringens färg]
const BILDER = {
  forsta_lat: [[['spr', 'fyren', 64, 62, 5]], '#ffd23f'],
  sillholmen: [[['spr', 'skepp', 64, 66, 5]], '#6fbf73'],
  dimskar: [[['spr', 'skepp', 64, 66, 5], ['dimma']], '#9fb3c8'],
  stormnatten: [[['icon', 'daily', 64, 64, 5]], '#8c7ae6'],
  valfjarden: [[['norrsken'], ['spr', 'd_val', 64, 70, 5]], '#4dd6c4'],
  tre_stjarnor: [[['icon', 'star', 36, 70, 3], ['icon', 'star', 64, 52, 3.5], ['icon', 'star', 92, 70, 3]], '#ffd23f'],
  lampglas: [[['glas']], '#e84393'],
  djur: [[['spr', 'd_mas', 40, 50, 3], ['spr', 'd_katt', 88, 50, 3], ['spr', 'd_lunne', 40, 88, 3], ['spr', 'd_sal', 88, 88, 3]], '#fdcb6e'],
  svit7: [[['icon', 'flame', 64, 64, 5]], '#ff7f50'],
  hamnen: [[['icon', 'harbor', 64, 64, 5]], '#e17055'],
  krona: [[['fn', 'crown', 64, 63, 7]], '#ffd23f'],
  guldlampa: [[['fn', 'goldLamp', 64, 63, 7]], '#f5c542'],
};
const BARA = process.argv.slice(2); // namn att rita, tomt = alla
for (const [namn, [figurer, ring]] of Object.entries(BILDER).filter(([n]) => !BARA.length || BARA.includes(n))) {
  const data = await pg.evaluate(async ([figurer, ring]) => {
    const g = await import('./js/gfx.js');
    const c0 = document.createElement('canvas'); c0.width = c0.height = 128;
    const c = c0.getContext('2d'); c.imageSmoothingEnabled = false;
    // natthimmel med stjärnor, mässingsring och mörk plåt
    c.fillStyle = '#0b1726'; c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 40; i++) { c.fillStyle = i % 3 ? '#3d5a80' : '#e0e6f0'; c.fillRect((i * 37) % 128, (i * 59) % 128, 1, 1); }
    const disc = (r, col) => { c.fillStyle = col; for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); c.fillRect(64 - w, 64 + y, w * 2, 1); } };
    disc(60, '#3b2a12'); disc(58, ring); disc(53, '#7a5a1e'); disc(51, '#14283d'); disc(49, '#1b3550');
    for (const [typ, n, x, y, s] of figurer) {
      if (typ === 'spr' || typ === 'icon') {
        const k = g.sprite(typ === 'icon' ? 'i_' + n : n);
        if (k) c.drawImage(k, Math.round(x - k.width * s / 2), Math.round(y - k.height * s / 2), k.width * s, k.height * s);
      } else if (typ === 'fn') {
        // medaljerna ritas med samma funktion som på sjökortet (js/screens.js), i en liten ruta som förstoras
        const sc = await import('./js/screens.js'), k = document.createElement('canvas'); k.width = k.height = 24;
        const kc = k.getContext('2d'); sc[n](kc, 7, 8);
        c.drawImage(k, Math.round(x - 12 * s), Math.round(y - 12 * s), 24 * s, 24 * s);
      } else if (typ === 'norrsken') {
        for (let xx = 18; xx < 110; xx += 2) { const yy = 34 + Math.sin(xx * 0.08) * 7; c.fillStyle = `hsla(${130 + Math.sin(xx * 0.05) * 50},85%,60%,0.75)`; c.fillRect(xx, yy, 2, 9); }
      } else if (typ === 'dimma') {
        c.fillStyle = 'rgba(200,215,230,0.35)'; for (let i = 0; i < 6; i++) c.fillRect(20 + (i * 13) % 40, 78 + i * 4, 60, 3);
      } else if (typ === 'glas') {
        const cols = ['#ffd23f', '#ff4d6d', '#4cd964', '#4aa3ff', '#b57bff', '#f5f0e6'];
        cols.forEach((col, i) => { const a = i / 6 * Math.PI * 2 - Math.PI / 2, gx = 64 + Math.cos(a) * 28, gy = 64 + Math.sin(a) * 28;
          c.fillStyle = '#0b1726'; c.beginPath(); c.arc(gx, gy, 12, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(gx, gy, 10, 0, 7); c.fill();
          c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(gx - 5, gy - 5, 4, 3); });
        const k = g.sprite('i_lamp'); if (k) c.drawImage(k, 64 - k.width, 64 - k.height, k.width * 2, k.height * 2);
      }
    }
    const big = document.createElement('canvas'); big.width = big.height = 1024;
    const b = big.getContext('2d'); b.imageSmoothingEnabled = false; b.drawImage(c0, 0, 0, 1024, 1024);
    return big.toDataURL('image/png');   // RGBA → RGB görs efteråt (python PIL), Apple vill inte ha genomskinlighet
  }, [figurer, ring]);
  fs.writeFileSync(path.join(UT, namn + '.png'), Buffer.from(data.split(',')[1], 'base64'));
  console.log('✓', namn);
}
await br.close(); srv.close();
