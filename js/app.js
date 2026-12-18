// Det gemensamma navet: vilken skärm som visas, vilken ruta som ligger överst, små meddelanden och pratbubblor. Modulerna pratar med varandra genom G i stället för att importera varandra i cirkel.
import { V, PAL, rect, panel } from './gfx.js';
import { text, wrap, textW, LINE } from './font.js';
import { L } from './i18n.js';
import { play } from './sound.js';

export const G = {
  mT: 0, closing: null,
  t: 0, screen: 'home', data: null, modal: null, mdata: null, queue: [],
  go(screen, data = null) { G.screen = screen; G.data = data; G.modal = null; G.onScreen?.(screen); },
  // rutor som ska visas efter varandra (belöning, erbjudande …): nästa visas när den förra stängs
  // mT = när rutan öppnades (rutorna vecklas ut, a7), closing = rutan som just stängdes (fälls ihop)
  show(modal, data = null) { if (G.modal) G.queue.push([modal, data]); else { G.modal = modal; G.mdata = data; G.mT = G.t; G.closing = null; play('oppna'); G.seen?.(modal, data); } },
  close() { const was = [G.modal, G.mdata]; G.modal = null; G.mdata = null; const n = G.queue.shift(); if (n) { G.modal = n[0]; G.mdata = n[1]; G.mT = G.t; G.closing = null; play('oppna'); G.seen?.(n[0], n[1]); } else { G.closing = { m: was[0], d: was[1], t: G.t }; play('stang', 0.6); } },
  // mätningen (p1): varje gång butiken öppnas, och varifrån
  seen(modal, data) { if (modal === 'shop') { G.st8('butik_oppnad'); G.st8('butik_fran_' + (data?.fran || (data?.mark ? 'las_' + data.mark : 'flik'))); } },
  st8(h) { try { window.stats8?.h(h); } catch { /* ingen statistik */ } },
};

// ---------- små meddelanden överst ----------
let toast = null;
export function say1(msg, kind = 'info') { toast = { msg, kind, t: G.t }; }
export function drawToast(c) {
  if (!toast) return;
  const age = G.t - toast.t;
  if (age > 2.6) { toast = null; return; }
  const lines = wrap(toast.msg, V.cw - 40), w = Math.max(...lines.map((l) => textW(l))) + 16, h = lines.length * LINE + 9;
  const y = V.top + 40 + Math.round(Math.max(0, 1 - age * 8) * -20), x = Math.round(V.W / 2 - w / 2);
  panel(c, x, y, w, h, toast.kind === 'bad' ? 'night' : 'chart', false);
  lines.forEach((l, i) => text(c, l, V.W / 2, y + 5 + i * LINE, { align: 'c', color: toast.kind === 'bad' ? PAL.red0 : PAL.ink1 }));
}

// ---------- pratbubbla: say(text, x, y) där (x,y) är munnen ----------
let bubble = null;
export function say(msg, x, y, secs = 2.4) { bubble = { msg: L(msg), x, y, t: G.t, secs }; }
export function drawBubble(c) {
  if (!bubble) return;
  const age = G.t - bubble.t;
  if (age > bubble.secs) { bubble = null; return; }
  const lines = wrap(bubble.msg, 120), w = Math.max(...lines.map((l) => textW(l))) + 10, h = lines.length * LINE + 6;
  let x = Math.round(bubble.x - w / 2), y = Math.round(bubble.y - h - 6);
  x = Math.max(V.cx + 2, Math.min(V.cx + V.cw - w - 2, x)); y = Math.max(V.top + 2, y);
  rect(c, x + 1, y, w - 2, h, PAL.ink0); rect(c, x, y + 1, w, h - 2, PAL.ink0);
  rect(c, x + 1, y + 1, w - 2, h - 2, PAL.paper);
  const tx = Math.max(x + 4, Math.min(x + w - 6, Math.round(bubble.x)));
  rect(c, tx, y + h - 1, 3, 2, PAL.paper); rect(c, tx + 1, y + h + 1, 1, 2, PAL.ink0); rect(c, tx - 1, y + h - 1, 1, 2, PAL.ink0); rect(c, tx + 3, y + h - 1, 1, 2, PAL.ink0);
  lines.forEach((l, i) => text(c, l, x + 5, y + 4 + i * LINE, { color: PAL.ink1 }));
}
export const bubbleUp = () => !!bubble;
