// stats8-provet: laddar spelet med ?stats8=1 (webdriver doldt) och visar vilka händelser som skickas till stats.8bitcat.io.
// Inget skickas på riktigt: anropen fångas och besvaras lokalt. node tools/stats8koll.mjs
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = 9300 + Math.floor(Math.random() * 500);
const srv = await startServer(PORT);
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 1 });
await pg.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
const sant = [];
await pg.route('**/stats.8bitcat.io/**', (r) => { sant.push(r.request().method() + ' ' + r.request().url().replace(/^https?:\/\/[^/]+/, '') + ' ' + (r.request().postData() || '').slice(0, 300)); r.fulfill({ status: 204, body: '' }); });
await pg.route('**/beaconbeat.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[]}' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=en&stats8=1`);
await pg.waitForTimeout(2500);
await pg.mouse.click(196, 600);
await pg.waitForTimeout(1500);
await pg.evaluate(() => { try { window.__bb?.finishNow?.(); } catch { /* */ } });
await pg.waitForTimeout(2500);
await pg.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
await pg.waitForTimeout(1000);
console.log(sant.length ? sant.join('\n') : 'INGA stats8-anrop');
await br.close(); srv.close();
