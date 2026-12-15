// Språk: 15 st. All text i spelet är par [engelska, svenska]; L() väljer. Övriga språk slår upp den engelska texten i
// js/i18n/<språk>.js (byggs med tools/i18n-nycklar.mjs + översättning). {0}, {1} byts mot argument.
import da from './i18n/da.js'; import de from './i18n/de.js'; import es from './i18n/es.js'; import fr from './i18n/fr.js';
import id from './i18n/id.js'; import it from './i18n/it.js'; import nb from './i18n/nb.js'; import nl from './i18n/nl.js';
import pl from './i18n/pl.js'; import pt from './i18n/pt.js'; import tr from './i18n/tr.js'; import vi from './i18n/vi.js';
import ar from './i18n/ar.js';
const D = { da, de, es, fr, id, it, nb, nl, pl, pt, tr, vi, ar };
// ordning och namn i språkväljaren (namnet på språket självt)
export const SPRAK = [['en', 'English'], ['sv', 'Svenska'], ['da', 'Dansk'], ['de', 'Deutsch'], ['es', 'Español'], ['fr', 'Français'],
  ['id', 'Indonesia'], ['it', 'Italiano'], ['nb', 'Norsk'], ['nl', 'Nederlands'], ['pl', 'Polski'], ['pt', 'Português'],
  ['tr', 'Türkçe'], ['vi', 'Tiếng Việt'], ['ar', 'العربية']];
const KODER = SPRAK.map(([k]) => k);
const KEY = 'beacon.sprak';
// navigator-språk → vårt språk (no/nn/nb → nb, pt-BR → pt, in → id …)
export function normSprak(l) {
  const s = String(l || '').toLowerCase().replace('_', '-'), a = s.split('-')[0];
  if (a === 'no' || a === 'nn' || a === 'nb') return 'nb';
  if (a === 'in') return 'id';
  return KODER.includes(a) ? a : null;
}
function pick() {
  try { const q = normSprak(new URLSearchParams(location.search).get('lang')); if (q) return q; } catch { /* ok */ }
  try { const s = normSprak(localStorage.getItem(KEY)); if (s) return s; } catch { /* ok */ }
  const list = (typeof navigator !== 'undefined' && (navigator.languages?.length ? navigator.languages : [navigator.language])) || [];
  for (const l of list) { const n = normSprak(l); if (n) return n; }
  return 'en';
}
export let LANG = typeof window !== 'undefined' ? pick() : 'en';
export const RTL = () => LANG === 'ar';
export function setLang(l) { LANG = normSprak(l) || 'en'; try { localStorage.setItem(KEY, LANG); } catch { /* ok */ } try { document.documentElement.lang = LANG; } catch { /* ok */ } }
export function L(p, ...a) {
  let s;
  if (Array.isArray(p)) s = LANG === 'sv' ? p[1] : LANG === 'en' ? p[0] : (D[LANG]?.[p[0]] ?? p[0]);
  else { s = String(p ?? ''); if (D[LANG]?.[s] != null) s = D[LANG][s]; }
  a.forEach((v, i) => { s = s.split(`{${i}}`).join(String(v)); });
  return s;
}
