// Dagens storm: samma låt, samma bojar och samma storm för alla spelare samma dag (fröet är datumet).
// Låten väljs bland alla öarnas låtar, även de som spelaren inte har öppnat än – en smakbit av nästa ö.
import { hash } from './gfx.js';
import { SONGS } from './data.js';

// dag nummer n (1 = 14 dec 2026)
export const dayNo = (date) => Math.max(1, Math.round((new Date(date + 'T12:00:00') - new Date('2026-12-14T12:00:00')) / 864e5) + 1);
export function dailyStorm(date) {
  const seed = hash('beaconbeat-' + date) >>> 0;
  let i = seed % SONGS.length;
  // aldrig samma låt två dagar i rad
  const prev = (hash('beaconbeat-' + new Date(new Date(date + 'T12:00:00') - 864e5).toISOString().slice(0, 10)) >>> 0) % SONGS.length;
  if (i === prev) i = (i + 5) % SONGS.length;
  return { date, n: dayNo(date), seed: seed % 100000, song: SONGS[i] };
}
