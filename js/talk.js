// Talking to people: what you can say, and typing out what they say back.
import { G, IN, CAM, talkTo, endTalk } from './play.js';
import { crowd, errand, later } from './people.js';
import { greet, story, gossip, joke, nice, about, full, standing, hearts, deed, saveLives, LIFE } from './lives.js';
import { favor, fight } from './quests.js';
import { goWork, JOBS } from './jobs.js';
import { Mini } from './mini.js';
import { blip, sfx } from './audio.js';
import { P as ME_, save } from './level.js';
import { ready, begin as festa } from './festa.js';
const $ = s => document.querySelector(s); let P = null, text = '', n = 0, clk = 0, opts = [], after = null, wait = 0;
const JOBOF = { host: 'host', 'grill chef': 'grill', 'kitchen cook': 'cook', bartender: 'bar', drummer: 'drum', 'head gaucho': 'gaucho', gaucho: 'gaucho', waiter: 'waiter', 'cavaquinho player': 'drum', 'pandeiro player': 'drum' };
const face = c => { $('#who b').textContent = full(c); $('#who span').textContent = `${c.job}${c.rival || c.met > 1 || c.op > 11 ? '. ' + standing(c) : ''}`; const h = hearts(c); $('#who div').innerHTML = c.rival ? '<i class="ang"></i>'.repeat(Math.min(3, c.rival)) : Array.from({ length: 5 }, (_, i) => `<i class="${i < h ? 'on' : ''}"></i>`).join(''); };
function say(t, o, f) { text = t; n = 0; clk = 0; opts = o || []; after = f || null; $('#say').textContent = ''; $('#opts').innerHTML = ''; $('#talk').classList.remove('open'); if (P?.talk) P.talk.on = 1; }
function show() { const e = $('#opts'); e.innerHTML = ''; opts.forEach((o, i) => { const b = document.createElement('button'); b.type = 'button'; const k = document.createElement('kbd'); k.textContent = i + 1; b.append(k, o.t); b.onclick = () => choose(i); e.append(b); }); $('#talk').classList.add('open'); if (P?.talk) P.talk.on = 0; }
function choose(i) { const o = opts[i]; if (!o || n < text.length) return; sfx('ui'); if (o.bye) return bye(); G.saying = 1; opts = []; $('#opts').innerHTML = ''; wait = o.now ? .01 : .45; after = () => { G.saying = 0; o.f?.(); if (P) { face(P.who); o.go ? o.go() : say(o.say, o.then || menu()); } }; text = ''; n = 0; }
const bye = () => { endTalk(); };
function menu() {
  const c = P.who, L = []; const f = favor(c); if (c.rival) { L.push({ t: 'Let’s settle this', now: 1, go: () => { hide(1); fight(P, r => { hide(0); face(c); say(r, menu()); }); } }); if (!c.said.sorry) L.push({ t: 'I’m sorry about that', say: 'Sorry. Sorry! … That’s a start. It’s a small one. I still want my rematch.', f: () => { c.said.sorry = 1; c.op += 6; } }); L.push({ t: 'Not now', bye: 1 }); return L; }
  if (ready(c)) L.push({ t: 'I’m ready. Open the doors', now: 1, go: () => { bye(); setTimeout(festa, 60); } });
  if (f) L.push({ t: f.t, say: f.say, f: f.f, then: f.then ? f.then.map(o => ({ ...o, then: undefined })) : undefined }); const j = JOBOF[c.job]; if (j) L.push({ t: `Can I work as ${/^[aeiou]/i.test(JOBS[j].n) ? 'an' : 'a'} ${JOBS[j].n.toLowerCase()}?`, now: 1, go: () => { bye(); goWork(j); } });
  if (ME_.bag.flowers > 0) L.push({ t: 'These are for you', say: c.tr === 'grump' ? 'For me? What’s wrong with them? … They’re nice. Don’t look at me.' : c.age === 'k' ? 'FLOWERS! Can I eat them? I’m going to keep them.' : 'Oh! Nobody’s brought me flowers since… I don’t know since when. Thank you.', f: () => { ME_.bag.flowers--; save(); deed(c, 'gift'); P?.say('heart', 3); } });
  L.push({ t: 'What’s your story?', go: () => say(story(c), menu()) }, { t: 'Heard anything?', go: () => say(gossip(c), menu()) });
  if (c.op > 24 && !c.staff && P.seatAt && P.sit > .5) L.push({ t: 'Come and dance', say: 'Now? Now! Hold my napkin.', f: () => { const q = P; deed(c, 'dance'); later(.1, () => { }); after2 = () => errand(q, 'dance'); }, then: [{ t: 'See you out there', bye: 1 }] });
  if (c.tr === 'rival' || c.age === 'k' && c.tr === 'brave') L.push({ t: 'Think you can beat me?', now: 1, go: () => { hide(1); fight(P, r => { hide(0); face(c); say(r, menu()); }); } });
  else L.push({ t: 'Want to hear a joke?', go: () => { const k = joke(c); face(c); say(k.r, menu()); $('#mine').textContent = `${k.q} ${k.a}`; $('#mine').hidden = false; } });
  if (L.length < 5) L.push({ t: 'Say something kind', go: () => { const k = nice(c); face(c); say(k.r, menu()); $('#mine').textContent = k.say; $('#mine').hidden = false; } }); L.push({ t: 'Bye', bye: 1 }); return L.length > 6 ? [...L.slice(0, 5), L.at(-1)] : L;
}
let after2 = null; const hide = v => { $('#talk').hidden = !!v; };
export function chat(p) { if (G.st !== 'talk') talkTo(p); }
export function begin(p) { P = p; const c = p.who; c.met++; if (c.met === 1) LIFE.met++; c.talks++; hide(0); $('#mine').hidden = true; face(c); say(greet(c), menu()); IN.act = 0; }
export function over() { hide(1); P = null; text = ''; G.saying = 0; opts = []; after = null; wait = 0; saveLives(); const f = after2; after2 = null; f?.(); }
export function key(k) { if (!P || $('#talk').hidden) return false; if (k === 'e' || k === ' ' || k === 'enter') { if (n < text.length) n = text.length - 1; else if (opts.length === 1) choose(0); return true; } if (/^[1-6]$/.test(k)) { if (n < text.length) n = text.length - 1; else choose(+k - 1); return true; } if (k === 'escape' || k === 'backspace') { bye(); return true; } return /^(w|a|s|d|arrow.*|shift|q|r|t|v)$/.test(k); }
let tp = 0; export function tick(dt) { const t0 = performance.now(), re = Math.min(.3, (t0 - tp) / 1000); tp = t0; if (!P) return; dt = Math.max(dt, re); /* reads at the same pace on a slow machine */ if (wait > 0) { if ((wait -= dt) <= 0) { const f = after; after = null; $('#mine').hidden = true; f?.(); } return; } if (n < text.length) { clk += dt * 48; const m = Math.min(text.length, Math.max(n, Math.floor(clk))); if (m > n) { if (m % 3 === 0 || m - n > 3) blip(P.who.voice, text[m - 1]); n = m; clk = Math.max(clk, n); $('#say').textContent = text.slice(0, n); if (n >= text.length) show(); } } }
