// Notiserna (grundreglerna: lokala påminnelser + push från vår egen server beaconbeat.8bitcat.io).
// - Lokalt, schemalagt när appen går i bakgrunden: dagens storm nästa dag vid den tid man brukar spela (texterna
//   roterar), en räddning för lampsviten på kvällen, och en sista efter 3 och 7 dagar. Högst 2 per dag,
//   aldrig 21–08, och ingenting efter 14 dagar utan appen.
// - Frågan ställs efter första låten med stjärnor: först spelets egen ruta (screens.js «notis»), sedan Apples.
// - Pushkoden går till servern via vanner.reg({ token }) – servern skickar «din kompis har seglat dagens storm».
import { L, LANG } from './i18n.js';
import { S, streakNow, today } from './state.js';
import { vanner } from './vanner.js';
import { nick, totalStars } from './state.js';
import { ISLANDS } from './data.js';

const KEY = 'beacon.notis';
const plugins = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins || {} : {}; } catch { return {}; } };
const TESTN = (() => { try { return new URLSearchParams(location.search).has('testnotis'); } catch { return false; } })();
const LN = () => plugins().LocalNotifications || (TESTN ? { checkPermissions: async () => ({ display: 'prompt' }), requestPermissions: async () => ({ display: 'granted' }) } : null);
const PN = () => plugins().PushNotifications || null;
const DAY = 864e5;
const IDS = { knock: 401, streak: 402, back3: 403, back7: 404 };
const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
function read() { try { return { asked: false, token: '', hour: 18, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { asked: false, token: '', hour: 18 }; } }
const N = read();
const persistN = () => { try { localStorage.setItem(KEY, JSON.stringify(N)); } catch { /* ok */ } };

export const KNOCKS = [
  ['A storm is rolling in over Herring Holm. Today\'s storm is waiting.', 'En storm drar in över Sillholmen. Dagens storm väntar.'],
  ['Grim has tuned the foghorn. Ships are out in the dark tonight.', 'Grim har stämt mistluren. Det är skepp ute i mörkret i kväll.'],
  ['The herring boats are late and the fog is thick. Light the lamp?', 'Sillbåtarna är sena och dimman är tät. Tänder du lampan?'],
  ['Thunder on the horizon. A new song needs a steady hand.', 'Åska vid horisonten. En ny låt behöver en stadig hand.'],
  ['The harbour needs cargo, and the ships need your light.', 'Hamnen behöver last, och skeppen behöver ditt ljus.'],
  ['Grim polished the lens twice. Time for a song?', 'Grim har putsat linsen två gånger. Dags för en låt?'],
  ['Black waves tonight. Can you guide every ship home?', 'Svarta vågor i natt. Kan du lotsa hem varje skepp?'],
  ['The keeper\'s logbook has a new storm in it. Your turn, apprentice.', 'Fyrvaktarens loggbok har fått en ny storm. Din tur, lärling.'],
];
function allowed(ms) { const d = new Date(ms); if (d.getHours() >= 21) { d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); } else if (d.getHours() < 8) d.setHours(9, 0, 0, 0); return d.getTime(); }
const at = (daysAhead, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + daysAhead); d.setHours(h, m, 0, 0); return d.getTime(); };

// alla notiser som borde ligga i kö just nu: [{ id, prio, t, body }]
export function plan(now = Date.now()) {
  const out = [], solved = S.streak.last === today(), sn = streakNow(), h = Math.min(20, Math.max(9, N.hour | 0));
  const dayNo = Math.floor(now / DAY);
  // 1.1: så länge spelaren inte har spelat i Valfjärden lockar kom tillbaka-notiserna med den nya världen (E6)
  const valNy = !ISLANDS.find((o) => o.id === 'val')?.songs.some((x) => S.best[x.id]);
  if (sn >= 2) out.push({ id: IDS.streak, prio: 0, t: at(solved ? 1 : 0, 20, 15), body: L(['Your lamp streak of {0} nights goes out tonight. One song is enough to keep it lit.', 'Din lampsvit på {0} nätter slocknar i kväll. En låt räcker för att hålla den tänd.'], sn) });
  out.push({ id: IDS.knock, prio: 1, t: at(1, h, 5), body: L(KNOCKS[(dayNo + 1) % KNOCKS.length]) });
  out.push({ id: IDS.back3, prio: 2, t: at(3, h, 5), body: valNy ? L(['New world open! Whale Fjord waits under the northern lights. Grim is keeping the lamp lit.', 'Ny värld öppen! Valfjärden väntar under norrskenet. Grim håller lampan tänd.']) : L(['Grim has kept the lamp lit for three nights. The ships are asking for you.', 'Grim har hållit lampan tänd i tre nätter. Skeppen frågar efter dig.']) });
  out.push({ id: IDS.back7, prio: 2, t: at(7, h, 5), body: valNy ? L(['New world open! The lighthouse has been dark for a week, and Whale Fjord is waiting.', 'Ny värld öppen! Fyren har varit mörk i en vecka, och Valfjärden väntar.']) : L(['The lighthouse has been dark for a week. One song lights it again.', 'Fyren har varit mörk i en vecka. En låt tänder den igen.']) });
  for (const n of out) { n.t = allowed(n.t); n.title = 'Beacon Beat'; }
  const perDay = new Map(), keep = [];
  for (const n of out.sort((a, b) => a.prio - b.prio)) { const d = new Date(n.t).toDateString(), k = perDay.get(d) || 0; if (k < 2) { perDay.set(d, k + 1); keep.push(n); } }
  return keep.filter((n) => n.t > now && n.t < now + 14 * DAY).sort((a, b) => a.t - b.t);
}
async function granted() { const ln = LN(); if (!ln) return false; try { return (await ln.checkPermissions())?.display === 'granted'; } catch { return false; } }
async function clearLocal() { const ln = LN(); if (!ln?.cancel) return; try { await ln.cancel({ notifications: Object.values(IDS).map((id) => ({ id })) }); } catch { /* ok */ } }
async function schedule() {
  const ln = LN(); if (!ln?.schedule || N.on === false || !(await granted())) return;
  try {
    await clearLocal();
    const list = plan();
    if (list.length) await ln.schedule({ notifications: list.map((n) => ({ id: n.id, title: n.title, body: n.body, extra: { djup: 'dagens' }, schedule: { at: new Date(n.t), allowWhileIdle: true } })) });
  } catch (e) { console.warn('notiser:', e?.message || e); }
}
// servern får veta att vi finns (och pushkoden om lov getts); anropas vid start och när appen kommer fram
export function tellServer() {
  try { vanner.reg({ namn: nick(), sprak: LANG, rang: totalStars(), streak: streakNow(), ...(N.token ? { token: N.on === false ? null : N.token } : {}) }); } catch { /* inget nät */ }
}
async function registerPush() {
  const pn = PN(); if (!pn) return;
  try { const p = await pn.checkPermissions(); if (p?.receive === 'prompt') await pn.requestPermissions(); if ((await pn.checkPermissions())?.receive === 'granted') await pn.register(); } catch { /* ok */ }
}
// Apples ruta, en gång (efter spelets egen ruta)
export async function askOnce() {
  const ln = LN(); if (N.asked) return;
  N.asked = true; persistN();
  if (!ln) return;
  try { if ((await ln.checkPermissions())?.display === 'prompt') { const r = await ln.requestPermissions(); st8(r?.display === 'granted' ? 'notis_ja' : 'notis_nej'); } } catch { /* ok */ }
  registerPush();
}
export const canAsk = () => !N.asked && !!LN();
export function declineAsk() { N.asked = true; N.on = false; persistN(); st8('notis_nej'); }
export const notisOn = () => N.asked && N.on !== false;
export function setNotis(on) {
  N.on = !!on; persistN();
  if (on && !N.asked) askOnce(); else if (on) registerPush();
  if (!on) clearLocal();
  tellServer();
}
export function startNotify(onOpen) {
  const ln = LN(), pn = PN();
  N.hour = new Date().getHours(); persistN();
  if (ln?.addListener) ln.addListener('localNotificationActionPerformed', () => { st8('notis_oppnad'); onOpen?.('dagens'); });
  if (pn?.addListener) {
    pn.addListener('registration', (tok) => { if (tok?.value) { N.token = tok.value; persistN(); tellServer(); } });
    pn.addListener('pushNotificationActionPerformed', (a) => { st8('notis_oppnad'); onOpen?.(a?.notification?.data?.djup || 'dagens', a?.notification?.data?.typ); });
    if (N.asked && N.on !== false) registerPush();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) schedule(); else { clearLocal(); tellServer(); } });
  clearLocal(); tellServer();
}
export const _notis = { N, plan };
