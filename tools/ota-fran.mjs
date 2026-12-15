// Självuppdatering till appen som ligger ute, byggd från ett ÄLDRE kodläge med dagens ljud och beatkartor.
//   node tools/ota-fran.mjs <bas-commit> <version> "Vad som är nytt" [--plocka sha1,sha2] [--utan-ljud] [--torr] [--behall]
//   ex: node tools/ota-fran.mjs 9bd044d 1.0.2 "Egen musik som går i takt" --plocka ffcbdf3
//   --plocka   commits från main som läggs ovanpå bas-koden (git cherry-pick -n), t.ex. delningsrättningen ffcbdf3.
//              Varje senare självuppdatering till 1.0 måste plocka samma commits igen, annars försvinner rättningen.
//   --utan-ljud  ta inte med main:s audio/music och data/kartor (bara kodrättningar)
//   --behall   låt worktree ligga kvar efter --torr (för att prova paketet: cd ../beacon-beat-ota)
// Varför: 1.0 är ute i App Store medan main redan har 1.1-koden (nya köp som Apple inte granskat än). Paketet till
// 1.0-appen får därför bara 1.0-koden + nya audio/music och data/kartor, aldrig main:s js/.
// 1. git worktree (frånkopplad) på <bas-commit> i ../beacon-beat-ota
// 2. audio/music, audio/sfx (*.m4a) och data/kartor/*.json från main kopieras in, VERSION = <version>
// 3. app/paket.mjs i worktree → zip, som flyttas till main:s app-paket/
// 4. main: version.json {version, title, zip, sha256}, commit, tagg v<version>, push (8bitcat-kontot, token i miljön)
// 1.1-appen har VERSION 1.1.0 inbyggt och tar bara paket som är nyare (js/appupdate.js nyare()).
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OTA = path.resolve(ROOT, '..', 'beacon-beat-ota');
const [BAS, V, title = ''] = process.argv.slice(2).filter((a, i, all) => !a.startsWith('--') && all[i - 1] !== '--plocka');
const TORR = process.argv.includes('--torr'), BEHALL = process.argv.includes('--behall'), UTAN_LJUD = process.argv.includes('--utan-ljud');
const pi = process.argv.indexOf('--plocka'), PLOCKA = pi > 0 ? process.argv[pi + 1].split(',').filter(Boolean) : [];
if (!BAS || !/^\d+\.\d+\.\d+$/.test(V || '')) { console.log('använd: node tools/ota-fran.mjs 9bd044d 1.0.1 "Vad som är nytt" [--torr]'); process.exit(1); }
const git = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();

if (fs.existsSync(OTA)) git(ROOT, 'worktree', 'remove', '--force', OTA);
git(ROOT, 'worktree', 'add', '--detach', OTA, BAS);
for (const sha of PLOCKA) { git(OTA, 'cherry-pick', '-n', sha); console.log(`✓ plockade ${sha}`); }
for (const [mapp, slut] of UTAN_LJUD ? [] : [['audio/music', '.m4a'], ['audio/sfx', '.m4a'], ['data/kartor', '.json']]) {
  const fran = path.join(ROOT, mapp), till = path.join(OTA, mapp);
  fs.mkdirSync(till, { recursive: true });
  const filer = fs.readdirSync(fran).filter((f) => f.endsWith(slut));
  for (const f of filer) fs.copyFileSync(path.join(fran, f), path.join(till, f));
  console.log(`✓ ${filer.length} filer ${mapp}`);
}
const cfg = path.join(OTA, 'js', 'config.js');
fs.writeFileSync(cfg, fs.readFileSync(cfg, 'utf8').replace(/export const VERSION = '[^']*';/, `export const VERSION = '${V}';`));
const ut = execFileSync(process.execPath, [path.join(OTA, 'app', 'paket.mjs')], { cwd: OTA, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
const { zip, sha256 } = JSON.parse(ut.trim().split('\n').pop());
fs.mkdirSync(path.join(ROOT, 'app-paket'), { recursive: true });
fs.copyFileSync(path.join(OTA, zip), path.join(ROOT, zip));
fs.writeFileSync(path.join(ROOT, 'version.json'), JSON.stringify({ version: V, title, zip, sha256 }, null, 2) + '\n');
console.log(`✓ paket ${zip} (${(fs.statSync(path.join(ROOT, zip)).size / 1e6).toFixed(1)} MB) från ${BAS}, sha256 ${sha256.slice(0, 12)}…`);
if (!(TORR && BEHALL)) git(ROOT, 'worktree', 'remove', '--force', OTA);
if (TORR) { console.log('TORR: ingen commit och ingen push (version.json och paketet ligger i main)'); process.exit(0); }
git(ROOT, 'add', 'version.json', zip, ...(UTAN_LJUD ? [] : ['audio/music', 'audio/sfx', 'data/kartor']));
git(ROOT, 'commit', '-q', '-m', `chore(release): ${V}${title ? ' – ' + title : ''} (självuppdatering från ${BAS}${PLOCKA.length ? ' + ' + PLOCKA.join(',') : ''})\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`);
git(ROOT, 'tag', `v${V}`);
const T = execFileSync('gh', ['auth', 'token', '-u', '8bitcat'], { encoding: 'utf8' }).trim();
const hjalp = ['-c', 'credential.helper=', '-c', 'credential.helper=!f() { echo username=8bitcat; echo "password=$OTA_T"; }; f'];
for (const ref of ['main', `v${V}`]) execFileSync('git', [...hjalp, 'push', '-q', 'origin', ref], { cwd: ROOT, stdio: 'inherit', env: { ...process.env, OTA_T: T } });
console.log(`✓ ${V} släppt: appen hämtar paketet vid nästa start (+ en omstart)`);
