// Getting somewhere: levels, coins, what you're good at, how you're doing at each job, and the five stars over the door.
import { G, MOD, hear, tell, unlock } from './play.js';
import { CAST } from './cast.js';
import { LIFE, WARM } from './lives.js';
import { HAND } from './mini.js';
import { QUESTS } from './quests.js';
import { later } from './people.js';
import { sfx } from './audio.js';
import { load, like } from './store.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), KEY = 'deboas-me';
export const P = { xp: 0, lv: 1, coins: 0, at: { legs: 0, spring: 0, charm: 0, hands: 0 }, jobs: {}, st: {}, ch: 0, stars: 0, places: [], beasts: [], beans: [], chests: [], fish: {}, rides: [], golf: {}, race: {}, bag: {}, own: [], trail: '', paint: 0, cape: 0, foods: [], cuts: [], dishes: [], drinks: [], all: 0, tut: 0, dog: 0, fest: 0 };
Object.assign(P, like(P, load(KEY, {}))); P.lv = clamp(P.lv | 0, 1, 20);
let dirty = 0; export const save = () => { dirty ||= .001; }, flush = () => { dirty = 0; try { localStorage.setItem(KEY, JSON.stringify(P)); } catch { } };
export const wipe = () => { try { Storage.prototype.setItem = () => { }; /* nothing gets to save itself on the way out */ for (const k of Object.keys(localStorage)) if (k.startsWith('deboas-') && k !== 'deboas-opt') localStorage.removeItem(k); } catch { } dirty = 0; location.reload(); };
/** instructions, said the way a phone would say them */
const TW = [[/([Hh])old Space/g, '$1old Jump'], [/Press Space/g, 'Tap Jump'], [/ Press \d\.$/, ''], [/Press 5 near the water/, 'Call it near the water'], [/Shift is nitro, Space drifts/, 'Push the stick all the way for nitro, hold Jump to drift'], [/Press Shift in the air/, 'Tap Act in the air'], [/\bpress F\b/, 'tap Fly'], [/press T and fly/, 'tap Fly'], [/\bSpace\b/g, 'Jump']], coarse = matchMedia('(pointer:coarse)').matches; export const tw = s => coarse && typeof s === 'string' ? TW.reduce((a, [f, t]) => a.replace(f, t), s) : s;
/* ---------- what levels give you ---------- */
export const need = l => 80 + 40 * (l - 1), MAX = 20, TITLES = [[1, 'New in town'], [3, 'Regular'], [5, 'Local'], [8, 'Big deal'], [12, 'Legend'], [16, 'Myth'], [20, 'De boas']], title = (l = P.lv) => TITLES.filter(t => l >= t[0]).at(-1)[1];
export const GEAR = {
  board: { lv: 2, n: 'Skateboard', key: '1', do: 'Rolls faster than you run. Space to ollie.' }, triple: { lv: 3, n: 'Triple jump', do: 'Press Space a third time in the air.' }, glide: { lv: 4, n: 'Umbrella', do: 'Hold Space while you fall to glide.' }, horse: { lv: 5, n: 'Horse', key: '4', do: 'Paçoca comes when you whistle. Faster than anything with feet.' },
  jet: { lv: 6, n: 'Jetpack', key: '2', do: 'Put it on, jump, and hold Space. It refills on the ground.' }, boat: { lv: 7, n: 'Speedboat', key: '5', do: 'Waits at the dock. Press 5 near the water.' }, car: { lv: 8, n: 'The Lampião', key: '3', do: 'Three hundred horses and no trunk. Shift is nitro, Space drifts.' }, dash: { lv: 10, n: 'Air dash', do: 'Press Shift in the air.' },
  tank: { lv: 12, n: 'Big fuel tank', do: 'The jetpack burns twice as long.' }, hover: { lv: 14, n: 'Flying car', do: 'In the Lampião, press F. Then don’t look down.' }, sky: { lv: 16, n: 'Pocket fireworks', key: '6', do: 'As many as you like. Nobody will stop you.' }, statue: { lv: 20, n: 'A statue of you', do: 'In gold, by the front door. It’s a good likeness.' } };
export const has = k => P.all || P.lv >= GEAR[k].lv;
/* ---------- the five stars ---------- */
const st = k => P.st[k] || 0, ranks = () => Object.values(P.jobs), friends = () => CAST.filter(c => c.op >= 35).length, favors = () => QUESTS.filter(q => q.s === 3).length;
export const CH = [
  { t: 'First night', say: 'De Boas has no stars at all. That’s about to change.', g: [['Meet people', 3, () => LIFE.met], ['Eat different dishes', 3, () => G.got.size], ['Work a shift', 1, () => st('shifts')]] },
  { t: 'Look around', say: 'One star. Now go and see what’s out there.', g: [['Find new places', 8, () => P.places.length], ['Go on a ride', 1, () => P.rides.length], ['Finish holes of mini golf', 3, () => st('holes')], ['Do favors', 2, favors]] },
  { t: 'Get good at something', say: 'Two stars. People are asking who you are.', g: [['Try different jobs', 4, () => ranks().length], ['Reach Skilled in any job', 1, () => ranks().filter(j => rank(j) >= 2).length], ['Sell things at the market', 5, () => st('sold')], ['Meet animals', 8, () => P.beasts.length]] },
  { t: 'Talk of Waukee', say: 'Three stars. There’s a line outside, and you’re the reason.', g: [['Make friends', 4, friends], ['Win a medal in a race', 1, () => Object.values(P.race).filter(r => r.m).length], ['Finish a golf course', 1, () => Object.values(P.golf).filter(g => g.best).length], ['Reach level 8', 8, () => P.lv]] },
  { t: 'The big night', say: 'Four stars, and Sr. Valdemar has booked a table. Find Inês at the front door.', g: [['Run the big night', 1, () => P.fest]] }];
export const chapter = () => CH[P.ch] || null, goals = () => (chapter()?.g || []).map(([t, n, f]) => ({ t, n, v: Math.min(n, f()) }));
function story() { const g = goals(); if (!g.length || !G.on || G.st === 'talk' || g.some(q => q.v < q.n)) return; P.ch++; P.stars = Math.min(5, P.ch); save(); G.ui.star?.(P.stars, CH[P.ch - 1], CH[P.ch]); pay(40 * P.ch); gain(60, 'A star'); tell('star', P.stars); }
/* ---------- xp, coins ---------- */
export function gain(n, why) { n = Math.round(n); if (!n || !G.on) return; P.xp += n; save(); G.ui.plus?.(`+${n} XP${why ? `  ${why}` : ''}`); while (P.lv < MAX && P.xp >= need(P.lv)) { P.xp -= need(P.lv); P.lv++; mods(); const g = Object.keys(GEAR).filter(k => GEAR[k].lv === P.lv); later(.5, () => { G.ui.level?.(P.lv, g.map(k => GEAR[k])); sfx('level'); tell('level', P.lv); }); } G.ui.me?.(); }
export function pay(n, why) { n = Math.round(n); if (!n) return; P.coins = Math.max(0, P.coins + n); if (n > 0) { P.st.earned = st('earned') + n; sfx('coin'); } save(); if (n > 0) G.ui.plus?.(`+${n} coins${why ? `  ${why}` : ''}`, 1); G.ui.me?.(); }
export function add(k, n = 1) { P.st[k] = st(k) + n; save(); return P.st[k]; } export const best = (k, v) => { if (v > st(k)) { P.st[k] = v; save(); } };
export function once(list, id, xp, why) { if (P[list].includes(id)) return false; P[list].push(id); save(); if (xp) gain(xp, why); return true; }
/* ---------- what you're made of ---------- */
export const ATTR = { legs: ['Legs', 'Run to build them. They make you faster.'], spring: ['Spring', 'Jump to build it. It sends you higher.'], charm: ['Charm', 'Talk to people. They’ll warm to you sooner.'], hands: ['Hands', 'Work shifts. The gold zones get wider.'] };
export const attr = k => Math.min(10, Math.floor((P.at[k] / 12) ** .62)), part = k => { const l = attr(k); if (l >= 10) return 1; const a = 12 * l ** (1 / .62), b = 12 * (l + 1) ** (1 / .62); return clamp((P.at[k] - a) / (b - a), 0, 1); };
const train = (k, n) => { const a = attr(k); P.at[k] += n; if (attr(k) > a) { mods(); G.ui.say?.(`${ATTR[k][0]} is now level ${attr(k)}.`); sfx('good'); G.ui.me?.(); } save(); };
/* ---------- jobs ---------- */
export const RANKS = ['Trainee', 'Regular', 'Skilled', 'Expert', 'Master'], RX = [0, 40, 110, 220, 380], rank = j => { let r = 0; for (let i = 0; i < 5; i++) if ((j?.x || 0) >= RX[i]) r = i; return r; };
export const PERK = { host: 'People warm to you faster', waiter: 'You never tip a tray', gaucho: 'Horses run faster for you', grill: 'Your jetpack burns longer', cook: 'Food powers last half as long again', bar: 'Double pay for every shift', dish: 'Leave a trail of bubbles', drum: 'Bounce drums throw you higher' }; const master = k => rank(P.jobs[k]) >= 4;
/** put every level, rank and habit into effect */
export function mods() { MOD.run = 1 + .02 * attr('legs'); MOD.jump = 1 + .012 * attr('spring'); MOD.jumps = has('triple') ? 3 : 2; MOD.glide = has('glide'); MOD.dash = has('dash'); MOD.tank = (has('tank') ? 6.4 : 3.2) + (master('grill') ? 1.4 : 0); MOD.pow = master('cook') ? 1.5 : 1; MOD.ride = master('gaucho') ? 1.22 : 1; MOD.bounce = master('drum') ? 1.18 : 1; MOD.tray = master('waiter') ? 0 : 1; WARM.k = (1 + .06 * attr('charm')) * (master('host') ? 1.25 : 1); HAND.k = 1 + .03 * attr('hands'); }
/* ---------- things to buy ---------- */
export const SHOP = [{ k: 'X_wizard', n: 'Wizard hat', c: 60 }, { k: 'X_prop', n: 'Propeller cap', c: 70 }, { k: 'X_top', n: 'Top hat', c: 90 }, { k: 'X_frog', n: 'Frog hat', c: 90 }, { k: 'X_viking', n: 'Viking helmet', c: 120 }, { k: 'X_halo', n: 'Halo', c: 180 }, { k: 'X_space', n: 'Space helmet', c: 240 }, { k: 'cape', n: 'Cape', c: 110, t: 1 }, { k: 'sparkle', n: 'Sparkle trail', c: 80, t: 1 }, { k: 'heart', n: 'Heart trail', c: 80, t: 1 }, { k: 'note', n: 'Music trail', c: 80, t: 1 }, { k: 'flame', n: 'Fire trail', c: 160, t: 1 }, { k: 'paint1', n: 'Lampião in toucan blue', c: 100, p: 1 }, { k: 'paint2', n: 'Lampião in lime', c: 100, p: 2 }, { k: 'paint3', n: 'Lampião in solid gold', c: 400, p: 3 }];
export const owns = k => P.own.includes(k) || k === 'bubble' && master('dish'); export function buy(o) { if (owns(o.k) || P.coins < o.c) { sfx('bad'); return false; } pay(-o.c); P.own.push(o.k); if (o.k.startsWith('X_')) unlock(o.k); else if (o.k === 'cape') P.cape = 1; else if (o.p) P.paint = o.p; else P.trail = o.k; sfx('win'); save(); G.ui.me?.(); return true; }
export const GOODS = { egg: ['Eggs', 4], milk: ['Milk', 8], corn: ['Corn', 3], honey: ['Honey', 10], mushroom: ['Mushrooms', 5], shell: ['Shells', 4], fish: ['Fish', 0] }; export const got = (k, n = 1) => { P.bag[k] = (P.bag[k] || 0) + n; save(); G.ui.plus?.(`+${n} ${GOODS[k][0].toLowerCase()}`, 1); sfx('take'); };
export function sellAll() { let c = 0, n = 0; for (const k in GOODS) if (k !== 'fish' && P.bag[k]) { c += P.bag[k] * GOODS[k][1]; n += P.bag[k]; P.bag[k] = 0; } for (const f of P.bag.catch || []) { c += f[1]; n++; } P.bag.catch = []; if (!n) return 0; add('sold', n); pay(c, 'At the market'); gain(Math.min(40, n * 4), 'Sold'); return c; } export const carrying = () => Object.keys(GOODS).reduce((s, k) => s + (k === 'fish' ? 0 : P.bag[k] || 0), 0) + (P.bag.catch?.length || 0);
/* ---------- listening ---------- */
const ON = {
  talk: q => { if (q.who && !q.who.met) { gain(10, q.who.n); train('charm', 4); } else train('charm', .6); }, eat: k => { if (once('foods', k, 25, 'New dish')) return; gain(3); }, quest: () => { gain(120, 'Favor'); pay(40); }, goal: () => { add('goals'); gain(6, 'Goal'); }, emote: () => train('charm', .3), swim: () => once('rides', 'swim', 10, 'First swim'), ride: () => once('rides', 'capy', 15, 'Capybara'), fly: () => once('rides', 'bird', 15, 'First flight'), lift: () => once('rides', 'lift', 10, 'Elevator'),
  fight: ({ won }) => { if (won) { add('wins'); gain(40, 'Won'); pay(15); } else gain(8); }, mini: s => train('hands', 1 + s * 4), drum: () => train('spring', .5),
  job({ k, n }) { const J = P.jobs[k] ||= { x: 0, n: 0, best: 0 }, r = rank(J); J.n++; J.x += 10 + n * 20; J.best = Math.max(J.best, n); add('shifts'); const c = Math.round((6 + n * 12) * (1 + .3 * r) * (master('bar') ? 2 : 1)); J.pay = c; gain(20 + n * 25, 'Shift'); pay(c, 'Pay'); if (rank(J) > r) { J.up = rank(J); mods(); if (rank(J) === 4) later(.1, () => G.ui.say?.(`Master ${k === 'bar' ? 'bartender' : ''}. ${PERK[k]}.`.replace('Master .', 'Master.'))); } train('hands', 2 + n * 3); } };
let clk = 0, lx = 0, lz = 0, wasG = true;
export function tickLevel(dt) {
  const p = G.p; if (G.st === 'free' && !G.ride) { const d = Math.hypot(p.x - lx, p.z - lz); if (d < 1 && d > 0 && G.ground) { P.st.walked = st('walked') + d; P.at.legs += d * .012; } if (wasG && !G.ground && G.v.y > 4) { P.st.jumps = st('jumps') + 1; P.at.spring += .3; } } lx = p.x; lz = p.z; wasG = G.ground; if (p.y > st('high') && p.y < 200) P.st.high = Math.round(p.y * 10) / 10;
  if ((clk += dt) > 1) { P.st.time = st('time') + clk; clk = 0; const a = attr('legs'), b = attr('spring'); if (a !== P.la || b !== P.lb) { if (P.la !== undefined && G.on) { const k = a !== P.la ? 'legs' : 'spring'; G.ui.say?.(`${ATTR[k][0]} is now level ${attr(k)}.`); } P.la = a; P.lb = b; mods(); } story(); G.ui.me?.(); save(); } if (dirty && (dirty += dt) > 4) flush();
}
export function initLevel() { hear.push((k, d) => ON[k]?.(d)); for (const k of G.got) if (!P.foods.includes(k)) P.foods.push(k); mods(); addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => document.hidden && flush()); }
/** how much of everything you've done */
export function percent(T) { const L = [[P.stars, 5], [P.lv, 20], [favors(), 9], [G.got.size, 12], [LIFE.met, CAST.length], ...T, [ranks().filter(j => rank(j) >= 4).length, 8]]; return Math.floor(100 * L.reduce((s, [a, b]) => s + Math.min(1, a / b), 0) / L.length); } export { friends, favors };
