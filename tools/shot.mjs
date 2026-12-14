// Skärmbilder med Playwright: node tools/shot.mjs [sv|en] [bredd höjd dpr]
// Ny spelare → Grims guide → första låten (spelas av en låtsasspelare i takt) → resultat → sjökortet och alla rutor.
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const lang = process.argv[2] || 'sv', W = +(process.argv[3] || 393), H = +(process.argv[4] || 852), D = +(process.argv[5] || 3);
const PORT = 8987 + Math.floor(Math.random() * 500);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const pg = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: D });
const errs = [];
pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/beaconbeat.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[{"kod":"222333","namn":"Salty Gull","rang":9,"streak":4,"idag":{"stjarnor":3,"tips":41250,"ledtradar":2},"inne":true},{"kod":"444555","namn":"Misty Puffin","rang":3,"streak":0,"idag":null,"inne":false}]}' }));
fs.mkdirSync('shots', { recursive: true });
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1&dag=2026-12-14`);
await pg.waitForFunction(() => window.__bb?.ready, null, { timeout: 20000 });
const n = { i: 0 };
const shot = async (name) => { await pg.waitForTimeout(350); await pg.screenshot({ path: `shots/${lang}-${String(++n.i).padStart(2, '0')}-${name}.png` }); };
const tap = async (lx, ly) => { const p = await pg.evaluate(([x, y]) => { const v = window.__bb.V, r = document.getElementById('game').getBoundingClientRect(); return [x * r.width / v.W, y * r.height / v.H]; }, [lx, ly]); await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(120); };
const ev = (f, a) => pg.evaluate(f, a);
await pg.waitForTimeout(800);
await shot('intro');
await tap(100, 300); await pg.waitForTimeout(200); await tap(100, 300);
// låtsasspelaren: trycker på varje ton i rätt tid via rytm-modulen (samma väg som fingret)
await ev(async () => {
  const sp = await import('./js/spel.js'), ry = await import('./js/rytm.js');
  window.__auto = setInterval(() => {
    const R = sp.currentRun(); if (!R || R.state !== 'play' || R.paused) return;
    const st = window.__bb.songNow?.() ?? null; if (st == null) return;
    for (const nt of R.run.notes) {
      if (nt.res || nt.t - st > 0.012 || nt.t - st < -0.05) continue;
      ry.press(R.run, nt.t); if (nt.type === 'swipe') ry.swipe(R.run); if (nt.type !== 'hold') ry.release(R.run, nt.t + 0.05);
    }
    if (R.run.holding && R.run.holding.end <= st) ry.release(R.run, R.run.holding.end);
  }, 8);
});
await pg.waitForTimeout(6000); await shot('spel');
await pg.waitForTimeout(5000); await shot('spel-2');
// hoppa till slutet
await ev(() => window.__bb.finishNow?.());
await pg.waitForTimeout(800); await shot('resultat');
for (let i = 0; i < 8 && await ev(() => !!window.__bb.G.modal); i++) { await ev(() => window.__bb.G.close()); await pg.waitForTimeout(150); await shot('efter-' + i); }
await ev(() => { const S = window.__bb.S; S.cargo = 120; S.built = 3; S.best.s1_sill = { score: 30000, stars: 2, acc: 0.8, ships: 7, plays: 1 }; window.__bb.persist(); });
await shot('sjokort');
for (const m of ['song', 'harbor', 'gift', 'streak', 'shop', 'offer', 'daily', 'friends', 'settings', 'calib', 'guide', 'more', 'notis', 'pause']) {
  await ev((k) => { const G = window.__bb.G; G.modal = k; G.mdata = k === 'song' ? { song: window.__bb.SONGS[1] } : {}; }, m);
  await pg.waitForTimeout(m === 'friends' || m === 'more' || m === 'daily' ? 900 : 100); await shot('ruta-' + m);
}
await ev(() => { const G = window.__bb.G; G.modal = null; });
console.log(errs.length ? 'FEL I KONSOLEN:\n' + [...new Set(errs)].join('\n') : 'inga konsolfel', `· ${n.i} bilder i shots/`);
await br.close(); srv.close();
