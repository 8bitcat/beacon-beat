// Alla figurer och ikoner på ett ark (natt och papper): node tools/figurark.mjs → tools/out/figurark.png
import { chromium } from 'playwright'; import { startServer } from './serve.mjs';
const P = 9200 + Math.floor(Math.random() * 300), srv = await startServer(P), br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 330, height: 330 }, deviceScaleFactor: 4 });
pg.on('pageerror', (e) => console.log('FEL', e.message, e.stack.split('\n')[1])); pg.on('console', (m) => m.type() === 'error' && console.log(m.text()));
await pg.goto(`http://127.0.0.1:${P}/tools/figurark.html`); await pg.waitForFunction(() => window.klar, null, { timeout: 15000 }).catch(() => {});
await pg.screenshot({ path: 'tools/out/figurark.png' }); await br.close(); srv.close();
