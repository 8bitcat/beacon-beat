// Andra skärmmått och prestanda: node tools/matt.mjs → tools/out/matt-*.png + tid per bild i spelet och på sjökortet
import { chromium } from 'playwright'; import { startServer } from './serve.mjs';
const PORT = 9400 + Math.floor(Math.random() * 400), srv = await startServer(PORT), br = await chromium.launch({ args: ['--use-angle=d3d11', '--autoplay-policy=no-user-gesture-required'] });
await Promise.all([['se', 375, 667, 2], ['max', 440, 956, 3], ['ipad', 1032, 1376, 2]].map(async ([n, w, h, d]) => {
  const pg = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: d, hasTouch: true }); const fel = []; pg.on('pageerror', (e) => fel.push(e.message));
  await pg.route((u) => !u.href.startsWith(`http://127.0.0.1:${PORT}/`), (r) => r.abort());
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=en${n === 'max' ? '&notch' : ''}`); await pg.waitForFunction(() => window.__bb?.ready);
  const bild = (q) => pg.screenshot({ path: `tools/out/matt-${n}-${q}.png` });
  const tid = () => pg.evaluate(() => new Promise((r) => { const a = []; let t0 = performance.now(); const f = (t) => { a.push(performance.now() - t0); t0 = performance.now(); a.length < 120 ? requestAnimationFrame(f) : r([a.sort((x, y) => x - y)[60].toFixed(1), a[114].toFixed(1)]); }; requestAnimationFrame(f); }));
  await pg.evaluate(() => { const b = window.__bb; b.S.seen = { ...b.S.seen, first: 1, intro: 1, guide: 1, tour: 1, ny12: 1 }; b.G.go('home'); b.G.modal = null; }); await pg.waitForTimeout(700); await bild('kort'); const k = await tid();
  await pg.evaluate(() => { const b = window.__bb; b.G.modal = 'harbor'; b.G.mdata = {}; }); await pg.waitForTimeout(400); await bild('hamn');
  await pg.evaluate(() => { const b = window.__bb; b.G.modal = null; b.startRun(b.SONGS.find((s) => s.id === 's3_blixt')); }); await pg.waitForFunction(() => window.__bb.currentRun()?.state === 'play', null, { timeout: 20000 }); await pg.waitForTimeout(4000); await bild('spel');
  console.log(n, 'ms/bild median, p95 – kort', k.join(' '), '· spel', (await tid()).join(' '), fel.length ? fel : 'inga fel');
}));
await br.close(); srv.close();
