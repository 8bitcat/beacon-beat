// Spelprov med riktiga drag: spelar en hel match (eller dagens is) med musen, gnuggar för att svepa och tar
// skärmbilder i shots/spel-*.png. Skriver ut omgångarnas poäng och alla konsolfel.
//   node tools/spelprov.mjs [match|daily] [lang]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'fs';
const mode = process.argv[2] || 'match', lang = process.argv[3] || 'sv';
const srv = await startServer(8991);
fs.mkdirSync('shots', { recursive: true });
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, hasTouch: true });
const fel = [];
pg.on('pageerror', (e) => fel.push('pageerror: ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 4).join(' | ')));
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) fel.push('console: ' + m.text()); });
await pg.route('**/beaconbeat.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"kod":"482915","vanner":[]}' }));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.goto(`http://127.0.0.1:8991/?lang=${lang}&fart=4`);
await pg.waitForTimeout(800);
if (mode === 'daily') { await pg.evaluate(() => { window.__bb.G.modal = null; window.__bb.playDaily(); }); }
const st = () => pg.evaluate(() => { const m = window.__bb.currentMatch(); return { screen: window.__bb.G.screen, modal: window.__bb.G.modal, phase: m?.phase, turn: m?.turn, end: m?.end, score: m?.score, thrown: m?.thrown, ends: m?.ends }; });
let n = 0, shots = 0, t0 = Date.now();
while (Date.now() - t0 < 240000) {
  const s = await st();
  if (s.screen !== 'match' || s.phase === 'over') break;
  if (s.phase === 'aim') {
    // dra nedåt: lite variation i kraft och riktning
    const dy = 40 + (n % 3) * 6, dx = ((n * 7) % 5 - 2) * 3;
    await pg.mouse.move(196, 400); await pg.mouse.down();
    await pg.mouse.move(196 + dx, 400 + dy, { steps: 8 });
    if (shots < 1) { await pg.screenshot({ path: `shots/spel-01-sikte.png` }); shots++; }
    await pg.mouse.up();
    n++;
    // gnugga för att svepa varannan gång
    if (n % 2) { for (let k = 0; k < 14; k++) { await pg.mouse.move(150, 500); await pg.mouse.down(); await pg.mouse.move(250, 520, { steps: 3 }); await pg.mouse.move(150, 500, { steps: 3 }); await pg.mouse.up(); } if (shots < 2) { await pg.screenshot({ path: `shots/spel-02-svep.png` }); shots++; } }
  }
  if (s.phase === 'endScore' && shots < 3) { await pg.screenshot({ path: `shots/spel-03-omgang.png` }); shots++; }
  await pg.waitForTimeout(150);
}
await pg.waitForTimeout(1500);
const s = await st();
console.log(JSON.stringify(s));
await pg.screenshot({ path: `shots/spel-04-slut-${mode}.png` });
fs.writeFileSync('shots/spel-fel.txt', fel.join('\n'));
console.log(fel.length ? fel.join('\n') : 'inga fel', 'kast', n, 'sek', Math.round((Date.now() - t0) / 1000));
await b.close(); srv.close();
