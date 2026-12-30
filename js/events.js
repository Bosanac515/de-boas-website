// Four ways to set up the upstairs room. Furniture is swapped in place; the seat counts shown are counted from here.
import { THREE, Q } from './world.js';
import { S, LV, LIFT, material } from './build.js';
import { crowd, Person } from './people.js';
import { CAST, PARTIES } from './cast.js';

const range = n => Array.from({ length: n }, (_, i) => i), OWN = ['chair_wood', 'table4', 'table6', 'setting', 'board'];
/* each entry: [asset, x, height, z, turn, scale] ; spots: [x, z, turn, kind] */
function dinner() {
  const I = [], P = []; const long = (x, z, r) => { const c = Math.cos(r), s = Math.sin(r), f = (a, b) => [x + a * c + b * s, z - a * s + b * c]; I.push(['table6', x, 0, z, r, 1]); for (const d of [-1, 1]) for (const k of [-.8, 0, .8]) { let q = f(d * .8, k); const t = r + d * Math.PI / 2; I.push(['chair_wood', q[0], 0, q[1], t, 1]); P.push([...f(d * .78, k), t, 'chair']); q = f(d * .35, k); I.push(['setting', q[0], .76, q[1], t, 1]); } for (const k of [-.6, .55]) { const q = f(0, k); I.push(['board', q[0], .76, q[1], r + k, 1]); } };
  for (const x of [-11.6, -8.9]) for (const z of [4.2, 6.6, 9.0]) long(x, z, 0); const w = S.meta.tables.find(t => t.id === 'U5'); long(w.x, w.z, Math.PI / 2); return { I, P, seats: P.length + 6 };
}
function reception() { const I = [], P = []; for (const [x, z] of [[-12.6, 3.5], [-10.1, 3.3], [-7.8, 3.9], [-12.2, 5.9], [-9.7, 6.4], [-7.5, 7.3], [-11.0, 9.5], [-8.3, 10.4]]) { I.push(['table4', x, 0, z, .3, [.72, 1.42, .72]], ['board', x, 1.075, z, x * 3, .62]); for (const a of [.4, 2.3, 4.4]) P.push([x + Math.sin(a + x) * .82, z + Math.cos(a + x) * .82, a + x, 'stand']); } return { I, P, seats: 8 }; }
function talk() { const I = [], P = []; for (const r of range(7)) for (const x0 of [-12.9, -9.4]) for (const i of range(5)) { const x = x0 + i * .58, z = 4.4 + r * .95; I.push(['chair_wood', x, 0, z, 0, 1]); P.push([x, z, 0, 'chair']); } return { I, P, seats: P.length }; }
const MAKE = { dinner, reception, talk }, built = {}, extra = []; let now = 'everyday', col0;
export const LAYOUT = { extra: [], get now() { return now; } };
export function seatsIn(k) { return k === 'everyday' ? S.meta.seats.filter(s => s[4] === 2 && /^(U|BAR)/.test(s[0])).length : (built[k] ||= build(k)).seats; }
function build(k) {
  const L = MAKE[k](), g = new THREE.Group(), by = {}, M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), y0 = S.meta.H2; for (const i of L.I) (by[i[0]] ||= []).push(i);
  for (const a in by) for (const { g: geo, m } of S.geo[a]) { const im = new THREE.InstancedMesh(geo, material(m, { mode: 'pr', lift: LIFT.L2 }), by[a].length); by[a].forEach((i, j) => im.setMatrixAt(j, M.compose(new THREE.Vector3(i[1], y0 + i[2], i[3]), q.setFromAxisAngle(up, i[4]), Array.isArray(i[5]) ? new THREE.Vector3(...i[5]) : new THREE.Vector3(i[5], i[5], i[5])))); im.receiveShadow = true; im.computeBoundingSphere(); if (m === 'clear') im.renderOrder = 6; g.add(im); }
  g.visible = false; LV.L2.add(g); return { ...L, g };
}
export function setLayout(k) {
  if (k === now || !S.meta) return; const m = S.meta, home = k === 'everyday', isU = s => s && /^U/.test(s[0]); if (built[now]) built[now].g.visible = false; now = k;
  for (const a of OWN) for (const o of S.inst[a] || []) if (o.parent === LV.L2) o.userData.off = !home;
  const L = home ? null : (built[k] ||= build(k)); if (L) L.g.visible = true; LAYOUT.extra = home ? [] : L.I.filter(i => /table|chair/.test(i[0])).map(i => { const t = i[0] !== 'chair_wood', w = !t ? [.2, .2] : i[0] === 'table6' ? (Math.abs(i[4]) > 1 ? [1.15, .42] : [.42, 1.15]) : [.33, .33]; return [i[1] - w[0], i[1] + w[0], i[3] - w[1], i[3] + w[1], m.H2, m.H2 + (t ? (k === 'reception' ? 1.08 : .78) : .48)]; });
  // walls stay, tables move: rebuild what you can bump into
  col0 ||= m.col[2].slice(); const us = m.tables.filter(t => /^U/.test(t.id)); m.col[2] = home ? col0 : [...col0.filter(r => !us.some(t => Math.abs((r[0] + r[1]) / 2 - t.x) < .25 && Math.abs((r[2] + r[3]) / 2 - t.z) < .25)), ...L.I.filter(i => /table/.test(i[0]) || k === 'talk').map(i => { const w = i[0] === 'table6' ? (Math.abs(i[4]) > 1 ? [1.2, .5] : [.5, 1.2]) : i[0] === 'table4' ? [.35, .35] : [.2, .2]; return [i[1] - w[0], i[1] + w[0], i[3] - w[1], i[3] + w[1]]; })];
  for (const t of us) if (!home) crowd.busy[t.id] = crowd.busy[t.id] || 'held'; else if (crowd.busy[t.id] === 'held') crowd.busy[t.id] = 0;
  // guests: those already upstairs take new places, a few more join them
  const mine = crowd.all.filter(p => isU(p.seatAt) && p.anchor); for (const p of crowd.all) if (isU(p.seatAt) && !p.anchor) p.off = !home; if (!home && !extra.length) for (const P of PARTIES.filter(P => !P.here)) { if (extra.length >= [4, 8, 14][Q.tier]) break; for (const i of P.m) { const p = new Person(null, CAST[i]); p.anchor = 1; p.party = P; p.act = ['talk', 'eat', 'talk'][extra.length % 3]; extra.push(p); } P.ev = 1; }
  for (const p of extra) { const P = p.party; if (home) { if (!p.off) { P.here = 0; p.who.here = null; } p.off = 1; } else { p.off = P.here && P.here !== 'ev' ? 1 : 0; if (!p.off) { P.here = 'ev'; p.who.here = p; } } } const all = [...mine, ...extra.filter(p => !p.off)]; for (const p of [...mine, ...extra]) { p.fixed = p.nofood = !home; if (!home) { p.away = 0; p.busy = null; p.dance = 0; p.face_ = null; p.pts = null; p.then = null; } } if (home) { for (const p of mine) { p.job = null; p.seat(p.home || p.seatAt); } return; }
  const n = all.length, step = L.P.length / n; all.forEach((p, i) => { p.home ||= p.seatAt; const s = L.P[Math.floor(i * step + (k === 'talk' ? (i * 7 % 3) * .4 : 0)) % L.P.length]; if (s[3] === 'stand') { p.job = 'mingle'; p.sit = 0; p.st = 'stand'; p.f = 2; p.at(s[0], m.H2, s[1], s[2] + Math.PI); } else { p.job = null; const keep = p.seatAt; p.seat(['', s[0], s[1], s[2], 2, 'chair']); p.seatAt = keep || p.seatAt; if (k === 'talk') p.act = 'listen'; else if (p.act === 'listen') p.act = 'talk'; } p.once = 0; });
}
