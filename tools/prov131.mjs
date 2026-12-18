import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'fs';
const SPRAK = process.env.SPRAK || 'sv', OUT = 'shots/131/' + SPRAK + '/';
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
// Prov för 1.3.1 (s7 Sälskären): låst ö med 30 ★, öppen ö med alla stjärnor, en låt på ön och berättelsen.
//   SPRAK=sv node tools/prov131.mjs
const spar = (stj) => ev((stj) => {
  const { S, SONGS, persist } = window.__bb, b = {};
  for (const s of SONGS) if (s.island !== 'sal') b[s.id] = { score: 30000, stars: stj, acc: 0.85, ships: s.ships, plays: 2 };
  Object.assign(S, { best: b, cargo: 150, cargoTotal: 900, built: 2, plays: 40, sessions: 9, seen: { first: 1, intro: 1, guide: 1, tour: 1, ny12: 1, fyren: 1, butik: 1, o_val: 1 }, days: ['2026-12-19', '2026-12-20'] });
  persist(); localStorage.removeItem('beacon.kop'); location.reload();
}, stj);
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${SPRAK}&notch=1&dag=2026-12-21`);
await pg.waitForFunction(() => window.__bb?.ready, null, { timeout: 20000 });
// 20 låtar × 1 ★ + några: under 42 → Sälskären låst. Nästa låt pekar på Sälskären när allt annat är spelat.
await spar(2);
await pg.waitForFunction(() => window.__bb?.ready, null, { timeout: 20000 }); await closeAll();
await shot('s01-hem-last', 900);
fakta.last = await ev(() => ({ stj: window.__bb.SONGS.filter((s) => s.island !== 'sal').length * 2 }));
await spar(3);
await pg.waitForFunction(() => window.__bb?.ready, null, { timeout: 20000 }); await closeAll();
await shot('s02-hem-oppen', 900);
await modal('song', { song: await ev(() => window.__bb.SONGS.find((s) => s.id === 's5_salvals')) });
await ev(() => { window.__bb.G.mdata.song = window.__bb.SONGS.find((s) => s.id === 's5_salvals'); });
await shot('s03-lat', 300);
await closeAll();
for (const [id, n] of [['s5_salvals', 's04-spel-salvals'], ['s5_salkungen', 's05-spel-salkungen']]) {
  await ev((id) => window.__bb.startRun(window.__bb.SONGS.find((s) => s.id === id)), id);
  await shot(n + '-segling', 400);
  await waitState('play'); AUTO(0.85); await shot(n, 9000);
  fakta[id] = await ev(() => { const R = window.__bb.currentRun(); return { toner: R.run.notes.length, skepp: R.run.ships, sista: R.lastT }; });
  await ev(() => { window.__autoStop = true; window.__bb.quitRun(); window.__bb.goHome(); });
}
await modal('story', { ii: 4 }); await shot('s06-berattelse', 500);
console.log(JSON.stringify(fakta));
console.log(errs.length ? 'FEL:\n' + errs.join('\n') : 'inga fel');
await br.close(); srv.close(); process.exit(errs.length ? 1 : 0);
