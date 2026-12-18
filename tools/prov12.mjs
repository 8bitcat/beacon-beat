// Prov för 1.2 (apprapporten 18 dec): spelar igenom de nya delarna och tar skärmbilder i shots/12/.
//   node tools/prov12.mjs [del]   del = ny | lang | alla (standard)
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'fs';
const DEL = process.argv[2] || 'alla', SPRAK = process.env.SPRAK || 'sv', OUT = SPRAK === 'sv' ? 'shots/12/' : 'shots/12/' + SPRAK + '/';
fs.mkdirSync(OUT, { recursive: true });
const PORT = 9500 + Math.floor(Math.random() * 300);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=d3d11'] });
const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await ctx.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 404, body: '' }));
await ctx.route('**/beaconbeat.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[{"kod":"222333","namn":"Foggy Puffin","rang":14,"streak":4,"inne":true,"idag":{"stjarnor":2,"tips":18400},"vecka":{"tips":52000}}]}' }));
await ctx.addInitScript(() => { window.__prov = true; window.__st8 = []; window.stats8 = { start() {}, h(n) { window.__st8.push(n); } }; });
const pg = await ctx.newPage();
const errs = [];
pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
const ev = (f, a) => pg.evaluate(f, a);
const shot = async (n, wait = 300) => { await pg.waitForTimeout(wait); await pg.screenshot({ path: OUT + n + '.png' }); console.log('bild', n); };
async function tapL(x, y) { const p = await ev(([x, y]) => { const cv = document.getElementById('game'), r = cv.getBoundingClientRect(), V = window.__bb.V; return { x: r.left + x * r.width / V.W, y: r.top + y * r.height / V.H }; }, [x, y]); await pg.mouse.click(p.x, p.y); }
const tapRect = async (r) => tapL(r[0] + r[2] / 2, r[1] + r[3] / 2);
const AUTO = (andel) => ev((andel) => {
  window.__autoStop = false;
  const cv = document.getElementById('game'), r0 = () => cv.getBoundingClientRect();
  const fire = (type, dx = 0) => { const r = r0(); cv.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 7, clientX: r.left + r.width * 0.45 + dx, clientY: r.top + r.height * 0.82, isPrimary: true })); };
  const done = new Set(); let hold = null, up = null;
  const tick = () => {
    if (window.__autoStop) return;
    const R = window.__bb.currentRun(), st = window.__bb.songNow();
    if (R && R.run && st != null) {
      if (up && st >= up) { fire('pointerup'); up = null; }
      if (hold && st >= hold.end) { fire('pointerup'); hold = null; }
      for (const n of R.run.notes) {
        if (done.has(n) || n.res) continue;
        if (n.t - st > 0.012) break;
        done.add(n);
        if (Math.random() > andel || hold) continue;
        fire('pointerdown');
        if (n.type === 'swipe') { fire('pointermove', 30); fire('pointerup', 30); } else if (n.type === 'hold') hold = n; else up = st + 0.06;
      }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}, andel);
const waitState = (s, ms = 30000) => pg.waitForFunction((s) => window.__bb?.currentRun()?.state === s, s, { timeout: ms });
const closeAll = () => ev(() => { const G = window.__bb.G; G.queue = []; G.modal = null; G.mdata = null; G.closing = null; });
const modal = async (m, d = {}) => { await ev(([m, d]) => { const G = window.__bb.G; G.queue = []; G.modal = m; G.mdata = d; G.mT = G.t - 1; }, [m, d]); };
const fakta = {};

if (DEL === 'ny' || DEL === 'alla') {
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${SPRAK}&notch=1`);
  await pg.waitForFunction(() => window.__bb?.ready, null, { timeout: 20000 });
  await shot('n01-segling', 250);
  await waitState('play', 15000);
  const t0 = Date.now();
  await shot('n02-grim1', 900);
  fakta.forsta = await ev(() => { const R = window.__bb.currentRun(); return { forstaTon: R.run.notes[0].t, toner: R.run.notes.length, sista: R.lastT, skepp: R.run.ships }; });
  AUTO(0.9);
  await shot('n03-hand', 1800);
  await shot('n04-grim2', 2200);
  await shot('n05-spel', 6000);
  await waitState('outro', 60000);
  fakta.tidTillSlut = (Date.now() - t0) / 1000;
  await shot('n06-slut', 900);
  await pg.waitForFunction(() => window.__bb.G.modal === 'result', null, { timeout: 8000 });
  await shot('n07-resultat-tidigt', 250);
  await shot('n08-resultat', 2200);
  // stäng rutorna tills rundturen syns
  for (let i = 0; i < 8; i++) { const m = await ev(() => window.__bb.G.modal); if (!m) break; await ev(() => window.__bb.G.close()); await pg.waitForTimeout(250); }
  await shot('n09-tour-hamn', 500);
  fakta.tour = await ev(() => window.__bb.G.tour);
  await tapRect(await ev(() => window.__tour.hamn));
  await shot('n10-hamn-bygg', 500);
  const bygg = await ev(() => { const h = (window.__bb.hits || []); return h.length; });
  // tryck BYGG (den gröna knappen mitt i rutan)
  await ev(() => { const G = window.__bb.G; });
  await tapL(117, (await ev(() => { const V = window.__bb.V; return V.top + 4 + (V.H - V.top - V.bot - 262) / 2 + 14 + 182 + 14; })));
  await shot('n11-hamn-reser', 350);
  await shot('n12-hamn-flagga', 1200);
  await ev(() => window.__bb.G.close()); await pg.waitForTimeout(400);
  await shot('n13-tour-gava', 300);
  fakta.tour2 = await ev(() => window.__bb.G.tour);
  const g = await ev(() => window.__tour.gava); if (g) await tapRect(g);
  await shot('n14-gava', 500);
  await ev(() => window.__bb.G.close()); await pg.waitForTimeout(300);
  for (let i = 0; i < 4; i++) { const m = await ev(() => window.__bb.G.modal); if (!m) break; await ev(() => window.__bb.G.close()); await pg.waitForTimeout(250); }
  await shot('n15-tour-spela', 400);
  fakta.st8 = await ev(() => window.__st8.join(' '));
  await ev(() => window.__bb.quitRun?.());
}

if (DEL === 'lang' || DEL === 'alla') {
  // en spelare som kommit en bit: Sillholmen klar, två låtar på Dimskär
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${SPRAK}&notch=1&dag=2026-12-21`);
  await pg.waitForFunction(() => window.__bb?.ready, null, { timeout: 20000 });
  await ev(() => {
    const { S, SONGS, persist } = window.__bb, b = {};
    for (const s of SONGS.slice(0, 6)) b[s.id] = { score: 30000, stars: s.k === 1 ? 3 : 2, acc: 0.85, ships: s.ships, plays: 2 };
    b.s1_lugna.krona = 1; b.s1_sill.lampa = 1; b.s1_sill.krona = 1;
    Object.assign(S, { best: b, cargo: 150, cargoTotal: 900, built: 2, plays: 12, sessions: 5, seen: { first: 1, intro: 1, guide: 1, tour: 1, ny12: 1 }, days: ['2026-12-19', '2026-12-20'] });
    persist(); localStorage.removeItem('beacon.kop'); location.reload();
  });
  await pg.waitForFunction(() => window.__bb?.ready, null, { timeout: 20000 });
  await closeAll();
  await shot('l01-hem', 600);
  await modal('song', { song: (await ev(() => window.__bb.SONGS.find((s) => s.id === 's2_kompass'))) });
  await ev(() => { const G = window.__bb.G; G.mdata.song = window.__bb.SONGS.find((s) => s.id === 's2_kompass'); });
  await shot('l02-lat', 300);
  await ev(() => { window.__bb.S.nivaVal = 'f'; }); await shot('l03-lat-fyrmastare', 200);
  await ev(() => { window.__bb.S.nivaVal = 'n'; });
  await modal('shop', {}); await shot('l04-butik', 300);
  await ev(() => { const { S } = window.__bb; S.offer = Date.now(); S.offerK = 'stormnatten'; }); await modal('shop', {}); await shot('l05-butik-erbjudande', 300);
  await modal('offer', { k: 'stormnatten' }); await shot('l06-erbjudande', 300);
  await modal('story', { ii: 0 }); await shot('l07-berattelse', 400);
  await modal('harbor', {}); await shot('l08-hamn', 300);
  await closeAll(); await ev(() => { window.__bb.G.nyO = { ii: 1, t0: null }; }); await shot('l09-ny-o', 900);
  await closeAll(); await pg.waitForTimeout(2200);
  await ev(() => { window.__bb.G.modal = null; });
  // Stormnatten: blixten
  await ev(() => window.__bb.startRun(window.__bb.SONGS.find((s) => s.id === 's3_blixt')));
  await shot('l10-segling-storm', 300);
  await waitState('play'); AUTO(0.7);
  await pg.waitForFunction(() => window.__bb.currentRun()?.bolt, null, { timeout: 40000 }).catch(() => {});
  await shot('l11-blixt', 40);
  await shot('l12-storm', 2500);
  await ev(() => { window.__autoStop = true; window.__bb.quitRun(); window.__bb.goHome(); });
  // Dimskär och Valfjärden
  for (const [id, n] of [['s2_dimljus', 'l13-dimskar'], ['s4_valsang', 'l14-valfjarden']]) {
    await ev((id) => window.__bb.startRun(window.__bb.SONGS.find((s) => s.id === id)), id);
    await waitState('play'); AUTO(0.6); await shot(n, 9000);
    await ev(() => { window.__autoStop = true; window.__bb.quitRun(); window.__bb.goHome(); });
  }
  // snabbstorm och övning
  await ev(() => window.__bb.startRun(window.__bb.SONGS.find((s) => s.id === 's1_nordan'), { kort: true }));
  await waitState('play'); AUTO(0.95); await shot('l15-snabbstorm', 5000);
  fakta.kort = await ev(() => { const R = window.__bb.currentRun(); return { off: R.off, toner: R.run.notes.length, skepp: R.run.ships, sista: R.lastT }; });
  await waitState('outro', 50000); await pg.waitForFunction(() => window.__bb.G.modal === 'result', null, { timeout: 8000 }); await shot('l16-snabb-resultat', 2200);
  await closeAll();
  await ev(() => window.__bb.startRun(window.__bb.SONGS.find((s) => s.id === 's1_vals'), { practice: true }));
  await waitState('play'); AUTO(0.8); await shot('l17-ova', 5000);
  await ev(() => window.__bb.finishNow()); await pg.waitForTimeout(400); await shot('l18-ova-resultat', 1800);
  await closeAll(); await ev(() => { window.__autoStop = true; window.__bb.goHome(); });
  // dagens storm: I dag och Veckans storm (s5). Söndag 20 dec hör till vecka 51, måndag 21 dec till vecka 52.
  await ev(() => { const { S } = window.__bb; S.daily = { '2026-12-20': { done: true, score: 9000, stars: 2, tries: 1 }, '2026-12-21': { done: true, score: 21000, stars: 3, tries: 2 } }; });
  await modal('daily', {}); await shot('l19-dagens', 600);
  await tapL(117 + 60, await ev(() => { const V = window.__bb.V; return V.top + 4 + (V.H - V.top - V.bot - 270) / 2 + 14 + 50 + 46 + 4; }));
  await shot('l20-veckans', 400);
  fakta.vecka = await ev(() => window.__st8.filter((n) => /vecka/.test(n)));
}
console.log(JSON.stringify(fakta, null, 1));
console.log(errs.length ? 'FEL:\n' + [...new Set(errs)].join('\n') : 'inga fel');
await br.close(); srv.close();
