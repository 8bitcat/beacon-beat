// Game Center för Beacon Beat 1.1 (expansion E5) via App Store Connect API. Kopia av imperium/app/tools/asc-gamecenter.mjs.
// Nyckeln läses bara för att signera anropen – skrivs aldrig ut.
//   node asc/asc-gamecenter.mjs forutsattning     App ID:t har GAME_CENTER? App Store-profilen har entitlementen?
//   node asc/asc-gamecenter.mjs lage              Game Center, topplistorna och prestationerna
//   node asc/asc-gamecenter.mjs skapa             slå på Game Center och skapa/uppdatera topplistor, prestationer, texter
//   node asc/asc-gamecenter.mjs bilder [mapp]     prestationsbilderna (<namn>.png 1024×1024, app/store/gamecenter,
//                                                 ritade av tools/gamecenter-bilder.mjs); klara hoppas över, --om byter alla
//   node asc/asc-gamecenter.mjs koppla <version>  Game Center på appversionen + topplistor/prestationer med i inskicket
// Id:na här och i js/gamecenter.js måste vara samma. Ett vendorIdentifier kan aldrig återanvändas – byt aldrig namn.
import { kvotVanta, kvot429 } from './kvot.mjs';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { nyaSprak, ASC_LOC } from './sprak.mjs';

const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = '6846888541', BUNDLE = 'io.eightbitcat.beaconbeat';
const key = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8');
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
function jwt() {
  const n = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: n - 60, exp: n + 1140, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
async function call(method, p, body, varv = 0) {
  await kvotVanta();
  const r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text();
  let j = null; try { j = JSON.parse(txt); } catch { /* tomt */ }
  if (r.status === 429 && varv < 4) { kvot429('beacon-beat/asc/asc-gamecenter.mjs'); return call(method, p, body, varv + 1); }
  if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 900)}`); e.status = r.status; throw e; }
  return j;
}
const get = (p) => call('GET', p);
async function alla(p) { const out = []; let next = p; while (next) { const j = await get(next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const rel = (type, id) => ({ data: { type, id } });
const steg = async (namn, fn) => { try { const r = await fn(); console.log(`✓ ${namn}${r ? ' – ' + r : ''}`); return true; } catch (e) { console.log(`✗ ${namn}\n  ${e.message}`); process.exitCode = 1; return false; } };

// appens språk i App Store Connect (es-MX har samma texter som es-ES)

// appens språk i App Store Connect
const LOC = { sv: 'sv', en: 'en-US' };
const SPRAK = ['sv', 'en'];
const NYA = nyaSprak(); // 1.2: de 13 övriga språken ur app/store/sprak/<spelspråk>.json
for (const l of Object.keys(NYA)) { LOC[l] = ASC_LOC[l]; SPRAK.push(l); }

// ---------- prestationerna (id:na måste vara samma som i js/gamecenter.js) ----------
export const PRESTATIONER = [
  { id: 'beaconbeat.ach.forsta_lat', ref: 'Första låten', poang: 10, text: {
    sv: ['Första ljussignalen', 'Spela din första låt vid fyren.'], en: ['First Signal', 'Play your first song at the lighthouse.'] } },
  { id: 'beaconbeat.ach.sillholmen', ref: 'Sillholmen klar', poang: 30, text: {
    sv: ['Sillholmens fyrvakt', 'Spela alla låtar på Sillholmen.'], en: ['Keeper of Herring Holm', 'Play every song on Herring Holm.'] } },
  { id: 'beaconbeat.ach.dimskar', ref: 'Dimskär klar', poang: 50, text: {
    sv: ['Genom dimman', 'Spela alla låtar på Dimskär.'], en: ['Through the Fog', 'Play every song on Mist Skerry.'] } },
  { id: 'beaconbeat.ach.stormnatten', ref: 'Stormnatten klar', poang: 80, text: {
    sv: ['Stormens herre', 'Spela alla låtar i Stormnatten.'], en: ['Master of the Storm', 'Play every song on Storm Night.'] } },
  { id: 'beaconbeat.ach.valfjarden', ref: 'Valfjärden klar', poang: 100, text: {
    sv: ['Fjordens kung', 'Spela alla låtar i Valfjärden.'], en: ['King of the Fjord', 'Play every song in Whale Fjord.'] } },
  { id: 'beaconbeat.ach.tre_stjarnor', ref: 'Tre stjärnor', poang: 20, text: {
    sv: ['Tre stjärnor', 'Få tre stjärnor på en låt.'], en: ['Three Stars', 'Get three stars on a song.'] } },
  { id: 'beaconbeat.ach.lampglas', ref: 'Alla lampglas', poang: 80, text: {
    sv: ['Norrskenets lampa', 'Samla alla sex lampglasen.'], en: ['Northern Lights Lamp', 'Collect all six lamp glasses.'] } },
  { id: 'beaconbeat.ach.djur', ref: 'Alla djur', poang: 60, text: {
    sv: ['Fyrens vänner', 'Få alla fem djuren att bo vid fyren.'], en: ['Friends of the Light', 'Have all five animals living by the lighthouse.'] } },
  { id: 'beaconbeat.ach.svit7', ref: 'Svit 7 nätter', poang: 40, text: {
    sv: ['En vecka vid lampan', 'Spela sju nätter i rad.'], en: ['A Week at the Lamp', 'Play seven nights in a row.'] } },
  { id: 'beaconbeat.ach.hamnen', ref: 'Hela hamnen byggd', poang: 70, text: {
    sv: ['Hamnens byggare', 'Bygg alla byggnader i hamnen.'], en: ['Harbour Builder', 'Build every building in the harbour.'] } },
  { id: 'beaconbeat.ach.krona', ref: 'Krona (full combo)', poang: 30, text: {
    sv: ['Kronan', 'Spela en hel låt utan att missa en enda boj.'], en: ['Full Combo Crown', 'Play a whole song without missing a single buoy.'] } },
  { id: 'beaconbeat.ach.guldlampa', ref: 'Guldlampa (alla perfekta)', poang: 50, text: {
    sv: ['Guldlampan', 'Träffa alla bojar i en låt med Perfekt.'], en: ['Golden Lamp', 'Hit every buoy in a song with Perfect timing.'] } },
];

// ---------- topplistorna: [namn, ändelse (många), ändelse (en)] ----------
export const TOPPLISTOR = [
  { id: 'beaconbeat.lb.stjarnor', ref: 'Flest stjärnor', text: {
    sv: ['Flest stjärnor', ' stjärnor', ' stjärna'], en: ['Most Stars', ' stars', ' star'] } },
  { id: 'beaconbeat.lb.storm', ref: 'Dagens storm (bästa poäng)', text: {
    sv: ['Bästa dagliga storm', ' poäng', ' poäng'], en: ['Best Daily Storm', ' points', ' point'] } },
  { id: 'beaconbeat.lb.valfjarden', ref: 'Valfjärden (summa poäng)', text: {
    sv: ['Valfjärden', ' poäng', ' poäng'], en: ['Whale Fjord', ' points', ' point'] } },
];

for (const [l, T] of Object.entries(NYA)) {
  for (const p of PRESTATIONER) if (T.ach?.[p.id]) p.text[l] = T.ach[p.id];
  for (const t of TOPPLISTOR) if (T.lb?.[t.id]) t.text[l] = T.lb[t.id];
}
// kontroller: alla språk, inga emojier, högst 100 poäng var och 1000 totalt
{
  let summa = 0;
  for (const p of [...PRESTATIONER, ...TOPPLISTOR]) {
    for (const l of SPRAK) if (!p.text[l]) throw new Error(`${p.id}: saknar ${l}`);
    if (/\p{Extended_Pictographic}/u.test(JSON.stringify(p.text))) throw new Error(`${p.id}: emojier`);
    for (const [l, [t]] of Object.entries(p.text)) if ([...t].length > 30) throw new Error(`${p.id} ${l}: titeln är ${[...t].length} tecken`);
    if (p.poang) { if (p.poang > 100) throw new Error(`${p.id}: över 100 poäng`); summa += p.poang; }
  }
  if (summa > 1000) throw new Error(`prestationerna har ${summa} poäng (högst 1000)`);
}
const texterPa = (p) => Object.entries(LOC).map(([k, locale]) => [locale, p.text[k === 'mx' ? 'es' : k]]);

async function detalj() {
  try { return (await get(`/v1/apps/${APP}/gameCenterDetail`)).data; } catch (e) { if (e.status === 404) return null; throw e; }
}

const OM = process.argv.includes('--om');
const [, , cmd, a1] = process.argv.filter((x) => x !== '--om');

if (cmd === 'forutsattning') {
  const bid = (await get(`/v1/bundleIds?filter[identifier]=${BUNDLE}&limit=5`)).data.find((b) => b.attributes.identifier === BUNDLE);
  const caps = await alla(`/v1/bundleIds/${bid.id}/bundleIdCapabilities`);
  console.log('förmågor på App ID:', caps.map((c) => c.attributes.capabilityType).join(', '));
  if (!caps.some((c) => c.attributes.capabilityType === 'GAME_CENTER')) {
    await steg('GAME_CENTER på App ID:t', async () => {
      await call('POST', '/v1/bundleIdCapabilities', { data: { type: 'bundleIdCapabilities', attributes: { capabilityType: 'GAME_CENTER' }, relationships: { bundleId: rel('bundleIds', bid.id) } } });
      return 'påslagen';
    });
  }
  for (const p of await alla(`/v1/bundleIds/${bid.id}/profiles?limit=50`)) {
    if (p.attributes.profileType !== 'IOS_APP_STORE') continue;
    const inn = Buffer.from(p.attributes.profileContent, 'base64').toString('latin1');
    console.log(`profil ${p.attributes.name} ${p.attributes.profileState}: game-center ${inn.includes('com.apple.developer.game-center') ? 'JA' : 'NEJ'}, aps ${inn.includes('aps-environment') ? 'JA' : 'NEJ'}`);
  }
}

if (cmd === 'lage') {
  const d = await detalj();
  if (!d) { console.log('Game Center är inte påslaget för appen'); process.exit(0); }
  console.log('gameCenterDetail', d.id, JSON.stringify(d.attributes));
  for (const x of await alla(`/v1/gameCenterDetails/${d.id}/gameCenterLeaderboards?limit=200`)) console.log(' topplista', x.attributes.vendorIdentifier, x.id, x.attributes.referenceName);
  for (const x of await alla(`/v1/gameCenterDetails/${d.id}/gameCenterAchievements?limit=200`)) {
    const lok = await alla(`/v1/gameCenterAchievements/${x.id}/localizations?limit=50`);
    let bilder = 0;
    for (const l of lok) { try { const b = (await get(`/v1/gameCenterAchievementLocalizations/${l.id}/gameCenterAchievementImage`)).data; if (b?.attributes?.assetDeliveryState?.state === 'COMPLETE') bilder++; } catch { /* ingen */ } }
    console.log(' prestation', x.attributes.vendorIdentifier, x.id, `${x.attributes.points}p`, `${lok.length} språk, ${bilder} bilder klara`);
  }
}

if (cmd === 'skapa') {
  let d = await detalj();
  if (!d) {
    await steg('Game Center på appen', async () => {
      d = (await call('POST', '/v1/gameCenterDetails', { data: { type: 'gameCenterDetails', relationships: { app: rel('apps', APP) } } })).data;
      return d.id;
    });
  }
  if (!d) throw new Error('inget gameCenterDetail');
  const harLb = await alla(`/v1/gameCenterDetails/${d.id}/gameCenterLeaderboards?limit=200`);
  for (const t of TOPPLISTOR) {
    let lb = harLb.find((x) => x.attributes.vendorIdentifier === t.id);
    const attrs = { referenceName: t.ref, defaultFormatter: 'INTEGER', submissionType: 'BEST_SCORE', scoreSortType: 'DESC' };
    await steg(`topplista ${t.id}`, async () => {
      if (lb) { await call('PATCH', `/v1/gameCenterLeaderboards/${lb.id}`, { data: { type: 'gameCenterLeaderboards', id: lb.id, attributes: { referenceName: t.ref } } }); return 'finns'; }
      lb = (await call('POST', '/v1/gameCenterLeaderboards', { data: { type: 'gameCenterLeaderboards', attributes: { ...attrs, vendorIdentifier: t.id }, relationships: { gameCenterDetail: rel('gameCenterDetails', d.id) } } })).data;
      return `skapad ${lb.id}`;
    });
    if (!lb) continue;
    const lok = await alla(`/v1/gameCenterLeaderboards/${lb.id}/localizations?limit=50`);
    for (const [locale, [name, formatterSuffix, formatterSuffixSingular]] of texterPa(t)) {
      const f = lok.find((x) => x.attributes.locale === locale);
      await steg(`  ${t.id} ${locale}`, async () => {
        const at = { name, formatterSuffix, formatterSuffixSingular };
        if (f) { await call('PATCH', `/v1/gameCenterLeaderboardLocalizations/${f.id}`, { data: { type: 'gameCenterLeaderboardLocalizations', id: f.id, attributes: at } }); return 'uppdaterad'; }
        await call('POST', '/v1/gameCenterLeaderboardLocalizations', { data: { type: 'gameCenterLeaderboardLocalizations', attributes: { locale, ...at }, relationships: { gameCenterLeaderboard: rel('gameCenterLeaderboards', lb.id) } } });
        return 'ny';
      });
    }
  }
  const harA = await alla(`/v1/gameCenterDetails/${d.id}/gameCenterAchievements?limit=200`);
  for (const p of PRESTATIONER) {
    let a = harA.find((x) => x.attributes.vendorIdentifier === p.id);
    await steg(`prestation ${p.id}`, async () => {
      if (a) { await call('PATCH', `/v1/gameCenterAchievements/${a.id}`, { data: { type: 'gameCenterAchievements', id: a.id, attributes: { referenceName: p.ref, points: p.poang, showBeforeEarned: true, repeatable: false } } }); return 'finns'; }
      a = (await call('POST', '/v1/gameCenterAchievements', { data: { type: 'gameCenterAchievements', attributes: { referenceName: p.ref, vendorIdentifier: p.id, points: p.poang, showBeforeEarned: true, repeatable: false }, relationships: { gameCenterDetail: rel('gameCenterDetails', d.id) } } })).data;
      return `skapad ${a.id}`;
    });
    if (!a) continue;
    const lok = await alla(`/v1/gameCenterAchievements/${a.id}/localizations?limit=50`);
    for (const [locale, [name, besk]] of texterPa(p)) {
      const f = lok.find((x) => x.attributes.locale === locale);
      await steg(`  ${p.id} ${locale}`, async () => {
        const at = { name, beforeEarnedDescription: besk, afterEarnedDescription: besk };
        if (f) { await call('PATCH', `/v1/gameCenterAchievementLocalizations/${f.id}`, { data: { type: 'gameCenterAchievementLocalizations', id: f.id, attributes: at } }); return 'uppdaterad'; }
        await call('POST', '/v1/gameCenterAchievementLocalizations', { data: { type: 'gameCenterAchievementLocalizations', attributes: { locale, ...at }, relationships: { gameCenterAchievement: rel('gameCenterAchievements', a.id) } } });
        return 'ny';
      });
    }
  }
}

if (cmd === 'bilder') {
  const mapp = a1 || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'app', 'store', 'gamecenter');
  const d = await detalj();
  if (!d) throw new Error('Game Center är inte påslaget – kör skapa först');
  const harA = await alla(`/v1/gameCenterDetails/${d.id}/gameCenterAchievements?limit=200`);
  for (const p of PRESTATIONER) {
    const a = harA.find((x) => x.attributes.vendorIdentifier === p.id);
    const fil = path.join(mapp, p.id.split('.').pop() + '.png');
    if (!a || !fs.existsSync(fil)) { console.log(`✗ ${p.id}: ${a ? 'bild saknas ' + fil : 'prestationen finns inte'}`); process.exitCode = 1; continue; }
    const buf = fs.readFileSync(fil);
    for (const l of await alla(`/v1/gameCenterAchievements/${a.id}/localizations?limit=50`)) {
      await steg(`  ${p.id} ${l.attributes.locale}`, async () => {
        try {
          const g = (await get(`/v1/gameCenterAchievementLocalizations/${l.id}/gameCenterAchievementImage`)).data;
          // en bild som redan är klar hos Apple byts bara med --om (så att en avbruten körning kan fortsätta)
          if (g && !OM && ['COMPLETE', 'UPLOAD_COMPLETE'].includes(g.attributes?.assetDeliveryState?.state)) return 'finns redan';
          if (g) await call('DELETE', `/v1/gameCenterAchievementImages/${g.id}`);
        } catch (e) { if (e.status !== 404) throw e; }
        const res = (await call('POST', '/v1/gameCenterAchievementImages', { data: { type: 'gameCenterAchievementImages', attributes: { fileName: path.basename(fil), fileSize: buf.length }, relationships: { gameCenterAchievementLocalization: rel('gameCenterAchievementLocalizations', l.id) } } })).data;
        for (const op of res.attributes.uploadOperations) {
          const h = Object.fromEntries(op.requestHeaders.map((x) => [x.name, x.value]));
          const r = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
          if (!r.ok) throw new Error(`uppladdning ${r.status}`);
        }
        await call('PATCH', `/v1/gameCenterAchievementImages/${res.id}`, { data: { type: 'gameCenterAchievementImages', id: res.id, attributes: { uploaded: true } } });
        return path.basename(fil);
      });
    }
  }
}

if (cmd === 'koppla') {
  // Game Center på appversionen; nya topplistor och prestationer följer med versionen in till App Review
  if (!a1) throw new Error('ange versionen, t.ex. 1.5');
  const v = (await get(`/v1/apps/${APP}/appStoreVersions?filter[versionString]=${a1}&filter[platform]=IOS&limit=5`)).data[0];
  if (!v) throw new Error(`ingen appversion ${a1}`);
  let gv = null;
  try { gv = (await get(`/v1/appStoreVersions/${v.id}/gameCenterAppVersion`)).data; } catch (e) { if (e.status !== 404) throw e; }
  if (!gv) {
    await steg(`Game Center på version ${a1}`, async () => {
      gv = (await call('POST', '/v1/gameCenterAppVersions', { data: { type: 'gameCenterAppVersions', relationships: { appStoreVersion: rel('appStoreVersions', v.id) } } })).data;
      return gv.id;
    });
  } else console.log(`✓ Game Center finns redan på version ${a1} (${gv.id})`);
  const d = await detalj();
  for (const [typ, lista, relTyp] of [['gameCenterLeaderboards', TOPPLISTOR, 'gameCenterLeaderboard'], ['gameCenterAchievements', PRESTATIONER, 'gameCenterAchievement']]) {
    const finns = await alla(`/v1/gameCenterDetails/${d.id}/${typ}?limit=200`);
    const slapptyp = relTyp + 'Releases';
    const slappta = new Set();
    try { for (const r of await alla(`/v1/gameCenterDetails/${d.id}/${typ === 'gameCenterLeaderboards' ? 'leaderboardReleases' : 'achievementReleases'}?limit=200&include=${relTyp}`)) slappta.add(r.relationships?.[relTyp]?.data?.id); } catch { /* inga än */ }
    for (const x of lista) {
      const o = finns.find((f) => f.attributes.vendorIdentifier === x.id);
      if (!o) { console.log(`✗ ${x.id} finns inte – kör skapa`); process.exitCode = 1; continue; }
      if (slappta.has(o.id)) { console.log(`✓ ${x.id} redan med`); continue; }
      await steg(`${x.id} med i inskicket`, async () => {
        await call('POST', `/v1/${slapptyp}`, { data: { type: slapptyp, relationships: { gameCenterDetail: rel('gameCenterDetails', d.id), [relTyp]: rel(typ, o.id) } } });
        return 'ok';
      });
    }
  }
}
