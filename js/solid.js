// One collision world for everybody: you, the guests and the camera all ask the same questions here.
import { LK, inPoly } from './site.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), S = 2, key = (i, k) => (i + 200) * 1000 + k + 200; export const ROOF = 5.26, TOP = 8.16;
let meta, grid = new Map(), plats = []; /** slopes you can walk or drive up: [x0,x1,z0,z1,low,high,'x' or 'z'] (low is at the smaller coordinate unless high comes first) */ export const RAMPS = [];
/* ---------- the slide ----------
   A long curved trough: solid from above, from the sides and from below. */
export const CHUTE = { S: null, B: [], w: .72, d: .60, lip: .18, x0: 0, x1: 0, z0: 0, z1: 0 };
export function setChute(cv, n = 280) { const L = CHUTE.S = [], B = CHUTE.B = {}; for (let i = 0; i <= n; i++) { const c = cv.getPointAt(i / n), t = cv.getTangentAt(i / n), l = Math.hypot(t.x, t.z) || 1; const q = [c.x, c.y, c.z, t.x / l, t.z / l, t.y, i / n]; L.push(q); for (let k = -1; k <= 1; k++) { const z = Math.floor(c.z) + k; (B[z] ||= []).push(q); } } CHUTE.gap = cv.getLength() / n * .62; CHUTE.x0 = Math.min(...L.map(q => q[0])) - 1.2; CHUTE.x1 = Math.max(...L.map(q => q[0])) + 1.2; CHUTE.z0 = Math.min(...L.map(q => q[2])) - 1.2; CHUTE.z1 = Math.max(...L.map(q => q[2])) + .3; }
const CH = { y: 0, q: null, s: 0 };
/** the bit of slide under a point no higher than lim: { y: its surface, q: the sample, s: how far to one side }, or null */
export function chuteAt(x, z, lim) { const C = CHUTE; if (!C.S || x < C.x0 || x > C.x1 || z < C.z0 || z > C.z1) return null; const L = C.B[Math.floor(z)]; if (!L) return null; let h = -99, best = null, bs = 0; for (let i = 0; i < L.length; i++) { const q = L[i], dx = x - q[0], dz = z - q[2], a = dx * q[3] + dz * q[4]; if (a > C.gap || a < -C.gap) continue; const s = dx * q[4] - dz * q[3]; if (s > C.w || s < -C.w) continue; const y = q[1] + q[5] * a + C.lip - C.d * Math.sqrt(1 - (s / C.w) * (s / C.w)); if (y <= lim && y > h) { h = y; best = q; bs = s; } } if (!best) return null; CH.y = h; CH.q = best; CH.s = bs; return CH; }
/** keep a body out of its sides and its underneath. Returns 1 for a knock, 2 for a bumped head */
function beside(p, R, H, step) { const C = CHUTE; if (!C.S || p.x < C.x0 || p.x > C.x1 || p.z < C.z0 || p.z > C.z1) return 0; const L = C.B[Math.floor(p.z)]; if (!L) return 0; let r = 0; for (let i = 0; i < L.length; i++) { const q = L[i], dx = p.x - q[0], dz = p.z - q[2], a = dx * q[3] + dz * q[4]; if (a > C.gap || a < -C.gap) continue; const s = dx * q[4] - dz * q[3], w = C.w + R * .85, y = q[1] + q[5] * a; if (s > w || s < -w) continue; const bot = y - .48, u = Math.min(1, Math.abs(s) / C.w), top = y + C.lip - C.d * Math.sqrt(1 - u * u); if (p.y + H <= bot || p.y + step >= top) continue; if (p.y + H - bot < .30 && Math.abs(s) < C.w * .8) { r = 2; C.hy = bot; continue; } const o = (s < 0 ? -1 : 1) * w - s; p.x += q[4] * o; p.z -= q[3] * o; return 1; } return r; }
const NONE = { b: [], c: [] }, cell = (x, z) => grid.get(key(Math.floor(x / S), Math.floor(z / S))) || NONE;
function put(o, x0, x1, z0, z1, k) { for (let i = Math.floor((x0 - .7) / S); i <= Math.floor((x1 + .7) / S); i++) for (let j = Math.floor((z0 - .7) / S); j <= Math.floor((z1 + .7) / S); j++) { const q = key(i, j); let c = grid.get(q); if (!c) grid.set(q, c = { b: [], c: [] }); c[k].push(o); } }
/** boxes: [x0,x1,z0,z1,y0,y1]; circles: [x,z,r,y0,y1]; plates you can stand on: [x0,x1,z0,z1,y] */
export function buildSolid(m, boxes, circles, pl) { meta = m; grid = new Map(); plats = pl; for (const b of boxes) put(b, b[0], b[1], b[2], b[3], 'b'); for (const c of circles) put(c, c[0] - c[2], c[0] + c[2], c[1] - c[2], c[1] + c[2], 'c'); }
export function stairY(x, z) { // height on the guest stair at a point, or null
  const s = meta.stair, zm = (s.z0 + s.z1) / 2, xw = s.x0 + meta.stw; if (x < s.x0 - .1 || x > s.x1 + .05 || z < s.z0 - .1 || z > s.z1 + .1) return null; const r = 4.267 / s.n; if (x < xw) return r * (11 + 4 * clamp((s.z1 - z) / (s.z1 - s.z0), 0, 1)); const u = clamp((s.x1 - x) / (s.x1 - xw), 0, 1); return z > zm ? r * 11 * u : r * (15 + 11 * (1 - u)); }
export const setMeta = m => { meta = m; };
const topY = (x, z) => x < -1.8 ? 7.77 + .42 * clamp(Math.min(x + 19, -1.8 - x, z - .9, 13.3 - z) / 3.97, 0, 1) : 7.95;
/** the highest thing under (x,z) that is no more than a step above y */
const top_ = (h, q, s) => q <= s && q > h ? q : h;
export function floorAt(x, z, y) {
  const s = y + .42, m = meta; let h = top_(-9, inPoly(x, z, LK) ? -3 : 0, s);
  if (x > m.W0 - 3 && x < m.E0 + 8 && z > -20 && z < m.F0 + 4) { const st = stairY(x, z), hole = x < m.stair.x1 && x > m.W0 && z > m.stair.z0 - .05 && z < m.stair.z1 + .3; if (st !== null) h = top_(h, st, s); if (x > m.W0 && x < m.W1 && z > m.N1 && z < m.F0 && !hole || x >= m.W1 && x < m.E2 && z > 3 && z < m.F0) h = top_(h, m.H2 + .02, s); if (x > m.W1 - .1 && x < 15.97 && z > -13.05 && z <= -4.9 || x > m.W1 && x < 18.74 && z > -5.74 && z < 13.04 && !(x < m.E2 && z > 2.2)) h = top_(h, ROOF, s); if (x > -19 && x < 5 && z > .9 && z < 13.3 && (x < -1.8 || z > 2.3)) h = top_(h, topY(x, z), s); }
  for (let i = 0; i < plats.length; i++) { const p = plats[i]; if (x > p[0] && x < p[1] && z > p[2] && z < p[3]) h = top_(h, p[4], s); } for (let i = 0; i < RAMPS.length; i++) { const p = RAMPS[i]; if (x > p[0] && x < p[1] && z > p[2] && z < p[3]) h = top_(h, p[4] + (p[5] - p[4]) * (p[6] === 'x' ? (x - p[0]) / (p[1] - p[0]) : (z - p[2]) / (p[3] - p[2])), s); }
  { const q = chuteAt(x, z, s); if (q) h = top_(h, q.y, s); }
  const c = cell(x, z), B = c.b, C = c.c; for (let i = 0; i < B.length; i++) { const b = B[i]; if (x > b[0] - .14 && x < b[1] + .14 && z > b[2] - .14 && z < b[3] + .14) h = top_(h, b[5], s); } for (let i = 0; i < C.length; i++) { const o = C[i]; if ((x - o[0]) ** 2 + (z - o[1]) ** 2 < (o[2] + .06) ** 2) h = top_(h, o[4], s); } return h;
}
export const footprint = (x, z) => x > meta.W0 && x < meta.E0 && z > meta.N1 && z < meta.F0;
/** slide a round body out of anything solid; returns the last box it leaned on */
export function push(p, R, H, step = .36) {
  let hit = null; const q = cell(p.x, p.z); for (const b of q.b) { if (p.y + step >= b[5] || p.y + H <= b[4]) continue; const cx = clamp(p.x, b[0], b[1]), cz = clamp(p.z, b[2], b[3]), dx = p.x - cx, dz = p.z - cz, d = dx * dx + dz * dz; if (d >= R * R) continue; hit = b; if (d > 1e-7) { const l = Math.sqrt(d); p.x = cx + dx / l * R; p.z = cz + dz / l * R; } else { const e = [p.x - b[0], b[1] - p.x, p.z - b[2], b[3] - p.z], i = e.indexOf(Math.min(...e)); if (i === 0) p.x = b[0] - R; else if (i === 1) p.x = b[1] + R; else if (i === 2) p.z = b[2] - R; else p.z = b[3] + R; } }
  for (const c of q.c) { if (p.y + step >= c[4] || p.y + H <= c[3]) continue; const dx = p.x - c[0], dz = p.z - c[1], l = Math.hypot(dx, dz), r = c[2] + R; if (l < r && l > .001) { p.x = c[0] + dx / l * r; p.z = c[1] + dz / l * r; } } const b = beside(p, R, H, step); if (b === 2) CHUTE.head = 1; return hit;
}
