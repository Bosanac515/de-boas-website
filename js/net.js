// Talking to the De Boas server: the weather over Waukee and the leaderboards. Everything here can fail quietly; the game never waits for it.
import { load } from './store.js';
const HOME = 'https://deboas-server.hello-fd6.workers.dev', URL_ = globalThis.DEBOAS_SERVER || (location.hostname === 'deboas.bosatek.com' ? HOME : ''); // copies opened anywhere else play on their own
export const NET = { on: !!URL_, me: null, name: '', key: '' };
{ const s = load('deboas-net', {}); if (/^[0-9a-f]{32}$/.test(s.key)) { NET.key = s.key; NET.me = /^[\w-]{22}$/.test(s.me) ? s.me : null; NET.name = typeof s.name === 'string' ? s.name.slice(0, 14) : ''; } }
const keep = () => { try { localStorage.setItem('deboas-net', JSON.stringify({ key: NET.key, me: NET.me, name: NET.name })); } catch { } };
/** a long random number only this browser knows: it's what lets you beat your own score, and nobody else */
const key = () => { if (!NET.key) { NET.key = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); keep(); } return NET.key; };
async function ask(path, o) {
  if (!NET.on) return { error: 'off' }; const c = new AbortController(), t = setTimeout(() => c.abort(), 9000);
  try { const r = await fetch(URL_ + path, { method: o ? 'POST' : 'GET', credentials: 'omit', referrerPolicy: 'no-referrer', signal: c.signal, ...(o ? { headers: { 'content-type': 'application/json' }, body: JSON.stringify(o) } : {}) }), j = await r.json(); return r.ok ? j : { error: j?.error || 'The leaderboard isn’t answering.' }; } catch { return { lost: 1, error: 'The leaderboard isn’t answering. Try again in a bit.' }; } finally { clearTimeout(t); }
}
export const weather = () => ask('/weather'), boards = () => ask('/boards' + (NET.me ? '?me=' + NET.me : ''));
/* ---------- a run ----------
   The server starts the clock and stops it. A golf round is handed in hole by hole, so nothing waits at the end. */
export function run(g) { const r = { g, line: ask('/start', { g }), bad: '' }; r.line = r.line.then(j => { if (j.error) r.bad = j.error; else r.t = j.run; }); return r; }
export function hole(r, s) { r.line = r.line.then(async () => { if (r.bad) return; let j = await ask('/hole', { run: r.t, s }); if (j.lost) { await new Promise(f => setTimeout(f, 1500)); j = await ask('/hole', { run: r.t, s }); } if (j.error) r.bad = j.error; else { r.t = j.run; r.n = (r.n || 0) + j.n; } }); }
export async function finish(r, name, o = {}) { await r.line; if (r.bad) return { error: r.bad }; const j = await ask('/finish', { run: r.t, k: key(), name, ...o }); if (!j.error) { NET.me = j.me; NET.name = j.name; keep(); } return j; }
export async function forget() { if (!NET.key) return {}; const j = await ask('/forget', { k: NET.key }); if (!j.error) { NET.me = null; NET.name = ''; NET.key = ''; keep(); } return j; }
