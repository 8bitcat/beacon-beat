// Samlar alla texter som ska översättas: varje par ['engelska', 'svenska'] i js/*.js (L() väljer ur paren).
//   node tools/i18n-nycklar.mjs               → tools/i18n/nycklar.json  [{ k, sv, ctx }]
//   node tools/i18n-nycklar.mjs --koll        kollar att varje språkfil i js/i18n/ har alla nycklar och samma {0}-platshållare
//   node tools/i18n-nycklar.mjs --saknas de   skriver tools/i18n/saknas-de.json
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LIT = String.raw`'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"`;
const RE = new RegExp(String.raw`\[\s*(${LIT})\s*,\s*(${LIT})\s*\]`, 'g');
const val = (lit) => Function(`return ${lit}`)();
const out = new Map();
for (const f of fs.readdirSync(path.join(ROOT, 'js')).filter((x) => x.endsWith('.js') && !['flerspel8.js', 'i18n.js'].includes(x))) {
  const src = fs.readFileSync(path.join(ROOT, 'js', f), 'utf8');
  for (const m of src.matchAll(RE)) {
    const k = val(m[1]), sv = val(m[2]);
    if (!/[A-Za-z]/.test(k) || /^#[0-9a-f]{3,8}$/i.test(k) || out.has(k)) continue;
    const rad = src.slice(0, m.index).split('\n').length;
    const fore = src.slice(Math.max(0, m.index - 60), m.index).split('\n').pop().trim();
    out.set(k, { k, sv, ctx: `${f}:${rad} ${fore}`.slice(0, 120) });
  }
}
const arr = [...out.values()];
const ph = (s) => (String(s).match(/\{\d+\}/g) || []).sort().join();
fs.mkdirSync(path.join(ROOT, 'tools', 'i18n'), { recursive: true });
const argI = (n) => process.argv.indexOf(n);
if (argI('--koll') > 0 || argI('--saknas') > 0) {
  const langs = argI('--saknas') > 0 ? [process.argv[argI('--saknas') + 1]] : fs.readdirSync(path.join(ROOT, 'js', 'i18n')).map((x) => x.replace('.js', ''));
  let fel = 0;
  for (const l of langs) {
    const D = (await import(pathToFileURL(path.join(ROOT, 'js', 'i18n', l + '.js')).href)).default;
    const miss = arr.filter((x) => !(x.k in D));
    const bad = arr.filter((x) => x.k in D && ph(x.k) !== ph(D[x.k]));
    if (argI('--saknas') > 0) fs.writeFileSync(path.join(ROOT, 'tools', 'i18n', `saknas-${l}.json`), JSON.stringify(miss, null, 1));
    console.log(l, 'saknas', miss.length, 'fel platshållare', bad.length, bad.slice(0, 3).map((x) => x.k.slice(0, 40)).join(' | '));
    fel += miss.length + bad.length;
  }
  console.log(fel ? `I18N-KOLL UNDERKÄND (${fel})` : 'I18N-KOLL GODKÄND');
  process.exit(fel ? 1 : 0);
}
fs.writeFileSync(path.join(ROOT, 'tools', 'i18n', 'nycklar.json'), JSON.stringify(arr, null, 1));
console.log(arr.length, 'nycklar →', 'tools/i18n/nycklar.json');
