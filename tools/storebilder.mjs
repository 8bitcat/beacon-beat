// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, utan rubriker.
//   node tools/storebilder.mjs [en|sv] [iphone69|iphone65|ipad]
//   → app/store/skarmbilder/<en|sv>/iphone69-N.png (1320×2868), iphone65-N.png (1242×2688), ipad-N.png (2064×2752)
//   node tools/storebilder.mjs iap  → app/store/iap/granskning.jpg (butiken, 1242×2208)
// Bilderna: 1 sikte i en match, 2 svepning, 3 ligakartan, 4 vinst, 5 stenarna, 6 dagens is med kompisar.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 9100 + Math.floor(Math.random() * 300);
const IAP = process.argv[2] === 'iap';
const SPRAK = IAP ? ['en'] : process.argv[2] ? [process.argv[2]] : ['en', 'sv'];
const ENHET = { iphone69: { vp: [440, 956], dpr: 3 }, iphone65: { vp: [414, 896], dpr: 3 }, ipad: { vp: [1032, 1376], dpr: 2 }, iap: { vp: [414, 736], dpr: 3 } };
const ENHETER = IAP ? ['iap'] : process.argv[3] ? [process.argv[3]] : ['iphone69', 'iphone65', 'ipad'];
const VANNER = { kod: '482915', vanner: [
  { kod: '222333', namn: 'Frosty Toad', rang: 5, streak: 9, inne: true, idag: { stjarnor: 3, tips: 3 } },
  { kod: '555111', namn: 'Mossy Lantern', rang: 3, streak: 4, inne: false, idag: { stjarnor: 2, tips: 11 } },
  { kod: '777444', namn: 'Pip Puddle', rang: 2, streak: 0, inne: false, idag: null },
] };
const fel = [];
const srv = await startServer(PORT);
const br = await chromium.launch();
for (const lang of SPRAK) for (const enh of ENHETER) {
  const E = ENHET[enh];
  const pg = await br.newPage({ viewport: { width: E.vp[0], height: E.vp[1] }, deviceScaleFactor: E.dpr, hasTouch: true });
  pg.on('pageerror', (e) => fel.push(`${lang} ${enh}: ${e.message}`));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/beaconbeat.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(VANNER) }));
  // en spelare en bit in i ligan: tre dammar vunna, några stenar, en svit och dagens gåva redan tagen
  await pg.addInitScript(() => {
    const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    localStorage.setItem('beacon.save', JSON.stringify({ v: 1, wins: { 0: 1, 1: 1, 2: 1 }, matches: 6, stones: { river: 1, slate: 1, granite: 1, basalt: 1 }, sweepers: { pip: 1, bramble: 1 }, stone: 'granite', sweeper: 'bramble', chest: { n: 2, ready: 0, opened: 1 }, gift: { i: 3, last: idag }, streak: { n: 5, last: idag, best: 5, freeze: '' }, days: [idag], daily: { [idag]: { done: 1, stars: 2, best: 4, tries: 2 } }, seen: { first: 1, tut1: 1 }, offer: 1 }));
  });
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}${enh.startsWith('iphone') || IAP ? '&notch' : ''}`);
  await pg.waitForFunction(() => window.__bb?.ready, null, { timeout: 20000 });
  await pg.waitForTimeout(600);
  const ev = (f, a) => pg.evaluate(f, a);
  const mapp = IAP ? path.join(ROOT, 'app', 'store', 'iap') : path.join(ROOT, 'app', 'store', 'skarmbilder', lang);
  fs.mkdirSync(mapp, { recursive: true });
  if (IAP) {
    await ev(() => { const p = window.__bb; p.G.go('home'); p.G.modal = 'shop'; p.G.mdata = {}; });
    await pg.waitForTimeout(700); await pg.screenshot({ path: path.join(mapp, 'granskning.jpg'), type: 'jpeg', quality: 92 });
    console.log('✓ app/store/iap/granskning.jpg'); await pg.close(); continue;
  }
  let n = 0;
  const bild = async (vanta = 400) => { await pg.waitForTimeout(vanta); await pg.screenshot({ path: path.join(mapp, `${enh}-${++n}.png`) }); };
  // logiska koordinater (216×400) → sidans pixlar
  const px = (lx, ly) => ev(([x, y]) => { const v = window.__bb.V, r = document.querySelector('canvas').getBoundingClientRect(); return [r.left + x * r.width / v.W, r.top + y * r.height / v.H]; }, [lx, ly]);

  // 1. matchen på Mistmere (vind): fyra stenar i spel, siktet dras
  await ev(() => { window.__bb.G.modal = null; window.__bb.startMatch(3, { seed: 7 }); });
  await pg.waitForFunction(() => window.__bb.currentMatch()?.phase === 'aim', null, { timeout: 15000 });
  await ev(async () => {
    const { newStone } = await import('./js/fysik.js'), { STONES } = await import('./js/data.js'), M = window.__bb.currentMatch();
    const typ = (id) => STONES.find((s) => s.id === id);
    const put = (team, id, x, y) => { const s = newStone(team, typ(id), x, y); s.thrown = true; M.stones.push(s); };
    put('opp', 'river', 9, 44); put('me', 'granite', -5, 56); put('opp', 'river', -16, 70); put('me', 'granite', 3, 128);
    M.thrown = { me: 2, opp: 2 }; M.spin = -0.6;
  });
  await pg.waitForTimeout(3600);   // tränarens pratbubbla hinner försvinna
  const [ax, ay] = await px(108, 250), [bx, by] = await px(104, 292);
  await pg.mouse.move(ax, ay); await pg.mouse.down(); await pg.mouse.move(bx, by, { steps: 10 });
  await bild(300);
  // 2. kastet glider och grodorna sveper
  await pg.mouse.up();
  const [s1x, s1y] = await px(70, 300), [s2x, s2y] = await px(150, 312);
  const t0 = Date.now();
  while (Date.now() - t0 < 1500) { await pg.mouse.move(s1x, s1y); await pg.mouse.down(); await pg.mouse.move(s2x, s2y, { steps: 2 }); await pg.mouse.move(s1x, s1y, { steps: 2 }); await pg.mouse.up(); }
  await pg.mouse.move(s1x, s1y); await pg.mouse.down(); await pg.mouse.move(s2x, s2y, { steps: 2 });
  await bild(0);
  await pg.mouse.up();
  // 3. ligakartan
  await ev(() => { const p = window.__bb; p.G.modal = null; p.G.go('home'); });
  await bild(800);
  // 4. vinst mot Tiltwater
  await ev(() => { const p = window.__bb; p.G.modal = 'result'; p.G.mdata = { win: true, first: true, me: 5, opp: 2, pondIdx: 3, ends: [{ team: 'me', n: 2 }, { team: 'opp', n: 1 }, { team: 'me', n: 1 }, { team: 'me', n: 2 }] }; });
  await bild();
  // 5. stenarna
  await ev(() => { const p = window.__bb; p.G.modal = 'stones'; p.G.mdata = {}; });
  await bild();
  // 6. dagens is med kompisarnas resultat
  await ev(() => { const p = window.__bb; const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; p.G.modal = 'daily'; p.G.mdata = { ch: p.dailyChallenge(idag) }; });
  await bild(1200);
  console.log(`✓ ${lang} ${enh}: ${n} bilder`);
  await pg.close();
}
await br.close(); srv.close();
console.log(fel.length ? fel.join('\n') : 'inga fel');
