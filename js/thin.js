// Gives the graphics chip less to do without changing the picture: shared corners are stored once, and only the copies of a thing that are in view get drawn.
import { THREE } from './world.js';
/** turn loose triangles into triangles that share their corners (each corner is then worked out once instead of up to six times) */
export function weld(g) {
  const A = g.attributes, names = Object.keys(A), n = A.position?.count | 0; if (g.index || n < 60 || g.drawRange.count !== Infinity || Object.keys(g.morphAttributes).length || names.some(k => !A[k].array || A[k].isInterleavedBufferAttribute || A[k].isInstancedBufferAttribute || A[k].usage !== THREE.StaticDrawUsage)) return;
  const raw = names.map(k => { const a = A[k].array; return [a.BYTES_PER_ELEMENT === 4 ? new Int32Array(a.buffer, a.byteOffset, a.length) : a, A[k].itemSize]; }); let size = 64; while (size < n * 2) size *= 2; const slot = new Int32Array(size).fill(-1), first = new Uint32Array(n), index = new Uint32Array(n); let m = 0;
  for (let i = 0; i < n; i++) {
    let h = 17; for (const [a, s] of raw) for (let k = 0; k < s; k++) h = Math.imul(h ^ a[i * s + k], 0x9e3779b1) + (h >>> 15) | 0; h = (h ^ h >>> 13) & size - 1;
    for (; ;) { const j = slot[h]; if (j < 0) { slot[h] = m; first[m] = i; index[i] = m++; break; } const o = first[j]; let same = true; for (const [a, s] of raw) for (let k = 0; same && k < s; k++) same = a[i * s + k] === a[o * s + k]; if (same) { index[i] = j; break; } h = h + 1 & size - 1; }
  }
  if (m > n * .92) return; for (const k of names) { const b = A[k], s = b.itemSize, to = new b.array.constructor(m * s); for (let j = 0; j < m; j++) for (let c = 0; c < s; c++) to[j * s + c] = b.array[first[j] * s + c]; g.setAttribute(k, new THREE.BufferAttribute(to, s, b.normalized)); } g.setIndex(new THREE.BufferAttribute(m < 65536 ? new Uint16Array(index) : index, 1));
}
const T = [], P = new Float32Array(20), last = new THREE.Vector3(1e9, 0, 0), dir = new THREE.Vector3(0, 0, 1), d_ = new THREE.Vector3(), c_ = new THREE.Vector3(), M = new THREE.Matrix4(), F = new THREE.Frustum(); let fov = 0, asp = 0, mode = null;
/** every set of copies that never moves can be packed down to the ones you can see */
export function prepare(root) {
  const done = new Set(), sets = []; root.updateMatrixWorld(true); root.traverse(o => { if (!o.isMesh || !o.geometry) return; if (!done.has(o.geometry)) { done.add(o.geometry); weld(o.geometry); } if (o.isInstancedMesh && o.instanceMatrix.usage === THREE.StaticDrawUsage && o.count > 7) sets.push(o); });
  for (const im of sets) {
    let up = im, live = false, inside = false; for (; up; up = up.parent) { if (up.userData.live) live = true; if (up.userData.level) inside = true; } const g = im.geometry, tris = (g.index ? g.index.count : g.attributes.position.count) / 3; if (live || tris * im.count < 800) continue; if (!g.boundingSphere) g.computeBoundingSphere();
    const n = im.count, full = im.instanceMatrix.array.slice(0, n * 16), col = im.instanceColor?.array.slice(0, n * 3), at = new Float32Array(n * 4), bs = g.boundingSphere; for (let i = 0; i < n; i++) { M.fromArray(full, i * 16).premultiply(im.matrixWorld); c_.copy(bs.center).applyMatrix4(M); at.set([c_.x, c_.y, c_.z, bs.radius * M.getMaxScaleOnAxis()], i * 4); }
    if (im.castShadow) { const s = new THREE.InstancedMesh(g, im.material, 1); s.instanceMatrix = new THREE.InstancedBufferAttribute(full, 16); s.count = n; s.castShadow = true; s.layers.set(1); s.boundingSphere = im.boundingSphere?.clone() || null; s.position.copy(im.position); s.quaternion.copy(im.quaternion); s.scale.copy(im.scale); im.parent.add(s); im.castShadow = false; im.userData.shadow = s; } // the sun still sees all of them
    for (const [a, k] of [[im.instanceMatrix, 16], [im.instanceColor, 3]]) if (a) { a.updateRanges = [{ start: 0, count: n * k }]; a.clearUpdateRanges = () => { }; } T.push({ im, n, full, col, at, inside, sig: 0, vis: null, small: im.userData.small || .9 });
  }
}
function pack(t, all, x, y, z, K) {
  const { im, n, full, col, at } = t, mA = im.instanceMatrix.array, cA = im.instanceColor?.array; let m = 0, sig = 7;
  for (let i = 0; i < n; i++) {
    const j = i * 4, X = at[j], Y = at[j + 1], Z = at[j + 2], r = at[j + 3]; if (!all) { const d = Math.sqrt((X - x) ** 2 + (Y - y) ** 2 + (Z - z) ** 2), R = r + .9 + d * .075; if (d > R && r * K < t.small * d) continue; let out = false; for (let k = 0; k < 20 && !out; k += 4) out = P[k] * X + P[k + 1] * Y + P[k + 2] * Z + P[k + 3] < -R; if (out) continue; }
    sig = Math.imul(sig ^ i, 0x9e3779b1) + 1 | 0; const a = m * 16, b = i * 16; for (let k = 0; k < 16; k++) mA[a + k] = full[b + k]; if (cA) { cA[m * 3] = col[i * 3]; cA[m * 3 + 1] = col[i * 3 + 1]; cA[m * 3 + 2] = col[i * 3 + 2]; } m++;
  }
  im.layers.mask = m ? 1 : 0; if (sig === t.sig && im.count === m) return; t.sig = sig; im.count = m; if (!m) return; im.instanceMatrix.updateRanges[0].count = m * 16; im.instanceMatrix.needsUpdate = true; if (cA) { im.instanceColor.updateRanges[0].count = m * 3; im.instanceColor.needsUpdate = true; }
}
/** play: floors are where they were built, so what's indoors can be thinned as well. rows: how many pixels tall the picture is */
export function thin(cam, play, rows) {
  const p = cam.position; cam.getWorldDirection(d_); const go = mode !== play || p.distanceToSquared(last) > .4 || d_.dot(dir) < .9987 || Math.abs(cam.fov - fov) > 1.5 || asp !== cam.aspect; if (go) { last.copy(p); dir.copy(d_); fov = cam.fov; asp = cam.aspect; F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); for (let k = 0, w = 0; k < 6; k++) { if (k === 4) continue; const q = F.planes[k]; P[w++] = q.normal.x; P[w++] = q.normal.y; P[w++] = q.normal.z; P[w++] = q.constant; } }
  const K = rows / (2 * Math.tan(cam.fov * Math.PI / 360)); for (const t of T) { const v = t.im.visible; if (v && (go || v !== t.vis)) pack(t, t.inside && !play, p.x, p.y, p.z, K); t.vis = v; } mode = play;
}
/** the sun's own copies follow whatever was hidden or put away */
export const sunSets = () => { for (const { im } of T) if (im.userData.shadow) im.userData.shadow.visible = im.visible; };
/** for checking: draw every copy again until the camera next moves */
export const everything = () => { for (const t of T) pack(t, true, 0, 0, 0, 0); };
