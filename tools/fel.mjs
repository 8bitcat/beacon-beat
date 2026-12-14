// Snabbkoll: laddar spelet och skriver ut konsolfel. node tools/fel.mjs ["?query"]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = 9300 + Math.floor(Math.random() * 500);
const srv = await startServer(PORT);
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 1 });
const errs = [];
pg.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ' ' + m.text()); });
pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/beaconbeat.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[]}' }));
await pg.goto(`http://127.0.0.1:${PORT}/${process.argv[2] || '?lang=sv'}`);
await pg.waitForTimeout(3000);
console.log([...new Set(errs)].join('\n') || 'inga fel');
await br.close(); srv.close();
