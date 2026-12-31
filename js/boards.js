// The leaderboards: putting a race or a round on them, and the page that shows them.
import { NET, boards, finish, forget } from './net.js';
import { RACES } from './races.js';
import { COURSES } from './golfcore.js';
import { G } from './play.js';
import { sfx } from './audio.js';
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; if (t === 'button') e.type = 'button'; return e; };
const LIST = [...RACES.map(r => ({ k: r.k, n: r.n.replace(/^The /, ''), full: r.n })), ...COURSES.map(c => ({ k: c.k, n: c.n + ' golf', full: c.n, golf: 1 }))], NAME = Object.fromEntries(LIST.map(b => [b.k, b]));
const nth = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'), clock = ms => `${Math.floor(ms / 6e4)}:${String(Math.floor(ms / 1e3) % 60).padStart(2, '0')}`, mark = (b, r) => b.golf ? `${r.v} strokes` : `${(r.v / 100).toFixed(2)} s`;
let last = null, at = 0, sel = LIST[0].k;
const keep = B => { last = B; at = Date.now(); };
/** the bit at the bottom of a results card: your name, a button, then where you came. o: { t, s } for a race */
export function offer(k, run, o) {
  return box => {
    const w = el('div', 'offer'); box.append(w); if (!run) return w.remove(); const say = (t, c = '') => { w.innerHTML = ''; w.append(el('p', c, t)); };
    const send = async name => { say('Putting it on the leaderboard'); const j = await finish(run, name, o); if (j.error) { if (/name/.test(j.error)) { ask(j.error); return; } say(j.error); return; } keep(j.boards); const you = j.boards[k].you, line = you.rank === 1 ? 'Top of the leaderboard.' : `${nth(you.rank)} on the leaderboard.${j.best ? '' : ' Your best still stands.'}`; say(line, 'got'); if (you.rank === 1 && j.best) { sfx('win'); G.show = 3; } else sfx('good'); if (!w.isConnected) G.ui.say?.(line); const c = el('button', 'lk', `Not ${NET.name}?`); c.onclick = () => ask(); w.append(c); };
    const ask = err => { w.innerHTML = ''; const f = el('form'), i = el('input'), b = el('button', 'btn', 'Add me'), id = 'bn' + k; i.id = id; i.maxLength = 14; i.value = NET.name; i.autocomplete = 'nickname'; i.spellcheck = false; i.required = true; i.placeholder = 'Nickname'; b.type = 'submit'; const l = el('label', '', 'Put it on the leaderboard as'); l.htmlFor = id; f.append(l, i, b); f.onsubmit = e => { e.preventDefault(); const n = i.value.trim(); if (n.length < 2) return i.focus(); if (run.spent) { NET.name = n; say('Your new name goes up with your next score.'); return; } send(n); }; w.append(f, el('p', err ? 'err' : 'fine', err || 'Everyone who plays can see it. A nickname is best.')); };
    if (run.bad) return say(run.bad); if (NET.name) send(NET.name).then(() => { run.spent = 1; }); else ask();
  };
}
/** the page in the menu */
export function page(b, x) {
  if (!NET.on) { b.append(el('p', 'lead', 'The leaderboards are on the website. This copy plays on its own.')); return; }
  const g = el('div', 'grid2'); for (const q of LIST) { const c = el('button', 'pl'), y = last?.[q.k]?.you; c.append(el('b', '', q.n), el('span', '', y ? `You’re ${nth(y.rank)}` : last?.[q.k]?.top.length ? `To beat: ${mark(q, last[q.k].top[0])}` : 'Nobody yet')); c.setAttribute('aria-pressed', sel === q.k); c.onclick = () => { sel = q.k; sfx('ui'); x.fill(); }; g.append(c); } b.append(g);
  const q = NAME[sel], B = last?.[sel], t = el('ol', 'board'); b.append(el('h3', 'sec', q.full)); if (!B) b.append(el('p', 'lead', at < 0 ? 'The leaderboard isn’t answering. Try again in a bit.' : 'Fetching the scores.')); else if (!B.top.length) b.append(el('p', 'lead', q.golf ? 'Nobody has finished a round yet. Six holes and it’s yours.' : 'Nobody has raced this yet. Any time at all wins it.')); else { const row = (r, n) => { const l = el('li', r.you === 1 || r.mine ? 'me' : ''); l.append(el('em', '', n), el('b', '', r.name), el('span', '', mark(q, r)), ...(q.golf ? [el('i', '', clock(r.ms))] : [])); return l; }; B.top.forEach((r, i) => t.append(row(r, i + 1))); if (B.you && B.you.rank > B.top.length) t.append(row({ ...B.you, mine: 1 }, B.you.rank)); b.append(t); if (q.golf) b.append(el('p', 'fine', 'Level on strokes, the quicker round is ahead.')); }
  if (NET.name) { const r = el('button', 'btn ghost', 'Take me off the leaderboards'); r.onclick = async () => { if (!r.dataset.sure) { r.dataset.sure = 1; r.textContent = 'Remove all your scores? Press again'; return; } r.disabled = true; const j = await forget(); if (j.error) { x.say(j.error); r.disabled = false; return; } keep(j.boards); x.say('You’re off the leaderboards.'); x.fill(); }; b.append(r); }
  if (Date.now() - Math.abs(at) > 15e3) { const was = at; at = Date.now(); boards().then(j => { if (j.error) at = last ? was : -Date.now(); else keep(j.boards); if (x.open()) x.fill(); }); }
}
