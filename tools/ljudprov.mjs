// Ljudprovet (Carls ljudval 16 dec): avkodar varje ljudfil i webbläsaren (musik + effekter, inte tom), spelar tre
// banor en stund (lugn, storm, Valfjärdens final) och kollar att låten laddats, att låttiden går och att inga
// konsolfel kommer. Skärmbilder i shots/ljud-*.png. Exit 0 = godkänt.
//   node tools/ljudprov.mjs
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const PORT = 9887 + Math.floor(Math.random() * 500);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
const fel = [];
pg.on('console', (m) => { if (m.type() === 'error') fel.push(m.text()); });
pg.on('pageerror', (e) => fel.push(String(e)));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv`);
await pg.waitForFunction(() => window.__bb?.ready, null, { timeout: 20000 });
await pg.mouse.click(195, 700);

const SFX = ['klick', 'oppna', 'stang', 'fel', 'slag1', 'slag2', 'slag3', 'miss', 'perfekt', 'mistlur', 'aska', 'skepp_raddat', 'skepp_kras', 'stjarna', 'vinst', 'forlust', 'ny_o', 'bygga', 'last', 'kop', 'gava', 'kista', 'streak', 'amb_hav', 'amb_storm'];
const avk = await pg.evaluate(async (sfx) => {
  const ac = new AudioContext(), ut = [];
  const filer = [...sfx.map((n) => `audio/sfx/${n}.m4a`), 'audio/music/meny.m4a', ...window.__bb.SONGS.map((s) => `audio/music/${s.id}.m4a`)];
  for (const f of filer) {
    try {
      const b = await ac.decodeAudioData(await (await fetch(f)).arrayBuffer());
      const d = b.getChannelData(0); let topp = 0; for (let i = 0; i < d.length; i += 7) topp = Math.max(topp, Math.abs(d[i]));
      ut.push({ f, sek: +b.duration.toFixed(2), topp: +topp.toFixed(2), ok: b.duration > 0.05 && topp > 0.05 });
    } catch (e) { ut.push({ f, ok: false, fel: String(e) }); }
  }
  return ut;
}, SFX);
let bad = avk.filter((x) => !x.ok);
console.log(`avkodade ${avk.length} filer, ${bad.length} fel`);
for (const x of bad) console.log('  FEL', JSON.stringify(x));

const banor = [];
for (const id of ['s1_lugna', 's3_aska', 's4_fjordkung']) {
  await pg.evaluate(async (id) => { const s = window.__bb.SONGS.find((x) => x.id === id); window.__bb.S.seen.first = 1; await window.__bb.startRun(s, {}); }, id);
  await pg.waitForTimeout(7000);
  const r = await pg.evaluate(() => { const R = window.__bb.currentRun(); return { buf: !!R?.buf, dur: R?.buf?.duration || 0, t: window.__bb.songNow?.() ?? null, state: R?.state }; });
  await pg.screenshot({ path: `shots/ljud-${id}.png` });
  const ok = r.buf && r.dur > 30 && r.state === 'play' && r.t > 1;
  banor.push({ id, ...r, ok });
  console.log(`${ok ? 'OK ' : 'FEL'} ${id}: låt laddad ${r.buf} (${r.dur.toFixed(1)} s), låttid ${Number(r.t).toFixed(1)} s, läge ${r.state}`);
  await pg.evaluate(() => window.__bb.quitRun());
  await pg.waitForTimeout(500);
}
const ok = !bad.length && banor.every((b) => b.ok) && !fel.length;
if (fel.length) console.log('konsolfel:', fel.slice(0, 10));
console.log(ok ? 'LJUDPROV: GODKÄNT' : 'LJUDPROV: UNDERKÄNT');
fs.mkdirSync('ut', { recursive: true });
fs.writeFileSync('ut/ljudprov.json', JSON.stringify({ avk, banor, fel }, null, 1));
await br.close(); srv.close?.(); process.exit(ok ? 0 : 1);
