// Beacon Beats köp i App Store Connect via App Store Connect API (nyckeln "Codemagic", App Manager) – kopierad från
// quillmoor-cases/app/tools/asc-iap.mjs 2026-12-13. Priser i USD med USA som basland (Apple räknar om övriga länder):
// den USD-nivå vars svenska pris ligger närmast kronpriset i KONCEPT.md. Alla länder utom Kina.
// Nyckelfilen läses bara här för att signera anropen – den skrivs aldrig ut. Verktyget skickar aldrig in något
// (köpen följer med 1.0 i samma reviewSubmission: node asc/asc-app.mjs skicka).
//   node asc/asc-iap.mjs lista            vad som finns: produkter, språk, pris, länder, bild
//   node asc/asc-iap.mjs allt             skapa det som saknas: produkter, språk, pris, länder, bild, Review Notes
//   node asc/asc-iap.mjs bild <fil> [del av produkt-id]   byt/lägg granskningsbild (JPEG 1242×2208)
//   node asc/asc-iap.mjs not "<text>"     Review Notes på alla köp (ersätter)
//   node asc/asc-iap.mjs versioner        köpens versioner och läge
import { kvotVanta, kvot429 } from './kvot.mjs';
import fs from 'fs';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import { nyaSprak, ASC_LOC } from './sprak.mjs';

const HAR = path.dirname(fileURLToPath(import.meta.url)), STORE = path.join(HAR, '..', 'app', 'store');
const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = '6846888541';   // Beacon Beat
const KEYFILE = 'C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8';
const BILD = path.join(STORE, 'iap', 'granskning.jpg');   // butiken i spelet, iPhone 1242×2208 (spelsessionen tar den)
const REVIEW = 'Open the shop with the Shop button at the bottom of the sea chart (the start screen). All three are non-consumable. Pilot\'s Starter Pack: opens the 2nd island (Mist Skerry) at once and gives 300 cargo for the harbour; it is also offered once in the game\'s own box after a few songs, valid 72 hours. Storm Night: opens the 3rd island with 6 songs. Lighthouse Master\'s Pass: opens every island now and in later updates and doubles the cargo for the harbour. Every island can also be opened with stars without paying. Restore purchases is in the shop and in the settings.';
const key = fs.readFileSync(KEYFILE, 'utf8');
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
function jwt() {
  const now = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: now - 60, exp: now + 1140, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
// 429 (för många anrop): vänta och försök igen
async function call(method, p, body, varv = 0) {
  await kvotVanta();
  for (let n = 0; ; n++) {
    const r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const txt = await r.text();
    if (r.status === 429 && n < 8) { const w = 60 + 30 * n; console.log(`(429, väntar ${w} s)`); await new Promise((res) => setTimeout(res, w * 1000)); continue; }
    let j = null; try { j = JSON.parse(txt); } catch { /* tomt svar */ }
    if (r.status === 429 && varv < 4) { kvot429('beacon-beat/asc/asc-iap.mjs'); return call(method, p, body, varv + 1); }
  if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 700)}`); e.status = r.status; throw e; }
    return j;
  }
}
async function alla(p) { const out = []; let next = p; while (next) { const j = await call('GET', next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const tyst404 = (pr) => pr.catch((e) => { if (e.status === 404) return null; throw e; });

// ---------- köpen (1.0, betalplanen i KONCEPT.md). Namn ≤ 30, beskrivning ≤ 45 tecken. kr = målpris i Sverige. ----------
const PFX = 'io.eightbitcat.beaconbeat.';
const PRODUKTER = [
  { sku: PFX + 'lotsen', typ: 'NON_CONSUMABLE', kr: 22, loc: {
    'en-US': ['Pilot\'s Starter Pack', 'Mist Skerry at once and 300 cargo'], sv: ['Startpaket Lotsen', 'Dimskär direkt och 300 last till hamnen'] } },
  { sku: PFX + 'stormnatten', typ: 'NON_CONSUMABLE', kr: 29, loc: {
    'en-US': ['Storm Night', 'A dark island with 6 new songs'], sv: ['Stormnatten', 'En mörk ö med 6 nya låtar'] } },
  { sku: PFX + 'pass', typ: 'NON_CONSUMABLE', kr: 79, loc: {
    'en-US': ['Lighthouse Master\'s Pass', 'Every island, now and later, double cargo'], sv: ['Fyrmästarens pass', 'Alla öar nu och sedan, dubbel last'] } },
  // 1.1 (expansion E4): samma prisnivåer som spelets butik ($1.99 som Stormnatten, $1.49 som Lotsen)
  { sku: PFX + 'valfjarden', typ: 'NON_CONSUMABLE', kr: 29, bild: 'granskning-val.jpg', review: 'New in 1.1. Open the shop with the Shop button at the bottom of the sea chart; Whale Fjord is near the top (marked NEW). It opens the 4th island, Whale Fjord, with 5 songs at once. The island can also be opened with stars without paying. Restore purchases is in the shop and in the settings.', loc: {
    'en-US': ['Whale Fjord', 'A northern island with 5 new songs'], sv: ['Valfjärden', 'En nordlig ö med 5 nya låtar'] } },
  { sku: PFX + 'norrsken', typ: 'NON_CONSUMABLE', kr: 22, bild: 'granskning-11.jpg', review: 'New in 1.1. Open the shop with the Shop button at the bottom of the sea chart and scroll down to Northern Lights Lamp (marked NEW). It is cosmetic only: it gives all six lamp glasses (they colour the lighthouse beam, chosen in the Lamp tab) and the shifting northern lights colour. All of them can also be collected by playing. Restore purchases is in the shop and in the settings.', loc: {
    'en-US': ['Northern Lights Lamp', 'All six lamp glasses and the aurora light'], sv: ['Norrskenslampan', 'Alla sex lampglas och norrskensljuset'] } },
  // 1.2 (apprapporten p5, G3): ett stort köp ($19.99) och ett billigt ($0.99), samma priser som spelets butik
  { sku: PFX + 'allt', typ: 'NON_CONSUMABLE', kr: 289, bild: 'granskning-allt.jpg', review: 'New in 1.2. Open the shop with the Shop button at the bottom of the sea chart; Everything in the Lighthouse is near the top (marked Best value). It gives the Lighthouse Master\'s Pass (every island now and later, double cargo), the Northern Lights Lamp (all six lamp glasses, cosmetic) and 3,000 cargo for the harbour once. Everything can also be earned by playing. Restore purchases is in the shop and in the settings.', loc: {
    'en-US': ['Everything in the Lighthouse', 'Pass, Northern Lights Lamp and 3,000 cargo'], sv: ['Allt i fyren', 'Passet, Norrskenslampan och 3 000 last'] } },
  { sku: PFX + 'glaspaket', typ: 'NON_CONSUMABLE', kr: 12, bild: 'granskning-glas.jpg', review: 'New in 1.2. Open the shop with the Shop button at the bottom of the sea chart and scroll to the bottom: Lamp Glass Pack. It is cosmetic only: it gives the ruby, emerald and sapphire lamp glasses at once (they colour the lighthouse beam, chosen in the Lamp tab). They can also be collected by playing. Restore purchases is in the shop and in the settings.', loc: {
    'en-US': ['Lamp Glass Pack', 'Ruby, emerald and sapphire lamp glass'], sv: ['Lampglaspaketet', 'Lampglas i rubin, smaragd och safir'] } },
];
// 1.2: de 13 övriga språken ur app/store/sprak/<spelspråk>.json
for (const [l, T] of Object.entries(nyaSprak())) for (const P of PRODUKTER) { const t = T.iap?.[P.sku.slice(PFX.length)]; if (t) P.loc[ASC_LOC[l]] = t; }
for (const P of PRODUKTER) {
  P.namn = P.loc['en-US'][0];   // referensnamnet i App Store Connect
  for (const [l, [n, d]] of Object.entries(P.loc)) if (!n || !d || n.length > 30 || d.length > 45) throw new Error(`fel längd (${P.sku} ${l}): "${n}" ${n?.length}/30, "${d}" ${d?.length}/45`);
}
// USD-nivån vars svenska pris (Apples omräkning) ligger närmast kronpriset; vid lika väljs den lägre
async function prispunkt(id, kr) {
  const usa = await alla(`/v2/inAppPurchases/${id}/pricePoints?filter[territory]=USA&limit=200`);
  const kand = usa.filter((p) => +p.attributes.customerPrice >= kr / 16 && +p.attributes.customerPrice <= kr / 6 && /\.(99|49)$/.test(p.attributes.customerPrice));
  let bast = null;
  for (const p of kand) {
    const eq = await call('GET', `/v1/inAppPurchasePricePoints/${p.id}/equalizations?filter[territory]=SWE&limit=5`);
    const sek = +(eq.data?.[0]?.attributes?.customerPrice ?? NaN);
    if (!Number.isFinite(sek)) continue;
    const d = Math.abs(sek - kr);
    if (!bast || d < bast.d || (d === bast.d && +p.attributes.customerPrice < bast.usd)) bast = { p, d, sek, usd: +p.attributes.customerPrice };
  }
  if (!bast) throw new Error(`hittar ingen prisnivå nära ${kr} kr`);
  return bast;
}

const befintliga = () => alla(`/v1/apps/${APP}/inAppPurchasesV2?limit=200`);
async function status(iap) {
  const id = iap.id;
  const loc = await alla(`/v2/inAppPurchases/${id}/inAppPurchaseLocalizations?limit=50`);
  const sched = await tyst404(call('GET', `/v2/inAppPurchases/${id}/iapPriceSchedule`));
  const avail = await tyst404(call('GET', `/v2/inAppPurchases/${id}/inAppPurchaseAvailability`));
  const bild = await tyst404(call('GET', `/v2/inAppPurchases/${id}/appStoreReviewScreenshot`));
  let pris = '–', lander = '–';
  if (sched?.data) {
    const mp = await call('GET', `/v1/inAppPurchasePriceSchedules/${sched.data.id}/manualPrices?include=inAppPurchasePricePoint,territory&limit=5`);
    const bas = await tyst404(call('GET', `/v1/inAppPurchasePriceSchedules/${sched.data.id}/baseTerritory`));
    const pp = (mp.included || []).find((x) => x.type === 'inAppPurchasePricePoints');
    pris = `${pp?.attributes?.customerPrice ?? 'satt'} (${bas?.data?.id || '?'})`;
  }
  if (avail?.data) {
    const t = await alla(`/v1/inAppPurchaseAvailabilities/${avail.data.id}/availableTerritories?limit=200`);
    lander = t.length + (avail.data.attributes.availableInNewTerritories ? '+nya' : '') + (t.some((x) => x.id === 'CHN') ? ' MED KINA' : ' utan Kina');
  }
  return { sku: iap.attributes.productId, typ: iap.attributes.inAppPurchaseType, state: iap.attributes.state, sprak: loc.map((l) => l.attributes.locale).sort().join(' ') || '–', pris, lander, bild: bild?.data ? (bild.data.attributes.assetDeliveryState?.state || 'finns') : '–', note: iap.attributes.reviewNote ? 'ja' : '–', id };
}

// Laddar upp en granskningsbild (jpg/png) till ett köp och väntar på Apples besked (COMPLETE eller FAILED + fel).
async function laddaUppBild(id, fil) {
  const buf = fs.readFileSync(fil), fileName = path.basename(fil);
  const r = await call('POST', '/v1/inAppPurchaseAppStoreReviewScreenshots', { data: { type: 'inAppPurchaseAppStoreReviewScreenshots', attributes: { fileName, fileSize: buf.length }, relationships: { inAppPurchaseV2: { data: { type: 'inAppPurchases', id } } } } });
  for (const op of r.data.attributes.uploadOperations) {
    const h = {}; for (const x of op.requestHeaders) h[x.name] = x.value;
    const u = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
    if (!u.ok) throw new Error(`uppladdningen: ${u.status} ${await u.text()}`);
  }
  await call('PATCH', `/v1/inAppPurchaseAppStoreReviewScreenshots/${r.data.id}`, { data: { type: 'inAppPurchaseAppStoreReviewScreenshots', id: r.data.id, attributes: { uploaded: true, sourceFileChecksum: crypto.createHash('md5').update(buf).digest('hex') } } });
  for (let i = 0; i < 20; i++) {
    await new Promise((res) => setTimeout(res, 3000));
    const st = (await call('GET', `/v1/inAppPurchaseAppStoreReviewScreenshots/${r.data.id}`)).data.attributes.assetDeliveryState;
    if (st?.state === 'COMPLETE') return `COMPLETE (${fileName})`;
    if (st?.state === 'FAILED') return `FAILED ${JSON.stringify(st.errors)} (${fileName})`;
  }
  return 'väntar fortfarande';
}

const cmd = process.argv[2] || 'lista';
if (cmd === 'lista') {
  const list = await befintliga();
  for (const iap of list) console.log(await status(iap));
  if (!list.length) console.log('(inga köp än)');
}
if (cmd === 'versioner') {
  for (const iap of await befintliga()) {
    const v = await alla(`/v2/inAppPurchases/${iap.id}/versions?limit=20`).catch((e) => [{ attributes: { state: 'FEL ' + e.status } }]);
    console.log(iap.attributes.productId, iap.attributes.state, v.map((x) => x.attributes.state).join(' | '));
  }
}
if (cmd === 'bild') {
  const fil = process.argv[3], filt = process.argv[4] || '';
  if (!fil || !fs.existsSync(fil)) throw new Error('ange bilden: node asc/asc-iap.mjs bild <fil.jpg> [del av produkt-id]');
  for (const iap of (await befintliga()).filter((x) => x.attributes.productId.includes(filt))) {
    const bild = await tyst404(call('GET', `/v2/inAppPurchases/${iap.id}/appStoreReviewScreenshot`));
    if (bild?.data) { await call('DELETE', `/v1/inAppPurchaseAppStoreReviewScreenshots/${bild.data.id}`); console.log(`- gammal bild borttagen (${bild.data.attributes.assetDeliveryState?.state})`); }
    console.log(iap.attributes.productId, await laddaUppBild(iap.id, fil));
  }
}
// byt pris på ett köp som inte är ute än: node asc/asc-iap.mjs pris <del av produkt-id> <kr>
if (cmd === 'pris') {
  const filt = process.argv[3], kr = +process.argv[4];
  if (!filt || !kr) throw new Error('node asc/asc-iap.mjs pris <del av produkt-id> <kr>');
  for (const iap of (await befintliga()).filter((x) => x.attributes.productId.includes(filt))) {
    if (!['MISSING_METADATA', 'READY_TO_SUBMIT', 'DEVELOPER_ACTION_NEEDED'].includes(iap.attributes.state)) { console.log(`${iap.attributes.productId} är ${iap.attributes.state} – priset ändras inte här`); continue; }
    // --usd: exakt USD-pris (samma som spelets butik visar), i stället för närmast kronpriset
    const exakt = process.argv.includes('--usd');
    const { p: pt, sek, usd } = exakt
      ? await (async () => { const p = (await alla(`/v2/inAppPurchases/${iap.id}/pricePoints?filter[territory]=USA&limit=200`)).find((x) => +x.attributes.customerPrice === kr); if (!p) throw new Error(`ingen USD-nivå $${kr}`); return { p, sek: '?', usd: kr }; })()
      : await prispunkt(iap.id, kr);
    await call('POST', '/v1/inAppPurchasePriceSchedules', { data: { type: 'inAppPurchasePriceSchedules', relationships: { inAppPurchase: { data: { type: 'inAppPurchases', id: iap.id } }, baseTerritory: { data: { type: 'territories', id: 'USA' } }, manualPrices: { data: [{ type: 'inAppPurchasePrices', id: '${p0}' }] } } }, included: [{ type: 'inAppPurchasePrices', id: '${p0}', attributes: { startDate: null }, relationships: { inAppPurchasePricePoint: { data: { type: 'inAppPurchasePricePoints', id: pt.id } } } }] });
    console.log(`✓ ${iap.attributes.productId}: $${usd} = ${sek} kr i Sverige (mål ${kr} kr)`);
  }
}
if (cmd === 'not') {
  const text = process.argv[3];
  if (!text) throw new Error('ange texten: node asc/asc-iap.mjs not "…"');
  for (const iap of await befintliga()) {
    await call('PATCH', `/v2/inAppPurchases/${iap.id}`, { data: { type: 'inAppPurchases', id: iap.id, attributes: { reviewNote: text } } });
    console.log(`✓ Review Notes: ${iap.attributes.productId}`);
  }
}
if (cmd === 'allt') {
  const list = await befintliga();
  const terr = (await alla('/v1/territories?limit=200')).filter((t) => t.id !== 'CHN');   // utom Kina (se APPSTORE-AUTOMATION.md)
  for (const P of PRODUKTER) {
    let iap = list.find((x) => x.attributes.productId === P.sku);
    if (!iap) {
      const attributes = { name: P.namn, productId: P.sku, inAppPurchaseType: P.typ, reviewNote: P.review || REVIEW };
      iap = (await call('POST', '/v2/inAppPurchases', { data: { type: 'inAppPurchases', attributes, relationships: { app: { data: { type: 'apps', id: APP } } } } })).data;
      console.log(`+ skapad: ${P.sku} (${iap.id}, ${P.typ})`);
    } else console.log(`✓ finns: ${P.sku} (${iap.id})`);
    const id = iap.id;
    // språken
    const har = await alla(`/v2/inAppPurchases/${id}/inAppPurchaseLocalizations?limit=50`);
    for (const [locale, [name, description]] of Object.entries(P.loc)) {
      const fin = har.find((x) => x.attributes.locale === locale);
      if (!fin) { await call('POST', '/v1/inAppPurchaseLocalizations', { data: { type: 'inAppPurchaseLocalizations', attributes: { locale, name, description }, relationships: { inAppPurchaseV2: { data: { type: 'inAppPurchases', id } } } } }); console.log(`  + ${locale}: ${name} – ${description}`); }
      else if (fin.attributes.name !== name || fin.attributes.description !== description) console.log(`  (${locale} finns redan: "${fin.attributes.name}" / "${fin.attributes.description}" – lämnas)`);
    }
    // priset: USA som basland, exakt Apple-prispunkt i USD
    const sched = await tyst404(call('GET', `/v2/inAppPurchases/${id}/iapPriceSchedule`));
    if (!sched?.data) {
      const { p: pt, sek, usd } = await prispunkt(id, P.kr);
      P.usd = usd; console.log(`  pris: $${usd} = ${sek} kr i Sverige (mål ${P.kr} kr)`);
      await call('POST', '/v1/inAppPurchasePriceSchedules', { data: { type: 'inAppPurchasePriceSchedules', relationships: { inAppPurchase: { data: { type: 'inAppPurchases', id } }, baseTerritory: { data: { type: 'territories', id: 'USA' } }, manualPrices: { data: [{ type: 'inAppPurchasePrices', id: '${p0}' }] } } }, included: [{ type: 'inAppPurchasePrices', id: '${p0}', attributes: { startDate: null }, relationships: { inAppPurchasePricePoint: { data: { type: 'inAppPurchasePricePoints', id: pt.id } } } }] });
      console.log(`  + pris $${P.usd} (basland USA)`);
    }
    // alla länder utom Kina, även nya
    const avail = await tyst404(call('GET', `/v2/inAppPurchases/${id}/inAppPurchaseAvailability`));
    if (!avail?.data) { await call('POST', '/v1/inAppPurchaseAvailabilities', { data: { type: 'inAppPurchaseAvailabilities', attributes: { availableInNewTerritories: true }, relationships: { inAppPurchase: { data: { type: 'inAppPurchases', id } }, availableTerritories: { data: terr.map((t) => ({ type: 'territories', id: t.id })) } } } }); console.log(`  + ${terr.length} länder (inte Kina)`); }
    // granskningsbilden, när den finns
    const egen = P.bild ? path.join(STORE, 'iap', P.bild) : BILD;
    if (fs.existsSync(egen)) {
      const bild = await tyst404(call('GET', `/v2/inAppPurchases/${id}/appStoreReviewScreenshot`));
      if (!bild?.data) console.log('  + granskningsbild:', await laddaUppBild(id, egen));
    }
  }
  console.log('--- läget nu:');
  for (const iap of await befintliga()) console.log(await status(iap));
  if (!fs.existsSync(BILD)) console.log(`(ingen granskningsbild än: lägg ${path.relative(process.cwd(), BILD)} och kör allt igen, eller bild <fil>)`);
}
