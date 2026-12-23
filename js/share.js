// Delningsbilden för dagens storm: fyren, stjärnorna och poängen.
// I appen delas bilden med iOS delningsruta (Filesystem + Share) om de finns, annars med webbvyns navigator.share.
import { PAL, rect, spr, sky, sea, beam, glow } from './gfx.js';
import { torn, TX, TT } from './scen.js';
import { text } from './font.js';
import { L } from './i18n.js';
import { streakNow } from './state.js';
import { APP_STORE_ID } from './config.js';

export function shareText(r) {
  const rec = r.rec || {}, st = '★'.repeat(rec.stars || 0) + '☆'.repeat(3 - (rec.stars || 0));
  // en vanlig låt (1.2, u6): ingen stormsiffra
  if (r.n == null) return L(['Beacon Beat – {0}\n{1}  {2} points\nCan you guide more ships home?', 'Beacon Beat – {0}\n{1}  {2} poäng\nKan du lotsa hem fler skepp?'], L(r.song.name), st, rec.score | 0) + `\nhttps://apps.apple.com/app/id${APP_STORE_ID}`;
  return L(["Beacon Beat – today's storm #{0}\n{1}  {2} points on {3}\nCan you guide more ships home?", 'Beacon Beat – dagens storm #{0}\n{1}  {2} poäng på {3}\nKan du lotsa hem fler skepp?'], r.n, st, rec.score | 0, L(r.song.name)) + `\nhttps://apps.apple.com/app/id${APP_STORE_ID}`;
}
export function shareCanvas(r) {
  const W = 216, H = 216, k = document.createElement('canvas'); k.width = W; k.height = H;
  const c = k.getContext('2d'); c.imageSmoothingEnabled = false;
  const rec = r.rec || {};
  sky(c, 0, 110, 1.3, 0.8);
  sea(c, 110, H + 4, 1.3, 0.8);
  beam(c, 176, 78, 48, 112, 34, 1.4);
  c.drawImage(torn(80, 70), 176 - TX, 86 - TT);
  rect(c, 170, 72, 12, 12, PAL.lamp0); c.drawImage(torn(80, 70), 176 - TX, 86 - TT);
  glow(c, 176, 78, 24, PAL.lamp, 2);
  spr(c, 'skepp', 34, 92);
  text(c, 'BEACON BEAT', W / 2, 10, { align: 'c', scale: 2, color: PAL.lamp, outline: PAL.ink0 });
  text(c, r.n == null ? L(['Lighthouse songs in a storm', 'Fyrlåtar i stormen']) : L(["Today's storm #{0}", 'Dagens storm #{0}'], r.n), W / 2, 32, { align: 'c', color: PAL.paper, outline: PAL.ink0 });
  text(c, L(r.song.name), W / 2, 44, { align: 'c', color: PAL.sea4, outline: PAL.ink0 });
  for (let i = 0; i < 3; i++) text(c, i < (rec.stars | 0) ? '★' : '☆', W / 2 - 30 + i * 22, 140, { color: i < (rec.stars | 0) ? PAL.lamp : PAL.paper3, scale: 2, outline: PAL.ink0 });
  text(c, L(['{0} points', '{0} poäng'], rec.score | 0), W / 2, 166, { align: 'c', color: PAL.paper, outline: PAL.ink0 });
  const sn = streakNow();
  if (sn > 1) text(c, L(['{0} nights with the lamp lit', '{0} nätter med lampan tänd'], sn), W / 2, 180, { align: 'c', color: PAL.red0, outline: PAL.ink0 });
  text(c, L(['Can you guide more ships home?', 'Kan du lotsa hem fler skepp?']), W / 2, 196, { align: 'c', color: PAL.lamp, outline: PAL.ink0 });
  const big = document.createElement('canvas'); big.width = W * 5; big.height = H * 5;
  const b = big.getContext('2d'); b.imageSmoothingEnabled = false; b.drawImage(k, 0, 0, W * 5, H * 5);
  return big;
}
export async function shareResult(r) {
  const cv = shareCanvas(r), msg = shareText(r);
  try { window.stats8?.h('dela'); } catch { /* ok */ }
  const P = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
  try {
    if (P?.Filesystem && P?.Share) {
      const data = cv.toDataURL('image/png').split(',')[1];
      const f = await P.Filesystem.writeFile({ path: 'beaconbeat-storm.png', data, directory: 'CACHE' });
      await P.Share.share({ text: msg, files: [f.uri] });
      return true;
    }
    const blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
    const file = new File([blob], 'beaconbeat-storm.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ text: msg, files: [file] }); return true; }
    // utan bild: bara texten och App Store-länken (flerspel8 → delningsrutan, annars kopierad)
    if (window.flerspel8) return (await window.flerspel8.dela({ id: APP_STORE_ID, text: shareText(r).replace(/\nhttps:\S+$/, ''), titel: 'Beacon Beat' })) !== 'avbruten';
    return false;
  } catch { return false; }
}
// «Bjud in en vän»: koden står i texten och länken går till App Store (aldrig serverns webbsida). Kompisen
// laddar ner spelet och skriver in koden under Kompisar → Lägg till kompis med kod. `link` används inte längre.
export async function shareInvite(link, code) {
  const kod = String(code || '').replace(/^(\d{3})(\d{3})$/, '$1 $2');
  const msg = L(['Keep the light with me in Beacon Beat! My lighthouse code: {0}', 'Håll ljuset med mig i Beacon Beat! Min fyrkod: {0}'], kod);
  if (window.flerspel8) return (await window.flerspel8.dela({ id: APP_STORE_ID, text: msg, titel: 'Beacon Beat' })) !== 'avbruten';
  const url = `https://apps.apple.com/app/id${APP_STORE_ID}`;
  try { if (navigator.share) await navigator.share({ text: msg, url }); else await navigator.clipboard?.writeText(msg + ' ' + url); return true; } catch { return false; }
}
