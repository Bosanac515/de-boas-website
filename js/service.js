// Table service: gauchos who carve slice by slice onto the plate in front of you, a waiter who runs, and what's on your own table.
import { THREE, U } from './world.js';
import { put, burst } from './draw.js';
import { crowd, later, pathFrom, openAt, Person, live } from './people.js';
import { CUTS, DRINKS, ROOM, drawSlices, slot } from './cuts.js';
import { MEALS, plateAt } from './meals.js';
import { P, once, pay, gain, add } from './level.js';
import { G, CAM, me } from './play.js';
import { sfx } from './audio.js';
const R = Math.random, pick = a => a[R() * a.length | 0], clamp = THREE.MathUtils.clamp, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-dt * k)), v = new THREE.Vector3(), w = new THREE.Vector3(), d = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), e = new THREE.Euler(0, 0, 0, 'YXZ');
let meta; const now = () => U.uTime.value, face = st => st[3] + Math.PI, hold = (p, t, f) => later(t, () => p.talk || p.hunt ? hold(p, 1.5, f) : f());
/* ---------- things on their way through the air ---------- */
const FLY = [];
/** o: { s: shape or cut, from, to, up, d: seconds, land } */
const fling = o => FLY.push({ t: 0, d: .3, up: .1, k: 1.18, ...o, a: o.from.clone(), b: o.to.clone(), r: R() * 6 });
/* ---------- gauchos ---------- */
export function load(g, i) { g.cutI = i; g.spit = g.hold = 1; g.load = [{ s: CUTS[i].K, p: [0, .30, .02], r: [.18, 0, .1] }, { s: 'knife', l: 1, p: [0, .02, .02], r: [1.2, 0, .3] }]; }
const RACK = [[0, 5, 1, 9, 6], [2, 4, 8, 10, 3], [5, 0, 7, 3, 11], [6, 1, 10, 9, 2]];
export const arm = (g, n) => { g.rack = RACK[n % 4]; g.rk = 0; load(g, g.rack[0]); }, nextCut = g => load(g, g.rack[g.rk = (g.rk + 1) % g.rack.length]);
/** the best place to stand to reach these plates */
function spot(f, L, from, seen, who) { let b = null, bs = 1e9; const a = L[0]; for (const r of [.92, 1.08, 1.26, 1.5]) for (let i = 0; i < 16; i++) { const x = a[0] + Math.cos(i * .3927) * r, z = a[2] + Math.sin(i * .3927) * r; if (!openAt(f, x, z)) continue; let c = Math.hypot(x - from.x, z - from.z) * .04 + r; if (seen) { /* not between the camera and the plate, nor right behind you */ const ca = Math.atan2(CAM.p.x - a[0], CAM.p.z - a[2]), da = Math.abs(Math.atan2(Math.sin(Math.atan2(x - a[0], z - a[2]) - ca), Math.cos(Math.atan2(x - a[0], z - a[2]) - ca))); c += Math.max(0, 1.35 - da) * 3 + Math.max(0, da - 2.5); } for (const o of L) { const D = Math.hypot(x - o[0], z - o[2]); c += Math.max(0, D - 1.2) * 2.2; } for (const p of crowd.all) { if (p.off || p.dead || Math.abs(p.pos.x - x) > .8 || Math.abs(p.pos.z - z) > .8) continue; const D = Math.hypot(p.pos.x - x, p.pos.z - z); if (p.sit > .5 ? D < .5 : D < .8 && p.st !== 'walk') c += p.sit > .5 ? 1.5 : 3; } for (const p of [...crowd.gauchos, crowd.waiter]) if (p && p !== who && p.sp && Math.hypot(p.sp[0] - x, p.sp[1] - z) < .95) c += 4; if (c < bs) { bs = c; b = [x, z]; } } b ||= [a[0] + 1.1, a[2]]; if (who) who.sp = b; return b; }
const plate = st => plateAt(meta, st), mine = () => G.st === 'sit' && G.seat && (TB.on || crowd.target === G.seat[0]);
const guest = p => ({ a: plate(p.seatAt), yaw: face(p.seatAt), ok: () => p.sit > .9 && !p.off && !p.dead, add: c => { if (!p.sl || p.meal !== 0) p.sl = []; p.meal = 0; p.sl.push(c); p.left = p.sl.length; if (R() < .25) p.react = .8; }, n: () => p.sl && p.meal === 0 ? p.sl.length : 0 });
const you = () => { const st = G.seat || crowd.view; return { you: 1, a: plate(st), yaw: face(st), ok: () => (G.on ? G.st === 'sit' && G.seat === st : crowd.view === st) && TB.sl.length < ROOM, add: c => serveCut(c), n: () => TB.sl.length }; };
/** carve n slices onto each of these plates in turn */
function carve(g, L, n, ok, done) {
  const who = L.shift(); if (!who) { g.cv_ = null; return done(); } const c = g.cv_ = { a: who.a, i: 0, n, s: -9 }; g.face_ = [who.a[0], who.a[2]];
  const cut = ok(() => { if (c.i >= n || !who.ok()) return later(.25, ok(() => carve(g, L, Math.max(3, n - 1), ok, done))); c.s = now(); if (near(g)) sfx('slice'); later(.34, ok(() => { knife(g, .30, v); fling({ cut: g.cutI, from: v, to: slot(who.n(), who.a, who.yaw, w), yaw: who.yaw, d: .26, up: .05, land: () => { if (who.ok()) who.add(g.cutI); if (near(g)) { sfx('plop'); burst({ at: v.set(who.a[0], who.a[1] + .05, who.a[2]), n: 3, c: ['#ffd9a0', '#c44a2c'], v: .5, up: .8, g: 5, size: .022, life: .35 }); } } }); c.i++; })); later(.62, cut); }); later(.55, cut);
}
const near = g => g.pos.distanceToSquared(G.on ? G.p : v.set(0, -99, 0)) < 40;
export function serve(g) {
  if (g.off || g.busy_) return later(3, () => serve(g)); meta ||= crowd.meta; const tok = g.tok = (g.tok || 0) + 1, ok = f => (...a) => { if (g.tok === tok && !g.dead) f(...a); }, c = crowd; if (!g.rack) arm(g, c.gauchos.indexOf(g));
  let id = c.target && c.flip === 'green' && TB.sl.length < 3 && !c.gauchos.some(o => o !== g && o.to === c.target) ? c.target : null; const you_ = id; id ||= pick(Object.keys(c.busy).filter(k => c.busy[k] && k !== 'BAR' && k !== c.target && /^[WLBHPU]/.test(k) && (k[0] !== 'U' || g.f === 2 || R() < .2))); if (!id) return later(3, ok(() => serve(g))); g.to = id; const t = meta.tables.find(o => o.id === id), f = t.floor;
  const L = c.all.filter(p => p.table === id && p.sit > .9 && p.seatAt && !p.off && !(p.left > 3)).map(guest); if (you_ && (G.seat || c.view)) L.unshift(you()); const at = spot(f, L.length ? L.slice(0, 3).map(o => o.a) : [[t.x, .8, t.z]], g.pos, L[0]?.you && G.on, g); g.spd = 1.12;
  g.go(pathFrom(g.f, [g.pos.x, g.pos.z], f, at), ok(() => { g.f = f; g.face_ = [t.x, t.z]; const T = L.filter(o => o.ok() && Math.hypot(o.a[0] - g.pos.x, o.a[2] - g.pos.z) < 1.9).slice(0, 3); if (you_ && T[0]?.you) c.onServe?.(CUTS[g.cutI].n, g);
    const away = ok(() => { g.sp = null; g.face_ = null; g.to = null; g.n = (g.n || 0) + 1; if (g.n % 3 && !(c.target && c.flip === 'green' && TB.sl.length < 3)) return serve(g); g.go(pathFrom(g.f, [g.pos.x, g.pos.z], 1, [meta.grill[0] - 1.1, meta.grill[2] + 1 + R() * 4]), ok(() => { g.f = 1; g.face_ = [meta.grill[0], g.pos.z]; hold(g, 1.6, ok(() => { nextCut(g); g.face_ = null; serve(g); })); })); }); if (T.length) carve(g, T, 4, ok, () => hold(g, .5, away)); else hold(g, 2, away); }));
}
/** you turned your card to green: whoever's closest comes over */
export function summon() { const c = crowd; if (!c.target || c.flip !== 'green' || TB.sl.length > 2) return; const g = closest(c.target); if (g) serve(g); }
const closest = id => { meta ||= crowd.meta; const t = meta.tables.find(o => o.id === id); if (!t) return null; const far = p => Math.abs(p.f - t.floor) * 30 + p.pos.distanceTo(v.set(t.x, 0, t.z)); return crowd.gauchos.filter(p => !p.busy_ && !p.off && !p.talk && !p.cv_).sort((a, b) => far(a) - far(b))[0] || crowd.gauchos.find(p => !p.busy_ && !p.off && !p.talk); };
/* ---------- where the hands go while carving ---------- */
const tip = (p, o) => { const a = p.cv_.a, x = p.pos.x - a[0], z = p.pos.z - a[2], l = Math.hypot(x, z) || 1; return o.set(a[0] + x / l * .13, a[1] + .075, a[2] + z / l * .13); };
/** a point on the skewer, u of the way up from the tip */
function knife(p, u, o) { tip(p, o); d.subVectors(p.handR, o); const l = d.length() || 1; return o.addScaledVector(d, Math.min(.5, u / l * 1.0)); }
const local = (p, x, y, z, g, i) => { const S = p.size, dx = x - p.pos.x, dz = z - p.pos.z, c = Math.cos(p.yaw), n = Math.sin(p.yaw); g[i] = (dx * c - dz * n) / S; g[i + 1] = (y - p.pos.y) / S - .36 - g[0]; g[i + 2] = (dx * n + dz * c) / S; };
export function carvePose(p, g) {
  const c = p.cv_, a = c.a, D = Math.hypot(a[0] - p.pos.x, a[2] - p.pos.z), u = clamp((now() - c.s) / .40, 0, 1), on = c.s > 0 && u < 1 ? 1 : 0; g[1] = .16 + .05 * on; g[5] = .30; g[11] = -.20; g[12] = .52; g[13] = .24 + clamp(D - 1, 0, .4) * .3; g[14] = .13; g[17] = -.13;
  knife(p, .27 - .05 * u * on, w); const sx = Math.cos(p.yaw), sz = -Math.sin(p.yaw), k = .10 + .045 * Math.sin(u * 19) * on; local(p, w.x + sx * k, w.y + .03, w.z + sz * k, g, 8); const r = Math.hypot(g[8], g[10]); if (r > .62) { g[8] *= .62 / r; g[10] *= .62 / r; } g[4] += .02 * Math.sin(u * 19) * on; p.face = on ? 'smile' : 'happy'; p.held = null;
}
const shp = p => CUTS[p.cutI].K;
/** the skewer resting its point by the plate, the knife against it, and whatever a waiter has on his tray */
export function carry(p) {
  if (p.cv_) { tip(p, w); d.subVectors(w, p.handR); const l = d.length() || 1; d.divideScalar(l); const k = clamp(l / 1.04, .8, 1.5), th = 1 - .22 * p.cv_.i / Math.max(1, p.cv_.n); M.compose(v.copy(p.handR).addScaledVector(d, .42 * k), q.setFromUnitVectors(UP, d), s.set(1.02 * th, k, 1.02 * th)); put(shp(p), M); knife(p, .27, w); d.subVectors(w, p.handL); d.normalize(); M.compose(p.handL, q.setFromUnitVectors(UP, d), s.setScalar(1.05)); put('knife', M); }
  else if (p.tray) { const h = p.handL; M.compose(v.set(h.x, h.y + .06, h.z), q.setFromEuler(e.set(0, p.yaw, 0)), s.setScalar(1.05)); put('salver', M); p.tray.forEach((o, i) => { const n = p.tray.length, a = i / n * 6.283 + p.yaw, r = n > 1 ? .13 : 0; if (o.t === 'dish') { M.compose(v.set(h.x + Math.sin(a) * r, h.y + .075, h.z + Math.cos(a) * r), q, s.setScalar(.9)); put('plate', M); M.setPosition(v.x, v.y + .02, v.z); put(MEALS[o.i][0], M); } else { M.compose(v.set(h.x + Math.sin(a) * r, h.y + .075, h.z + Math.cos(a) * r), q, s.setScalar(1.1)); put(DRINKS[o.i][0], M); } }); }
}
/* ---------- your table ---------- */
/** sl: slices on your plate, dish: [which, bites left], cup: [which, sips left], full: 0 to 1 */
export const TB = { on: 0, sl: [], dish: null, cup: null, all: 0, out: [], clock: 0, sp: 1, tap: 0, full: 0, sip: 0 };
const BITES = 7, SIPS = 4, left = () => TB.sl.length + (TB.dish?.[1] || 0) + (TB.cup?.[1] || 0);
export const food = () => TB.on ? left() : 0, coming = () => TB.out.length;
export function sit(st, table) { clear(); TB.on = table ? 1 : 0; TB.st = st; }
export function clear() { TB.sl = []; TB.dish = TB.cup = null; TB.all = 0; TB.on = 0; for (const o of TB.out) o.off = 1; TB.out = []; TB.last = 0; }
const put_ = n => { if (!left()) TB.all = 0; TB.all += n; };
function serveCut(c) { put_(1); TB.sl.push(c); tasted(CUTS[c].k); }
function tasted(k) { if (G.on && once('cuts', k, 12, CUTS.find(c => c.k === k).n)) { if (P.cuts.length === CUTS.length) { G.show = 5; pay(150, 'Every cut on the grill'); G.ui.say?.('That’s all twelve skewers. The gauchos are clapping.'); for (const g of crowd.gauchos) g.react = 3; } else if (P.cuts.length > 1) G.ui.say?.(`${CUTS.find(c => c.k === k).n}. ${P.cuts.length} of 12 skewers tried.`); } }
/** ask for something. t: 'cut', 'dish' or 'cup' */
export function order(t, i) {
  if (!TB.on || G.st !== 'sit') return ''; const same = TB.out.filter(o => o.t === t).length; if (TB.full >= 1 && t !== 'cup') return 'You’re completely full. Give it a few minutes.'; if (t === 'dish' && (same || TB.dish)) return same ? 'One plate at a time. The first is on its way.' : 'Finish that plate first.'; if (t === 'cup' && (same || TB.cup)) return same ? 'It’s being poured.' : 'You’ve still got one.'; if (t === 'cut' && (same > 1 || TB.sl.length > 4)) return same > 1 ? 'Two skewers are already on their way.' : 'There’s no room on the plate.';
  const o = { t, i, st: G.seat, at: now() }; TB.out.push(o); sfx('ding'); if (t === 'cut') later(.35, () => send(o)); else later(.9, kitchen); return `${nameOf(o)}, coming up.`;
}
export const nameOf = o => o.t === 'cut' ? CUTS[o.i].n : o.t === 'cup' ? DRINKS[o.i][1] : MEALS[o.i][3][0].toUpperCase() + MEALS[o.i][3].slice(1), shapeOf = o => o.t === 'cut' ? CUTS[o.i].K : o.t === 'cup' ? DRINKS[o.i][0] : MEALS[o.i][0];
const here = o => !o.off && G.st !== 'fly' && G.seat === o.st, done = o => { const i = TB.out.indexOf(o); if (i >= 0) TB.out.splice(i, 1); };
/** they run: quicker the further it is, so nobody waits long */
function sprint(p, f, to, then) { const path = pathFrom(p.f, [p.pos.x, p.pos.z], f, to); let l = 0; for (let i = 1; i < path.length; i++) l += Math.hypot(path[i][0] - path[i - 1][0], path[i][2] - path[i - 1][2]); p.spd = clamp(l / 3.6, 6.4, 12); p.ghost = 99; p.face_ = null; p.dash = 1; p.react = 0; p.go(path, () => { p.ghost = 0; p.dash = 0; p.f = f; p.spd = 1.15; if (near(p)) { sfx('skid'); burst({ at: v.copy(p.pos).setY(p.pos.y + .08), n: 12, c: ['#ffffff', '#ffe9b0'], v: 2.2, up: 1, size: .13, life: .45, drag: 3 }); } p.kick(1, -7); p.kick(4, 5); then(); }); }
function send(o) {
  if (!here(o)) return done(o); const g = closest(o.st[0]); if (!g) return later(1, () => send(o)); g.busy_ = 1; const tok = g.tok = (g.tok || 0) + 1, ok = f => (...a) => { if (g.tok === tok && !g.dead) f(...a); }; g.cv_ = null; g.to = null; load(g, o.i); if (near(g)) sfx('whee'); g.say('bang', 1.4);
  const back = ok(() => { g.sp = null; g.busy_ = 0; g.face_ = null; g.spd = 1.12; done(o); hold(g, .6, ok(() => serve(g))); }); sprint(g, o.st[4] === 2 ? 2 : 1, spot(o.st[4] === 2 ? 2 : 1, [plate(o.st)], g.pos, 1, g), ok(() => { if (!here(o)) { g.say('dots', 2); return hold(g, 1.4, back); } done(o); G.ui.say?.(`${g.who?.n || 'The gaucho'}: ${pick(['Straight off the coals.', 'Say when.', 'Hold still. I’m not joking.', 'This is the good bit.', 'Hot plate. Hotter skewer.'])}`); carve(g, [you()], 6, ok, () => { g.react = 1.2; hold(g, .8, back); }); }));
}
function kitchen() {
  const p = crowd.waiter, L = TB.out.filter(o => o.t !== 'cut' && !o.run); if (!L.length) return; if (!p || p.tray || p.talk || p.off) return later(1, kitchen); L.forEach(o => { o.run = 1; }); p.tray = L.slice(); p.tok = (p.tok || 0) + 1; p.say('bang', 1.4); const st = L[0].st, f = st[4] === 2 ? 2 : 1;
  const back = () => { p.sp = null; p.tray = null; p.face_ = null; L.forEach(done); later(.3, kitchen); hold(p, .9, () => { if (!p.tray) stroll(p); }); };
  sprint(p, f, spot(f, [plate(st)], p.pos, 1, p), () => { const a = plate(st); p.face_ = [a[0], a[2]]; if (!here(L[0])) { p.say('dots', 2); return later(1.4, back); } const each = i => { const o = L[i]; if (!o || !here(o)) { if (here(L[0])) { p.tray = null; p.react = 1.3; G.ui.say?.(`${p.who?.n || 'The waiter'}: ${pick(['Bom apetite.', 'Mind the plate, it’s hot.', 'I ran. You can tell people I ran.', 'Anything else, just wave.'])}`); } return later(.7, back); } p.tray = p.tray.filter(x => x !== o); p.kick(11, -3); const to = o.t === 'dish' ? dishAt(TB.sl.length) : cupAt(); fling({ s: shapeOf(o), pl: o.t === 'dish' && TB.sl.length > 0, from: v.copy(p.handL).setY(p.handL.y + .1), to: w.set(...to), d: .42, up: .30, k: 1.18, land: () => { if (!here(o)) return; if (o.t === 'dish') { put_(BITES); TB.dish = [o.i, BITES]; TB.side = TB.sl.length > 0; once('dishes', o.i, 6, nameOf(o)); } else { put_(SIPS); TB.cup = [o.i, SIPS]; once('drinks', o.i, 4, nameOf(o)); } sfx(o.t === 'dish' ? 'take' : 'clink'); burst({ at: v.set(to[0], to[1] + .06, to[2]), n: 7, s: 'star', c: ['#ffffff', '#ffe04a'], k: 1.5, v: 1.1, up: 1.1, g: 3, size: .06, life: .4 }); } }); later(.5, () => each(i + 1)); }; later(.25, () => each(0)); });
}
/** the waiter's ordinary round */
export function stroll(p) { meta ||= crowd.meta; crowd.waiter = p; p.spd = 1.15; const tok = p.tok = (p.tok || 0) + 1, ok = f => () => { if (p.tok === tok && !p.dead) f(); }, t = pick(meta.tables.filter(o => o.floor === 1 && o.id !== 'BAR')); p.go(pathFrom(p.f, [p.pos.x, p.pos.z], 1, [t.x + 1.4, t.z + .9]), ok(() => { p.f = 1; p.face_ = [t.x, t.z]; hold(p, 3.5, ok(() => { p.face_ = null; stroll(p); })); })); }
/* ---------- where things stand on your table ---------- */
const fwd = st => [-Math.sin(st[3]), -Math.cos(st[3])], dishAt = side => { const a = plate(TB.st), [x, z] = fwd(TB.st); return side ? [a[0] + z * .29 + x * .05, a[1], a[2] - x * .29 + z * .05] : a; }, cupAt = () => { const a = plate(TB.st), [x, z] = fwd(TB.st); return [a[0] + x * .10 - z * .20, a[1] - .02, a[2] + z * .10 + x * .20]; };
export function drawTable(sipping) {
  const st = TB.st; if (!st || !meta && !(meta = crowd.meta)) return; const a = plate(st), y = face(st); if (st.bare && (TB.sl.length || TB.dish)) { M.makeTranslation(a[0], a[1] - .035, a[2]); put('plate', M); } if (TB.sl.length) drawSlices(TB.sl, a, y); if (TB.dish) { const b = dishAt(TB.side), l = TB.dish[1]; if (TB.side) { M.makeTranslation(b[0], b[1] - .024, b[2]); put('plate', M); } M.compose(v.set(b[0], b[1], b[2]), q.setFromEuler(e.set(0, y, 0)), s.set((.62 + .38 * l / BITES) * 1.18, 1.18 * (.55 + .45 * l / BITES), (.62 + .38 * l / BITES) * 1.18)); put(MEALS[TB.dish[0]][0], M); } if (TB.cup && !sipping) { const c = cupAt(); M.compose(v.set(...c), q.identity(), s.setScalar(1.15)); put(DRINKS[TB.cup[0]][0], M); }
}
/* ---------- eating ---------- */
const smooth = (x, a, b) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
/** one frame of eating what's in front of you. fast: 0 to 1 */
export function eat(g, dt, fast, home) {
  TB.sp = damp(TB.sp, 1 + 5.2 * fast, 7, dt); const has = TB.sl.length + (TB.dish?.[1] || 0), t = TB.clock += dt * 1.7 * TB.sp; if (TB.sp > 2.4 && R() < dt * 9 && has) burst({ at: me.mouth, n: 1, s: 'cube', c: col(), v: 1.4, up: 1.5, g: 8, life: .45, size: .035 });
  if (has) { me.meal = TB.sl.length ? 0 : TB.dish[0]; me.left = has; me.t0 = 0; me.glass = TB.cup ? DRINKS[TB.cup[0]][0] : null; me.dry = !TB.cup; me.nibble = chew; Person.prototype.eatPose.call(me, g, t); if (me.sipping && !TB.sip) TB.sip = 1; else if (!me.sipping && TB.sip) { TB.sip = 0; drink(); } if (TB.sp > 2) { g[21] = Math.max(g[21], .8); me.face = 'happy'; g[20] = Math.max(g[20], .25 + .35 * Math.abs(Math.sin(t * 9))); } }
  else if (TB.cup) { const u = (t * .22) % 1, k = smooth(u, .20, .34) - smooth(u, .66, .80); me.sipping = k > .15; g[8] = .20 - .12 * k; g[9] = .19 + .27 * k; g[10] = .32; g[5] = -.35 * k; g[20] = .25 * k; me.face = k > .2 ? 'happy' : 'smile'; if (k > .02) me.held = [{ s: DRINKS[TB.cup[0]][0], l: 1, p: [0, -.02, .05], r: [-1.1 * k, 0, 0], k: 1.15 }]; if (k > .9) TB.sip = 1; else if (TB.sip && k < .2) { TB.sip = 0; drink(); } } else me.sipping = 0;
  drawTable(me.sipping);
}
const col = () => TB.sl.length ? CUTS[TB.sl[TB.sl.length - 1]].c : TB.dish ? MEALS[TB.dish[0]][2] : '#fff';
function chew() { const c = col(); if (TB.sl.length) { TB.sl.pop(); grow(.020); } else if (TB.dish) { if (--TB.dish[1] <= 0) TB.dish = null; grow(.022); } sfx(R() < .5 ? 'nib' : 'bite'); burst({ at: me.mouth, n: 3, s: 'cube', c, v: 1, up: 1.2, g: 8, life: .4, size: .035 }); if (!TB.sl.length && !TB.dish) { add('plates'); finish(); } }
function drink() { if (!TB.cup) return; if (--TB.cup[1] <= 0) { TB.cup = null; if (!left()) finish(1); } grow(.008); sfx('gulp'); }
function finish(d) { if (left()) return; TB.sp = 1; later(.5, () => { if (G.st !== 'sit') return; if (TB.full > .3 && !d) { sfx('burp'); me.kick(4, 7); me.kick(22, 4); } G.ui.eaten?.(TB.full); }); gain(4); }
function grow(n) { const was = TB.full; TB.full = Math.min(1, TB.full + n); me.kick(22, 1.6); if (was < 1 && TB.full >= 1) { G.ui.say?.('You couldn’t fit in one more bite.'); sfx('thud'); } }
/** how much is eaten, 0 to 1 */
export const progress = () => TB.all ? clamp(1 - (left() - (TB.sl.length || TB.dish ? ((TB.clock * .15) % 1) * .6 : 0)) / TB.all, 0, 1) : 0;
/* ---------- each frame ---------- */
export function tickService(dt, moving) {
  if (TB.full > 0) TB.full = Math.max(0, TB.full - dt * (.0011 + moving * .0007));
  for (let i = FLY.length - 1; i >= 0; i--) { const o = FLY[i]; o.t += dt; const u = Math.min(1, o.t / o.d); v.lerpVectors(o.a, o.b, u); v.y += 4 * o.up * u * (1 - u); const sp = o.cut !== undefined; M.compose(v, q.setFromEuler(sp ? e.set((1 - u) * 1.4, o.yaw, (1 - u) * .8) : e.set(0, o.r * (1 - u), 0)), s.setScalar(o.k)); if (o.pl) put('plate', M); put(sp ? CUTS[o.cut].S : o.s, M); if (u >= 1) { FLY[i] = FLY[FLY.length - 1]; FLY.pop(); o.land?.(); } }
  if (crowd.view && !G.on && TB.sl.length) { TB.st = crowd.view; drawTable(0); }
}
