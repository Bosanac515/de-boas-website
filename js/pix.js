// Every surface pattern in the restaurant, painted as tiny pixel art while the page starts. Nothing here is downloaded.
import * as THREE from 'three';
let s = 7; const R = () => (s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296);
const g = v => { v = Math.max(0, Math.min(255, v * 255 | 0)); return `rgb(${v},${v},${v})`; };
function paint(n, f, srgb = true) {
  const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); f(x, n, (X, Y, W, H, v) => { x.fillStyle = typeof v === 'number' ? g(v) : v; x.fillRect(X, Y, W, H); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.flipY = false; return t;
}
// courses of brick: rows, bricks per row, mortar tone
const brick = (rows, per, mortar) => paint(64, (x, n, r) => { r(0, 0, n, n, mortar); const h = n / rows, w = n / per; for (let j = 0; j < rows; j++) for (let i = -1; i < per; i++) { const v = .74 + R() * .26, X = i * w + (j % 2 ? w / 2 : 0); for (const o of i < 0 ? [0, n] : [0]) { r(X + o, j * h, w - 1, h - 1, v); r(X + o, j * h, w - 1, 1, Math.min(1, v + .16)); r(X + o, j * h + h - 2, w - 1, 1, v - .12); } } });
// boards running down the texture
const planks = (cols, len, gap) => paint(64, (x, n, r) => { const w = n / cols; for (let i = 0; i < cols; i++) { let y = -R() * len; while (y < n) { const v = .74 + R() * .26; r(i * w, y, w, len, v); for (let k = 0; k < 3; k++) r(i * w + (R() * w | 0), y + R() * len, 1, 4 + R() * 12, v - .07); r(i * w, y, w, 1, gap); y += len; } r(i * w, 0, 1, n, gap); } });
const tiles = (k, grout, vary) => paint(64, (x, n, r) => { const w = n / k; r(0, 0, n, n, grout); for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const v = 1 - vary * R(); r(i * w, j * w, w - 1, w - 1, v); r(i * w, j * w, w - 2, 1, Math.min(1, v + .1)); } });
const specks = (n, base, k, d) => paint(n, (x, m, r) => { r(0, 0, m, m, base); for (let i = 0; i < k; i++) { const q = 1 + (R() * 2 | 0); r(R() * m | 0, R() * m | 0, q, q, base + (R() - .5) * d); } });
export const TX = {
  brick: brick(10, 2, .42), brick2: brick(8, 3, .52), floor: planks(6, 40, .5), deck: planks(8, 64, .42), walnut: planks(4, 64, .66),
  quarry: tiles(5, .55, .22), subway: brick(8, 4, .74), granite: specks(64, .74, 260, .7), marble: paint(64, (x, n, r) => { r(0, 0, n, n, .97); for (let k = 0; k < 4; k++) { let X = R() * n, Y = 0; while (Y < n) { r(X | 0, Y, 2, 1, .82); X += R() * 3 - 1.2; Y++; } } }),
  concrete: paint(64, (x, n, r) => { r(0, 0, n, n, .92); for (let i = 0; i < 40; i++) r(R() * n | 0, R() * n | 0, 2, 1, .84); r(0, 0, n, 1, .7); r(0, 0, 1, n, .7); }), plaster: specks(32, .96, 26, .1), roof: specks(32, .92, 90, .25),
  // standing-seam steel with a two-tone patina
  steel: paint(64, (x, n, r) => { for (let i = 0; i < 4; i++) { const w = n / 4; r(i * w, 0, w, n, .84 + R() * .1); for (let k = 0; k < 9; k++) r(i * w + 2 + (R() * 9 | 0), R() * n | 0, 2 + (R() * 4 | 0), 3 + (R() * 9 | 0), .92 + R() * .08); r(i * w, 0, 1, n, .6); r(i * w + 1, 0, 1, n, 1); } }),
  asphalt: specks(64, .9, 150, .34), leather: paint(32, (x, n, r) => { r(0, 0, n, n, .96); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) r(i * 8 + 3, j * 8 + 3 + (i % 2) * 4, 2, 2, .74); }),
};
export const ramp = (() => { const d = new Uint8Array([0, 0, 0, 0, 0, 150, 215, 255]); const t = new THREE.DataTexture(d, 8, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })(); // three steps of sunlight
