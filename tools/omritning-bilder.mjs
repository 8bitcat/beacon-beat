// Före- och efterbilder till omritningen: alla vyer, tio sidor samtidigt (under 1 min).
//   node tools/omritning-bilder.mjs fore|efter [vy,vy…]   → tools/out/omritning/<vy>-<fore|efter>.png   (SPRAK=de för andra språk)
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const NAR = process.argv[2] || 'efter', BARA = process.argv[3] ? process.argv[3].split(',') : null, SPRAK = process.env.SPRAK || 'sv';
const OUT = process.env.UT || 'tools/out/omritning/'; fs.mkdirSync(OUT, { recursive: true });
const PORT = 9500 + Math.floor(Math.random() * 400), srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=d3d11'] });
const errs = [];
const spela = (id, o = {}, ms = 7000) => async (h) => { await h.ev(([id, o]) => { const b = window.__bb; window.__kor = b.startRun(b.SONGS.find((s) => s.id === id), o); }, [id, o]); await h.play(); await h.auto(o.andel ?? 0.95); await h.vanta(ms); };
const ruta = (m, d = {}, ms = 500) => async (h) => { await h.modal(m, d); await h.vanta(ms); };
const VYER = {
  // spelet
  'spel-seglats': async (h) => { await h.ev(() => { const b = window.__bb; b.startRun(b.SONGS[1]); }); await h.vanta(450); },
  'spel-sillholmen': spela('s1_sill'), 'spel-dimskar': spela('s2_mistlur'), 'spel-stormnatten': spela('s3_aska'), 'spel-valfjarden': spela('s4_valsang'), 'spel-salskaren': spela('s5_salvals'),
  'spel-blixt': async (h) => { await spela('s3_blixt', {}, 500)(h); await h.pg.waitForFunction(() => window.__bb.currentRun()?.bolt, null, { timeout: 40000 }).catch(() => {}); },
  'spel-fara': spela('s1_nordan', { andel: 0.15 }, 9000),
  'spel-guide': async (h) => { await h.ev(() => { const b = window.__bb; b.startRun(b.SONGS[0], { tutorial: true }); }); await h.play(); await h.vanta(1500); },
  'spel-slut': async (h) => { await spela('s1_sill', { kort: true }, 2500)(h); await h.ev(() => { const R = window.__bb.currentRun(); for (let i = 0; i < R.run.ships; i++) R.run.shipDone[i] = 'saved'; for (const n of R.run.notes) n.res = n.res || 'perfekt'; R.lastT = 0; }); await h.pg.waitForFunction(() => window.__bb.currentRun()?.state === 'outro', null, { timeout: 9000 }); await h.vanta(1500); },
  'spel-paus': async (h) => { await spela('s1_vals', {}, 1500)(h); await h.modal('pause'); await h.vanta(300); },
  // sjökortet
  ...Object.fromEntries([['sillholmen', 0], ['dimskar', 1], ['stormnatten', 2], ['valfjarden', 3], ['salskaren', 4]].map(([n, i]) => ['kort-' + n, async (h) => { await h.spar({ alla: 1 }); await h.o(i); }])),
  'kort-last': async (h) => { await h.o(2); },
  'kort-ny-o': async (h) => { await h.ev(() => { window.__bb.G.nyO = { ii: 1, t0: null }; }); await h.vanta(1500); },
  'kort-guide': async (h) => { await h.ev(() => { window.__bb.G.tour = 'hamn'; }); await h.vanta(300); },
  // rutorna
  lat: async (h) => { await h.ev(() => { const b = window.__bb; b.G.mdata = { song: b.SONGS.find((s) => s.id === 's1_sill') }; b.G.mT = b.G.t - 1; b.G.modal = 'song'; }); await h.vanta(400); },
  resultat: async (h) => { await h.ev(() => { const b = window.__bb; b.G.queue = []; b.G.modal = 'result'; b.G.mT = b.G.t - 1; b.G.mdata = { song: b.SONGS.find((s) => s.id === 's2_mistlur'), r: { grade: 'S', stars: 3, score: 61840, saved: 10, ships: 10, acc: 0.96, maxCombo: 118 }, res: { newBest: true, medal: 'krona' }, cargo: 100, t0: b.G.t - 4 }; }); await h.vanta(2200); },
  'hamnen-start': ruta('harbor'), hamnen: async (h) => { await h.spar({ built: 14 }); await h.modal('harbor'); await h.vanta(500); },
  gava: ruta('gift'), sviten: ruta('streak'), butik: ruta('shop'),
  'butik-nere': ruta('shop', { mark: 'norrsken' }, 900),
  'erbjudande-lotsen': ruta('offer', { k: 'lotsen' }), 'erbjudande-storm': ruta('offer', { k: 'stormnatten' }), 'erbjudande-val': ruta('offer', { k: 'valfjarden' }),
  lanterninen: async (h) => { await h.ev(() => { const S = window.__bb.S; Object.assign(S.glas, { rubin: 1, smaragd: 1 }); Object.assign(S.djur, { mas: 1, katt: 1, sal: 1, lunne: 1, val: 1 }); S.djurVal = 'lunne'; }); await h.modal('fyren'); await h.vanta(400); },
  norrsken: ruta('event'), dagens: ruta('daily', {}, 1200), vanner: ruta('friends', {}, 1200), installningar: ruta('settings'), takt: ruta('calib'),
  berattelse: ruta('story', { ii: 0 }), 'ny-o': ruta('reward', { island: 1, title: 'Dimskär är öppen!', body: 'Tät dimma och skär som inte syns.' }),
  'nytt-djur': ruta('reward', { djur: 'katt', title: 'Fyrkatten flyttar in!', body: 'Sover helst på den varma lampan.' }),
  ...Object.fromEntries([0, 1, 2, 3, 4].map((i) => ['guide-' + (i + 1), async (h) => { await h.ev((i) => { window.__bb.G.guideStep = i; }, i); await h.modal('guide'); await h.vanta(300); }])),
  notiser: ruta('notis'),
  delningsbild: async (h) => { const d = await h.ev(async () => { const s = await import('./js/share.js'); const b = window.__bb; return s.shareCanvas({ song: b.SONGS[1], n: 7, rec: { stars: 3, score: 42650 } }).toDataURL('image/png'); }); h.fil = Buffer.from(d.split(',')[1], 'base64'); },
};
const ko = Object.keys(VYER).filter((n) => !BARA || BARA.some((b) => n === b || (b.endsWith('*') && n.startsWith(b.slice(0, -1)))));
async function tag(namn) {
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: +(process.env.DPR || 2), isMobile: true, hasTouch: true });
  try {
    await ctx.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' })); await ctx.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 404, body: '' }));
    await ctx.route('**/beaconbeat.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[{"kod":"222333","namn":"Foggy Puffin","rang":14,"streak":4,"inne":true,"idag":{"stjarnor":2,"tips":18400},"vecka":{"tips":52000}},{"kod":"444555","namn":"Rusty Anchor","rang":6,"streak":0,"inne":false,"idag":null}]}' }));
    await ctx.addInitScript(() => { window.__prov = true; window.stats8 = { start() {}, h() {} };
      if (!localStorage.getItem('beacon.save')) { const b = {}; for (const [k, s] of [['s1_lugna', 3], ['s1_sill', 3], ['s1_nordan', 2], ['s1_vals', 3], ['s2_dimljus', 2]]) b[k] = { score: 41200, stars: s, acc: 0.93, ships: 7, plays: 2 }; b.s1_lugna.krona = 1; b.s1_sill.lampa = 1;
        localStorage.setItem('beacon.save', JSON.stringify({ v: 1, best: b, cargo: 310, cargoTotal: 1100, built: 5, plays: 14, sessions: 6, ships: 60, gift: { i: 2, last: '2026-12-20' }, streak: { n: 6, last: '2026-12-20', best: 6, freeze: '' }, freezes: 1, days: ['2026-12-19', '2026-12-20'], daily: {}, nick: 'Brave Lantern', seen: { first: 1, intro: 1, guide: 1, tour: 1, ny12: 1, tip_tap: 1, tip_hold: 1, tip_swipe: 1 }, offer: Date.now(), offset: 0 })); } });
    const pg = await ctx.newPage();
    pg.on('pageerror', (e) => errs.push(namn + ': ' + e.message + ' ' + (e.stack || '').split('\n')[1])); pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(namn + ': ' + m.text()); });
    const redo = () => pg.waitForFunction(() => window.__bb?.ready, null, { timeout: 30000 });
    const ev = (f, a) => pg.evaluate(f, a), stang = () => ev(() => { const G = window.__bb.G; G.queue = []; G.modal = null; G.mdata = null; G.closing = null; G.tour = null; });
    const h = { pg, ev, vanta: (ms) => pg.waitForTimeout(ms),
      play: () => pg.waitForFunction(() => window.__bb.currentRun()?.state === 'play', null, { timeout: 30000 }),
      modal: (m, d = {}) => ev(([m, d]) => { const G = window.__bb.G; G.queue = []; G.modal = m; G.mdata = d; G.mT = G.t - 1; }, [m, d]),
      spar: async (o) => { await ev((o) => { const { S, SONGS, persist } = window.__bb; if (o.alla) { for (const s of SONGS) S.best[s.id] = { score: 40000, stars: 3 - (s.k % 2), acc: 0.9, ships: s.ships, plays: 2 }; S.built = 9; } if (o.built) S.built = o.built; persist(); location.reload(); }, o); await pg.waitForTimeout(300); await redo(); await stang(); },
      o: async (i) => { // bläddra till ön med pilarna
        for (let n = 0; n < 6; n++) await h.tryck(1); for (let n = 0; n < i; n++) await h.tryck(0); await pg.waitForTimeout(400); },
      tryck: async (bak) => { const p = await ev((bak) => { const V = window.__bb.V, r = document.getElementById('game').getBoundingClientRect(); const x = bak ? V.cx + 4 + 19 : V.cx + 4 + V.cw - 8 - 19, y = V.top + 4 + 52 + 19; return { x: r.left + x * r.width / V.W, y: r.top + y * r.height / V.H }; }, bak); await pg.mouse.click(p.x, p.y); await pg.waitForTimeout(90); },
      auto: (andel) => ev(async (andel) => { const sp = await import('./js/spel.js'), ry = await import('./js/rytm.js'), sett = new Set(); window.__auto = setInterval(() => { const R = sp.currentRun(); if (!R || R.state !== 'play' || R.paused) return; const st = sp.songNow(); if (st == null) return; for (const n of R.run.notes) { if (n.res || n.t - st > 0.012 || n.t - st < -0.05 || sett.has(n)) continue; sett.add(n); if (Math.random() > andel) continue; ry.press(R.run, n.t); if (n.type === 'swipe') ry.swipe(R.run); if (n.type !== 'hold') ry.release(R.run, n.t + 0.05); const T = window.__bb.G.t; R.pop = { res: 'perfekt', t0: T }; R.fx.push({ k: 'burst', t0: T, big: true }); R.flash = 1; R.lit = T; } if (R.run.holding && R.run.holding.end <= st) ry.release(R.run, R.run.holding.end); }, 8); }, andel) };
    await pg.goto(`http://127.0.0.1:${PORT}/?lang=${SPRAK}&notch=1&dag=2026-12-21`); await redo(); await stang(); await pg.waitForTimeout(200); await stang();
    await VYER[namn](h);
    const f = OUT + namn + '-' + NAR + '.png';
    if (h.fil) fs.writeFileSync(f, h.fil); else await pg.screenshot({ path: f });
    const tr = await ev(() => [...(window.__trangt || [])]); if (tr.length) errs.push(namn + ' trångt: ' + tr.join(' | '));
  } catch (e) { errs.push(namn + ' FEL ' + e.message.split('\n')[0]); }
  await ctx.close();
}
const t0 = Date.now(), n = ko.length;
await Promise.all(Array.from({ length: Math.min(10, n) }, async () => { while (ko.length) await tag(ko.shift()); }));
await br.close(); srv.close();
console.log(`${n} vyer på ${Math.round((Date.now() - t0) / 1000)} s`); console.log(errs.length ? [...new Set(errs)].join('\n') : 'inga fel');
