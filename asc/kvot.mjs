// Gemensam kvot för ASC-nyckeln (delas av alla sessioner, tornet 2026-12-15).
// Före varje anrop: läs D:/GamesProjects/_lock/asc-paus.json och vänta till `till`; högst 1 anrop var 3:e sekund.
// Vid 429: skriv en gemensam paus på 15 min (samma som kontrolltornets asc.mjs) och vänta ut den – inga egna täta omförsök.
import fs from 'fs';
const PAUS = 'D:/GamesProjects/_lock/asc-paus.json';
const MELLAN = 3000, PAUS_MS = 15 * 60000;
let senast = 0;
const sov = (ms) => new Promise((r) => setTimeout(r, ms));
const lasTill = () => { try { return +JSON.parse(fs.readFileSync(PAUS, 'utf8')).till || 0; } catch { return 0; } };
export async function kvotVanta() {
  for (;;) {
    const till = lasTill();
    if (Date.now() < till) {
      const v = till - Date.now() + 1000;
      console.error(`(ASC-kvoten pausad till ${new Date(till).toLocaleTimeString('sv-SE')}, väntar ${Math.ceil(v / 60000)} min)`);
      await sov(v); continue;
    }
    const v = senast + MELLAN - Date.now();
    if (v > 0) { await sov(v); continue; }
    senast = Date.now();
    return;
  }
}
export function kvot429(av) {
  const till = Math.max(lasTill(), Date.now() + PAUS_MS);
  try { fs.writeFileSync(PAUS, JSON.stringify({ till, sedan: new Date().toISOString(), av })); } catch { /* läsfel: vänta ändå */ }
}
