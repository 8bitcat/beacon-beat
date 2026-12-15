// De 13 språken utöver engelska och svenska i App Store Connect (1.2, Carl 2026-12-15: «15 språk»).
// Texterna ligger i app/store/sprak/<spelspråk>.json, översatta från tools/i18n/butik-kalla.json
// (node tools/butik-texter.mjs ut). Samma 15 som Jupiter Incident och Moon Dust.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const MAPP = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'app', 'store', 'sprak');
// spelets språk → App Store-språket
export const ASC_LOC = { da: 'da', de: 'de-DE', es: 'es-ES', fr: 'fr-FR', id: 'id', it: 'it', nb: 'no', nl: 'nl-NL', pl: 'pl', pt: 'pt-BR', tr: 'tr', vi: 'vi', ar: 'ar-SA' };
// alla språkfiler som finns: { spelspråk: { appstore, iap, ach, lb, event } }
export function nyaSprak() {
  const ut = {};
  if (!fs.existsSync(MAPP)) return ut;
  for (const l of Object.keys(ASC_LOC)) {
    const f = path.join(MAPP, l + '.json');
    if (fs.existsSync(f)) ut[l] = JSON.parse(fs.readFileSync(f, 'utf8'));
  }
  return ut;
}
