/* De Boas server: leaderboards and the weather over Waukee, on Cloudflare's free plan.
   How it stays honest:
   - Golf: the game sends every stroke, and the round is played again here. The score is counted here, never taken from the game.
   - Races: the run is started and finished here, so the clock is ours too. Times nobody could drive are turned down, gate by gate.
   - A run is signed, works once, and runs out. Nothing sent by a visitor is ever put into a database command as text. */
const SITE = (env) => env.SITE || 'https://deboas.bosatek.com';
const BOARDS = [...RACES.map((r) => r.k), ...COURSES.map((c) => c.k)], RACE = Object.fromEntries(RACES.map((r) => [r.k, r])), COURSE = Object.fromEntries(COURSES.map((c) => [c.k, c]));
const LIFE = 45 * 60e3;       // a run is good for 45 minutes
const PER_NETWORK = 150;      // most runs one network can hand in a day
const PER_DAY = 6000;         // most the whole world can hand in a day, so a flood can't use up the free plan's writes
const MAX_BODY = 24000;       // bytes
const TOP = 10, KEEP = 10e3;
const SETUP = [
  'CREATE TABLE IF NOT EXISTS scores (board TEXT NOT NULL, who TEXT NOT NULL, name TEXT NOT NULL, v INTEGER NOT NULL, ms INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (board, who)) WITHOUT ROWID',
  'CREATE INDEX IF NOT EXISTS best ON scores (board, v, ms, at)',
  'CREATE INDEX IF NOT EXISTS mine ON scores (who)',
  'CREATE TABLE IF NOT EXISTS used (id TEXT PRIMARY KEY, at INTEGER NOT NULL) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS hits (day INTEGER NOT NULL, who TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, who)) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS sky (id INTEGER PRIMARY KEY, body TEXT NOT NULL, at INTEGER NOT NULL)',
];
class Stop extends Error { constructor(code, say) { super(say); this.code = code; } }
const no = (code, say) => { throw new Stop(code, say); }, BAD = 'That could not be read.';

/* ---------- names ---------- */
const RUDE = /fuck|shit|cunt|nigg|fagg|(?<!g|d|sc|t|c)rape|rapist|nazi|hitler|bitch|whore|slut|penis|vagina|porn|retard|kike|spic(?!e|y)|chink|tranny|pedo|killyour/i;
function cleanName(v) {
  if (typeof v !== 'string' || v.length > 80) return null; const n = v.normalize('NFKC').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14).trim();
  const flat = n.normalize('NFD').replace(/\p{M}|[\s._-]/gu, '').replace(/0/g, 'o').replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't').replace(/8/g, 'b');
  return [...n].length < 2 || !/[\p{L}\p{N}]/u.test(n) || RUDE.test(flat) || RUDE.test(flat.replace(/(.)\1+/g, '$1')) ? null : n;
}

/* ---------- signing ---------- */
const enc = new TextEncoder(), b64 = (u) => btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), un64 = (t) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
let key = null; const signer = async (env) => { if (!env.KEY || env.KEY.length < 32) throw new Error('KEY is not set'); return key ||= await crypto.subtle.importKey('raw', enc.encode(env.KEY), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']); };
async function sign(env, o) { const t = b64(enc.encode(JSON.stringify(o))); return t + '.' + b64(await crypto.subtle.sign('HMAC', await signer(env), enc.encode(t))); }
async function open(env, run) {
  const m = typeof run === 'string' && run.length < 400 && /^([\w-]{20,300})\.([\w-]{43})$/.exec(run); if (!m) no(400, BAD); let ok = false; try { ok = await crypto.subtle.verify('HMAC', await signer(env), un64(m[2]), enc.encode(m[1])); } catch (e) { if (/KEY/.test(String(e))) throw e; }
  if (!ok) no(403, 'That run isn’t one of ours.'); const o = JSON.parse(new TextDecoder().decode(un64(m[1]))); if (Date.now() - o.at > LIFE) no(410, 'That run took too long to hand in.'); return o;
}
async function digest(env, ...t) { if (!env.SALT) throw new Error('SALT is not set'); const h = await crypto.subtle.digest('SHA-256', enc.encode([env.SALT, ...t].join('|'))); return b64(h).slice(0, 22); }
const id = () => b64(crypto.getRandomValues(new Uint8Array(12)));
/** one home or phone is one network: an IPv6 network has billions of addresses, so only its first half counts */
const network = (req) => { const ip = req.headers.get('cf-connecting-ip') || 'local'; if (!ip.includes(':')) return ip; const [a, b] = ip.split('::'), L = a ? a.split(':') : [], R = b ? b.split(':') : [], all = b === undefined ? L : [...L, ...Array(Math.max(0, 8 - L.length - R.length)).fill('0'), ...R]; return all.slice(0, 4).join(':'); };

/* ---------- reading what's sent ---------- */
async function body(req, env) {
  if (req.headers.get('origin') !== SITE(env)) no(403, 'Only the game can post here.');
  if (!/^application\/json\b/i.test(req.headers.get('content-type') || '')) no(415, BAD); if (Number(req.headers.get('content-length')) > MAX_BODY) no(413, 'That is too large.');
  const r = req.body?.getReader(), L = []; let n = 0; if (!r) no(400, BAD); for (;;) { const { done, value } = await r.read(); if (done) break; if ((n += value.length) > MAX_BODY) { r.cancel(); no(413, 'That is too large.'); } L.push(value); }
  const all = new Uint8Array(n); let k = 0; for (const c of L) { all.set(c, k); k += c.length; } let o; try { o = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(all)); } catch { no(400, BAD); }
  if (!o || typeof o !== 'object' || Array.isArray(o)) no(400, BAD); return o;
}
const mine = (k) => typeof k === 'string' && /^[0-9a-f]{32}$/.test(k) ? k : no(400, BAD);

/* ---------- the boards ---------- */
let seen = null; const fresh = () => { seen = null; };
async function shared(db) {
  if (seen && Date.now() - seen.at < KEEP) return seen; const R = await db.batch(BOARDS.map((b) => db.prepare('SELECT name, v, ms, who FROM scores WHERE board = ? ORDER BY v, ms, at LIMIT ' + TOP).bind(b)));
  return seen = { at: Date.now(), top: Object.fromEntries(BOARDS.map((b, i) => [b, R[i].results])) };
}
async function boards(db, me) {
  const s = await shared(db), out = {}; let my = {}; if (me) { const r = await db.prepare('SELECT s.board, s.name, s.v, s.ms, (SELECT COUNT(*) FROM scores o WHERE o.board = s.board AND (o.v < s.v OR (o.v = s.v AND (o.ms < s.ms OR (o.ms = s.ms AND o.at < s.at))))) + 1 AS rank FROM scores s WHERE s.who = ?').bind(me).all(); my = Object.fromEntries(r.results.map((x) => [x.board, x])); }
  for (const b of BOARDS) { const y = my[b]; out[b] = { top: s.top[b].map((r) => ({ name: r.name, v: r.v, ms: r.ms, ...(me && r.who === me ? { you: 1 } : {}) })), ...(y ? { you: { rank: y.rank, v: y.v, ms: y.ms, name: y.name } } : {}) }; } return out;
}
/** at most so many a day from one network, and from everybody together */
async function quota(req, env) {
  const db = env.DB, day = Math.floor(Date.now() / 864e5), who = await digest(env, 'net', day, network(req)), was = await db.prepare('SELECT who, n FROM hits WHERE day = ? AND who IN (?, ?)').bind(day, who, '*').all(), n = Object.fromEntries(was.results.map((r) => [r.who, r.n]));
  if (n[who] >= PER_NETWORK || n['*'] >= PER_DAY) no(429, 'That’s a lot of scores for one day. Try again tomorrow.'); const up = 'INSERT INTO hits (day, who, n) VALUES (?, ?, 1) ON CONFLICT (day, who) DO UPDATE SET n = n + 1', L = [db.prepare(up).bind(day, who), db.prepare(up).bind(day, '*')];
  if (!n['*']) L.push(db.prepare('DELETE FROM hits WHERE day < ?').bind(day - 1), db.prepare('DELETE FROM used WHERE at < ?').bind(Date.now() - 2 * LIFE)); await db.batch(L);
}
/** a run can be handed in once */
async function spend(db, o) { const r = await db.prepare('INSERT INTO used (id, at) VALUES (?, ?) ON CONFLICT (id) DO NOTHING').bind(o.id, Date.now()).run(); if (!r.meta.changes) no(409, 'That run was already handed in.'); }

async function start(req, env) { const o = await body(req, env); if (!BOARDS.includes(o.g)) no(400, BAD); return { run: await sign(env, { g: o.g, id: id(), at: Date.now(), ...(COURSE[o.g] ? { h: 0, n: 0 } : {}) }) }; }
async function hole(req, env) {
  const o = await body(req, env), r = await open(env, o.run), c = COURSE[r.g]; if (!c || !(r.h < c.holes.length)) no(400, BAD); const { n, k } = replay(c.holes[r.h], o.s); if (!n) no(422, 'Those strokes don’t add up.');
  // the ball has to roll in real time, so a round can't be handed in faster than it could be played
  const now = Date.now(), k2 = (r.k || 0) + k; if (now - r.at < k2 / 120 * 1000 - 400) no(422, 'That was too quick to be true.'); await quotaHole(env, r); await spend(env.DB, r);
  return { n, run: await sign(env, { g: r.g, id: id(), at: r.at, t: now, h: r.h + 1, n: r.n + n, k: k2 }) };
}
const quotaHole = async (env, r) => { if (r.h) return; const n = await env.DB.prepare('SELECT n FROM hits WHERE day = ? AND who = ?').bind(Math.floor(Date.now() / 864e5), '*').first(); if (n?.n >= PER_DAY) no(429, 'That’s a lot of scores for one day. Try again tomorrow.'); };
async function finish(req, env) {
  const o = await body(req, env), k = mine(o.k), name = cleanName(o.name) || no(422, 'Please pick another name: 2 to 14 letters or numbers.'), r = await open(env, o.run), now = Date.now(); let v, ms = 0;
  if (RACE[r.g]) { if (!fair(RACE[r.g], o.t, o.s)) no(422, 'That time doesn’t add up.'); if (now - r.at < o.t * 10 - 250) no(422, 'That was too quick to be true.'); v = o.t; } else { if (r.h !== COURSE[r.g].holes.length) no(400, BAD); v = r.n; ms = Math.min(r.t - r.at, LIFE); }
  await quota(req, env); await spend(env.DB, r); const db = env.DB, who = await digest(env, 'player', k), old = await db.prepare('SELECT v, ms FROM scores WHERE board = ? AND who = ?').bind(r.g, who).first();
  await db.batch([db.prepare('INSERT INTO scores (board, who, name, v, ms, at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (board, who) DO UPDATE SET v = excluded.v, ms = excluded.ms, at = excluded.at WHERE excluded.v < v OR (excluded.v = v AND excluded.ms < ms)').bind(r.g, who, name, v, ms, now), db.prepare('UPDATE scores SET name = ? WHERE who = ? AND name <> ?').bind(name, who, name)]);
  fresh(); return { me: who, name, v, ms, best: !old || v < old.v || v === old.v && ms < old.ms, boards: await boards(db, who) };
}
async function forget(req, env) { const o = await body(req, env), who = await digest(env, 'player', mine(o.k)); const r = await env.DB.prepare('DELETE FROM scores WHERE who = ?').bind(who).run(); fresh(); return { gone: r.meta.changes, boards: await boards(env.DB) }; }

/* ---------- the weather over the restaurant ---------- */
const LAT = 41.609, LON = -93.87, STALE = 10 * 60e3, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), num = (v, d = 0) => Number.isFinite(v) ? v : d, UA = { headers: { 'user-agent': 'deboas.bosatek.com game weather', accept: 'application/geo+json, application/json' } };
const soon = (url, opt = {}) => fetch(url, { ...opt, signal: AbortSignal.timeout(6000), cf: { cacheTtl: 300, cacheEverything: true } }).then((r) => r.ok ? r.json() : Promise.reject(new Error('weather ' + r.status)));
function fromMeteo(j) {
  const c = j.current, w = c.weather_code, S = [71, 73, 75, 77, 85, 86], k = w >= 95 ? 'storm' : S.includes(w) ? 'snow' : [56, 57, 66, 67].includes(w) ? 'ice' : w >= 51 && w <= 55 ? 'drizzle' : w >= 61 && w <= 65 || w >= 80 && w <= 82 ? 'rain' : w === 45 || w === 48 ? 'fog' : w === 3 ? 'overcast' : w === 2 ? 'cloudy' : w === 1 ? 'fair' : 'clear';
  const hard = { 51: .2, 53: .3, 55: .45, 56: .3, 57: .5, 61: .35, 63: .6, 65: 1, 66: .4, 67: .8, 71: .3, 73: .6, 75: 1, 77: .3, 80: .4, 81: .7, 82: 1, 85: .5, 86: 1, 95: .8, 96: .9, 99: 1 }[w] || 0;
  return { k, hard, f: Math.round(num(c.temperature_2m, 60)), feels: Math.round(num(c.apparent_temperature, c.temperature_2m)), cloud: clamp(num(c.cloud_cover) / 100, 0, 1), wind: Math.round(num(c.wind_speed_10m)), gust: Math.round(num(c.wind_gusts_10m)), from: num(c.wind_direction_10m), snow: Math.round(clamp(num(c.snow_depth) * ({ m: 39.37, cm: .3937, inch: 1 }[j.current_units?.snow_depth] || 12), 0, 60) * 10) / 10, src: 'Open-Meteo' };
}
function fromNws(j) {
  const p = j.properties, t = `${p.textDescription || ''} ${(p.presentWeather || []).map((x) => `${x.intensity || ''} ${x.weather || ''}`).join(' ')}`.toLowerCase(), k = /thunder/.test(t) ? 'storm' : /snow|flurr/.test(t) ? 'snow' : /freezing|ice|sleet|pellet/.test(t) ? 'ice' : /drizzle/.test(t) ? 'drizzle' : /rain|shower/.test(t) ? 'rain' : /fog|mist|haze/.test(t) && !/patch|shallow/.test(t) ? 'fog' : /overcast/.test(t) ? 'overcast' : /mostly cloudy|broken/.test(t) ? 'cloudy' : /partly|few|scattered|mostly clear/.test(t) ? 'fair' : /cloudy/.test(t) ? 'overcast' : 'clear';
  const f = num(p.temperature?.value, 15) * 1.8 + 32, mph = (v) => Math.round(num(v?.value) * .6214), wet = /storm|snow|ice|drizzle|rain/.test(k); return { k, hard: wet ? /heavy/.test(t) ? 1 : /light/.test(t) || k === 'drizzle' ? .35 : .65 : 0, f: Math.round(f), feels: Math.round(num((p.windChill?.value ?? p.heatIndex?.value), num(p.temperature?.value, 15)) * 1.8 + 32), cloud: { clear: 0, fair: .3, cloudy: .75 }[k] ?? 1, wind: mph(p.windSpeed), gust: mph(p.windGust), from: num(p.windDirection?.value), snow: k === 'snow' ? 1 : 0, src: 'National Weather Service' };
}
let skyNow = null, skyOff = 0;
async function weather(env) {
  const now = Date.now(); if (skyNow && now - skyNow.at < STALE) return skyNow; const row = await env.DB.prepare('SELECT body, at FROM sky WHERE id = 1').first(); if (row && now - row.at < STALE) return skyNow = { ...JSON.parse(row.body), at: row.at };
  let w = null; if (now < skyOff) { if (row) return { ...JSON.parse(row.body), at: row.at, old: 1 }; no(503, 'No weather right now.'); } try { w = fromMeteo(await soon(`https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,apparent_temperature,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m,snow_depth&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch&timezone=America%2FChicago`)); } catch (e) { console.warn('open-meteo:', String(e)); }
  if (!w) try { w = fromNws(await soon('https://api.weather.gov/stations/KDSM/observations/latest', UA)); } catch (e) { console.warn('weather.gov:', String(e)); }
  if (!w) { skyOff = now + 60e3; if (row) return skyNow = { ...JSON.parse(row.body), at: row.at, old: 1 }; no(503, 'No weather right now.'); }
  const at = Date.now(); await env.DB.prepare('INSERT INTO sky (id, body, at) VALUES (1, ?, ?) ON CONFLICT (id) DO UPDATE SET body = excluded.body, at = excluded.at').bind(JSON.stringify(w), at).run(); return skyNow = { ...w, at };
}

/* ---------- the door ---------- */
async function route(req, env) {
  const u = new URL(req.url), p = u.pathname; if (!env.DB) throw new Error('DB is not connected');
  if (req.method === 'GET') { if (p === '/weather') return weather(env); if (p === '/boards') { const me = u.searchParams.get('me'); return { boards: await boards(env.DB, me && /^[\w-]{22}$/.test(me) ? me : null) }; } if (p === '/') return { ok: true, game: 'De Boas' }; }
  if (req.method === 'POST') { const f = { '/start': start, '/hole': hole, '/finish': finish, '/forget': forget }[p]; if (f) { if (env.POSTS && !(await env.POSTS.limit({ key: network(req) })).success) no(429, 'Too many at once. Try again in a minute.'); return f(req, env); } }
  no(req.method === 'GET' || req.method === 'POST' ? 404 : 405, 'Nothing here.');
}
export default {
  async fetch(req, env) {
    const head = { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': SITE(env), vary: 'origin', 'x-content-type-options': 'nosniff', 'cache-control': 'no-store', 'content-security-policy': "default-src 'none'; frame-ancestors 'none'", 'referrer-policy': 'no-referrer', 'strict-transport-security': 'max-age=31536000', 'cross-origin-resource-policy': 'same-origin', 'x-frame-options': 'DENY' }, send = (code, o) => new Response(JSON.stringify(o), { status: code, headers: head });
    try {
      if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...head, 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET, POST', 'access-control-max-age': '86400' } });
      if (env.LIMIT && !(await env.LIMIT.limit({ key: network(req) })).success) no(429, 'Too many at once. Try again in a minute.');
      const again = req.method === 'GET' ? req : req.clone(); let out; try { out = await route(req, env); } catch (e) { if (!/no such table/i.test(String(e))) throw e; await env.DB.batch(SETUP.map((s) => env.DB.prepare(s))); out = await route(again, env); } // the very first visit makes the tables
      return send(200, out);
    } catch (e) { if (e instanceof Stop) return send(e.code, { error: e.message }); console.error(String(e?.stack || e)); return send(500, { error: 'Something went wrong here. Try again.' }); }
  },
};
