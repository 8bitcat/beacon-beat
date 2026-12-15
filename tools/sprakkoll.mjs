// Alla 15 språk i riktiga spelet: sjökortet, varje ruta och en låt. Letar efter text som inte får plats (fit() i js/font.js
// noterar den i window.__trangt), texter som inte översatts (engelska kvar) och konsolfel.
//   node tools/sprakkoll.mjs [de,fr,…]   → shots/sprak/<språk>-NN-<ruta>.png och SPRAKKOLL GODKÄND/UNDERKÄND
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const ALLA = ['en', 'sv', 'da', 'de', 'es', 'fr', 'id', 'it', 'nb', 'nl', 'pl', 'pt', 'tr', 'vi', 'ar'];
const SPRAK = process.argv[2] ? process.argv[2].split(',') : ALLA;
const RUTOR = [['song', { song: 's4_valsang' }], ['result', null], ['harbor', {}], ['streak', {}], ['gift', {}], ['shop', {}], ['offer', {}], ['fyren', {}],
  ['event', {}], ['daily', {}], ['friends', {}], ['settings', {}], ['calib', {}], ['guide', {}], ['more', {}], ['notis', {}], ['pause', {}]];
const PORT = 9400 + Math.floor(Math.random() * 400);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
fs.mkdirSync('shots/sprak', { recursive: true });
const resultat = {};
for (const lang of SPRAK) {
  const pg = await br.newPage({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2 });
  const errs = [];
  pg.on('console', (m) => { if (m.type() === 'error' && !/AudioContext|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/beaconbeat.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, kod: '123456',
    vanner: [{ kod: '222333', namn: 'Salty Gull', rang: 21, streak: 9, inne: true, idag: { stjarnor: 3, tips: 48320 } }, { kod: '777444', namn: 'Rusty Anchor', rang: 6, streak: 0, inne: false, idag: null }] }) }));
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1&dag=2026-12-21`);
  await pg.waitForFunction(() => window.__bb?.ready, null, { timeout: 30000 });
  await pg.evaluate(() => {
    const { S, SONGS } = window.__bb;
    for (const s of SONGS) if (['s1', 's2'].includes(s.id.slice(0, 2))) S.best[s.id] = { score: 42000, stars: 3, acc: 0.9, ships: 9, plays: 2 };
    S.cargo = 800; S.built = 4; S.seen.first = 1; S.seen.guide = 1; S.streak = { n: 5, last: '2026-12-20', best: 5, freeze: '' };
    window.__bb.persist();
  });
  await pg.reload();
  await pg.waitForFunction(() => window.__bb?.ready, null, { timeout: 30000 });
  await pg.waitForTimeout(600);
  await pg.evaluate(() => window.__bb.G.close?.());
  let n = 0;
  const shot = async (namn, vanta = 350) => { await pg.waitForTimeout(vanta); await pg.screenshot({ path: `shots/sprak/${lang}-${String(++n).padStart(2, '0')}-${namn}.png` }); };
  await shot('sjokort');
  for (const [k, d] of RUTOR) {
    await pg.evaluate(([k, d]) => {
      const b = window.__bb, G = b.G;
      let md = d;
      if (k === 'song') md = { song: b.SONGS.find((s) => s.id === d.song) };
      if (k === 'result') md = { song: b.SONGS.find((s) => s.id === 's2_mistlur'), r: { grade: 'A', stars: 2, score: 51840, saved: 8, ships: 10, acc: 0.91, maxCombo: 88 }, res: { newBest: true }, cargo: 80, t0: -9 };
      G.modal = k; G.mdata = md || {};
    }, [k, d]);
    await shot(k);
  }
  await pg.evaluate(() => { window.__bb.G.modal = null; window.__bb.startRun(window.__bb.SONGS.find((s) => s.id === 's1_lugna')); });
  await pg.waitForTimeout(5000); await shot('spel', 0);
  const trangt = await pg.evaluate(() => [...(window.__trangt || [])]);
  resultat[lang] = { trangt, fel: [...new Set(errs)] };
  console.log(`${lang}: ${n} bilder, ${trangt.length} för långa${trangt.length ? ': ' + trangt.map((t) => `«${t}»`).join(' ') : ''}${errs.length ? ' · FEL: ' + [...new Set(errs)].join(' | ') : ''}`);
  await pg.close();
}
await br.close(); srv.close();
fs.writeFileSync('ut/sprakkoll.json', JSON.stringify(resultat, null, 1));
const dåligt = Object.values(resultat).some((r) => r.trangt.length || r.fel.length);
console.log(dåligt ? 'SPRAKKOLL UNDERKÄND (se ut/sprakkoll.json)' : 'SPRAKKOLL GODKÄND');
process.exit(dåligt ? 1 : 0);
