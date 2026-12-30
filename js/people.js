// Guests and staff: who they are, where they sit, and how they find their own way through the plan.
import { THREE, Q, U, scene } from './world.js';
import { S } from './build.js';
import { Puppet, randomLook, STAFF, CLOTH } from './puppet.js';
import { put, burst } from './draw.js';

const seed = (s => () => (s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296))(5);
const pick = a => a[seed() * a.length | 0], clamp = THREE.MathUtils.clamp, sm = THREE.MathUtils.smoothstep; let meta;
export const crowd = { all: [], gauchos: [], root: new THREE.Group(), target: null, flip: 'green', onServe: null, party: 0 };
/* ---------- navigation: a grid per floor cut from the plan, A* between any two points ---------- */
const CS = .28, GR = { 1: { x0: -36, z0: -30, nx: 260, nz: 400 }, 2: { x0: -20, z0: -8, nx: 90, nz: 80 } };
function initNav() {
  for (const f of [1, 2]) { const g = GR[f], c = g.c = new Uint8Array(g.nx * g.nz).fill(1); const mark = (r, pad, v) => { const [a, b, d, e] = r; for (let i = Math.max(0, (a - pad - g.x0) / CS | 0); i <= Math.min(g.nx - 1, (b + pad - g.x0) / CS | 0); i++) for (let k = Math.max(0, (d - pad - g.z0) / CS | 0); k <= Math.min(g.nz - 1, (e + pad - g.z0) / CS | 0); k++) { const j = k * g.nx + i; if (v > c[j] && c[j]) c[j] = v; if (!v) c[j] = 0; } };
    for (const r of meta.col[f]) mark(r, .62, 7); for (const r of meta.col[f]) mark(r, .18, 0); }
}
function route(f, ax, az, bx, bz) {
  const g = GR[f], c = g.c, nx = g.nx, W = (x, z) => [clamp((x - g.x0) / CS | 0, 0, nx - 1), clamp((z - g.z0) / CS | 0, 0, g.nz - 1)]; const near = (x, z) => { let [i, k] = W(x, z); if (c[k * nx + i]) return k * nx + i; for (let r = 1; r < 9; r++) { let b = -1, bd = 99; for (let a = -r; a <= r; a++) for (let e = -r; e <= r; e++) { const I = i + a, K = k + e; if (I < 0 || K < 0 || I >= nx || K >= g.nz || !c[K * nx + I]) continue; const d = a * a + e * e; if (d < bd) { bd = d; b = K * nx + I; } } if (b >= 0) return b; } return k * nx + i; };
  // binary-heap A* on reused typed arrays; a stamp marks which cells belong to this search
  const s = near(ax, az), t = near(bx, bz), M = g.nz * nx, A_ = g.A ||= { g: new Float32Array(M), p: new Int32Array(M), s: new Uint32Array(M), n: 0, h: new Int32Array(M), k: new Float32Array(M) }, G_ = A_.g, pr = A_.p, st = A_.s, id = ++A_.n, hp = A_.h, hk = A_.k, tx = t % nx, tz = t / nx | 0; let len = 0;
  const push = (n, k) => { let i = len++; while (i) { const q = i - 1 >> 1; if (hk[q] <= k) break; hp[i] = hp[q]; hk[i] = hk[q]; i = q; } hp[i] = n; hk[i] = k; }, pop = () => { const r = hp[0], n = hp[--len], k = hk[len]; let i = 0; for (; ;) { let l = i * 2 + 1; if (l >= len) break; if (l + 1 < len && hk[l + 1] < hk[l]) l++; if (hk[l] >= k) break; hp[i] = hp[l]; hk[i] = hk[l]; i = l; } hp[i] = n; hk[i] = k; return r; };
  st[s] = id; G_[s] = 0; pr[s] = -1; push(s, 0); while (len && len < M - 9) { const n = pop(); if (n === t) break; const x = n % nx, z = n / nx | 0, gn = G_[n]; for (let b = -1; b <= 1; b++) { const Z = z + b; if (Z < 0 || Z >= g.nz) continue; for (let a = -1; a <= 1; a++) { if (!a && !b) continue; const X = x + a; if (X < 0 || X >= nx) continue; const m = Z * nx + X; if (!c[m] || (a && b && (!c[z * nx + X] || !c[Z * nx + x]))) continue; const w = gn + (a && b ? 1.414 : 1) * c[m]; if (st[m] !== id || w < G_[m]) { st[m] = id; G_[m] = w; pr[m] = n; const dx = Math.abs(X - tx), dz = Math.abs(Z - tz); push(m, w + Math.max(dx, dz) + .414 * Math.min(dx, dz)); } } } }
  if (st[t] !== id) pr[t] = -1;
  if (pr[t] < 0 && s !== t) return [[ax, az], [bx, bz]]; let L = []; for (let n = t; n >= 0; n = pr[n]) L.push([g.x0 + (n % nx + .5) * CS, g.z0 + ((n / nx | 0) + .5) * CS]); L.reverse();
  // string pulling on open cells
  const free = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / .14); for (let i = 1; i < n; i++) { const [I, K] = W(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); if (c[K * nx + I] !== 1) return false; } return true; }; const o = [L[0]]; let i = 0; while (i < L.length - 1) { let j = Math.min(L.length - 1, i + 40); while (j > i + 1 && !free(L[i], L[j])) j--; o.push(L[j]); i = j; } o[0] = [ax, az]; o[o.length - 1] = [bx, bz]; return o;
}
/* stairs as one fixed path with heights */
let ST; export function stairY(x, z) { // height on the guest stair at a point, or null
  const s = meta.stair, zm = (s.z0 + s.z1) / 2, w = meta.stw, xw = s.x0 + w; if (x < s.x0 - .1 || x > s.x1 + .05 || z < s.z0 - .1 || z > s.z1 + .1) return null; const r = 4.267 / s.n; if (x < xw) return r * (11 + 4 * clamp((s.z1 - z) / (s.z1 - s.z0), 0, 1)); const u = clamp((s.x1 - x) / (s.x1 - xw), 0, 1); return z > zm ? r * 11 * u : r * (15 + 11 * (1 - u)); }
function pathTo(f0, p0, f1, p1) {
  const y = f => f === 2 ? meta.H2 : 0, w = (f, a, b) => route(f, a[0], a[1], b[0], b[1]).map(q => [q[0], y(f), q[1]]); if (f0 === f1) return w(f0, p0, p1);
  const s = meta.stair, zm = (s.z0 + s.z1) / 2, zl = (zm + s.z1) / 2, zu = (s.z0 + zm) / 2, xw = s.x0 + meta.stw * .5; const mid = [[s.x1, zl], [xw + .6, zl], [xw, zm], [xw + .6, zu], [s.x1, zu]].map(q => [q[0], stairY(q[0], q[1]) ?? 0, q[1]]); mid[0][1] = 0; mid[4][1] = meta.H2; const a = [s.x1 + .7, zl], b = [s.x1 + .7, zu];
  return f0 === 1 ? [...w(1, p0, a), ...mid, ...w(2, b, p1)] : [...w(2, p0, b), ...mid.reverse(), ...w(1, a, p1)];
}
/* ---------- a person ---------- */
const TM = []; export const later = (s, f) => TM.push([s, f]); // timers that run on scene time
const KID = () => randomLook({ size: .80 + seed() * .12 });
export class Person extends Puppet {
  constructor(look) { super(look || (seed() < .16 ? KID() : randomLook())); this.root = { position: this.pos, visible: true }; this.st = 'stand'; this.f = 1; this.spd = 1.15 + seed() * .3; this.react = 0; crowd.all.push(this); }
  at(x, y, z, yaw) { this.pos.set(x, y, z); this.yaw = yaw; return this; }
  seat(s) { this.seatAt = s; this.f = s[4]; const y = s[4] === 2 ? meta.H2 : 0; this.at(s[1], y, s[2], s[3] + Math.PI); this.sit = 1; this.st = 'sit'; this.kindSeat = s[5]; return this; }
  go(pts, then) { this.pts = pts; this.i = 1; this.st = 'walk'; this.then = then; }
  walk(dt) {
    const p = this.pos, q = this.pts[this.i]; if (!q) { this.st = 'stand'; const f = this.then; this.then = null; f?.(); return; } const dx = q[0] - p.x, dz = q[2] - p.z, d = Math.hypot(dx, dz), s = this.spd * dt; if (d < Math.max(s, .06)) { this.i++; return; }
    let dy = Math.atan2(dx, dz) - this.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); this.yaw += dy * Math.min(1, dt * 7); const k = clamp(1.15 - Math.abs(dy) * .7, .15, 1); p.x += dx / d * s * k; p.z += dz / d * s * k; const sy = stairY(p.x, p.z); let h; if (sy !== null) { h = sy; this.f = sy > 2.2 ? 2 : 1; } else h = q[1] > 2 && p.y > 2 ? meta.H2 : 0; p.y += (h - p.y) * Math.min(1, dt * 12); this.ph += s * k * 6.4 / this.size;
  }
  /** what this person's joints should be doing right now */
  pose(t) {
    const g = this.rest(), T_ = t + this.t0, w = this.st === 'walk' ? 1 : 0, look = Math.sin(T_ * .31) * .5 + Math.sin(T_ * .83 + 2) * .3; this.held = this.spit ? HOLD : null; this.face = 'smile'; g[4] = .012 * Math.sin(T_ * 2.2);
    if (this.react > 0) { this.react -= .016; } const wave = this.react > 0 && !this.hold;
    if (crowd.party > 0 && !this.hold && this.st !== 'walk' || this.dance > 0) { danceMove(g, t, this.t0 | 0); if (this.sit > .5) { this.seatPose(g, this.kindSeat === 'stool' ? .80 : .49, T_); g[9] = .5 + .1 * Math.sin(t * 11); g[12] = .5 + .1 * Math.sin(t * 11 + 2); g[2] = .15 * Math.sin(t * 5.5); } this.face = 'happy'; g[20] = .5; return; }
    if (this.sit > .5) {
      this.seatPose(g, this.kindSeat === 'stool' ? .80 : .49, T_); g[6] = look * .7; g[3] = look * .15; const u = (T_ * .16) % 1;
      if (this.act === 'eat') { const k = sm(u, .1, .2) - sm(u, .42, .52), ch = sm(u, .4, .45) - sm(u, .85, .9); g[11] = -.20 + .17 * k; g[12] = .16 + .36 * k; g[13] = .24 + .10 * k; g[5] = .10 - .10 * k; g[20] = k * .8 + ch * .22 * (.5 + .5 * Math.sin(T_ * 15)); g[21] = ch * .7; g[4] += ch * .03 * Math.sin(T_ * 15); if (ch > .3) this.face = 'happy'; this.held = FORK; }
      else if (this.act === 'sip') { const k = sm(u, .1, .22) - sm(u, .5, .62); g[11] = -.22 + .20 * k; g[12] = .18 + .36 * k; g[13] = .26 + .04 * k; g[5] = -.35 * k; g[20] = k * .3; this.held = CUP; if (u > .6 && u < .85) this.face = 'happy'; }
      else { const k = sm(Math.sin(T_ * .9), -.1, .4); g[11] = -.24 - .10 * k; g[12] = .18 + (.24 + .08 * Math.sin(T_ * 6)) * k; g[8] = .24 + .08 * k; g[9] = .18 + (.16 + .08 * Math.sin(T_ * 5 + 1)) * k; g[20] = k * (.25 + .25 * Math.sin(T_ * 13)); g[5] = .06 * Math.sin(T_ * 5) * k; g[2] = .05 * Math.sin(T_ * 2.6) * k; if (u > .7) this.face = 'happy'; }
      if (this.act === 'listen') { g[20] = 0; g[6] = look * .15; g[11] = -.12; g[8] = .12; g[12] = g[9] = .10; } if (wave) { waveArm(g, t); g[20] = .5; this.face = 'happy'; } return;
    }
    if (w) this.gait(g, .9, this.ph); g[6] += look * .4 * (1 - w * .5);
    if (this.hold) { const c = this.cv = (this.cv || 0) + ((this.carve ? 1 : 0) - (this.cv || 0)) * .12, saw = Math.sin(T_ * 9); g[11] = -.24; g[12] = .24 + .10 * c; g[13] = .24 + .08 * c; if (c > .3) { g[8] = .05; g[9] = .30 + .06 * saw; g[10] = .32; g[1] += .18; g[4] += .03 * saw; g[20] = .3; this.face = 'happy'; } }
    if (this.job === 'grill') { const u = Math.sin(T_ * 1.7), fl = sm(Math.sin(T_ * .7), .7, .95); g[11] = -.16; g[12] = .28 + .08 * u + .25 * fl; g[13] = .30; g[8] = .20; g[9] = .22 - .05 * u; g[10] = .28; g[1] = .14; g[5] = .18 - .5 * fl; g[4] = .05 * u; g[0] = .02 * Math.abs(u); this.held = SPATULA; if (fl > .5) { this.face = 'happy'; g[20] = .6; } }
    if (this.job === 'bar') { const s = Math.sin(T_ * 15), k = sm(Math.sin(T_ * .8), -.2, .2); g[11] = -.12; g[12] = .30 + .10 * s * k + .10 * k; g[13] = .24; g[8] = .10; g[9] = .22 + .10 * s * k + .10 * k; g[10] = .24; g[4] = .03 * s * k; g[2] = .06 * Math.sin(T_ * 7.5) * k; this.face = k > .5 ? 'happy' : 'smile'; this.held = SHAKER; }
    if (this.job === 'host') { waveArm(g, t, sm(Math.sin(T_ * .9), -.2, .2)); g[20] = .35 * Math.max(0, Math.sin(T_ * .9)); }
    if (this.job === 'mingle') { const k = sm(Math.sin(T_ * .7), 0, .5); g[11] = -.22; g[12] = .30 + .20 * Math.max(0, Math.sin(T_ * .5)) ** 6; g[13] = .22; this.held = CUP; g[9] = .16 + (.2 + .08 * Math.sin(T_ * 6)) * k; g[8] = .28; g[20] = k * (.25 + .25 * Math.sin(T_ * 12)); }
    if (this.job === 'waiter') { g[8] = .24; g[9] = .52; g[10] = .16; this.held = TRAY; }
    if (this.job === 'band') { const b = t * BEAT, s = Math.sin(b * 6.283), h = Math.sin(b * 12.566); g[0] = .03 * Math.abs(s); g[2] = .10 * Math.sin(b * 3.1416); g[4] = .04 * s; g[7] = .14 * Math.sin(b * 3.1416); if (this.inst === 'drum') { g[8] = .14; g[9] = .22 + .12 * Math.max(0, h); g[10] = .32; g[11] = -.14; g[12] = .22 + .12 * Math.max(0, -h); g[13] = .32; } else if (this.inst === 'pandeiro') { g[8] = .14; g[9] = .32; g[10] = .28; g[11] = -.06 - .06 * h; g[12] = .34 + .05 * h; g[13] = .30; } else { g[8] = .30; g[9] = .30; g[10] = .16; g[11] = -.06; g[12] = .16 + .05 * h; g[13] = .24; } this.face = 'happy'; g[20] = .35 + .25 * s; }
    if (wave) { waveArm(g, t); g[20] = .5; this.face = 'happy'; g[0] += .05 * Math.abs(Math.sin(t * 9)); }
  }
}
export const BEAT = 1.75; // beats a second: the band, the floor lights and every dancer share it
export const waveArm = (g, t, k = 1) => { g[11] += (-.36 - g[11]) * k; g[12] += (.52 - g[12]) * k; g[13] += (.06 - g[13]) * k; g[11] += .08 * Math.sin(t * 13) * k; g[2] -= .08 * k; g[7] += .12 * k; };
/** six samba steps, all on the beat */
export function danceMove(g, t, kind) {
  const b = t * BEAT, s = Math.sin(b * 3.1416), c = Math.cos(b * 3.1416), h = Math.abs(Math.sin(b * 3.1416)), f = Math.sin(b * 6.2832); g[0] = .07 * h - .02; g[4] = .09 * Math.sin(b * 6.2832 + .8);
  const k = Math.abs(kind) % 6; if (k === 0) { g[2] = .20 * s; g[8] = .30; g[9] = .46 + .12 * s; g[11] = -.30; g[12] = .46 - .12 * s; g[14] = .13; g[17] = -.13; g[15] = Math.max(0, s) * .14; g[18] = Math.max(0, -s) * .14; g[7] = -.16 * s; }
  else if (k === 1) { g[3] = .5 * s; g[8] = .22; g[9] = .20; g[10] = .16 + .12 * s; g[11] = -.22; g[12] = .20; g[13] = .16 - .12 * s; g[15] = Math.max(0, f) * .10; g[18] = Math.max(0, -f) * .10; g[14] = .10 + .05 * c; g[17] = -.10 + .05 * c; }
  else if (k === 2) { g[8] = .16 + .08 * f; g[9] = .60; g[10] = .05; g[11] = -.16 + .08 * f; g[12] = .60; g[13] = .05; g[0] = .13 * h; g[15] = g[18] = .11 * h; g[2] = .10 * s; }
  else if (k === 3) { g[1] = .15 + .10 * f; g[11] = -.34; g[12] = .56 * (.5 + .5 * s) + .1; g[13] = .10; g[8] = .34; g[9] = .56 * (.5 - .5 * s) + .1; g[16] = .14 * s; g[19] = -.14 * s; g[15] = Math.max(0, c) * .08; g[18] = Math.max(0, -c) * .08; }
  else if (k === 4) { g[2] = .28 * s; g[8] = .22; g[9] = .10; g[10] = .02; g[11] = -.22; g[12] = .10; g[13] = .02; g[17] = -.10 - .12 * Math.max(0, s); g[14] = .10 + .12 * Math.max(0, -s); g[7] = -.24 * s; }
  else { g[8] = .10 + .10 * s; g[9] = .34 + .08 * f; g[10] = .26; g[11] = -.10 + .10 * s; g[12] = .34 - .08 * f; g[13] = .26; g[3] = .35 * s; g[15] = Math.max(0, s) * .12; g[18] = Math.max(0, -s) * .12; }
}
const HOLD = [{ s: 'spit', p: [0, .30, .02], r: [.18, 0, .1] }, { s: 'knife', l: 1, p: [0, .02, .02], r: [1.2, 0, .3] }], FORK = [{ s: 'fork', p: [.02, .02, .05], r: [.5, 0, -.5] }], CUP = [{ s: 'cup', p: [0, .05, .05] }], SPATULA = [{ s: 'spit', p: [.02, .2, .12], r: [1.1, 0, 0], k: .8 }], SHAKER = [{ s: 'cup', p: [.10, .06, .02], k: 1.7 }], TRAY = [{ s: 'tray', l: 1, p: [0, .10, .02] }];
function giveSkewer(p) { p.meat = crowd.gauchos.length % 2 ? ['Linguiça', 'Frango'] : ['Picanha', 'Fraldinha', 'Alcatra']; p.spit = 1; p.hold = 1; }
export function populate(m) {
  meta = m; initNav(); const N = [40, 62, 78][Q.tier], tb = {}; for (const s of m.seats) (tb[s[0]] ||= []).push(s); crowd.tables = tb; crowd.busy = {};
  const order = ['W2', 'L1', 'B2', 'L4', 'U1', 'BAR', 'D2', 'W4', 'U6', 'P2', 'L2', 'D5', 'B1', 'U3', 'P6', 'D7', 'W1', 'U7', 'P4', 'U5', 'D1', 'H1', 'P8', 'B3']; let n = 0;
  for (const id of order) { if (n > N - 18) break; const L = [...tb[id]], k = id === 'BAR' ? 5 : Math.min(L.length, 2 + (seed() * (L.length - 1) | 0)), sel = id === 'BAR' ? L.filter((_, i) => i !== 2) : L.slice(0, L.length); crowd.busy[id] = 1; const used = []; for (let i = 0; i < k; i++) { const s = sel.splice(id === 'BAR' ? 0 : seed() * sel.length | 0, 1)[0]; const kid = i > 1 && seed() < .4 && s[4] === 1; const p = new Person(kid ? KID() : randomLook()); p.seat(s); p.act = pick(['eat', 'talk', 'talk', 'sip', 'eat']); p.anchor = 1; used.push(p); n++; } }
  // staff
  const [gx0, gx1, gz0, gz1] = m.grill, chef = new Person(STAFF.chef()).at(gx0 - .42, 0, gz0 + 2.2, Math.PI / 2); chef.job = 'grill'; const ch2 = new Person(STAFF.chef()).at(gx0 - .42, 0, gz0 + 5.4, Math.PI / 2); ch2.job = 'grill'; const bar = new Person(STAFF.bar()).at(m.bar[0] - 2.12, m.H2, m.bar[1] + .5, -Math.PI / 2); bar.job = 'bar'; bar.f = 2; const host = new Person(STAFF.host()).at(m.host[1] - .55, 0, m.host[2] + .52, 0); host.job = 'host';
  const nG = Q.tier ? 4 : 3; for (let i = 0; i < nG; i++) { const g = new Person(STAFF.gaucho()); g.at(-1.5 + i * 2.6, 0, -3.1, -1.57); giveSkewer(g); g.spd = 1.12; crowd.gauchos.push(g); later(.3 + i * 2.6, () => serve(g)); } const w = new Person(STAFF.waiter()).at(-4, 0, -4.2, 0); w.job = 'waiter'; w.spd = 1.15; waiter(w);
  // guests on the move
  const mv = Q.tier === 2 ? 9 : Q.tier ? 7 : 4; const start = i => { const g = arriveGroup(i * 3.2); if (i < 6) { const pr = [.22, .50, .05, .72, .34, .60][i]; for (const p of g) fast(p, pr); } }; start(0); for (let i = 1; i < mv; i++) later(i * .12, () => start(i));
}
function fast(p, u) { if (!p.pts) return; const n = Math.max(1, Math.floor(p.pts.length * u)); const q = p.pts[n - 1]; if (q) { p.root.position.set(q[0], q[1], q[2]); p.i = n; p.f = q[1] > 2 ? 2 : 1; } }
function freeTable(kinds) { const ids = Object.keys(crowd.tables).filter(k => !crowd.busy[k] && k !== 'BAR' && k !== crowd.keep && (!kinds || kinds.test(k))); return ids.length ? pick(ids) : null; }
const door = () => [(meta.DX[0] + meta.DX[1]) / 2, 20];
export function arriveGroup(delay = 0, from) {
  const id = freeTable(); if (!id) return []; crowd.busy[id] = 1; const L = crowd.tables[id], n = Math.min(L.length, 2 + (seed() * 2 | 0)), o = from || pick([[-20, 32], [2, 33], [14, 32], [-9, 50], [7, 50], [-22, 50], [18, 34]]), G = [];
  for (let i = 0; i < n; i++) { const s = L[i * (L.length > 4 ? 2 : 1) % L.length], p = new Person(i === 2 && seed() < .7 ? KID() : randomLook()); p.guest = 1; p.at(o[0] + i * .7, 0, o[1] + (i % 2) * .6, 0); p.act = pick(['eat', 'talk', 'sip']); G.push(p); const off = (i - (n - 1) / 2) * .62; const y = s[4] === 2 ? meta.H2 : 0; const tgt = [s[1] + Math.sin(s[3]) * (s[5] === 'bench' ? -.75 : .42), s[2] + Math.cos(s[3]) * (s[5] === 'bench' ? -.75 : .42)]; const d = door();
    const pts = [...route(1, p.root.position.x, p.root.position.z, d[0] + off, d[1]).map(q => [q[0], 0, q[1]]), [d[0] + off * .8, 0, 16], [d[0] + off * .55, 0, 13], [d[0] + off * .5, 0, 11.4], ...pathTo(1, [d[0] + off * .5, 11.2], s[4], tgt)]; p.wait = delay + i * .75; p.go(pts, () => { p.goal = s; p.st = 'sitting'; p.seatAt = s; p.kindSeat = s[5]; p.f = s[4]; p.stay = 45 + seed() * 80; p.table = id; }); }
  G.forEach(p => p.group = G); return G;
}
function leave(G) { const id = G[0].table; G.forEach((p, i) => { p.sit = 0; p.leaving = 1; p.pos.y += .02; const d = door(), s = p.seatAt; const x = p.root.position.x, z = p.root.position.z; p.wait = i * .8; p.act = ''; p.st = 'rise'; const off = (i - (G.length - 1) / 2) * .62; p.go([[x, p.root.position.y, z], ...pathTo(s[4], [x, z], 1, [d[0] + off * .5, 11.2]), [d[0] + off * .5, 0, 13], [d[0] + off, 0, 19.8], ...route(1, d[0] + off, 20, -12 + seed() * 26, 34 + seed() * 14).map(q => [q[0], 0, q[1]])], () => { p.dead = 1; if (i === G.length - 1) { crowd.busy[id] = 0; later(1.5, () => arriveGroup(seed() * 6)); } }); }); }
function serve(g) {
  const c = crowd, me = g.root.position; let id = c.target && c.flip === 'green' && !c.gauchos.some(q => q !== g && q.to === c.target) ? c.target : null; const busy = Object.keys(c.busy).filter(k => c.busy[k] && k !== 'BAR' && k !== c.target && /^[WLBHP]/.test(k)); id ||= pick(busy); g.to = id; const L = c.tables[id], s = L[seed() * L.length | 0], t = meta.tables.find(q => q.id === id); const f = t.floor; const w = [[1, .55], [-1, .55], [.55, 1], [-.55, 1], [1, -.55], [-1, -.55]].map(q => [t.x + q[0] * 1.45, t.z + q[1] * 1.45]).sort((a, b) => Math.hypot(a[0] - me.x, a[1] - me.z) - Math.hypot(b[0] - me.x, b[1] - me.z))[0];
  g.go(pathTo(g.f, [me.x, me.z], f, w), () => { g.f = f; g.face_ = [t.x, t.z]; g.carve = 1; if (id === c.target) c.onServe?.(pick(g.meat), g); later(5.2, () => { g.carve = 0; g.face_ = null; g.n = (g.n || 0) + 1; if (g.n % 3 && !(c.target && c.flip === 'green')) serve(g); else { g.to = null; g.go(pathTo(g.f, [g.root.position.x, g.root.position.z], 1, [meta.grill[0] - 1.1, meta.grill[2] + 1 + seed() * 4]), () => { g.face_ = [meta.grill[0], g.root.position.z]; later(2.6, () => { g.face_ = null; serve(g); }); }); } }); });
}
export function summon() { const c = crowd; if (!c.target || c.flip !== 'green') return; const t = meta.tables.find(q => q.id === c.target); const g = c.gauchos.filter(q => q.to !== c.target && q.st === 'walk').sort((a, b) => Math.abs(a.f - t.floor) * 30 + a.root.position.distanceTo(_v.set(t.x, 0, t.z)) - Math.abs(b.f - t.floor) * 30 - b.root.position.distanceTo(_v.set(t.x, 0, t.z)))[0]; if (g) serve(g); }
function waiter(p) { const t = pick(meta.tables.filter(q => q.floor === 1 && q.id !== 'BAR')); p.go(pathTo(1, [p.root.position.x, p.root.position.z], 1, [t.x + 1.4, t.z + .9]), () => { p.face_ = [t.x, t.z]; later(3.5, () => { p.face_ = null; waiter(p); }); }); }
/* ---------- per frame ---------- */
const M = new THREE.Matrix4(), _v = new THREE.Vector3(), SH = new THREE.Color(); let frame = 0; export const doorNear = { v: false }; export const _f = new THREE.Vector3();
export function shadowBlob(x, y, z, r) { M.makeScale(r, 1, r).setPosition(x, y + .025, z); put('blob', M, SH); }
export function tickPeople(dt, t, cam, hero) {
  frame++; for (let i = TM.length - 1; i >= 0; i--) if ((TM[i][0] -= dt) <= 0) TM.splice(i, 1)[0][1](); if (crowd.party > 0) crowd.party -= dt;
  doorNear.v = false; const dx = (meta.DX[0] + meta.DX[1]) / 2, F = meta.F0, up2 = cam.position.y > 4.6, inside = cam.position.z < F && Math.abs(cam.position.x) < 19 && cam.position.z > meta.N0 - 1;
  for (const p of crowd.all) {
    if (p.wait > 0) { p.wait -= dt; if (p.wait > 0) { if (p.st === 'walk' && !p.leaving) continue; } } const P = p.pos; if (p.dance > 0) p.dance -= dt;
    if (p.st === 'walk') { if (!(p.dance > 0)) p.walk(dt); } else if (p.st === 'sitting') { const s = p.goal, k = Math.min(1, dt * 5); P.x += (s[1] - P.x) * k; P.z += (s[2] - P.z) * k; let d = s[3] + Math.PI - p.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); p.yaw += d * k; p.sit += (1 - p.sit) * k; if (p.sit > .985) { p.sit = 1; p.st = 'sit'; } } else if (p.st === 'sit' && p.stay) { p.stay -= dt; if (p.stay <= 0 && p === p.group[0] && p.group.every(q => q.st === 'sit')) leave(p.group); else if (p.stay <= 0) p.stay = .5; }
    if (p.face_ && p.st !== 'walk') { let d = Math.atan2(p.face_[0] - P.x, p.face_[1] - P.z) - p.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); p.yaw += d * Math.min(1, dt * 5); }
    if (Math.abs(P.x - dx) < 1.6 && Math.abs(P.z - F) < 2.6) doorNear.v = true; if (p.hop > 0 || p.hy > 0) { p.hv = (p.hop > 0 ? p.hop : p.hv) - 14 * dt; p.hop = 0; p.hy = Math.max(0, (p.hy || 0) + p.hv * dt); if (!p.hy) p.kick(4, -3); }
    _v.copy(P); _v.y += 1; const d = _v.distanceTo(cam.position), front = _v.sub(cam.position).dot(_f) > -1.5; let same = !inside || ((P.y > 2) === up2) || d < 9 || crowd.xray; if (crowd.level) same = crowd.level === 1 ? P.y < 2.2 : true; if (!front || !same || d > 130 || p.off || p.hidden) continue;
    if (d < 22 || (frame + (p.t0 * 9 | 0)) % (d < 45 ? 2 : 4) === 0 || !p.once) { p.pose(t); if (hero && d < 40) hero(p, t); if (!p.once) { p.snapTo(); p.once = 1; } p.update(d < 22 ? dt : dt * (d < 45 ? 2 : 4), t); }
    const y = P.y; P.y += p.hy || 0; p.draw(d > 42 ? 2 : d > 17 ? 1 : 0); P.y = y; if (d < 60 && p.sit < .5 && stairY(P.x, P.z) === null) shadowBlob(P.x, P.y, P.z, .30);
  }
  if (frame % 120 === 0) for (let i = crowd.all.length - 1; i >= 0; i--) if (crowd.all[i].dead) crowd.all.splice(i, 1);
}
