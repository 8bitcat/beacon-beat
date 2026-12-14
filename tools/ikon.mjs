// Ritar appikonen (assets/ui/appicon.png, 1024×1024) och startbilden (assets/ui/splash.png, 2732×2732) ur tools/ikon.html.
// app/build.mjs kopierar dem till app/ios/App/App/Assets.xcassets (utan alfakanal).
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'fs';
const srv = await startServer(8993);
const b = await chromium.launch(); const pg = await b.newPage();
await pg.goto('http://127.0.0.1:8993/tools/ikon.html'); await pg.waitForFunction(() => window.__ut);
for (const [n, f] of [['appicon', 'ikon'], ['splash', 'splash']]) { const d = await pg.evaluate((f) => window.__ut[f](), f); fs.writeFileSync(`assets/ui/${n}.png`, Buffer.from(d.split(',')[1], 'base64')); console.log('✓ assets/ui/' + n + '.png'); }
await b.close(); srv.close();
