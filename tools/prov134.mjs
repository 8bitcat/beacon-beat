// Balansprovet (1.3.4): en ny spelare i 390×844 som trycker på riktiga knappar i ~7 minuter, sedan de nya vyerna och gamla sparfiler.
//   node tools/prov134.mjs [ny|vyer|mastare|spar <mapp med sparfiler>]   SPRAK=de m.fl.   → shots/134/
import { chromium } from 'playwright'; import { startServer } from './serve.mjs'; import fs from 'fs'; import path from 'path';
const DEL = process.argv[2] || 'ny', SPRAK = process.env.SPRAK || 'sv', OUT = `shots/134/${SPRAK}/`; fs.mkdirSync(OUT, { recursive: true });
const PORT = 9500 + Math.floor(Math.random() * 300), srv = await startServer(PORT), br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=d3d11'] }), errs = [];
async function ny(spar) {
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' })); await ctx.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 404, body: '' }));
  await ctx.route('**/beaconbeat.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
  if (spar) await ctx.addInitScript((l) => { if (!localStorage.getItem('prov')) { for (const [k, v] of Object.entries(l)) localStorage.setItem(k, v); localStorage.setItem('prov', '1'); } }, spar);
  const pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message + (e.stack || '').split('\n').slice(1, 3))); pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|AudioContext/.test(m.text())) errs.push(m.text()); });
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${SPRAK}&notch=1&stats8=1`); await pg.waitForFunction(() => window.__bb?.ready, null, { timeout: 30000 });
  const ev = (f, a) => pg.evaluate(f, a), shot = async (n, v = 400) => { await pg.waitForTimeout(v); await pg.screenshot({ path: OUT + n + '.png' }); };
  const modal = async (m, d = {}) => { await ev(([m, d]) => { const G = window.__bb.G; if (d.id) d.song = window.__bb.SONGS.find((s) => s.id === d.id); G.queue = []; G.modal = m; G.mdata = d; G.mT = G.t - 1; }, [m, d]); };
  // tryck på en punkt i spelets egna mått
  const tryck = async (x, y) => { const p = await ev(([x, y]) => { const r = document.getElementById('game').getBoundingClientRect(), V = window.__bb.V; return [r.left + x * r.width / V.W, r.top + y * r.height / V.H]; }, [x, y]); await pg.mouse.click(...p); await pg.waitForTimeout(350); };
  const ruta = async (r) => tryck(r[0] + r[2] / 2, r[1] + r[3] / 2);
  // spelaren: trycker i takt på 88 % av bojarna med ungefär 45 ms spridning
  const spela = () => ev(() => { const cv = document.getElementById('game'), klar = new Set(); let hold = null, upp = null; clearInterval(window.__sp);
    const f = (t, dx = 0) => { const r = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 7, clientX: r.left + r.width * 0.45 + dx, clientY: r.top + r.height * 0.82, isPrimary: true })); };
    window.__sp = setInterval(() => { const R = window.__bb.currentRun(), st = window.__bb.songNow(); if (!R?.run || st == null || R.state !== 'play') return;
      if (upp && st >= upp) { f('pointerup'); upp = null; } if (hold && st >= hold.end) { f('pointerup'); hold = null; }
      for (const n of R.run.notes) { if (klar.has(n) || n.res) continue; n.__d ??= (Math.random() - 0.5) * 0.09; if (n.t + n.__d > st) break; klar.add(n); if (Math.random() > 0.88 || hold) continue; f('pointerdown'); if (n.type === 'swipe') { f('pointermove', 30); f('pointerup', 30); } else if (n.type === 'hold') hold = n; else upp = st + 0.06; } }, 8); });
  return { pg, ev, shot, modal, tryck, ruta, spela, stang: () => ctx.close() };
}
if (DEL === 'ny') {
  const P = await ny(), t0 = Date.now(), T = () => Math.round((Date.now() - t0) / 1000), rad = []; await P.spela(); let sk = null, latar = 0, hus = 0, sist = '';
  const V = await P.ev(() => ({ W: window.__bb.V.W, H: window.__bb.V.H }));
  while (T() < +(process.env.SEK || 420)) {
    await P.pg.waitForTimeout(250);
    const l = await P.ev(() => { const b = window.__bb, R = b.currentRun(); return { sk: R?.run?.shipDone.filter((x) => x === 'saved').length || 0, scr: b.G.screen, modal: b.G.modal, tour: b.G.tour, q: b.G.queue.length, lat: R?.song?.id, niva: R?.niva, S: { built: b.S.built, cargo: b.S.cargo, plays: b.S.plays, ships: b.S.ships, niva: b.S.niva } }; });
    if (sk == null && l.sk) { sk = T(); rad.push(`${sk} s: första skeppet räddat`); await P.shot('ny-forsta-skeppet', 0); }
    if (l.S.plays > latar) { latar = l.S.plays; rad.push(`${T()} s: låt ${latar} klar (${l.S.ships} skepp, ${l.S.cargo} last)`); }
    const h = l.S.built + Object.values(l.S.niva).reduce((n, v) => n + v - 1, 0); if (h > hus) { hus = h; rad.push(`${T()} s: bygge ${hus} (last kvar ${l.S.cargo})`); }
    if (l.scr === 'spel') continue;
    if (l.modal === 'harbor') { await P.pg.waitForTimeout(500); // den gröna knappen: leta rätt på den genom att trycka nedåt i rutans mitt
      for (let y = V.H * 0.52; y < V.H * 0.75; y += 8) { const f = await P.ev(() => window.__bb.S.built); await P.tryck(V.W / 2, y); if (await P.ev(() => window.__bb.S.built) > f || await P.ev(() => window.__bb.G.modal) !== 'harbor') break; }
      await P.shot('ny-hamn', 600); await P.ev(() => window.__bb.G.modal === 'harbor' && window.__bb.G.close()); continue; }
    if (l.modal === 'result') { await P.pg.waitForTimeout(1500); await P.shot('ny-resultat-' + latar, 0); await P.ev(() => window.__bb.G.close()); continue; }
    if (l.modal === 'gift') { await P.ev(() => window.__bb.G.close()); continue; }
    if (l.modal) { if (sist !== l.modal) await P.shot('ny-ruta-' + l.modal, 0); sist = l.modal; await P.ev(() => window.__bb.G.close()); continue; }
    if (l.q) continue;
    const mal = await P.ev((s) => window.__tour[s], l.tour || (l.S.cargo >= (await P.ev(() => window.__bb.nextBuilding()?.cost ?? 1e9)) ? 'hamn' : 'spela')); if (!l.tour) await P.shot('ny-hem-' + latar, 0);
    if (mal) await P.ruta(mal);
  }
  console.log(rad.join('\n')); await P.stang();
}
if (DEL === 'vyer') {
  const P = await ny(); await P.ev(() => { const { S, SONGS, persist } = window.__bb, b = {}; for (const s of SONGS.slice(0, 9)) b[s.id] = { score: 30000, stars: 3, acc: 0.95, ships: s.ships, plays: 2 }; Object.assign(S, { best: b, cargo: 260, built: 6, niva: { brygga: 3, bod: 2, lager: 2 }, plays: 20, sessions: 6, ships: 230, seen: { first: 1, intro: 1, guide: 1, tour: 1, ny12: 1 }, streak: { n: 5, last: '2026-12-10', best: 5, freeze: '' } }); persist(); location.reload(); });
  await P.pg.waitForTimeout(1500); await P.pg.waitForFunction(() => window.__bb?.ready); await P.modal(null); await P.shot('v01-hem', 700);
  await P.modal('harbor'); await P.shot('v02-hamn'); await P.modal('song', { id: 's1_lugna' }); await P.shot('v03-lat-oppen'); await P.modal('song', { id: 's2_kompass' }); await P.shot('v04-lat-last');
  await P.modal('streak'); await P.shot('v05-svit'); await P.modal('shop'); await P.shot('v06-butik'); await P.ev(() => { const { S } = window.__bb; S.offer = Date.now(); S.offerK = 'stormnatten'; }); await P.modal('shop'); await P.shot('v07-butik-erbj'); await P.modal('offer', { k: 'stormnatten' }); await P.shot('v08-erbj');
  await P.modal('fyren'); await P.shot('v09-lampan'); await P.ev(() => { const { S } = window.__bb; S.cargo = 90000; S.built = 14; for (const k of ['brygga', 'bod', 'lager', 'stuga', 'rokeri', 'krog', 'varv', 'marknad', 'kapell', 'fyrgard', 'utkik', 'isbod', 'raddning', 'museum']) S.niva[k] = 9; }); await P.modal('harbor'); await P.shot('v10-hamn-full');
  const trangt = await P.ev(() => [...(window.__trangt || [])]); console.log('för långa texter:', trangt.join(' | ') || 'inga'); await P.stang();
}
if (DEL === 'spar') for (const f of fs.readdirSync(process.argv[3]).filter((x) => /^s\w+\.json$/.test(x))) {
  const lag = JSON.parse(fs.readFileSync(path.join(process.argv[3], f), 'utf8')), P = await ny(lag), fore = JSON.parse(lag['beacon.save']);
  await P.modal(null); await P.shot('spar-' + f.replace('.json', ''), 900); await P.modal('harbor'); await P.shot('spar-' + f.replace('.json', '') + '-hamn');
  const e = await P.ev(() => ({ last: window.__bb.S.cargo, built: window.__bb.S.built, ny: window.__bb.S.ny, nasta: window.__bb.nextBuilding()?.id, best: Object.keys(window.__bb.S.best).length })); const ok = e.last >= fore.cargo && e.built === fore.built && e.ny === (fore.ny || 0) && e.nasta === "stuga" && e.best === Object.keys(fore.best).length; if (!ok) errs.push(f + ' ' + JSON.stringify(e));
  console.log(ok ? 'OK ' : 'FEL', f, JSON.stringify(e)); await P.stang();
}
if (DEL === 'mastare') {   // 149 skepp: nästa räddade skepp öppnar Fyrmästaren på första låten, SPELA startar den, och en låst låt faller tillbaka på Normal
  const P = await ny(); await P.ev(() => { const { S, SONGS, persist } = window.__bb, b = {}; for (const s of SONGS) b[s.id] = { score: 30000, stars: 3, acc: 0.95, ships: s.ships, plays: 2 }; Object.assign(S, { best: b, cargo: 100, built: 5, plays: 20, sessions: 2, ships: 149, seen: { first: 1, intro: 1, guide: 1, tour: 1, ny12: 1 }, streak: { n: 6, last: '2026-12-01', best: 6, freeze: '' } }); persist(); location.reload(); });
  await P.pg.waitForTimeout(1500); await P.pg.waitForFunction(() => window.__bb?.ready); await P.modal(null);
  const slut = async () => { await P.spela(); await P.pg.waitForFunction(() => window.__bb.currentRun()?.state === 'play', null, { timeout: 30000 }); await P.pg.waitForFunction(() => window.__bb.G.modal === 'result', null, { timeout: 150000 }); };
  await P.ev(() => window.__bb.startRun(window.__bb.SONGS[3], { kort: true })); await slut(); await P.pg.waitForTimeout(500); await P.ev(() => window.__bb.G.close()); await P.shot('m01-oppnad', 500);
  const m1 = await P.ev(() => ({ modal: window.__bb.G.modal, titel: window.__bb.G.mdata?.title, skepp: window.__bb.S.ships })); await P.modal(null); await P.shot('m02-hem', 500);
  await P.ruta(await P.ev(() => window.__tour.spela)); await P.pg.waitForTimeout(800); const m2 = await P.ev(() => ({ lat: window.__bb.currentRun().song.id, niva: window.__bb.currentRun().niva }));
  await P.ev(() => { window.__bb.S.nivaVal = 'f'; }); await slut(); const m3 = await P.ev(() => ({ svit: window.__bb.S.streak.n, best: Object.keys(window.__bb.S.best).join() })); await P.shot('m03-resultat', 2000);
  console.log(JSON.stringify([m1, m2, m3])); if (m1.modal !== 'reward' || m2.niva !== 'f' || m2.lat !== 's1_lugna' || m3.svit < 7 || !/s1_lugna@f/.test(m3.best)) errs.push('mästarprovet stämmer inte'); await P.stang();
}
console.log(errs.length ? 'FEL:\n' + [...new Set(errs)].join('\n') : 'INGA SIDFEL'); await br.close(); srv.close(); process.exit(errs.length ? 1 : 0);
