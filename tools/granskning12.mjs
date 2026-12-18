// Granskningsbilder för köpen som är nya i 1.2 (Allt i fyren, Lampglaspaketet): butiken på engelska, iPhone 1242×2208
// → app/store/iap/granskning-allt.jpg och granskning-glas.jpg.   node tools/granskning12.mjs
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = 9800 + Math.floor(Math.random() * 100);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const ctx = await br.newContext({ viewport: { width: 414, height: 736 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
await ctx.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await ctx.route('**/beaconbeat.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
const pg = await ctx.newPage();
await pg.goto(`http://127.0.0.1:${PORT}/?lang=en`);
await pg.waitForFunction(() => window.__bb?.ready, null, { timeout: 20000 });
await pg.evaluate(() => { const { S, persist } = window.__bb; Object.assign(S, { plays: 8, sessions: 3, seen: { ...S.seen, first: 1, intro: 1, guide: 1, tour: 1, ny12: 1 } }); persist(); location.reload(); });
await pg.waitForFunction(() => window.__bb?.ready, null, { timeout: 20000 });
for (const [k, fil] of [['allt', 'granskning-allt'], ['glaspaket', 'granskning-glas']]) {
  await pg.evaluate((k) => { const G = window.__bb.G; G.queue = []; G.modal = 'shop'; G.mdata = { mark: k }; G.mT = G.t - 1; G.closing = null; }, k);
  await pg.waitForTimeout(700);
  await pg.screenshot({ path: `app/store/iap/${fil}.jpg`, type: 'jpeg', quality: 90 });
  console.log('✓', fil);
}
await br.close(); srv.close();
