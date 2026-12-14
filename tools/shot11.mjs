// Skärmbilder av 1.1-utbyggnaden: node tools/shot11.mjs [sv|en]
// En spelare som klarat Sillholmen, Dimskären och Stormnatten → Valfjärden, Lanternin, Norrskensveckan, butiken,
// hamnen, belöningarna och en Valfjärdslåt med rubinglas och sälen på däcket.
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const lang = process.argv[2] || 'sv';
const PORT = 9887 + Math.floor(Math.random() * 500);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const pg = await br.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2 });
const errs = [];
pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/beaconbeat.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[]}' }));
fs.mkdirSync('shots/11', { recursive: true });
// spelaren först i localStorage, sedan laddas spelet om med den
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1&dag=2026-12-21`);
await pg.waitForFunction(() => window.__bb?.ready, null, { timeout: 20000 });
await pg.evaluate(() => {
  const { S, SONGS } = window.__bb;
  for (const s of SONGS) if (['s1', 's2', 's3'].includes(s.id.slice(0, 2))) S.best[s.id] = { score: 42000, stars: s.id.startsWith('s3') ? 2 : 3, acc: 0.9, ships: 9, plays: 2 };
  S.cargo = 2600; S.built = 9; S.seen.first = 1; S.seen.guide = 1; S.days = ['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14', '2026-12-15', '2026-12-16'];
  S.streak = { n: 8, last: '2026-12-20', best: 8, freeze: '' }; S.dag = { d: '2026-12-21', ships: 13 };
  window.__bb.persist();
});
await pg.reload();
await pg.waitForFunction(() => window.__bb?.ready, null, { timeout: 20000 });
const n = { i: 0 };
const shot = async (name) => { await pg.waitForTimeout(400); await pg.screenshot({ path: `shots/11/${lang}-${String(++n.i).padStart(2, '0')}-${name}.png` }); };
const ev = (f, a) => pg.evaluate(f, a);
await pg.waitForTimeout(800);
// nya saker som spelaren redan förtjänat (glas från öarna, djur)
const nya = await ev(() => window.__bb.kolla());
console.log('nytt vid start:', JSON.stringify(nya));
await ev(() => window.__bb.G.close?.());
await shot('sjokort');
const ruta = async (k, d = {}) => { await ev(([k, d]) => { const G = window.__bb.G; G.modal = k; G.mdata = d; }, [k, d]); await shot('ruta-' + k + (d.glas || d.djur || '')); };
await ruta('fyren');
await ruta('event');
await ruta('harbor');
await ruta('shop');
await ruta('reward', { glas: 'ametist', title: lang === 'sv' ? 'Nytt lampglas: Ametist' : 'New lamp glass: Amethyst', body: '…' });
await ruta('reward', { djur: 'val', title: lang === 'sv' ? 'Valen flyttar in!' : 'The whale moves in!', body: '…' });
await ev(() => { const G = window.__bb.G; G.modal = null; });
// sjökortet på Valfjärden: bläddra till ön (pilen åt höger)
await ev(() => { const { S } = window.__bb; S.lampa = 'rubin'; S.djurVal = 'sal'; window.__bb.persist(); });
await ev(async () => { const sc = await import('./js/screens.js'); window.__bb.startRun(window.__bb.SONGS.find((s) => s.id === 's4_valsang')); });
await pg.waitForTimeout(7000); await shot('spel-valfjarden');
await ev(() => { const { S } = window.__bb; S.lampa = 'norrsken'; S.djurVal = 'val'; });
await pg.waitForTimeout(3000); await shot('spel-norrsken');
const lage = await ev(() => window.__bb.lage());
console.log('game center:', JSON.stringify(lage));
console.log(errs.length ? 'FEL I KONSOLEN:\n' + [...new Set(errs)].join('\n') : 'inga konsolfel', `· ${n.i} bilder i shots/11/`);
await br.close(); srv.close();
