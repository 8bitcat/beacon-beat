// Ljudet. Filerna i audio/sfx och audio/music görs av vår lokala AI (ACE-Step + Stable Audio, ai-ljud/bb_kedja.sh).
// Saknas en fil spelas en enkel syntton i stället, så att varje tryck alltid hörs. Musik och ljud slås av var för sig.
// Banlåtarna spelas med exakt starttid på ljudklockan (AudioContext), och notbanan räknar tiden därifrån –
// aldrig från bildrutorna – så att takten håller även när telefonen tappar bildrutor.
const KEY = 'beacon.ljud';
const S = (() => { try { return { music: true, sfx: true, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { music: true, sfx: true }; } })();
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* ok */ } };
export const soundOn = () => S.sfx, musicOn = () => S.music;

let ac = null, master = null, musicGain = null, ambGain = null, songGain = null;
const bufs = new Map(), missing = new Set();
const SFX = ['klick', 'oppna', 'stang', 'fel', 'slag1', 'slag2', 'slag3', 'miss', 'perfekt', 'mistlur', 'aska', 'skepp_raddat', 'skepp_kras', 'stjarna', 'vinst', 'forlust', 'ny_o', 'bygga', 'last', 'kop', 'gava', 'kista', 'streak', 'amb_hav', 'amb_storm'];

function ctxOk() {
  if (!ac) {
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
      musicGain = ac.createGain(); musicGain.gain.value = 0; musicGain.connect(ac.destination);
      ambGain = ac.createGain(); ambGain.gain.value = 0; ambGain.connect(ac.destination);
      songGain = ac.createGain(); songGain.gain.value = S.music ? 0.85 : 0; songGain.connect(ac.destination);
    } catch { return false; }
  }
  if (ac.state === 'suspended' && !paused) ac.resume().catch(() => {});
  return true;
}
async function loadBuf(path) {
  if (bufs.has(path)) return bufs.get(path);
  if (missing.has(path)) return null;
  try {
    const r = await fetch(path);
    // iPhone-appen: Capacitors filserver svarar på ljudfiler (m4a, mp3, wav …) utan HTTP-status, så webbvyn ser
    // status 0 och ok = false fast filen kom. Kräv därför bara att det kom data (15 dec: banorna var tysta på iPhone).
    if (!r.ok && r.status !== 0) throw 0;
    const ab = await r.arrayBuffer();
    if (!ab.byteLength) throw 0;
    const b = await ac.decodeAudioData(ab);
    bufs.set(path, b);
    return b;
  } catch { missing.add(path); return null; }
}
export function preload() { if (!ctxOk()) return; for (const n of SFX) loadBuf(`audio/sfx/${n}.m4a`); }

// reservljud: korta synttoner. [vågform, frekvenser, längd per ton, styrka]
const SYN = {
  klick: ['square', [1200], 0.02, 0.05], oppna: ['triangle', [330, 440], 0.05, 0.08], stang: ['triangle', [440, 330], 0.05, 0.08], fel: ['square', [140], 0.12, 0.08],
  slag1: ['square', [1760], 0.02, 0.07], slag2: ['triangle', [2093], 0.03, 0.09], slag3: ['triangle', [2637, 3136], 0.025, 0.09],
  miss: ['sawtooth', [110, 90], 0.06, 0.06], perfekt: ['sine', [1568, 2093, 2637], 0.04, 0.06],
  mistlur: ['sawtooth', [98], 1.1, 0.06], aska: ['sawtooth', [60, 45, 40], 0.2, 0.07], skepp_raddat: ['square', [392, 0, 392], 0.12, 0.06], skepp_kras: ['sawtooth', [160, 90], 0.08, 0.08],
  stjarna: ['sine', [1319, 1760], 0.07, 0.1], vinst: ['triangle', [523, 659, 784, 1047, 1319], 0.12, 0.13], forlust: ['triangle', [392, 349, 294], 0.18, 0.08],
  ny_o: ['triangle', [392, 523, 659, 784, 1047], 0.12, 0.13], bygga: ['square', [180, 0, 180, 0, 200], 0.05, 0.08], last: ['triangle', [150, 120], 0.06, 0.08],
  kop: ['triangle', [1047, 1319, 1568], 0.08, 0.1], gava: ['triangle', [523, 784, 1047, 1568], 0.08, 0.11], kista: ['triangle', [392, 523, 784, 1047], 0.08, 0.1],
  streak: ['sawtooth', [220, 330, 494], 0.09, 0.07],
};
function synth(name, vol, at = 0) {
  const d = SYN[name]; if (!d) return;
  const [type, freqs, len, gain] = d;
  freqs.forEach((f, i) => {
    if (!f) return;
    const o = ac.createOscillator(), g = ac.createGain(), t0 = Math.max(ac.currentTime, at) + i * len;
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(gain * vol, t0 + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, t0 + len * 1.8);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + len * 2);
  });
}
// at = tid på ljudklockan (för kalibreringens klick), annars direkt
export function play(name, vol = 1, rate = 1, at = 0) {
  if (!S.sfx || !ctxOk()) return;
  const b = bufs.get(`audio/sfx/${name}.m4a`);
  if (!b) { loadBuf(`audio/sfx/${name}.m4a`); synth(name, vol, at); return; }
  const src = ac.createBufferSource(), g = ac.createGain();
  src.buffer = b; src.playbackRate.value = rate; g.gain.value = vol;
  src.connect(g); g.connect(master); src.start(at || 0);
}

// meny-musik och bakgrundsljud: en slinga i taget av varje, mjuk övergång
const loops = { music: { name: null, src: null, gain: () => musicGain, vol: 0.32 }, amb: { name: null, src: null, gain: () => ambGain, vol: 0.28 } };
async function setLoop(kind, name, path) {
  const L = loops[kind];
  if (L.name === name) return;
  L.name = name;
  if (!ctxOk()) return;
  const g = L.gain(), t = ac.currentTime;
  g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.25);
  const old = L.src; L.src = null;
  if (old) setTimeout(() => { try { old.stop(); } catch { /* ok */ } }, 900);
  if (!name) return;
  const b = await loadBuf(path);
  if (!b || L.name !== name) return;
  const src = ac.createBufferSource(); src.buffer = b; src.loop = true; src.connect(g);
  src.start(ac.currentTime + 0.4); L.src = src;
  const on = kind === 'music' ? S.music : S.sfx;
  g.gain.setTargetAtTime(on ? L.vol : 0, ac.currentTime + 0.4, 0.5);
}
export const music = (name) => setLoop('music', name, `audio/music/${name}.m4a`);
export const ambience = (name) => setLoop('amb', name, `audio/sfx/${name}.m4a`);
export function setMusic(on) {
  S.music = !!on; persist();
  if (ac) { musicGain.gain.setTargetAtTime(on && loops.music.src ? loops.music.vol : 0, ac.currentTime, 0.2); songGain.gain.setTargetAtTime(on ? 0.85 : 0, ac.currentTime, 0.05); }
}
export function setSfx(on) { S.sfx = !!on; persist(); if (ac) ambGain.gain.setTargetAtTime(on && loops.amb.src ? loops.amb.vol : 0, ac.currentTime, 0.2); }

// ---------- banlåten ----------
// loadSong(id) → AudioBuffer eller null (finns inte än: spelet kör då på slagen ur kartan med klick som reserv)
export async function loadSong(id) { if (!ctxOk()) return null; return loadBuf(`audio/music/${id}.m4a`); }
let song = null;   // { src, t0 }
// starta låten så att dess tid 0 ligger på ljudklockans t0. → t0
// off = var i låten den börjar (snabbstormen, s4), rate = tempo (övningsläget 0,75, s3)
export function startSong(buf, delay = 1.6, off = 0, rate = 1) {
  stopSong();
  if (!ctxOk()) return 0;
  const t0 = ac.currentTime + delay;
  if (buf) {
    const src = ac.createBufferSource(); src.buffer = buf; src.playbackRate.value = rate; src.connect(songGain); src.start(t0, off);
    song = { src, t0 };
  } else song = { src: null, t0 };
  // menymusiken tystnar under låten
  musicGain.gain.setTargetAtTime(0, ac.currentTime, 0.15);
  return t0;
}
export function stopSong(fade = 0) {
  if (!song) return;
  const s = song; song = null;
  if (s.src) { if (fade && ac) { songGain.gain.setTargetAtTime(0, ac.currentTime, fade / 3); setTimeout(() => { try { s.src.stop(); } catch { /* ok */ } songGain.gain.value = S.music ? 0.85 : 0; }, fade * 1000 + 50); } else { try { s.src.stop(); } catch { /* ok */ } } }
  if (ac && loops.music.src) musicGain.gain.setTargetAtTime(S.music ? loops.music.vol : 0, ac.currentTime + 0.5, 0.6);
}
// Den ljudklocka som spelaren HÖR vid tidpunkten ts (performance.now()-stämpel, t.ex. tryckets egen tid).
// getOutputTimestamp säger vilket ögonblick på ljudklockan som går ut ur högtalaren just nu; finns den inte
// räknar vi bakåt med utgångens fördröjning.
export function heardAt(ts) {
  if (!ac) return 0;
  // i paus står ljudklockan still (performance-tiden går vidare, så stämpeln kan inte användas då)
  if (ac.state !== 'running') return ac.currentTime - (ac.outputLatency || ac.baseLatency || 0);
  try {
    const o = ac.getOutputTimestamp?.();
    if (o && o.performanceTime > 0 && o.contextTime > 0) return o.contextTime + (ts - o.performanceTime) / 1000;
  } catch { /* äldre webbvy */ }
  return ac.currentTime - (performance.now() - ts) / 1000 - (ac.outputLatency || ac.baseLatency || 0);
}
export const heardNow = () => heardAt(performance.now());
export const ctxNow = () => (ac ? ac.currentTime : 0);
export const songT0 = () => song?.t0 || 0;
// paus: hela ljudklockan stannar, så låten och notbanan står still tillsammans
let paused = false;
export function pauseAudio() { paused = true; if (ac && ac.state === 'running') return ac.suspend().catch(() => {}); return Promise.resolve(); }
export function resumeAudio() { paused = false; if (ac && ac.state !== 'running') return ac.resume().catch(() => {}); return Promise.resolve(); }
export const audioPaused = () => paused;

// iOS: ljudet får starta först efter ett tryck
export function unlock() { if (ctxOk()) preload(); }
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else if (!paused) ac.resume().catch(() => {}); });
export const _sound = { SFX };
