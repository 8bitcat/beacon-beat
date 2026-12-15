// Butikens texter på alla språk: App Store-sidan, köpen, Game Center och App Store-händelsen.
//   node tools/butik-texter.mjs ut     → tools/i18n/butik-kalla.json (engelska + svenska, med Apples längdgränser)
//   node tools/butik-texter.mjs koll   → kollar app/store/sprak/<språk>.json: alla nycklar och längdgränser, inga emojier
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { ASC_LOC } from '../asc/sprak.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const md = (fil) => {
  const MD = fs.readFileSync(path.join(ROOT, 'app', fil), 'utf8').replace(/\r\n/g, '\n');
  const b = (r) => (MD.match(new RegExp(`\\*\\*${r}\\*\\*[^\\n]*\\n\`\`\`\\n([\\s\\S]*?)\\n\`\`\``)) || [])[1];
  return { namn: b('Name'), undertitel: b('Subtitle'), promo: b('Promotional Text'), beskrivning: b('Description'), nyckelord: b('Keywords'), nytt: b("What's New") };
};
// asc-verktygen är skript: läs texterna ur källan utan att köra dem
const src = (f) => fs.readFileSync(path.join(ROOT, 'asc', f), 'utf8').replace(/\r\n/g, '\n');
const par = (s, nyckel) => { const m = s.match(new RegExp(`${nyckel}: \\[('(?:[^'\\\\]|\\\\.)*'(?:, '(?:[^'\\\\]|\\\\.)*')*)\\]`)); return m ? Function(`return [${m[1]}]`)() : null; };
function kalla(lang) {
  const k = lang === 'sv' ? 'sv' : "'en-US'";
  const iap = {};
  for (const m of src('asc-iap.mjs').matchAll(/sku: PFX \+ '(\w+)'[\s\S]*?\n {4}'en-US': \[[^\n]*/g)) {
    const rad = m[0].split('\n').pop();
    iap[m[1]] = lang === 'sv' ? par(rad, 'sv') : par(rad, "'en-US'");
  }
  const gc = src('asc-gamecenter.mjs'), ach = {}, lb = {};
  for (const m of gc.matchAll(/id: '(beaconbeat\.(ach|lb)\.\w+)'[^\n]*\n[^\n]*/g)) (m[2] === 'ach' ? ach : lb)[m[1]] = par(m[0].split('\n').pop(), lang === 'sv' ? 'sv' : 'en');
  const ev = src('asc-event.mjs'), event = {};
  for (const m of ev.matchAll(/\n {2}(\w+): \{\n {4}ref:[\s\S]*?text: \{\n([\s\S]*?)\n {4}\},/g)) event[m[1]] = par(m[2], lang === 'sv' ? 'sv' : 'en');
  void k;
  return { appstore: md(lang === 'sv' ? 'appstore.md' : 'appstore-en.md'), iap, ach, lb, event };
}
const GRANS = { appstore: { namn: 30, undertitel: 30, promo: 170, beskrivning: 4000, nyckelord: 100, nytt: 4000 }, iap: [30, 45], ach: [30, 200], lb: [30, 40, 40], event: [30, 50, 120] };
const cmd = process.argv[2] || 'ut';
if (cmd === 'ut') {
  const en = kalla('en'), sv = kalla('sv');
  const ut = { gränser: GRANS, en, sv };
  fs.writeFileSync(path.join(ROOT, 'tools', 'i18n', 'butik-kalla.json'), JSON.stringify(ut, null, 1));
  console.log('köp', Object.keys(en.iap).length, 'prestationer', Object.keys(en.ach).length, 'topplistor', Object.keys(en.lb).length, 'händelser', Object.keys(en.event).length, '→ tools/i18n/butik-kalla.json');
  for (const [del, o] of Object.entries(en)) for (const [k, v] of Object.entries(o)) if (v == null) console.log('SAKNAS i källan:', del, k);
}
if (cmd === 'koll') {
  const en = kalla('en');
  let fel = 0;
  const emoji = /\p{Extended_Pictographic}/u;
  for (const l of Object.keys(ASC_LOC)) {
    const f = path.join(ROOT, 'app', 'store', 'sprak', l + '.json');
    if (!fs.existsSync(f)) { console.log(l, 'SAKNAS'); fel++; continue; }
    const T = JSON.parse(fs.readFileSync(f, 'utf8')), brist = [];
    for (const [k, max] of Object.entries(GRANS.appstore)) { const v = T.appstore?.[k]; if (!v) brist.push(`appstore.${k} saknas`); else if (v.length > max) brist.push(`appstore.${k} ${v.length}/${max}`); else if (emoji.test(v)) brist.push(`appstore.${k} emoji`); }
    if (T.appstore?.nyckelord && /, /.test(T.appstore.nyckelord)) brist.push('nyckelord har mellanslag efter komma');
    for (const del of ['iap', 'ach', 'lb', 'event']) for (const id of Object.keys(en[del])) {
      const v = T[del]?.[id];
      if (!Array.isArray(v) || v.length !== en[del][id].length || v.some((x) => typeof x !== 'string' || (!x.trim() && del !== 'lb'))) { brist.push(`${del}.${id} saknas/fel form`); continue; }
      v.forEach((x, i) => { if (x.length > GRANS[del][i]) brist.push(`${del}.${id}[${i}] ${x.length}/${GRANS[del][i]}`); if (emoji.test(x)) brist.push(`${del}.${id} emoji`); });
    }
    console.log(l, ASC_LOC[l], brist.length ? 'FEL: ' + brist.join(' · ') : 'ok');
    fel += brist.length;
  }
  console.log(fel ? `BUTIKSKOLL UNDERKÄND (${fel})` : 'BUTIKSKOLL GODKÄND');
  process.exit(fel ? 1 : 0);
}
