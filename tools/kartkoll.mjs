// Kollar att varje låt laddar sin musik och sin beatkarta (inte syntkartan). node tools/kartkoll.mjs
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = 9300 + Math.floor(Math.random() * 500);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const pg = await br.newPage({ viewport: { width: 393, height: 852 } });
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/beaconbeat.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[]}' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=en`);
await pg.waitForTimeout(2000);
await pg.mouse.click(196, 500);
const ut = await pg.evaluate(async () => {
  const { loadMap } = await import('./js/rytm.js');
  const { loadSong } = await import('./js/sound.js');
  const rader = [];
  for (const s of window.__bb.SONGS) {
    const buf = await loadSong(s.id).catch(() => null);
    const m = (await loadMap(s.id).catch((e) => ({ fel: e.message }))) || { synth: true };
    rader.push(`${s.id.padEnd(11)} musik ${buf ? buf.duration.toFixed(0) + ' s' : 'SAKNAS'} · karta ${m.synth ? 'SYNT' : m.fel ? 'FEL ' + m.fel : m.bpm + ' bpm, ' + m.beats.length + ' slag'}`);
  }
  return rader.join('\n');
});
console.log(ut);
await br.close(); srv.close();
