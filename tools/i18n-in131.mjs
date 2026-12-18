// Lägger in Sälskärens texter (1.3.1, s7) i spelets språkfiler: tools/i18n/svar-131.json {språk: {engelska: översatt}}.
//   node tools/i18n-in131.mjs
import fs from 'fs';
const svar = JSON.parse(fs.readFileSync('tools/i18n/svar-131.json', 'utf8'));
for (const [l, spel] of Object.entries(svar)) {
  const jsP = `js/i18n/${l}.js`; let js = fs.readFileSync(jsP, 'utf8');
  let nya = 0, bytta = 0;
  for (const [k, v] of Object.entries(spel)) {
    const kq = JSON.stringify(k), rad = `  ${kq}: ${JSON.stringify(v)},`;
    const i = js.indexOf(`  ${kq}: `);
    if (i >= 0) { const e = js.indexOf('\n', i); js = js.slice(0, i) + rad + js.slice(e); bytta++; }
    else { const e = js.lastIndexOf('};'); js = js.slice(0, e).replace(/\s*$/, '\n') + rad + '\n' + js.slice(e); nya++; }
  }
  js = js.replace(/"\n(  ")/g, '",\n$1');
  fs.writeFileSync(jsP, js);
  console.log(l, 'nya', nya, 'bytta', bytta);
}
