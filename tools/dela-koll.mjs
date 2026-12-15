// Prov av delningen och «Fler spel» (2026-12-15): node tools/dela-koll.mjs
// 1. «Bjud in en vän» och dagens storm ska dela https://apps.apple.com/app/id6846888541 – aldrig 8bitcat.io/github.io.
// 2. «Fler spel» ska visa listan från appar.8bitcat.io/flerspel (riktigt nät) och reservlistan när nätet är borta.
// Skärmbilder i shots/dela/. Avslutar med exit 1 om något prov fallerar.
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const PORT = 9887 + Math.floor(Math.random() * 500);
const srv = await startServer(PORT);
const br = await chromium.launch();
fs.mkdirSync('shots/dela', { recursive: true });
const fel = [];
const ok = (villkor, text) => { console.log((villkor ? '✓ ' : '✗ ') + text); if (!villkor) fel.push(text); };

async function sida(offline) {
  const pg = await br.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2 });
  const errs = [];
  pg.on('pageerror', (e) => errs.push(e.message));
  pg.on('console', (m) => { if (m.type() === 'error' && !/AudioContext|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/beaconbeat.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[]}' }));
  if (offline) { await pg.route('**/appar.8bitcat.io/**', (r) => r.abort()); await pg.route('**/*.mzstatic.com/**', (r) => r.abort()); }
  // fånga det som delas: navigator.share och urklippet
  await pg.addInitScript(() => {
    window.__delat = [];
    navigator.share = async (d) => { window.__delat.push(d); };
    navigator.canShare = () => false;
  });
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv&notch=1`);
  await pg.waitForFunction(() => window.__bb?.ready, null, { timeout: 20000 });
  await pg.evaluate(() => { window.__bb.S.seen.first = 1; window.__bb.S.seen.guide = 1; window.__bb.G.close?.(); });
  return { pg, errs };
}
const delatOk = (d) => d && /https:\/\/apps\.apple\.com\/app\/id6846888541/.test(`${d.url || ''} ${d.text || ''}`) && !/8bitcat\.io|github\.io/.test(`${d.url || ''} ${d.text || ''}`);

// --- med nät ---
{
  const { pg, errs } = await sida(false);
  await pg.evaluate(() => window.__bb.G.invite());
  await pg.waitForTimeout(300);
  const inv = await pg.evaluate(() => window.__delat.at(-1));
  console.log('  bjud in:', JSON.stringify(inv));
  ok(delatOk(inv), 'Bjud in en vän delar App Store-länken');
  ok(/123 456/.test(inv?.text || ''), 'Bjud in en vän har koden i texten');
  const res = await pg.evaluate(async () => {
    const m = await import('./js/share.js'); const d = await import('./js/daily.js'); const { S } = window.__bb;
    const ds = d.dailyStorm('2026-12-15'); await m.shareResult({ ...ds, rec: { score: 31000, stars: 2, done: true } });
    return window.__delat.at(-1);
  });
  console.log('  resultat:', JSON.stringify(res));
  ok(delatOk(res), 'Dagens storm delar App Store-länken');
  await pg.evaluate(() => { window.__bb.G.modal = 'more'; });
  await pg.waitForFunction(() => document.readyState === 'complete');
  await pg.waitForTimeout(3500);
  const lista = await pg.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => k.startsWith('flerspel8:'))) || 'null'));
  ok(lista?.appar?.length > 3, `Fler spel hämtade ${lista?.appar?.length || 0} spel från appar.8bitcat.io`);
  ok(!lista?.appar?.some((a) => a.bundle === 'io.eightbitcat.beaconbeat'), 'Beacon Beat själv finns inte i listan');
  await pg.screenshot({ path: 'shots/dela/fler-spel-nat.png' });
  ok(!errs.length, 'inga fel i konsolen' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await pg.close();
}
// --- utan nät ---
{
  const { pg, errs } = await sida(true);
  await pg.evaluate(() => { window.__bb.G.modal = 'more'; });
  await pg.waitForTimeout(1500);
  await pg.screenshot({ path: 'shots/dela/fler-spel-utan-nat.png' });
  const har = await pg.evaluate(() => Object.keys(localStorage).some((k) => k.startsWith('flerspel8:')));
  ok(!har, 'utan nät sparas ingen lista (reservlistan visas)');
  ok(!errs.length, 'inga fel i konsolen utan nät' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await pg.close();
}
await br.close(); srv.close?.();
console.log(fel.length ? `DELAKOLL: ${fel.length} fel` : 'DELAKOLL GODKÄND');
process.exit(fel.length ? 1 : 0);
