// Prestationsbilderna till Game Center (1024×1024 PNG, utan genomskinlighet): node tools/gamecenter-bilder.mjs [namn …]
// Ritas i tools/ikon.html med spelets egna figurer på en mässingsplåt, 64 punkter som förstoras ×16
// → app/store/gamecenter/<namn>.png (namnet = id:t efter sista punkten, som asc-gamecenter.mjs vill ha).
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const PORT = 9400 + Math.floor(Math.random() * 400), UT = 'app/store/gamecenter'; fs.mkdirSync(UT, { recursive: true });
const srv = await startServer(PORT), br = await chromium.launch(), pg = await br.newPage();
await pg.goto(`http://127.0.0.1:${PORT}/tools/ikon.html`); await pg.waitForFunction(() => window.__ut);
const BARA = process.argv.slice(2);
for (const n of (await pg.evaluate(() => window.__ut.namn)).filter((q) => !BARA.length || BARA.includes(q))) { const d = await pg.evaluate((q) => window.__ut.gc(q), n); fs.writeFileSync(`${UT}/${n}.png`, Buffer.from(d.split(',')[1], 'base64')); }
console.log('✓ Game Center-bilderna i ' + UT);
await br.close(); srv.close();
