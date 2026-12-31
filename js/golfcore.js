// Eighteen holes on three courses, and how a ball rolls on them. Nothing here draws anything, so a robot can play it too.
// floor: [x0, x1, z0, z1, h0, h1, 'x' or 'z' (which way it slopes), open edges 'n s e w' (e is +x, s is +z)]
const RB = .085, WALL = .17, CUP = .20; export { RB, WALL, CUP };
// Plain arithmetic only, so the same putt rolls exactly the same way in every browser and on the score server.
const hyp = (a, b) => Math.sqrt(a * a + b * b), TAU = 6.283185307179586;
const sin = x => { x -= TAU * Math.floor(x / TAU + .5); if (x > 1.5707963267948966) x = 3.141592653589793 - x; else if (x < -1.5707963267948966) x = -3.141592653589793 - x; const y = x * x; return x * (1 + y * (-1 / 6 + y * (1 / 120 + y * (-1 / 5040 + y * (1 / 362880 - y / 39916800))))); }, cos = x => sin(x + 1.5707963267948966);
const off = (ox, oz, h) => {
  const f = h.f.map(p => [p[0] + ox, p[1] + ox, p[2] + oz, p[3] + oz, p[4] || 0, p[5] ?? p[4] ?? 0, p[6] || 'x', p[7] || '']), q = a => (a || []).map(o => ({ ...o, x: o.x + ox, z: o.z + oz, ...(o.tx !== undefined ? { tx: o.tx + ox, tz: o.tz + oz } : {}) }));
  return { ...h, tee: [h.tee[0] + ox, h.tee[1] + oz], cup: [h.cup[0] + ox, h.cup[1] + oz], f, wl: (h.wl || []).map(w => [w[0] + ox, w[1] + oz, w[2] + ox, w[3] + oz, w[4] ?? WALL]), bump: q(h.bump), mill: q(h.mill), bar: q(h.bar), cart: q(h.cart), boost: q(h.boost), sand: q(h.sand), swirl: q(h.swirl), pipe: q(h.pipe), loop: q(h.loop), cone: q(h.cone), bridge: q(h.bridge) };
};
export const COURSES = [
  { k: 'farm', n: 'Fazenda', by: 'Gentle hills, hay and one stubborn cow', at: [46, -34], green: '#3fc04a', edge: '#ff4a50', side: '#c98a4c', holes: [
    { n: 'Warm-up', par: 2, tee: [3, 26], cup: [13.4, 26], f: [[2, 6.4, 24.5, 27.5], [6.4, 7.5, 24.5, 27.5, 0, .32], [7.5, 8.6, 24.5, 27.5, .32], [8.6, 9.7, 24.5, 27.5, .32, 0], [9.7, 15, 24.5, 27.5]] },
    { n: 'Around the barn', par: 2, tee: [19, 26], cup: [27, 15], f: [[18, 25.4, 24.5, 27.5], [25.4, 28.6, 13.6, 27.5]], wl: [[26.6, 27.5, 28.6, 25.5]] },
    { n: 'Hay bales', par: 2, tee: [33, 23.6], cup: [44.6, 23.6], f: [[32, 46, 20, 27.2]], bump: [{ x: 37, z: 22.2, r: .62, k: 'hay' }, { x: 37, z: 25, r: .62, k: 'hay' }, { x: 40, z: 23.6, r: .62, k: 'hay' }, { x: 42.6, z: 21.6, r: .62, k: 'hay' }, { x: 42.6, z: 25.6, r: .62, k: 'hay' }] },
    { n: 'The windmill', par: 3, tee: [50, 24], cup: [64, 24], f: [[49, 66, 22.5, 25.5]], mill: [{ x: 57.5, z: 24, w: 1.05, d: 1.7, per: 2.6, on: .42 }] },
    { n: 'Cow crossing', par: 3, tee: [70, 8], cup: [70, 24.4], f: [[67, 73, 6.6, 26]], cart: [{ x: 70, z: 13, ax: 'x', a: 1.9, per: 5.2, w: 1.5, d: .8, k: 'cow' }, { x: 70, z: 19, ax: 'x', a: 1.9, per: 4.1, ph: 2, w: 1.5, d: .8, k: 'cow' }] },
    { n: 'Up to the loft', par: 3, tee: [62, 11], cup: [50.4, 13.4], f: [[57.6, 63, 9.5, 12.5], [54.6, 57.6, 9.5, 12.5, .85, 0], [48, 54.6, 7.6, 15, .85]], bump: [{ x: 52.2, z: 11, r: .5, k: 'hay' }] }] },
  { k: 'lake', n: 'Lagoa', by: 'Six holes on the water. Bring a spare ball', at: [42, -96], green: '#2fb7a6', edge: '#ffc52e', side: '#d98b4a', holes: [
    { n: 'The plank', par: 2, tee: [3, 36], cup: [16, 36], f: [[1.6, 6, 34.4, 37.6, .1], [6, 12, 35.1, 36.9, .1, .1, 'x', 'ns'], [12, 18, 34, 38, .1]] },
    { n: 'Two hops', par: 3, tee: [22, 36], cup: [39.4, 36], f: [[20.6, 24.4, 34.6, 37.4, .1], [24.4, 26.4, 34.6, 37.4, .1, .55, 'x', 'e'], [27.8, 31.8, 33.8, 38.2, .1, .1, 'x', 'w'], [31.8, 33.4, 34.6, 37.4, .1, .5, 'x', 'e'], [34.8, 41, 33.6, 38.4, .1, .1, 'x', 'w']] },
    { n: 'Drawbridge', par: 3, tee: [46, 35], cup: [46, 21.6], f: [[44.2, 47.8, 31, 36.6, .1, .1, 'z', 'n'], [44, 48, 20, 27, .1, .1, 'z', 's']], bridge: [{ x: 46, z: 29, w: 2.4, d: 4, h: .1, per: 5.5, on: .55 }] },
    { n: 'Duck crossing', par: 3, tee: [39, 24], cup: [23.8, 24], f: [[22, 40.6, 21.4, 26.6, .1]], cart: [{ x: 35, z: 24, ax: 'z', a: 1.7, per: 3.6, w: .8, d: .8, k: 'duck' }, { x: 31.4, z: 24, ax: 'z', a: 1.7, per: 3.0, ph: 1.4, w: .8, d: .8, k: 'duck' }, { x: 27.8, z: 24, ax: 'z', a: 1.7, per: 4.2, ph: .5, w: .8, d: .8, k: 'duck' }] },
    { n: 'The whirlpool', par: 2, tee: [16.5, 24], cup: [6, 21], f: [[1.5, 18, 16, 26, .1]], swirl: [{ x: 6, z: 21, r: 4.2, k: 5.2 }] },
    { n: 'The big leap', par: 3, tee: [3, 9], cup: [25, 9], f: [[1.6, 8, 7.4, 10.6, .1], [8, 10.4, 7.4, 10.6, .1, .8, 'x', 'e'], [15, 27, 5.6, 12.4, .1, .1, 'x', 'w']], boost: [{ x: 6.4, z: 9, w: 1.6, d: 1.6, dx: 1, dz: 0, v: 9.5 }], wl: [[27, 5.6, 27, 12.4, .9]] }] },
  { k: 'fest', n: 'Carnaval', by: 'Loops, bumpers and a volcano', at: [92, -4], green: '#8a4be0', edge: '#ff72ae', side: '#2a8ff0', holes: [
    { n: 'The loop', par: 2, tee: [3, 48], cup: [19, 48], f: [[1.6, 21, 46.4, 49.6]], boost: [{ x: 6.4, z: 48, w: 1.4, d: 3.2, dx: 1, dz: 0, v: 8.6 }], loop: [{ x: 10, z: 48, dx: 1, dz: 0, r: 1.25, w: 3.2, min: 5.6 }] },
    { n: 'Pinball', par: 3, tee: [27, 48], cup: [27, 34.6], f: [[23.6, 30.6, 33, 49.6]], bump: [[25.4, 44], [28.8, 44], [27.1, 41.6], [25.1, 39.2], [29.1, 39.2], [27.1, 36.9]].map(([x, z]) => ({ x, z, r: .48, k: 'pop', kick: 3.2 })) },
    { n: 'Spin class', par: 3, tee: [27, 29], cup: [27, 14.4], f: [[24, 30, 12.6, 30.4]], bar: [{ x: 27, z: 24.6, l: 1.9, s: 1.5 }, { x: 27, z: 19, l: 1.9, s: -1.9 }] },
    { n: 'Three pipes', par: 2, tee: [3, 41.5], cup: [18.6, 41.5], f: [[1.6, 11, 38.4, 44.4], [13.4, 21, 38.4, 44.4]], pipe: [{ x: 9.8, z: 39.6, tx: 14.2, tz: 39.4, dx: 0, dz: 1, v: 2.2 }, { x: 9.8, z: 41.4, tx: 14.6, tz: 41.5, dx: 1, dz: 0, v: 3.2 }, { x: 9.8, z: 43.2, tx: 20.2, tz: 43.6, dx: -.35, dz: -1, v: 2.0 }] },
    { n: 'The snail', par: 4, tee: [3, 34], cup: [11, 28], f: [[1.6, 17.4, 32.4, 35.4], [17.4, 20.4, 23.4, 35.4], [5.6, 17.4, 23.4, 26.4], [5.6, 8.6, 26.4, 30, 0], [8.6, 13.4, 26.9, 30]], wl: [[18.4, 35.4, 20.4, 33.4], [20.4, 25.4, 18.4, 23.4], [7.4, 23.4, 5.6, 25.2]] },
    { n: 'The volcano', par: 3, tee: [3, 14], cup: [14, 14], f: [[1.6, 21, 7, 21]], cone: [{ x: 14, z: 14, r0: 5, r1: .75, h: .75 }] }] }];
for (const c of COURSES) c.holes = c.holes.map(h => off(c.at[0], c.at[1], h));
/* ---------- the ground under a ball ---------- */
export const bridgeUp = (b, t) => ((t / b.per) % 1) < b.on; const slope = (p, x, z) => p[4] === p[5] ? p[4] : p[4] + (p[5] - p[4]) * (p[6] === 'x' ? (x - p[0]) / (p[1] - p[0]) : (z - p[2]) / (p[3] - p[2]));
const coneAt = (H, x, z) => { let h = 0; for (const c of H.cone) { const d = hyp(x - c.x, z - c.z); if (d < c.r0) { const u = Math.min(1, (c.r0 - d) / (c.r0 - c.r1)); h += c.h * u * u * (3 - 2 * u) - (d < c.r1 ? .10 * (1 - (d / c.r1) * (d / c.r1)) : 0); } } return h; };
/** height of the floor at a point, no higher than a small step above y. -9 means there isn't one */
export function ground(H, x, z, y, t) {
  let h = -9; for (const p of H.f) if (x >= p[0] && x <= p[1] && z >= p[2] && z <= p[3]) { const q = slope(p, x, z); if (q <= y + .14 && q > h) h = q; } for (const b of H.bridge) if (bridgeUp(b, t) && Math.abs(x - b.x) <= b.w / 2 && Math.abs(z - b.z) <= b.d / 2 && b.h <= y + .14 && b.h > h) h = b.h; if (h > -9 && H.cone.length) h += coneAt(H, x, z); return h;
}
for (const c of COURSES) for (const H of c.holes) for (const b of H.bump) if (b.k === 'hay') b.y = ground(H, b.x, b.z, 3, 0);
/** kerbs run round the outside of every floor, except where one floor carries on into the next or the edge is left open */
export function walls(H) {
  if (H.W) return H.W; const L = [], E = .13, N = { n: 0, s: 1, w: 2, e: 3 }; for (const p of H.f) for (const k in N) {
    if (p[7].includes(k)) continue; const vert = k === 'w' || k === 'e', c = vert ? p[k === 'w' ? 0 : 1] : p[k === 'n' ? 2 : 3], a0 = vert ? p[2] : p[0], a1 = vert ? p[3] : p[1], cut = []; let S = [[a0, a1]];
    for (const o of H.f) if (o !== p) { const oc = vert ? [o[0], o[1]] : [o[2], o[3]], oa = vert ? [o[2], o[3]] : [o[0], o[1]]; if (c < oc[0] - .02 || c > oc[1] + .02) continue; const lo = Math.max(a0, oa[0]), hi = Math.min(a1, oa[1]); if (hi - lo < .02) continue; const m = (lo + hi) / 2, x = vert ? c : m, z = vert ? m : c, d = slope(o, Math.max(o[0], Math.min(o[1], x)), Math.max(o[2], Math.min(o[3], z))) - slope(p, x, z); if (d < E) cut.push([lo, hi]); }
    for (const b of H.bridge) { const edge = vert ? Math.abs(Math.abs(c - b.x) - b.w / 2) < .1 : Math.abs(Math.abs(c - b.z) - b.d / 2) < .1; if (edge) { const q = vert ? [b.z - b.d / 2, b.z + b.d / 2] : [b.x - b.w / 2, b.x + b.w / 2]; cut.push([Math.max(a0, q[0]), Math.min(a1, q[1])]); } }
    for (const [lo, hi] of cut) S = S.flatMap(([a, b]) => hi <= a || lo >= b ? [[a, b]] : [[a, lo], [hi, b]].filter(([m, n]) => n - m > .03));
    for (const [a, b] of S) L.push(vert ? [c, a, c, b] : [a, c, b, c]); const n = L.length; for (let i = n - S.length; i < n; i++) { const w = L[i]; w[4] = slope(p, w[0], w[1]) + WALL; w[5] = slope(p, w[2], w[3]) + WALL; } }
  for (const w of H.wl) { const h = ground(H, (w[0] + w[2]) / 2, (w[1] + w[3]) / 2, 2, 0); L.push([w[0], w[1], w[2], w[3], (h > -5 ? h : 0) + w[4], (h > -5 ? h : 0) + w[4]]); }
  for (const m of H.mill) for (const s of [-1, 1]) { const a = s * m.w / 2, b = s * 2.4; for (const x of [m.x - m.d / 2, m.x + m.d / 2]) L.push([x, m.z + a, x, m.z + b, 9, 9]); L.push([m.x - m.d / 2, m.z + a, m.x + m.d / 2, m.z + a, 9, 9]); }
  for (const w of L) w.push(Math.min(w[0], w[2]) - .09, Math.max(w[0], w[2]) + .09, Math.min(w[1], w[3]) - .09, Math.max(w[1], w[3]) + .09); // a box round each, to skip the far ones
  return H.W = L;
}
export const cartAt = (c, t) => { const s = c.a * sin((t + (c.ph || 0)) / c.per * 6.2832); return c.ax === 'x' ? [c.x + s, c.z] : [c.x, c.z + s]; };
export const millShut = (m, t) => ((t / m.per) % 1) < m.on;
export const newBall = H => { const y = ground(H, H.tee[0], H.tee[1], 3, 0); return { x: H.tee[0], y, z: H.tee[1], vx: 0, vy: 0, vz: 0, on: 1, still: 1, in: 0, out: 0, t: 0, sp: 1 }; };
const isUp = v => v > -8;
/** one flat floor all over: no slopes to feel for */
const level = H => H.L ??= !H.cone.length && H.f.every(p => p[4] === p[5] && p[4] === H.f[0][4]) && H.bridge.every(b => b.h === H.f[0][4]);
export function strike(b, a, pow) { const v = .7 + pow * 10.6; b.vx = sin(a) * v; b.vz = cos(a) * v; b.vy = 0; b.still = 0; b.t = 0; b.q = 0; b.sp = 1; b.lp = null; b.pd = 0; }
/** move a ball on by one small step. ev collects what it hit. nud: [sideways, forwards] after-touch */
export function roll(H, b, dt, t, ev, nud) {
  if (b.still || b.in || b.out) return; b.t += dt;
  if (b.lp) { const L = b.lp, c = L.o; L.a += Math.max(3.2, b.lv) / c.r * dt; const u = Math.min(1, L.a / 6.2832), s = sin(L.a) * c.r; b.x = c.x + c.dx * s + -c.dz * L.s; b.z = c.z + c.dz * s + c.dx * L.s; b.y = L.y + c.r * (1 - cos(L.a)); if (u >= 1) { b.lp = null; b.vx = c.dx * b.lv * .92; b.vz = c.dz * b.lv * .92; b.vy = 0; b.y = L.y; b.x = c.x + c.dx * .14 - c.dz * L.s; b.z = c.z + c.dz * .14 + c.dx * L.s; } return; }
  let sp = hyp(b.vx, b.vz); if (b.on) {
    let sx = 0, sz = 0; if (!level(H)) { const e = .05, hx = ground(H, b.x + e, b.z, b.y + .06, t), hx_ = ground(H, b.x - e, b.z, b.y + .06, t), hz = ground(H, b.x, b.z + e, b.y + .06, t), hz_ = ground(H, b.x, b.z - e, b.y + .06, t), ok = isUp; const gx = ok(hx) && ok(hx_) ? (hx - hx_) / (2 * e) : 0, gz = ok(hz) && ok(hz_) ? (hz - hz_) / (2 * e) : 0; sx = Math.abs(gx) < 2 ? gx : 0; sz = Math.abs(gz) < 2 ? gz : 0; } b.gx = sx; b.gz = sz; b.vx -= 7.2 * sx * dt; b.vz -= 7.2 * sz * dt;
    let mu = 1.05, dr = .30; for (const s of H.sand) if (Math.abs(b.x - s.x) < s.w / 2 && Math.abs(b.z - s.z) < s.d / 2) { mu = 5; dr = 1.2; } for (const s of H.swirl) { const dx = b.x - s.x, dz = b.z - s.z, d = hyp(dx, dz); if (d < s.r && d > .02) { const k = s.k * (1 - d / s.r * .6); b.vx += (-dx / d * k * .62 - dz / d * k * .55) * dt; b.vz += (-dz / d * k * .62 + dx / d * k * .55) * dt; } }
    for (const s of H.boost) if (Math.abs(b.x - s.x) < s.w / 2 && Math.abs(b.z - s.z) < s.d / 2) { const f = b.vx * s.dx + b.vz * s.dz; if (f > .1 && f < s.v) { b.vx += s.dx * 46 * dt; b.vz += s.dz * 46 * dt; if (!b.bz) ev?.push('boost'); b.bz = .3; } } if (b.bz > 0) b.bz -= dt; else b.bz = 0;
    sp = hyp(b.vx, b.vz); if (nud && b.sp > 0 && sp > .5 && (nud[0] || nud[1])) { const ux = b.vx / sp, uz = b.vz / sp; b.vx += (-uz * nud[0] * 3.4 + ux * nud[1] * 1.7) * dt; b.vz += (ux * nud[0] * 3.4 + uz * nud[1] * 1.7) * dt; b.sp -= dt * .8; } sp = hyp(b.vx, b.vz);
    const f = Math.max(0, sp - (mu + dr * sp) * dt), flat = hyp(sx, sz) < .04 && !H.swirl.some(s => hyp(b.x - s.x, b.z - s.z) < s.r); if (sp > 0) { b.vx *= f / sp; b.vz *= f / sp; } sp = f; if (sp < .10 && flat || b.t > 16) { b.q += dt; if (b.q > .22 || b.t > 16) { b.vx = b.vz = 0; b.still = 1; return; } } else b.q = 0;
  } else b.vy -= 9.8 * dt;
  const n = Math.max(1, Math.ceil(sp * dt / .05)), h = dt / n, W = walls(H); for (let i = 0; i < n; i++) {
    const y0 = b.y; b.x += b.vx * h; b.z += b.vz * h; if (!b.on) b.y += b.vy * h;
    for (const w of W) { if (b.x < w[6] || b.x > w[7] || b.z < w[8] || b.z > w[9]) continue; const dx = w[2] - w[0], dz = w[3] - w[1], l2 = dx * dx + dz * dz, u = Math.max(0, Math.min(1, ((b.x - w[0]) * dx + (b.z - w[1]) * dz) / l2)), cx = w[0] + dx * u, cz = w[1] + dz * u, ex = b.x - cx, ez = b.z - cz, d2 = ex * ex + ez * ez; if (d2 >= RB * RB) continue; const d = Math.sqrt(d2), top = w[4] + (w[5] - w[4]) * u; if (d > 1e-6 && b.y < top - .02 && b.y > top - 9.5) bounce(b, ex / d, ez / d, RB - d, .74, ev); }
    for (const c of H.bump) { const ex = b.x - c.x, ez = b.z - c.z, d = hyp(ex, ez), r = c.r + RB; if (d < r && d > 1e-6 && b.y < 1.1 + (c.y || 0)) { bounce(b, ex / d, ez / d, r - d, c.kick ? .9 : .66, ev, c.kick ? 'pop' : 0); if (c.kick) { b.vx += ex / d * c.kick; b.vz += ez / d * c.kick; c.hit = 1; } } }
    for (const c of H.cart) { const [cx, cz] = cartAt(c, t), qx = Math.max(cx - c.w / 2, Math.min(cx + c.w / 2, b.x)), qz = Math.max(cz - c.d / 2, Math.min(cz + c.d / 2, b.z)), ex = b.x - qx, ez = b.z - qz, d = hyp(ex, ez); if (d < RB && b.y < 1.2) { if (d > 1e-6) bounce(b, ex / d, ez / d, RB - d, .7, ev, c.k); else { const s = c.ax === 'x' ? Math.sign(b.z - cz) || 1 : Math.sign(b.x - cx) || 1; if (c.ax === 'x') b.z = cz + s * (c.d / 2 + RB); else b.x = cx + s * (c.w / 2 + RB); } } }
    for (const c of H.bar) { const a = t * c.s, ux = cos(a), uz = sin(a), rx = b.x - c.x, rz = b.z - c.z, u = Math.max(-c.l, Math.min(c.l, rx * ux + rz * uz)), ex = rx - ux * u, ez = rz - uz * u, d = hyp(ex, ez), r = .13 + RB; if (d < r && d > 1e-6 && b.y < .6) { const wx = -uz * u * c.s, wz = ux * u * c.s; b.vx -= wx; b.vz -= wz; bounce(b, ex / d, ez / d, r - d, .7, ev); b.vx += wx; b.vz += wz; } }
    for (const m of H.mill) if (millShut(m, t) && Math.abs(b.z - m.z) < m.w / 2 && Math.abs(b.x - m.x) < m.d / 2 + RB) { const s = b.x < m.x ? -1 : 1; if (b.vx * s < 0) { b.x = m.x + s * (m.d / 2 + RB); b.vx *= -.6; ev?.push('bank'); } }
    for (const c of H.loop) { const rx = b.x - c.x, rz = b.z - c.z, f = rx * c.dx + rz * c.dz, s = -rx * c.dz + rz * c.dx; if (Math.abs(f) < .16 && Math.abs(s) < c.w / 2 && b.on) { const v = b.vx * c.dx + b.vz * c.dz; if (v > c.min) { b.lp = { o: c, a: .02, s, y: b.y }; b.lv = v; ev?.push('loop'); return; } if (v > .3) { b.vx = -b.vx * .55; b.vz = -b.vz * .55; b.x = c.x - c.dx * .2 - c.dz * s; b.z = c.z - c.dz * .2 + c.dx * s; ev?.push('slow'); } } }
    for (const c of H.pipe) if (!(b.pd > 0) && b.on && hyp(b.x - c.x, b.z - c.z) < .34) { b.x = c.tx; b.z = c.tz; b.y = ground(H, c.tx, c.tz, 9, t); b.vx = c.dx * c.v; b.vz = c.dz * c.v; b.pd = .6; ev?.push('pipe'); return; } if (b.pd > 0) b.pd -= h;
    const g = ground(H, b.x, b.z, b.on ? b.y : Math.max(y0, b.y) - .06, t); if (b.on) { if (g < b.y - .07) { b.on = 0; b.vy = -(b.gx || 0) * b.vx * -1 - (b.gz || 0) * b.vz * -1; b.vy = Math.max(0, b.vy); } else b.y = g; } else if (b.vy <= 0 && g > -8 && b.y <= g) { b.y = g; if (b.vy < -1.4) { b.vy *= -.38; ev?.push('land'); } else { b.vy = 0; b.on = 1; } }
    if (b.y < -.55) { b.out = 1; ev?.push('out'); return; }
    if (b.on) { const dx = b.x - H.cup[0], dz = b.z - H.cup[1], d = hyp(dx, dz), v = hyp(b.vx, b.vz); if (d < CUP && v < 4.6 * (1.15 - d / CUP * .55)) { b.in = 1; b.x = H.cup[0]; b.z = H.cup[1]; b.vx = b.vz = 0; ev?.push('in'); return; } if (d < CUP + .03 && v > .4) { const k = 1 - .9 * h * v; b.vx = (b.vx - dx * 5 * h * v) * k; b.vz = (b.vz - dz * 5 * h * v) * k; } }
  }
}
function bounce(b, nx, nz, pen, e, ev, k) { b.x += nx * pen; b.z += nz * pen; const v = b.vx * nx + b.vz * nz; if (v < 0) { b.vx -= (1 + e) * v * nx; b.vz -= (1 + e) * v * nz; if (v < -.5 || k) ev?.push(k || 'bank'); } }
/** play a stroke to its end without drawing it */
export function playOut(H, b, a, pow, t0) { const c = { ...b }; strike(c, a, pow); let t = t0; for (let i = 0; i < 2400 && !c.still && !c.in && !c.out; i++) { roll(H, c, 1 / 60, t); t += 1 / 60; } c.T = t - t0; return c; }
export const verdict = (n, par) => n === 1 ? 'Hole in one' : n - par <= -2 ? 'Eagle' : n - par === -1 ? 'Birdie' : n === par ? 'Par' : n === par + 1 ? 'Bogey' : n === par + 2 ? 'Double bogey' : `${n - par} over`;
/* ---------- a round, stroke by stroke ---------- */
// The game keeps every stroke as [direction, power, clock, leaning]; the score server plays them again and does its own counting.
export const STEP = 1 / 120, MOST = 9, LEAN = 6; // the player's leaning is read every LEAN steps
/** round a stroke to what gets written down, so what's played is exactly what's kept */
export const tidyStroke = (a, p, t) => [Math.round(((a % TAU) + TAU) % TAU * 1e4), Math.round(p * 1e3), Math.round(t * 1e3)];
/** one step of a stroke under way. S: { k, t0 }, lean: [sideways, forwards] in eighths */
export function stepStroke(H, b, S, ev, lean) { S.nd ||= [0, 0]; S.nd[0] = (lean ? lean[0] : 0) / 8; S.nd[1] = (lean ? lean[1] : 0) / 8; roll(H, b, STEP, S.t0 + S.k * STEP, ev, S.nd); S.k++; }
/** a passer-by got in the way of the ball */
export const bump = b => { b.vx *= -.4; b.vz *= -.4; };
const NO = { n: 0, k: 0 };
/** play a hole from what was written down. n: strokes taken, 0 if it doesn't add up. k: steps the ball rolled for */
export function replay(H, L) {
  let b = newBall(H), n = 0, all = 0, last = { ...b }; if (!Array.isArray(L) || !L.length || L.length > MOST) return NO; const int = (v, a, z) => Number.isInteger(v) && v >= a && v <= z;
  for (let i = 0; i < L.length; i++) {
    const s = L[i]; if (!Array.isArray(s) || !int(s[0], 0, 62832) || !int(s[1], 30, 1000) || !int(s[2], 0, 4e8) || !Array.isArray(s[3]) || s[3].length > 240 || !Array.isArray(s[4]) || s[4].length > 3) return NO;
    if (n >= MOST) return NO; last = { x: b.x, y: b.y, z: b.z }; strike(b, s[0] / 1e4, s[1] / 1e3); n++; const S = { k: 0, t0: s[2] / 1e3 }; let li = 0, left = 0, lean = null, hi = 0;
    for (const h of s[4]) if (!int(h, 0, 2100)) return NO;
    while (!b.still && !b.in && !b.out && S.k < 2100) { while (hi < s[4].length && S.k === s[4][hi]) { bump(b); hi++; } if (S.k % LEAN === 0) { if (left <= 0 && li < s[3].length) { lean = s[3][li++]; if (!Array.isArray(lean) || !int(lean[0], -8, 8) || !int(lean[1], -8, 8) || !int(lean[2], 1, 400)) return NO; left = lean[2]; } else if (left <= 0) lean = null; left--; } stepStroke(H, b, S, null, lean); }
    all += S.k; if (b.in) return i === L.length - 1 ? { n, k: all } : NO; if (b.out) { n++; b = { ...newBall(H), ...last, out: 0, still: 1, on: 1 }; } else if (!b.still) return NO;
  }
  return n >= MOST ? { n, k: all } : NO;
}
