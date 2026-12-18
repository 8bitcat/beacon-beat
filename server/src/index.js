// Beacon Beat – servern (Cloudflare Worker + en SQLite-Durable Object + en cron, gratisnivån).
// Kompisar via sexsiffrig kod, dagens resultat, kompispush och kom tillbaka-push. Inget konto, ingen inloggning.
// Hela kontraktet står i README.md. Kort:
//   POST /reg       {id, namn, sprak, tz, token?, rang?, streak?}            → {kod}
//   POST /van       {id, kod}                                               → {ok, vanner} | {ok:false, fel:'kod'|'egen'|'full'|'id'}
//   POST /van/bort  {id, kod}                                               → {ok}
//   GET  /vanner?id=&dag=                                                   → {kod, vanner:[{kod, namn, rang, streak, idag, inne}]}
//   POST /dag       {id, dag, stjarnor, tips (= poäng), ledtradar (= försök), streak, rang (= stjärnor)} → {ok} (+ push)
//   Veckans storm (1.2): varje dags bästa poäng läggs ihop per ISO-vecka (vecka, vtips). /vanner ger då också
//   {vecka:'2026-W51', tips} för mig och vecka:{tips} per kompis, och den som blir passerad får en push (en per dag).
//   POST /bort      {id}                                                    → {ok}   (tar bort allt om installationen)
//   GET  /v/<kod>   landningssida för en delad kompislänk          GET /   → en rad text
//   POST /test/skicka {nyckel, token} · POST /test/tillbaka {nyckel, nu, koder:[]}   (bara med TEST_NYCKEL)
// Lagras: id, kod, smeknamn, språk, tidszon, pushkod, rang, streak, dagens resultat och när appen senast hördes av.
// Hemligheter: APNS_KEY (Apples .p8), TEST_NYCKEL. Variabler: TEAM_ID, APNS_KEY_ID, TOPIC.
import { DurableObject } from 'cloudflare:workers';

const APPSTORE = 'https://apps.apple.com/app/id6846888541';
const TILLATNA = new Set(['capacitor://localhost', 'https://beaconbeat.8bitcat.io']);
const LOKALT = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/; // utveckling i webbläsaren
function cors(req) {
  const o = req.headers.get('origin') || '';
  const h = { 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400', vary: 'origin' };
  if (TILLATNA.has(o) || LOKALT.test(o)) h['access-control-allow-origin'] = o;
  return h;
}

const ID_RE = /^[0-9A-Za-z-]{16,64}$/;
const KOD_RE = /^[0-9]{6}$/;
const TOKEN_RE = /^[0-9a-f]{64,200}$/i;
const DAG_RE = /^\d{4}-\d{2}-\d{2}$/;
const MIN = 60e3, H = 3600e3, DAG = 24 * H;
const MAX_VANNER = 30, INNE = 5 * MIN;
const TB1 = 3 * DAG, TB2 = 7 * DAG, GLOM = 180 * DAG;
const PER_VARV = 40; // gratisnivån: högst 50 utgående anrop per körning

const TITEL = 'Beacon Beat';
const TEXT = {
  van: {
    en: (n, t) => `${n} got ${t} ${t === 1 ? 'star' : 'stars'} in today's storm. Your turn at the lamp!`,
    sv: (n, t) => `${n} fick ${t} ${t === 1 ? 'stjärna' : 'stjärnor'} i dagens storm. Din tur vid lampan!`,
    da: (n, t) => `${n} fik ${t} ${t === 1 ? 'stjerne' : 'stjerner'} i dagens storm. Din tur ved lampen!`,
    de: (n, t) => `${n} hat ${t} ${t === 1 ? 'Stern' : 'Sterne'} im heutigen Sturm geholt. Du bist dran an der Lampe!`,
    es: (n, t) => `${n} consiguió ${t} ${t === 1 ? 'estrella' : 'estrellas'} en la tormenta de hoy. ¡Te toca en la lámpara!`,
    fr: (n, t) => `${n} a obtenu ${t} ${t === 1 ? 'étoile' : 'étoiles'} dans la tempête du jour. À toi de jouer à la lampe !`,
    id: (n, t) => `${n} dapat ${t} bintang di badai hari ini. Giliranmu di lampu!`,
    it: (n, t) => `${n} ha preso ${t} ${t === 1 ? 'stella' : 'stelle'} nella tempesta di oggi. Tocca a te alla lampada!`,
    nb: (n, t) => `${n} fikk ${t} ${t === 1 ? 'stjerne' : 'stjerner'} i dagens storm. Din tur ved lampen!`,
    nl: (n, t) => `${n} haalde ${t} ${t === 1 ? 'ster' : 'sterren'} in de storm van vandaag. Jouw beurt bij de lamp!`,
    pl: (n, t) => `${n}: ${t} ${((t) => t === 1 ? 'gwiazdkę' : [2, 3, 4].includes(t % 10) && ![12, 13, 14].includes(t % 100) ? 'gwiazdki' : 'gwiazdek')(t)} w dzisiejszej burzy. Twoja kolej przy lampie!`,
    pt: (n, t) => `${n} ganhou ${t} ${t === 1 ? 'estrela' : 'estrelas'} na tempestade de hoje. Sua vez na lâmpada!`,
    tr: (n, t) => `${n} bugünkü fırtınada ${t} yıldız aldı. Lambada sıra sende!`,
    vi: (n, t) => `${n} đã đạt ${t} sao trong cơn bão hôm nay. Đến lượt bạn bên ngọn đèn!`,
    ar: (n, t) => `حصل ${n} على ${t} من النجوم في عاصفة اليوم. حان دورك عند المصباح!`,
  },
  forbi: {
    en: (n) => `${n} passed you in this week's storm. Take the lead back!`,
    sv: (n) => `${n} gick förbi dig i veckans storm. Ta tillbaka ledningen!`,
    da: (n) => `${n} gik forbi dig i ugens storm. Tag føringen tilbage!`,
    de: (n) => `${n} hat dich im Sturm der Woche überholt. Hol dir die Führung zurück!`,
    es: (n) => `${n} te ha adelantado en la tormenta de la semana. ¡Recupera el liderato!`,
    fr: (n) => `${n} t'a dépassé dans la tempête de la semaine. Reprends la tête !`,
    id: (n) => `${n} menyalipmu di badai minggu ini. Rebut kembali posisi teratas!`,
    it: (n) => `${n} ti ha superato nella tempesta della settimana. Riprenditi il comando!`,
    nb: (n) => `${n} gikk forbi deg i ukens storm. Ta tilbake ledelsen!`,
    nl: (n) => `${n} is je voorbij in de storm van de week. Pak de leiding terug!`,
    pl: (n) => `${n} wyprzedza cię w burzy tygodnia. Odzyskaj prowadzenie!`,
    pt: (n) => `${n} passou você na tempestade da semana. Retome a liderança!`,
    tr: (n) => `${n} haftanın fırtınasında seni geçti. Liderliği geri al!`,
    vi: (n) => `${n} đã vượt qua bạn trong cơn bão tuần này. Giành lại vị trí dẫn đầu!`,
    ar: (n) => `تجاوزك ${n} في عاصفة الأسبوع. استعد الصدارة!`,
  },
  tillbaka: {
    en: () => 'New world open! Whale Fjord waits under the northern lights, and the lighthouse needs you.',
    sv: () => 'Ny värld öppen! Valfjärden väntar under norrskenet, och fyren behöver dig.',
    da: () => "Ny verden åben! Hvalfjorden venter under nordlyset. Grim holder lampen tændt.",
    de: () => "Neue Welt offen! Der Walfjord wartet unter dem Nordlicht. Grim lässt die Lampe brennen.",
    es: () => "¡Nuevo mundo abierto! El Fiordo de las Ballenas espera bajo la aurora boreal. Grim mantiene la lámpara encendida.",
    fr: () => "Nouveau monde ouvert ! Le Fjord des Baleines t'attend sous l'aurore boréale. Grim garde la lampe allumée.",
    id: () => "Dunia baru terbuka! Fjord Paus menunggu di bawah cahaya utara. Grim menjaga lampu tetap menyala.",
    it: () => "Nuovo mondo aperto! Il Fiordo delle Balene ti aspetta sotto l'aurora boreale. Grim tiene accesa la lampada.",
    nb: () => "Ny verden åpen! Hvalfjorden venter under nordlyset. Grim holder lampen tent.",
    nl: () => "Nieuwe wereld open! De Walvisfjord wacht onder het noorderlicht. Grim houdt de lamp aan.",
    pl: () => "Nowy świat otwarty! Fiord Wielorybów czeka pod zorzą. Grim pilnuje lampy.",
    pt: () => "Novo mundo liberado! O Fiorde das Baleias espera sob a aurora boreal. Grim mantém a lâmpada acesa.",
    tr: () => "Yeni dünya açıldı! Balina Fiyordu kuzey ışıklarının altında bekliyor. Grim lambayı yanık tutuyor.",
    vi: () => "Thế giới mới đã mở! Vịnh Cá Voi chờ dưới cực quang. Grim đang giữ đèn sáng.",
    ar: () => "عالم جديد مفتوح! مضيق الحيتان ينتظر تحت الشفق القطبي. غريم يبقي المصباح مضاء.",
  },
};
const SPRAK = Object.keys(TEXT.van); // de 15 språken (spelet skickar sitt språk vid /reg)
const text = (typ, sprak, ...a) => (TEXT[typ][sprak] || TEXT[typ].en)(...a);

// ---------- tvätt av indata ----------
const heltal = (v, min, max) => Math.max(min, Math.min(max, Math.round(+v || 0)));
const namnRen = (v) => String(v ?? '').replace(/[^\p{L}\p{N} '.\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24);
function rangRen(v) {
  if (typeof v === 'number' && Number.isFinite(v)) return heltal(v, 0, 9999);
  if (typeof v === 'string') return namnRen(v) || null;
  return null;
}
// tz: IANA-namn («Europe/Stockholm») eller Date.getTimezoneOffset() i minuter (UTC − lokal)
function tzRen(v) {
  if (typeof v === 'number' && Number.isFinite(v)) return String(heltal(v, -840, 720));
  const s = String(v ?? '');
  if (s.length <= 40 && /^[A-Za-z_]+(\/[A-Za-z0-9_+\-]+){0,2}$/.test(s)) {
    try { new Intl.DateTimeFormat('en-CA', { timeZone: s }); return s; } catch { /* okänd zon */ }
  }
  return '0';
}
// mottagarens lokala timme och datum
function lokal(nu, tz) {
  if (!/^-?\d+$/.test(tz || '')) {
    try {
      const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(nu));
      const g = (t) => p.find((x) => x.type === t).value;
      return { h: +g('hour') % 24, dag: `${g('year')}-${g('month')}-${g('day')}` };
    } catch { tz = '0'; }
  }
  const d = new Date(nu - +tz * 60000);
  return { h: d.getUTCHours(), dag: d.toISOString().slice(0, 10) };
}
// dagens fall följer spelarens kalenderdag: godta UTC-dagen ± 1
// ISO-veckan för ett datum «2026-12-18» → «2026-W51» (veckan börjar på måndag)
function veckaAv(dag) {
  const d = new Date(dag + 'T00:00:00Z'), wd = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - wd + 3);
  const y = d.getUTCFullYear();
  return `${y}-W${String(1 + Math.floor((d - Date.UTC(y, 0, 1)) / (7 * DAG))).padStart(2, '0')}`;
}
const dagOk = (dag, nu) => DAG_RE.test(dag) && [-1, 0, 1].some((k) => new Date(nu + k * DAG).toISOString().slice(0, 10) === dag);

// ---------- APNs (samma upplägg som School Tycoon och Earn Your Time) ----------
let jwt = null, jwtT = 0;
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function apnsJwt(env) {
  const s = Math.floor(Date.now() / 1000);
  if (jwt && s - jwtT < 50 * 60) return jwt;
  const pem = String(env.APNS_KEY || '').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const enc = (o) => b64u(new TextEncoder().encode(JSON.stringify(o)));
  const h = enc({ alg: 'ES256', kid: env.APNS_KEY_ID }), k = enc({ iss: env.TEAM_ID, iat: s });
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(`${h}.${k}`));
  jwt = `${h}.${k}.${b64u(sig)}`; jwtT = s;
  return jwt;
}
async function skickaPush(env, token, body, typ) {
  if (!env.APNS_KEY) return { status: 0, reason: 'ingen APNS_KEY' };
  try {
    const r = await fetch(`https://api.push.apple.com/3/device/${token}`, {
      method: 'POST',
      headers: {
        authorization: `bearer ${await apnsJwt(env)}`, 'apns-topic': env.TOPIC, 'apns-push-type': 'alert', 'apns-priority': '5',
        'apns-expiration': String(Math.floor(Date.now() / 1000) + 6 * 3600), 'apns-collapse-id': typ, 'content-type': 'application/json',
      },
      body: JSON.stringify({ aps: { alert: { title: TITEL, body }, sound: 'default' }, djup: 'dagens', typ }),
    });
    if (r.status === 200) return { status: 200 };
    const f = await r.json().catch(() => ({}));
    return { status: r.status, reason: f.reason || '' };
  } catch (e) { return { status: 0, reason: String(e) }; }
}
const borta = (r) => r.status === 410 || /BadDeviceToken|DeviceTokenNotForTopic|Unregistered/.test(r.reason || '');

const hubOf = (env) => env.HUB.get(env.HUB.idFromName('hub'));

// kompispush: listan kommer från hubben (som redan bokfört «en per mottagare och dag»)
async function kompisPush(env, namn, tips, lista) {
  const res = await Promise.all(lista.map((p) => p.forbi ? skickaPush(env, p.token, text('forbi', p.sprak, namn), 'forbi') : skickaPush(env, p.token, text('van', p.sprak, namn, tips), 'van')));
  const bort = lista.filter((p, i) => borta(res[i])).map((p) => p.token);
  if (bort.length) await hubOf(env).glomToken(bort);
  return res;
}
// kom tillbaka-push (cron): en gång efter 3 dagar utan besök, en gång efter 7, sedan tyst
async function tillbaka(env, nu, hub = hubOf(env)) {
  await hub.rensa(nu);
  const lista = await hub.plan(nu, null);
  const res = await Promise.all(lista.map((p) => skickaPush(env, p.token, text('tillbaka', p.sprak), 'tillbaka')));
  await hub.tbKlart(lista.filter((p, i) => res[i].status === 200).map((p) => ({ kod: p.kod, steg: p.steg })), nu);
  const bort = lista.filter((p, i) => borta(res[i])).map((p) => p.token);
  if (bort.length) await hub.glomToken(bort);
}

function landning(kod) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="apple-itunes-app" content="app-id=6846888541"><meta name="robots" content="noindex"><title>Beacon Beat</title>
<style>html,body{height:100%;margin:0}body{background:#0d1730;color:#e9e4d4;font:17px/1.5 Georgia,'Times New Roman',serif;display:flex;align-items:center;justify-content:center;text-align:center}
main{padding:32px 24px;max-width:360px}h1{font-size:28px;margin:0 0 8px;letter-spacing:.5px}p{margin:0 0 20px;color:#b9c1d9}
.kod{font:700 34px/1 ui-monospace,Menlo,monospace;letter-spacing:6px;color:#f2c96b;margin:0 0 28px}
a.knapp{display:block;background:#f2c96b;color:#0d1730;text-decoration:none;font-weight:700;padding:15px 20px;border-radius:12px;margin:0 0 18px}
a.lank{color:#9fb4ee;font-size:15px}</style></head><body><main>
<h1>Beacon Beat</h1><p>A lighthouse keeper wants to compare today's storm with you.</p>
<div class="kod">${kod}</div>
<a class="knapp" href="beaconbeat://v/${kod}">Open Beacon Beat</a>
<a class="lank" href="${APPSTORE}">Don't have the game? Get it on the App Store</a>
</main></body></html>`;
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), C = cors(req), sok = url.pathname.replace(/\/+$/, '') || '/';
    const svar = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...C } });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: C });
    const hub = hubOf(env), nu = Date.now();

    if (req.method === 'GET' || req.method === 'HEAD') {
      if (sok === '/') return new Response('Beacon Beat – the lamp is lit.\n', { headers: { 'content-type': 'text/plain; charset=utf-8', ...C } });
      if (sok.startsWith('/v/')) {
        const kod = sok.slice(3);
        if (!KOD_RE.test(kod)) return new Response('Not found\n', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
        return new Response(landning(kod), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
      }
      if (sok === '/vanner') {
        const id = url.searchParams.get('id') || '', dag = url.searchParams.get('dag') || '';
        if (!ID_RE.test(id)) return svar({ ok: false, fel: 'id', kod: null, vanner: [] }, 400);
        return svar(await hub.vanner(id, dagOk(dag, nu) ? dag : null, nu));
      }
      return svar({ ok: false, fel: 'okänd adress' }, 404);
    }
    if (req.method !== 'POST') return svar({ ok: false, fel: 'metod' }, 405);

    let d;
    try { const t = await req.text(); if (t.length > 4000) return svar({ ok: false, fel: 'för stort' }, 413); d = JSON.parse(t); } catch { return svar({ ok: false, fel: 'trasig JSON' }, 400); }
    if (!d || typeof d !== 'object' || Array.isArray(d)) return svar({ ok: false, fel: 'trasig JSON' }, 400);
    const test = !!env.TEST_NYCKEL && typeof d.nyckel === 'string' && d.nyckel === env.TEST_NYCKEL;

    if (sok.startsWith('/test/')) {
      if (!test) return svar({ ok: false, fel: 'fel nyckel' }, 403);
      if (sok === '/test/skicka') {
        const tok = String(d.token || '');
        if (!TOKEN_RE.test(tok)) return svar({ ok: false, fel: 'token' }, 400);
        return svar({ ok: true, apple: await skickaPush(env, tok, text('tillbaka', d.sprak), 'tillbaka') });
      }
      // torrkörning av cronens plan vid tiden `nu`, bara för de uppräknade testkoderna (skickar inget, men bokför)
      if (sok === '/test/tillbaka') {
        const koder = (Array.isArray(d.koder) ? d.koder : []).map(String).filter((k) => KOD_RE.test(k));
        const vid = +d.nu || nu, lista = koder.length ? await hub.plan(vid, koder) : [];
        await hub.tbKlart(lista.map((p) => ({ kod: p.kod, steg: p.steg })), vid);
        return svar({ ok: true, plan: lista.map((p) => ({ kod: p.kod, steg: p.steg, text: text('tillbaka', p.sprak) })) });
      }
      return svar({ ok: false, fel: 'okänd adress' }, 404);
    }

    const id = String(d.id || '');
    if (!ID_RE.test(id)) return svar({ ok: false, fel: 'id' }, 400);

    if (sok === '/reg') {
      const p = {
        namn: d.namn == null ? null : namnRen(d.namn) || null,
        sprak: d.sprak == null ? null : SPRAK.includes(String(d.sprak).toLowerCase().slice(0, 2)) ? String(d.sprak).toLowerCase().slice(0, 2) : 'en',
        tz: d.tz == null ? null : tzRen(d.tz),
        rang: d.rang == null ? null : rangRen(d.rang),
        streak: d.streak == null ? null : heltal(d.streak, 0, 99999),
      };
      // token: utelämnad = oförändrad, null/'' = notiserna avstängda, annars APNs-koden
      if ('token' in d) {
        const tok = String(d.token || '');
        if (tok && !TOKEN_RE.test(tok)) return svar({ ok: false, fel: 'token' }, 400);
        p.token = tok ? tok.toLowerCase() : '';
      }
      return svar(await hub.reg(id, p, nu));
    }
    if (sok === '/van' || sok === '/van/bort') {
      const kod = String(d.kod ?? '').replace(/\D/g, '');
      if (!KOD_RE.test(kod)) return svar({ ok: false, fel: 'kod' });
      return svar(sok === '/van' ? await hub.van(id, kod, nu) : await hub.vanBort(id, kod, nu));
    }
    if (sok === '/dag') {
      const dag = String(d.dag || '');
      if (!dagOk(dag, nu)) return svar({ ok: false, fel: 'dag' });
      const p = {
        dag, stjarnor: heltal(d.stjarnor, 0, 9), tips: heltal(d.tips, 0, 9999999), ledtradar: heltal(d.ledtradar, 0, 99),
        streak: d.streak == null ? null : heltal(d.streak, 0, 99999), rang: d.rang == null ? null : rangRen(d.rang),
      };
      const r = await hub.dag(id, p, nu);
      if (!r.ok) return svar(r);
      if (test && d.torr) return svar({ ok: true, push: r.push.map((x) => ({ kod: x.kod, forbi: !!x.forbi, text: x.forbi ? text('forbi', x.sprak, r.namn) : text('van', x.sprak, r.namn, p.stjarnor) })) });
      if (r.push.length) ctx.waitUntil(kompisPush(env, r.namn, p.stjarnor, r.push));
      return svar({ ok: true });
    }
    if (sok === '/bort') return svar(await hub.bort(id));
    return svar({ ok: false, fel: 'okänd adress' }, 404);
  },
};

// ---------- Hubben: allt i en SQLite-Durable Object ----------
// spelare  id (installationens uuid), kod (sex siffror), namn, sprak, tz, token, rang, streak,
//          sedd (ms, senast hörd), dag + stjarnor/tips/ledtradar/dag_t (senaste dagens fall),
//          vpush (lokalt datum för senaste kompispush), tb (0/1/2 = skickade kom tillbaka-push), tb_t
// vanner   (a, b) = två koder, en rad åt varje håll
export class Hub extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS spelare (id TEXT PRIMARY KEY, kod TEXT NOT NULL UNIQUE, namn TEXT NOT NULL, sprak TEXT NOT NULL, tz TEXT NOT NULL,
        token TEXT, rang, streak INTEGER NOT NULL DEFAULT 0, sedd INTEGER NOT NULL, dag TEXT, stjarnor INTEGER, tips INTEGER, ledtradar INTEGER, dag_t INTEGER,
        vpush TEXT, tb INTEGER NOT NULL DEFAULT 0, tb_t INTEGER);
      CREATE INDEX IF NOT EXISTS spelare_sedd ON spelare (sedd);
      CREATE INDEX IF NOT EXISTS spelare_token ON spelare (token);
      CREATE TABLE IF NOT EXISTS vanner (a TEXT NOT NULL, b TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY (a, b));`);
    // veckans storm (1.2): vecka = ISO-vecka, vtips = summan av varje dags bästa poäng, opush = datum för senaste «gick förbi»-push
    const kol = new Set(this.sql.exec('PRAGMA table_info(spelare)').toArray().map((k) => k.name));
    for (const [k, typ] of [['vecka', 'TEXT'], ['vtips', 'INTEGER'], ['opush', 'TEXT']]) if (!kol.has(k)) this.sql.exec(`ALTER TABLE spelare ADD COLUMN ${k} ${typ}`);
    // Kom tillbaka-varvet går på hubbens larm var 20:e minut i stället för en cron (kontot har nått gratisnivåns fem cron).
    ctx.blockConcurrencyWhile(async () => { if (!(await ctx.storage.getAlarm())) await ctx.storage.setAlarm(Date.now() + 60_000); });
  }
  async alarm() {
    try { await tillbaka(this.env, Date.now(), this); }
    finally { await this.ctx.storage.setAlarm(Date.now() + 20 * 60_000); }
  }
  rader(q, ...a) { return this.sql.exec(q, ...a).toArray(); }
  rad(q, ...a) { return this.rader(q, ...a)[0] || null; }
  // den som anropar: slår upp raden och noterar besöket (nollställer kom tillbaka-räknaren)
  jag(id, nu) {
    const r = this.rad('SELECT * FROM spelare WHERE id = ?', id);
    if (r && (nu - r.sedd > MIN || r.tb)) this.sql.exec('UPDATE spelare SET sedd = ?, tb = 0, tb_t = NULL WHERE id = ?', nu, id);
    return r;
  }
  nyKod() {
    const b = new Uint32Array(1);
    for (let i = 0; i < 200; i++) {
      crypto.getRandomValues(b);
      const k = String(100000 + (b[0] % 900000));
      if (!this.rad('SELECT 1 AS x FROM spelare WHERE kod = ?', k)) return k;
    }
    throw new Error('inga lediga koder');
  }
  reg(id, p, nu) {
    let r = this.rad('SELECT kod FROM spelare WHERE id = ?', id);
    if (!r) {
      r = { kod: this.nyKod() };
      this.sql.exec('INSERT INTO spelare (id, kod, namn, sprak, tz, rang, streak, sedd) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        id, r.kod, p.namn || 'Keeper', p.sprak || 'en', p.tz || '0', p.rang, p.streak || 0, nu);
    } else {
      this.sql.exec(`UPDATE spelare SET namn = COALESCE(?, namn), sprak = COALESCE(?, sprak), tz = COALESCE(?, tz), rang = COALESCE(?, rang),
        streak = COALESCE(?, streak), sedd = ?, tb = 0, tb_t = NULL WHERE id = ?`, p.namn, p.sprak, p.tz, p.rang, p.streak, nu, id);
    }
    if (p.token !== undefined) {
      if (p.token) this.sql.exec('UPDATE spelare SET token = NULL WHERE token = ? AND id <> ?', p.token, id); // en telefon = en spelare
      this.sql.exec('UPDATE spelare SET token = ? WHERE id = ?', p.token || null, id);
    }
    return { kod: r.kod };
  }
  antal(kod) { return this.rad('SELECT COUNT(*) AS n FROM vanner WHERE a = ?', kod).n; }
  lista(kod, dag, nu) {
    const v = veckaAv(dag);
    return this.rader(`SELECT s.kod, s.namn, s.rang, s.streak, s.dag, s.stjarnor, s.tips, s.ledtradar, s.dag_t, s.sedd, s.vecka, s.vtips
      FROM vanner v JOIN spelare s ON s.kod = v.b WHERE v.a = ? ORDER BY v.t`, kod).map((s) => ({
      kod: s.kod, namn: s.namn, rang: s.rang ?? null, streak: s.streak,
      idag: s.dag && s.dag === dag ? { stjarnor: s.stjarnor, tips: s.tips, ledtradar: s.ledtradar, t: s.dag_t } : null,
      vecka: s.vecka === v && s.vtips ? { tips: s.vtips } : null,
      inne: nu - s.sedd < INNE,
    }));
  }
  vanner(id, dag, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: 'id', kod: null, vanner: [] };
    const d = dag || lokal(nu, jag.tz).dag, v = veckaAv(d);
    return { kod: jag.kod, vecka: v, tips: jag.vecka === v ? jag.vtips || 0 : 0, vanner: this.lista(jag.kod, d, nu) };
  }
  van(id, kod, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: 'id' };
    if (kod === jag.kod) return { ok: false, fel: 'egen' };
    if (!this.rad('SELECT 1 AS x FROM spelare WHERE kod = ?', kod)) return { ok: false, fel: 'kod' };
    if (!this.rad('SELECT 1 AS x FROM vanner WHERE a = ? AND b = ?', jag.kod, kod)) {
      if (this.antal(jag.kod) >= MAX_VANNER || this.antal(kod) >= MAX_VANNER) return { ok: false, fel: 'full' };
      this.sql.exec('INSERT OR IGNORE INTO vanner (a, b, t) VALUES (?, ?, ?), (?, ?, ?)', jag.kod, kod, nu, kod, jag.kod, nu);
    }
    return { ok: true, vanner: this.lista(jag.kod, lokal(nu, jag.tz).dag, nu) };
  }
  vanBort(id, kod, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: 'id' };
    this.sql.exec('DELETE FROM vanner WHERE (a = ? AND b = ?) OR (a = ? AND b = ?)', jag.kod, kod, kod, jag.kod);
    return { ok: true };
  }
  // sparar dagens resultat (första gången per dag) och svarar med vilka kompisar som ska få push
  dag(id, p, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: 'id' };
    this.sql.exec('UPDATE spelare SET streak = COALESCE(?, streak), rang = COALESCE(?, rang) WHERE id = ?', p.streak, p.rang, id);
    if (jag.dag && p.dag < jag.dag) return { ok: true, namn: jag.namn, push: [] };
    // veckans storm: lägg till det som dagens bästa poäng ökade med
    const v = veckaAv(p.dag), fore = jag.vecka === v ? jag.vtips || 0 : 0;
    const okning = jag.dag === p.dag ? Math.max(0, p.tips - (jag.tips || 0)) : p.tips;
    const efter = fore + okning;
    if (okning || jag.vecka !== v) this.sql.exec('UPDATE spelare SET vecka = ?, vtips = ? WHERE id = ?', v, efter, id);
    // samma dag igen: behåll det bästa resultatet (dagens storm går att spela om), men ingen ny dagspush
    if (jag.dag && p.dag === jag.dag) {
      this.sql.exec('UPDATE spelare SET stjarnor = MAX(COALESCE(stjarnor, 0), ?), tips = MAX(COALESCE(tips, 0), ?), ledtradar = ? WHERE id = ?', p.stjarnor, p.tips, p.ledtradar, id);
      return { ok: true, namn: jag.namn, push: this.forbi(jag, v, fore, efter, nu) };
    }
    this.sql.exec('UPDATE spelare SET dag = ?, stjarnor = ?, tips = ?, ledtradar = ?, dag_t = ? WHERE id = ?', p.dag, p.stjarnor, p.tips, p.ledtradar, nu, id);
    const push = this.forbi(jag, v, fore, efter, nu), har = new Set(push.map((x) => x.kod));
    for (const f of this.rader(`SELECT s.id, s.kod, s.token, s.sprak, s.tz, s.dag, s.vpush FROM vanner v JOIN spelare s ON s.kod = v.b
      WHERE v.a = ? AND s.token IS NOT NULL`, jag.kod)) {
      if (har.has(f.kod)) continue;                   // får redan «gick förbi» nu
      if (f.dag && f.dag >= p.dag) continue;          // har redan löst dagens fall
      const l = lokal(nu, f.tz);
      if (l.h < 8 || l.h >= 22) continue;             // tysta timmar 22–08 hos mottagaren
      if (f.vpush === l.dag) continue;                // högst en kompispush per mottagare och dag
      this.sql.exec('UPDATE spelare SET vpush = ? WHERE id = ?', l.dag, f.id);
      push.push({ kod: f.kod, token: f.token, sprak: f.sprak });
    }
    return { ok: true, namn: jag.namn, push };
  }
  // kompisar i samma vecka som jag nyss gick förbi: en «gick förbi»-push per mottagare och dag, inte 22–08
  forbi(jag, v, fore, efter, nu) {
    if (efter <= fore) return [];
    const ut = [];
    for (const f of this.rader(`SELECT s.id, s.kod, s.token, s.sprak, s.tz, s.opush, s.vtips FROM vanner v JOIN spelare s ON s.kod = v.b
      WHERE v.a = ? AND s.token IS NOT NULL AND s.vecka = ? AND s.vtips >= ? AND s.vtips < ?`, jag.kod, v, Math.max(1, fore), efter)) {
      const l = lokal(nu, f.tz);
      if (l.h < 8 || l.h >= 22 || f.opush === l.dag) continue;
      this.sql.exec('UPDATE spelare SET opush = ? WHERE id = ?', l.dag, f.id);
      ut.push({ kod: f.kod, token: f.token, sprak: f.sprak, forbi: true });
    }
    return ut;
  }
  bort(id) {
    const r = this.rad('SELECT kod FROM spelare WHERE id = ?', id);
    if (r) { this.sql.exec('DELETE FROM vanner WHERE a = ? OR b = ?', r.kod, r.kod); this.sql.exec('DELETE FROM spelare WHERE id = ?', id); }
    return { ok: true };
  }
  glomToken(tokens) { for (const t of tokens) this.sql.exec('UPDATE spelare SET token = NULL WHERE token = ?', t); }
  // installationer som varit tysta i ett halvår glöms helt (vi sparar inte mer än funktionen kräver)
  rensa(nu) {
    this.sql.exec('DELETE FROM vanner WHERE a IN (SELECT kod FROM spelare WHERE sedd < ?) OR b IN (SELECT kod FROM spelare WHERE sedd < ?)', nu - GLOM, nu - GLOM);
    this.sql.exec('DELETE FROM spelare WHERE sedd < ?', nu - GLOM);
  }
  // kom tillbaka: steg 1 efter 3 dagar utan besök, steg 2 efter 7, sedan tyst. Bara 17–20 i mottagarens egen tid.
  plan(nu, bara) {
    return this.rader(`SELECT kod, token, sprak, tz, sedd, tb FROM spelare WHERE token IS NOT NULL AND tb < 2 AND sedd < ?
      AND (tb_t IS NULL OR tb_t < ?) ORDER BY sedd LIMIT 2000`, nu - TB1, nu - TB1)
      .filter((r) => !bara || bara.includes(r.kod))
      .map((r) => ({ kod: r.kod, token: r.token, sprak: r.sprak, tz: r.tz, steg: nu - r.sedd >= TB2 ? 2 : 1, tb: r.tb }))
      .filter((r) => r.steg > r.tb)
      .filter((r) => { const h = lokal(nu, r.tz).h; return h >= 17 && h < 20; })
      .slice(0, PER_VARV);
  }
  tbKlart(lista, nu) { for (const p of lista) this.sql.exec('UPDATE spelare SET tb = ?, tb_t = ? WHERE kod = ?', p.steg, nu, p.kod); }
}
