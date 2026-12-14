// Bilderna till App Store-händelsen Norrskensveckan: node tools/event-bilder.mjs
// → app/store/event/norrsken26/kort.jpg (1920×1080, eventkortet) och sida.jpg (1080×1920, detaljsidan).
// Ritas med spelets figurer i pixelupplösning (240×135 och 135×240) och skalas ×8 utan utjämning.
// Ingen text i bilden: Apple lägger händelsens namn och korttext ovanpå.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const UT = path.join(ROOT, 'app', 'store', 'event', 'norrsken26');
fs.mkdirSync(UT, { recursive: true });
const PORT = 9500 + Math.floor(Math.random() * 400);
const srv = await startServer(PORT);
const br = await chromium.launch();
const pg = await br.newPage();
await pg.goto(`http://127.0.0.1:${PORT}/?lang=en`);
await pg.waitForFunction(() => window.__bb?.ready, null, { timeout: 20000 });
for (const [fil, w, h] of [['kort.jpg', 240, 135], ['sida.jpg', 135, 240]]) {
  const data = await pg.evaluate(async ([w, h]) => {
    const g = await import('./js/gfx.js');
    const c0 = document.createElement('canvas'); c0.width = w; c0.height = h;
    const c = c0.getContext('2d'); c.imageSmoothingEnabled = false;
    const hav = Math.round(h * (w > h ? 0.66 : 0.62));
    // natthimmel i band (pixelstil), stjärnor
    const himmel = ['#050b16', '#081224', '#0b1a30', '#0f2340', '#132b4c'];
    for (let y = 0; y < hav; y++) { c.fillStyle = himmel[Math.min(himmel.length - 1, Math.floor(y / hav * himmel.length))]; c.fillRect(0, y, w, 1); }
    const rnd = (i) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
    for (let i = 0; i < w * h / 90; i++) { const x = Math.floor(rnd(i) * w), y = Math.floor(rnd(i + 999) * hav); c.fillStyle = i % 4 ? '#5a7bb0' : '#f2f6ff'; c.fillRect(x, y, 1, 1); }
    // norrskenet: tre vågiga band i grönt till lila
    for (const [y0, amp, hue, tj] of [[0.16, 6, 140, 10], [0.26, 8, 170, 8], [0.36, 5, 290, 5]]) {
      for (let x = 0; x < w; x++) {
        const y = Math.round(h * y0 + Math.sin(x * 0.045 + hue) * amp + Math.sin(x * 0.11) * 2);
        for (let k = 0; k < tj; k++) { c.fillStyle = `hsla(${hue + Math.sin(x * 0.03) * 25},85%,${55 + k * 2}%,${0.55 * (1 - k / tj)})`; c.fillRect(x, y + k, 1, 1); }
      }
    }
    // fjällen i fjärran med snö
    for (let x = 0; x < w; x++) {
      const t = hav - 6 - Math.abs(Math.sin(x * 0.035) * 14) - Math.abs(Math.sin(x * 0.09 + 1) * 6);
      c.fillStyle = '#1b2c44'; c.fillRect(x, t, 1, hav - t);
      c.fillStyle = '#c9d6e8'; c.fillRect(x, t, 1, Math.max(1, Math.round((hav - t) * 0.18)));
    }
    // havet: mörka band med vita vågkammar och norrskenets spegling
    const havf = ['#0d2238', '#0f2a45', '#123252', '#16395c'];
    for (let y = hav; y < h; y++) { c.fillStyle = havf[Math.min(havf.length - 1, Math.floor((y - hav) / (h - hav) * havf.length))]; c.fillRect(0, y, w, 1); }
    for (let i = 0; i < w / 3; i++) { const x = (i * 41) % w, y = hav + 3 + (i * 29) % (h - hav - 4); c.fillStyle = i % 5 ? '#2c5378' : '#e8f0fa'; c.fillRect(x, y, 3 + (i % 3), 1); }
    for (let y = hav + 2; y < h; y += 3) { c.fillStyle = `hsla(150,80%,60%,${0.18 * (1 - (y - hav) / (h - hav))})`; c.fillRect(w * 0.18, y, w * 0.5, 1); }
    // fyren på en klippa till vänster/nedre, ljuskäglan över fjorden, valen och isflak
    const lx = Math.round(w * (w > h ? 0.22 : 0.3)), ly = hav + Math.round((h - hav) * 0.35);
    c.fillStyle = '#26303c'; c.beginPath(); c.ellipse(lx, ly + 4, 16, 6, 0, 0, 7); c.fill(); c.fillStyle = '#3e4a57'; c.beginPath(); c.ellipse(lx - 2, ly + 2, 12, 4, 0, 0, 7); c.fill();
    const f = g.sprite('fyren'); const fs = 2;
    if (f) { c.drawImage(f, lx - f.width * fs / 2, ly - f.height * fs + 2, f.width * fs, f.height * fs); }
    const lampY = ly - (f ? f.height * fs : 30) + 6;
    g.beam(c, lx, lampY, w * 0.92, hav + 8, 28, 1.1, '#fff3b0');
    g.glow(c, lx, lampY, 18, '#ffd23f', 1.4);
    const v = g.sprite('d_val'); if (v) { const s = 3; c.drawImage(v, Math.round(w * 0.62 - v.width * s / 2), Math.min(h - v.height * s - 3, Math.round(hav + (h - hav) * 0.4)), v.width * s, v.height * s); }
    for (const [x, y, bw] of [[0.5, 0.15, 10], [0.84, 0.3, 7], [0.58, 0.75, 8]]) { c.fillStyle = '#dfe9f5'; c.fillRect(Math.round(w * x), Math.round(hav + (h - hav) * y), bw, 2); c.fillStyle = '#9fb4cc'; c.fillRect(Math.round(w * x), Math.round(hav + (h - hav) * y) + 2, bw, 1); }
    const sk = g.sprite('skepp'); if (sk) c.drawImage(sk, Math.round(w * 0.86 - sk.width), hav + 2, sk.width * 2, sk.height * 2);
    const big = document.createElement('canvas'); big.width = w * 8; big.height = h * 8;
    const b = big.getContext('2d'); b.imageSmoothingEnabled = false; b.drawImage(c0, 0, 0, w * 8, h * 8);
    return big.toDataURL('image/jpeg', 0.92);
  }, [w, h]);
  fs.writeFileSync(path.join(UT, fil), Buffer.from(data.split(',')[1], 'base64'));
  console.log('✓', path.relative(ROOT, path.join(UT, fil)));
}
await br.close(); srv.close();
