// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, utan rubriker.
//   node tools/storebilder.mjs [en|sv] [iphone69|iphone65|ipad]
//   → app/store/skarmbilder/<en|sv>/iphone69-N.png (1320×2868), iphone65-N.png (1242×2688), ipad-N.png (2064×2752)
//   node tools/storebilder.mjs iap  → app/store/iap/granskning.jpg (butiken, 1242×2208)
//   node tools/storebilder.mjs --ppo [språk] [enhet] → app/store/ppo/<språk>/… : varianten till produktsidetestet (PPO):
//     sjökortet över Valfjärden (norrsken och val) och lanterninen först, sedan Sillvisan, Stormnatten, resultatet och hamnen.
// Bilderna: 1 en låt på Sillholmen (fyren blinkar mot skeppet), 2 Stormnatten med blixt, 3 sjökortet, 4 resultatet,
// 5 hamnen, 6 dagens storm med kompisar.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 20000 + Math.floor(Math.random() * 9000);
const PPO = process.argv.includes('--ppo'), ARG = process.argv.filter((a) => a !== '--ppo');
const IAP = ARG[2] === 'iap';
const SPRAK = IAP ? ['en'] : ARG[2] ? [ARG[2]] : ['en', 'sv'];
const ENHET = { iphone69: { vp: [440, 956], dpr: 3 }, iphone65: { vp: [414, 896], dpr: 3 }, ipad: { vp: [1032, 1376], dpr: 2 }, iap: { vp: [414, 736], dpr: 3 } };
const ENHETER = IAP ? ['iap'] : ARG[3] ? [ARG[3]] : ['iphone69', 'iphone65', 'ipad'];
const VANNER = { kod: '482915', vanner: [
  { kod: '222333', namn: 'Salty Gull', rang: 21, streak: 9, inne: true, idag: { stjarnor: 3, tips: 48320 } },
  { kod: '555111', namn: 'Misty Puffin', rang: 14, streak: 4, inne: false, idag: { stjarnor: 2, tips: 35110 } },
  { kod: '777444', namn: 'Rusty Anchor', rang: 6, streak: 0, inne: false, idag: null },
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
  // en spelare en bit in i spelet: Sillholmen klar, Dimskär påbörjad, fem byggnader, en svit och dagens gåva tagen
  await pg.addInitScript(() => {
    const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const b = (score, stars, acc, ships) => ({ score, stars, acc, ships, plays: 2 });
    localStorage.setItem('beacon.save', JSON.stringify({ v: 1,
      best: { s1_lugna: b(41200, 3, 0.95, 6), s1_sill: b(52800, 3, 0.94, 8), s1_nordan: b(48100, 2, 0.86, 7), s1_vals: b(50300, 2, 0.84, 9), s2_dimljus: b(39900, 2, 0.83, 7) },
      cargo: 310, cargoTotal: 1100, built: 5, plays: 14, sessions: 6, ships: 60, gift: { i: 4, last: idag }, streak: { n: 6, last: idag, best: 6, freeze: '' },
      freezes: 1, days: [idag], daily: { [idag]: { done: true, score: 42650, stars: 2, tries: 2 } }, nick: 'Brave Lantern', seen: { first: 1, intro: 1, guide: 1, tour: 1, ny12: 1, tip_tap: 1, tip_hold: 1, tip_swipe: 1 }, offer: 1, offset: 0 }));
  });
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}${enh.startsWith('iphone') || IAP ? '&notch' : ''}`);
  await pg.waitForFunction(() => window.__bb?.ready, null, { timeout: 30000 });
  await pg.waitForTimeout(600);
  const ev = (f, a) => pg.evaluate(f, a);
  const mapp = IAP ? path.join(ROOT, 'app', 'store', 'iap') : path.join(ROOT, 'app', 'store', PPO ? 'ppo' : 'skarmbilder', lang);
  fs.mkdirSync(mapp, { recursive: true });
  if (IAP) {
    // granskning.jpg: butiken överst (1.0-köpen). granskning-11.jpg: butiken bläddrad till 1.1-köpen (Valfjärden, Norrskenslampan)
    await ev(() => { const p = window.__bb; p.G.go('home'); p.G.modal = 'shop'; p.G.mdata = {}; });
    await pg.waitForTimeout(700); await pg.screenshot({ path: path.join(mapp, 'granskning.jpg'), type: 'jpeg', quality: 92 });
    await ev(() => { const p = window.__bb; p.G.modal = 'shop'; p.G.mdata = { mark: 'norrsken' }; });
    await pg.waitForTimeout(900); await pg.screenshot({ path: path.join(mapp, 'granskning-11.jpg'), type: 'jpeg', quality: 92 });
    await ev(() => { const p = window.__bb; p.G.modal = null; }); await pg.waitForTimeout(100);
    await ev(() => { const p = window.__bb; p.G.modal = 'shop'; p.G.mdata = { mark: 'valfjarden' }; });
    await pg.waitForTimeout(900); await pg.screenshot({ path: path.join(mapp, 'granskning-val.jpg'), type: 'jpeg', quality: 92 });
    console.log('✓ app/store/iap/granskning.jpg + granskning-11.jpg + granskning-val.jpg'); await pg.close(); continue;
  }
  let n = 0;
  const bild = async (vanta = 400) => { await pg.waitForTimeout(vanta); await pg.screenshot({ path: path.join(mapp, `${enh}-${++n}.png`) }); };
  // PPO-varianten börjar med den nya världen: sjökortet över Valfjärden med norrskenet och valen, sedan lanterninen
  if (PPO) {
    await ev(() => { const { S, SONGS } = window.__bb; for (const s of SONGS) if (['s1', 's2', 's3'].includes(s.id.slice(0, 2))) S.best[s.id] = { score: 42000, stars: s.id.startsWith('s3') ? 2 : 3, acc: 0.9, ships: 9, plays: 2 }; S.cargo = 2600; S.built = 9; });
    await ev(() => { const b = window.__bb; b.kolla(); b.G.modal = null; b.G.close?.(); b.G.modal = null; });
    await bild(900);
    await ev(() => { const G = window.__bb.G; G.modal = 'fyren'; G.mdata = {}; });
    await bild(600);
    await ev(() => { window.__bb.G.modal = null; });
  }
  // låtsasspelaren: träffar tonerna i takt (samma väg som fingret i rytm.js)
  await ev(async () => {
    const sp = await import('./js/spel.js'), ry = await import('./js/rytm.js');
    window.__auto = setInterval(() => {
      const R = sp.currentRun(); if (!R || R.state !== 'play' || R.paused) return;
      const st = sp.songNow(); if (st == null) return;
      for (const nt of R.run.notes) {
        if (nt.res || nt.t - st > 0.012 || nt.t - st < -0.05) continue;
        ry.press(R.run, nt.t); if (nt.type === 'swipe') ry.swipe(R.run); if (nt.type !== 'hold') ry.release(R.run, nt.t + 0.05);
      }
      if (R.run.holding && R.run.holding.end <= st) ry.release(R.run, R.run.holding.end);
    }, 8);
  });
  // ljuset i fullt sken just när bilden tas
  const blixt = () => ev(() => { const R = window.__bb.currentRun(); if (R) { R.flash = 1; } });
  const spela = async (id, sek) => {
    await ev((i) => { const b = window.__bb; b.G.modal = null; b.startRun(b.SONGS.find((s) => s.id === i)); }, id);
    await pg.waitForFunction(() => window.__bb.currentRun()?.state === 'play', null, { timeout: 20000 });
    await pg.waitForTimeout(sek * 1000);
  };
  // 1. Sillvisan: combo, skeppet i ljuset och PERFEKT över bojarna (1.3, apprapporten p3)
  await spela('s1_sill', 16);
  // låtsasspelaren går förbi spelets tryck, så texten och ringen som en träff ger sätts här (samma som en riktig PERFEKT)
  await ev(() => { const R = window.__bb.currentRun(), t = window.__bb.G.t; R.pop = { res: 'perfekt', t0: t }; R.fx.push({ t0: t - 0.12, big: true }); });
  await blixt(); await bild(70);
  // 2. Stormnatten: blixt och regn
  await spela('s3_blixt', 14); await ev(() => { const R = window.__bb.currentRun(); R.lightning = 0.8; R.flash = 1; }); await bild(40);
  // 3. sjökortet (Dimskär); PPO-varianten hoppar över det (högst sex bilder)
  await ev(() => { const b = window.__bb; b.quitRun(); b.goHome(); });
  if (!PPO) await bild(700);
  // 4. resultatet (Mistluren räknas som spelad, så att NÄSTA syns i stället för Försök igen)
  await ev(() => { const b = window.__bb; b.S.best.s2_mistlur = { score: 61840, stars: 3, acc: 0.96, ships: 10, plays: 1 }; b.G.modal = 'result'; b.G.mdata = { song: b.SONGS.find((s) => s.id === 's2_mistlur'), r: { grade: 'S', stars: 3, score: 61840, saved: 10, ships: 10, acc: 0.96, maxCombo: 118 }, res: { newBest: true }, cargo: 100, t0: -9 }; });
  await bild(500);
  // 5. hamnen
  await ev(() => { const b = window.__bb; b.G.modal = 'harbor'; b.G.mdata = {}; });
  await bild(500);
  // 6. dagens storm med kompisarna (inte i PPO-varianten: högst sex bilder)
  await ev(() => { const b = window.__bb; b.G.modal = 'daily'; b.G.mdata = {}; });
  if (!PPO) await bild(1500);
  console.log(`✓ ${lang} ${enh}: ${n} bilder`);
  await pg.close();
}
await br.close(); srv.close();
console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga sidfel');
