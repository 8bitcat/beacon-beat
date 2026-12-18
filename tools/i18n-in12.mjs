// Lägger in översättningarna för 1.2 (tools/i18n/svar-12-<språk>.json) i spelets språkfiler (js/i18n/<språk>.js)
// och butikstexterna (app/store/sprak/<språk>.json): Nyheter, nytt namn och undertitel enligt NAMNVAL, de två nya
// köpen och de två nya prestationerna.   node tools/i18n-in12.mjs [språk …]
import fs from 'fs';
const NAMN = 'Music Game: Rhythm & Beat Tap', UNDER = 'Lighthouse songs in a storm'; // D:\GamesProjects\NAMNVAL.md
const langs = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync('tools/i18n').map((f) => f.match(/^svar-12-(\w+)\.json$/)?.[1]).filter(Boolean);
for (const l of langs) {
  const sv = JSON.parse(fs.readFileSync(`tools/i18n/svar-12-${l}.json`, 'utf8'));
  // spelet: nya nycklar före sista «};», befintliga byts ut
  const jsP = `js/i18n/${l}.js`; let js = fs.readFileSync(jsP, 'utf8');
  let nya = 0, bytta = 0;
  for (const [k, v] of Object.entries(sv.spel)) {
    const kq = JSON.stringify(k), rad = `  ${kq}: ${JSON.stringify(v)},`;
    const i = js.indexOf(`  ${kq}: `);
    if (i >= 0) { const e = js.indexOf('\n', i); js = js.slice(0, i) + rad + js.slice(e); bytta++; }
    else { const e = js.lastIndexOf('};'); js = js.slice(0, e).replace(/\s*$/, '\n') + rad + '\n' + js.slice(e); nya++; }
  }
  // säkra kommatecken mellan raderna (den sista raden före «};» får inget)
  js = js.replace(/"\n(  ")/g, '",\n$1');
  fs.writeFileSync(jsP, js);
  // butiken
  const stP = `app/store/sprak/${l}.json`, st = JSON.parse(fs.readFileSync(stP, 'utf8'));
  st.appstore.namn = NAMN; st.appstore.undertitel = UNDER; st.appstore.nytt = sv.nytt;
  Object.assign(st.iap, sv.iap); Object.assign(st.ach, sv.ach);
  fs.writeFileSync(stP, JSON.stringify(st, null, 1) + '\n');
  console.log(`${l}: ${nya} nya, ${bytta} bytta`);
}
