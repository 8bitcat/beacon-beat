// Tonkollen (15 dec, Carl: «allting går i beats»): exporterar spelets notbanor för alla banlåtar och svårigheter
// 1–5 till ut/tonkoll.json. Sedan mäter ai-ljud/bb_tonkoll.py varje ton mot anslagen i ljudfilen.
//   node tools/tonkoll.mjs && venv-ace/Scripts/python.exe ../ai-ljud/bb_tonkoll.py ut/tonkoll.json
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const PORT = 9887 + Math.floor(Math.random() * 500);
const srv = await startServer(PORT);
const br = await chromium.launch();
const pg = await br.newPage();
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv`);
await pg.waitForFunction(() => window.__bb?.ready, null, { timeout: 20000 });
const ut = await pg.evaluate(async () => {
  const { buildChart } = await import('./js/rytm.js');
  const res = {};
  for (const s of window.__bb.SONGS) {
    const map = await (await fetch(`data/kartor/${s.id}.json`)).json();
    res[s.id] = {};
    for (let d = 1; d <= 5; d++) res[s.id][d] = buildChart(s, map, { diff: d, seed: 7 }).map((n) => [n.t, n.type, n.end || 0]);
  }
  return res;
});
fs.mkdirSync('ut', { recursive: true });
fs.writeFileSync('ut/tonkoll.json', JSON.stringify(ut));
console.log(`✓ ${Object.keys(ut).length} låtar → ut/tonkoll.json`);
await br.close(); srv.close?.(); process.exit(0);
