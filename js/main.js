// Beacon Beat – start och huvudloop.
import { cv, ctx, V, resize, PAL, rect } from './gfx.js';
import { initInput, begin, end } from './ui.js';
import { G, drawToast, say1 } from './app.js';
import { L } from './i18n.js';
import {
  S, isNew, persist, markDay, bumpStreak, saveResult, addCargo, cargoFor, owns, today, streakNow, totalStars, islandDone,
  canBuild, nextBuilding,
} from './state.js';
import { ISLANDS, SONGS } from './data.js';
import { drawHome, drawModal, goHome, playDaily, productName, islandName } from './screens.js';
import { drawPlay, startRun, currentRun, initPlayInput, pauseRun, restartRun, quitRun, songNow, finishNow } from './spel.js';
import { dailyStorm } from './daily.js';
import { unlock, music, ambience, play } from './sound.js';
import { startShop } from './shop.js';
import { startNotify, canAsk } from './notify.js';
import { happyMoment } from './rate.js';
import { startaAppuppdatering, appinfo, vidAppinfo } from './appupdate.js';
import { shareInvite } from './share.js';
import { vanner } from './vanner.js';
import { VERSION, STATS_APP } from './config.js';

try { window.stats8?.start(STATS_APP, { version: VERSION, befintlig: false }); } catch { /* ingen statistik */ }
startaAppuppdatering();
const visaInfo = () => appinfo().then((i) => { G.appinfo = [i.app && `app ${i.app}`, i.vantar && `→ ${i.vantar}`].filter(Boolean).join(' '); }).catch(() => {});
visaInfo(); vidAppinfo(visaInfo);

G.invite = () => { const k = vanner.kod(); if (!k) { say1(L(['No connection to the server right now.', 'Ingen kontakt med servern just nu.']), 'bad'); return; } shareInvite(vanner.delaLank(), k); G.st8('bjud_in'); };

// när en låt är slut: resultat, last, sviten, nya öar, erbjudanden, notisfrågan och betygsfrågan i tur och ordning
G.onSongOver = ({ song, r, daily }) => {
  markDay();
  const st = bumpStreak();
  const hadStar = Object.values(S.best).some((b) => b.stars > 0);
  let res = { first: false, newBest: false, starsUp: 0, opened: [] };
  if (daily) {
    const t = today(), prev = S.daily[t];
    const firstToday = !prev?.done;
    S.daily[t] = { done: true, score: Math.max(prev?.score || 0, r.score), stars: Math.max(prev?.stars || 0, r.stars), tries: (prev?.tries || 0) + 1 };
    res.newBest = !prev || r.score > (prev.score || 0);
    persist();
    if (firstToday) G.st8('dagens_klar');
    vanner.rapportera({ dag: t, stjarnor: S.daily[t].stars, tips: S.daily[t].score, ledtradar: S.daily[t].tries, streak: streakNow(), rang: totalStars() });
  } else res = saveResult(song, r);
  const cargo = cargoFor(r.saved, daily);
  const couldBuild = canBuild();
  addCargo(cargo);
  S.plays = S.plays | 0;
  persist();
  G.st8(daily ? 'storm_klar' : 'lat_klar');
  if (!hadStar && r.stars > 0) G.st8('forsta_vinst');
  goHome();
  play(r.stars >= 1 ? 'vinst' : 'forlust', 0.8);
  G.show('result', { song, r, res, cargo, daily, t0: G.t });
  for (const ii of res.opened) { play('ny_o'); G.st8('o_' + (ii + 1)); G.show('reward', { island: ii, title: L(['{0} is open!', '{0} är öppen!'], islandName(ii)), body: L(ISLANDS[ii].about) }); }
  if (!couldBuild && canBuild()) G.show('reward', { icon: 'harbor', title: L(['The harbour can grow!', 'Hamnen kan växa!']), body: L(['You have cargo enough for: {0}. Open the harbour to build it.', 'Du har last nog till: {0}. Öppna hamnen och bygg.'], L(nextBuilding().name)) });
  if (st.milestone) { play('streak'); G.show('reward', { icon: 'flame', title: L(['{0} nights in a row!', '{0} nätter i rad!'], st.milestone), body: L(['The lamp burns bright. Keep it lit!', 'Lampan lyser klart. Håll den tänd!']) }); }
  // guiden efter första låten (kan hoppas över och öppnas igen från inställningarna)
  if (!S.seen.guide && !daily) { S.seen.guide = 1; persist(); G.show('guide'); G.guideStep = 0; }
  // Startpaket Lotsen: spelets egen ruta i 72 timmar, efter tredje sessionen eller när Sillholmen är klar
  if (!owns('lotsen') && !S.offer && S.plays >= 3 && (S.sessions >= 3 || islandDone(0))) { S.offer = Date.now(); persist(); G.show('offer'); G.st8('erbjudande'); }
  if (!hadStar && r.stars > 0 && canAsk()) G.show('notis');
  // betygsfrågan: bara i ett glatt ögonblick (ny ö eller tre stjärnor), aldrig för en ny spelare
  if ((res.opened.length || (r.stars === 3 && res.starsUp)) && !G.queue.some((q) => q[0] === 'shop' || q[0] === 'offer')) happyMoment(res.opened.length ? 'ny_o' : 'tre_stjarnor', S.days.length);
};
G.onScreen = () => {};

// ---------- start ----------
let ready = false;
resize(); initInput(cv); initPlayInput(cv);
window.addEventListener('resize', resize); window.addEventListener('orientationchange', () => setTimeout(resize, 200));
const firstTouch = () => { unlock(); if (ready && G.screen !== 'spel') { music('meny'); ambience('amb_hav'); } window.removeEventListener('pointerdown', firstTouch); };
window.addEventListener('pointerdown', firstTouch);
// appen i bakgrunden mitt i en låt: pausa (ljudklockan stannar i sound.js)
document.addEventListener('visibilitychange', () => { if (document.hidden && G.screen === 'spel' && currentRun()?.state === 'play') { pauseRun(); if (G.modal !== 'pause') G.show('pause'); } });

function boot() {
  ready = true;
  markDay();
  S.sessions = (S.sessions | 0) + 1; persist();
  startShop((k) => { if (k) G.show('reward', { icon: 'check', title: productName(k), body: L(['Thank you! Your purchase is ready.', 'Tack! Ditt köp är klart.']) }); });
  startNotify((djup) => { if (G.screen !== 'spel' && djup === 'dagens') G.show('daily'); });
  // första starten går rakt in i första låten med Grims guide (ingen inloggning, inga frågor)
  if (isNew && !S.seen.first) { S.seen.first = 1; persist(); G.st8('intro_start'); startRun(SONGS[0], { tutorial: true }); }
  else { music('meny'); ambience('amb_hav'); }
  // djuplänk beaconbeat://v/<kod> lägger till en kompis
  try {
    const App = window.Capacitor?.Plugins?.App;
    App?.addListener?.('appUrlOpen', async (e) => { const k = vanner.kodUrLank?.(e?.url || ''); if (!k) return; const res = await vanner.laggTill(k); if (res?.ok) { say1(L(['Friend added!', 'Kompis tillagd!'])); G.show('friends'); } });
  } catch { /* ok */ }
}
boot();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now; G.t += dt;
  ctx.imageSmoothingEnabled = false;
  try { draw(dt); } catch (e) { console.error(e); }
  requestAnimationFrame(frame);
}
function draw(dt) {
  begin();
  if (G.screen === 'spel') {
    drawPlay(ctx, dt);
    // pausad utan ruta (t.ex. efter inställningarna): visa pausrutan igen
    const R = currentRun();
    if (R?.paused && !R.resumeAt && !G.modal) G.show('pause');
  } else drawHome(ctx);
  if (G.modal) drawModal(ctx);
  drawToast(ctx);
  end();
}
requestAnimationFrame(frame);
// för proven (tools/*.mjs)
window.__bb = { G, S, V, SONGS, currentRun, startRun, restartRun, quitRun, persist, playDaily, dailyStorm, goHome, songNow, finishNow, get ready() { return ready; } };
