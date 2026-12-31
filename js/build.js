// Loads the restaurant (modelled from the Revit plans), gives it its colours and assembles it.
import { THREE, A, bin, Q, U, tex, lit, toon, selfLit, scene, T, GLSL } from './world.js';
import { TX } from './pix.js';
import { MeshoptDecoder } from '../vendor/meshopt_decoder.js';

export const LV = {}, LIFT = {}, S = { inst: {}, geo: {}, meta: null };
for (const k of ['L1', 'C1', 'L2', 'R1', 'R2']) { LV[k] = new THREE.Group(); LV[k].userData.level = k; LIFT[k] = { value: 0 }; scene.add(LV[k]); }
const G = h => new THREE.Color(h);
export const FIN = { brick: G('#d8623f'), steel: G('#14b3b4'), wood: G('#c0692f'), seat: G('#e4303f'), glow: new THREE.Color(), sign: new THREE.Color(), neon: new THREE.Color() };
const cache = {};
const DEF = { // name: [colour, pattern, metres across, metres down]
  brick: [FIN.brick, 'brick', 1.9], brick2: [G('#f3bd7c'), 'brick2', 1.8], floor: [FIN.wood, 'floor', 1.5, 3], deck: [G('#e0a05a'), 'deck', 1.6, 3], walnut: [FIN.wood, 'walnut', 1.2, 2.4], quarry: [G('#e08d62'), 'quarry', 1.9], subway: [G('#dff5ec'), 'subway', 1.2],
  granite: [G('#5d679c'), 'granite', 1.2], marble: [G('#ffeeda'), 'marble', 2.4], concrete: [G('#e3dac8'), 'concrete', 1.6], plaster: [G('#ffdba4'), 'plaster', 3], steel: [FIN.steel, 'steel', 2.4, 3.6], dark: [G('#7a4a5c')], roof: [G('#8c9ad0'), 'roof', 3], black: [G('#37345c')], brass: [G('#ffc02e')], white: [G('#fff3e0')],
  leather: [FIN.seat, 'leather', .8], green: [G('#4fbf4a')], linen: [G('#ffe7c4')], ss: [G('#b4c8e0')], ceramic: [G('#ffffff')], shell: [G('#fff0dc')], vc: [G('#ffffff').multiplyScalar(1.75)], vcb: [G('#ffffff')], paint: [G('#ffffff')], carglass: [G('#24407a')] };
const FLAME = `float hh(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.23);return fract(p.x*p.y);} float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}`;
export const GLASS = (() => { const m = toon({ color: '#a8ecff', transparent: true, opacity: .2, depthWrite: false }, { mode: 'pr', rim: 0, frag: `float st=fract((vW.x+vW.z+vW.y*.8)*.42); float hi=step(.78,st)*step(st,.90)+step(.94,st); diffuseColor.a=.14+.26*hi; outgoingLight=mix(outgoingLight,uSky*1.5+uSunC*.12,.35+.5*hi);` }); return m; })();
export function material(name, { mode, lm, lift, wind = 0, key = '', inn }) {
  if (name === 'glass' || name === 'clear') return GLASS;
  const k = [name, mode, key, lift === LIFT.L1 ? 1 : lift === LIFT.C1 ? 2 : lift === LIFT.L2 ? 3 : lift === LIFT.R1 ? 4 : lift === LIFT.R2 ? 5 : 0].join(); if (cache[k]) return cache[k]; let m;
  if (name === 'glow' || name === 'sign' || name === 'head' || name === 'tail') { m = selfLit(new THREE.MeshBasicMaterial()); m.color = FIN[name] ||= new THREE.Color(); }
  else if (name === 'coal') m = new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, uFire: U.uFire }, vertexShader: `varying vec3 p; void main(){vec4 q=vec4(position,1.);
      #ifdef USE_INSTANCING
      q=instanceMatrix*q;
      #endif
      p=q.xyz; gl_Position=projectionMatrix*modelViewMatrix*q;}`, fragmentShader: `varying vec3 p; uniform float uTime,uFire; ${FLAME}
      void main(){vec2 q=floor(p.xz*14.)/14.; float k=nn(q*6.+vec2(uTime*.4,p.y*20.))*.7+nn(q*19.-uTime*.6)*.4; vec3 c=k<.42?vec3(.45,.03,.06):k<.62?vec3(1.9,.30,.05):vec3(2.8,1.3,.18); gl_FragColor=vec4(c,1.);}` });
  else {
    const d = DEF[name] || DEF.white; let t = null; if (d[1]) { t = TX[d[1]].clone(); t.repeat.set(1 / d[2], 1 / (d[3] || d[2])); t.needsUpdate = true; }
    m = new THREE.MeshToonMaterial({ color: d[0], map: t, vertexColors: name === 'vc' }); m.color = d[0]; if (name === 'linen' || name === 'vc') m.side = THREE.DoubleSide; lit(m, { mode, lm, lift, wind, inn });
  }
  m.name = name; return cache[k] = m;
}
/** unpack one mesh part: metres, normals, texture and lightmap coordinates, straight into GPU-ready arrays */
function part(u8, base, [tag, mat, n, ni, fl, mn, sc, [vo, vl], [io, il]]) {
  const st = 8 + (fl & 1 ? 4 : 0) + (fl & 2 ? 4 : 0) + (fl & 4 ? 4 : 0), b = new Uint8Array(n * st), ib = new Uint8Array(ni * 4); MeshoptDecoder.decodeVertexBuffer(b, n, st, u8.subarray(base + vo, base + vo + vl)); MeshoptDecoder.decodeIndexBuffer(ib, ni, 4, u8.subarray(base + io, base + io + il));
  const d16 = new Uint16Array(b.buffer), d8 = new Int8Array(b.buffer), h = st / 2, P = new Float32Array(n * 3), N = new Int8Array(n * 4), g = new THREE.BufferGeometry(); let r = 0;
  for (let i = 0; i < n; i++) { const o = i * h; P[i * 3] = mn[0] + d16[o] * sc; P[i * 3 + 1] = mn[1] + d16[o + 1] * sc; P[i * 3 + 2] = mn[2] + d16[o + 2] * sc; let x = d8[i * st + 6] / 127, y = d8[i * st + 7] / 127, z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const t = x; x = (1 - Math.abs(y)) * (x < 0 ? -1 : 1); y = (1 - Math.abs(t)) * (y < 0 ? -1 : 1); } const l = 127 / Math.hypot(x, y, z); N[i * 4] = Math.round(x * l); N[i * 4 + 1] = Math.round(y * l); N[i * 4 + 2] = Math.round(z * l); }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); r = 4;
  if (fl & 1) { const T = new Float32Array(n * 2); for (let i = 0; i < n; i++) { T[i * 2] = d16[i * h + r] / 65535 * 64 - 32; T[i * 2 + 1] = d16[i * h + r + 1] / 65535 * 64 - 32; } g.setAttribute('uv', new THREE.BufferAttribute(T, 2)); r += 2; }
  if (fl & 2) { const T = new Uint16Array(n * 2); for (let i = 0; i < n; i++) { T[i * 2] = d16[i * h + r]; T[i * 2 + 1] = d16[i * h + r + 1]; } g.setAttribute('lmuv', new THREE.BufferAttribute(T, 2, true)); r += 2; }
  if (fl & 4 && mat === 'vc') { const T = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) T[i * 4 + k] = b[i * st + r * 2 + k]; T[i * 4 + 3] = 255; } g.setAttribute('color', new THREE.BufferAttribute(T, 4, true)); }
  const ix = new Uint32Array(ib.buffer); g.setIndex(new THREE.BufferAttribute(n < 65536 ? new Uint16Array(ix) : ix, 1)); g.computeBoundingSphere(); return { tag, mat, g };
}
const NOSH = /^(glass|clear|glow|sign|coal|head)$/;
export async function loadBuilding(onP) {
  const [meta, sb] = await Promise.all([fetch(A + 'scene.json').then(r => r.json()), bin('scene', onP), MeshoptDecoder.ready]);
  const u8 = new Uint8Array(sb), hl = new DataView(sb).getUint32(0, true), list = JSON.parse(new TextDecoder().decode(u8.subarray(4, 4 + hl))); S.meta = meta;
  const lt = f => tex(`${A}lm_${f}.webp`), LM = [[lt('A_lamp'), lt('A_sky')], [lt('B_lamp'), lt('B_sky')]]; U.uGL.value = lt('G_lamp'); U.uGS.value = lt('G_sky');
  for (const it of list) {
    const { tag, mat: mt, g } = part(u8, 4 + hl, it), p = tag.split('|'); if (p[0] === 'A') { (S.geo[p[1]] ||= []).push({ g, m: mt }); continue; }
    if (p[0] === 'U') { const lv = p[1]; if (lv === 'R1') continue; const me = new THREE.Mesh(g, material(mt, { mode: 'pr', lift: LIFT[lv] })); me.castShadow = !NOSH.test(mt); me.receiveShadow = true; if (mt === 'glass') me.renderOrder = 5; LV[lv].add(me); continue; } // rooftop units moved out to make room for the garden
    const [lv, at] = p, me = new THREE.Mesh(g, material(mt, { mode: 'lm', lm: LM[+at], lift: LIFT[lv], key: at, inn: at === '0' ? .55 : .12 })); me.castShadow = me.receiveShadow = true; me.name = tag; LV[lv].add(me);
  }
  const by = {}; for (const i of meta.inst) (by[i[0] + '|' + i[1]] ||= []).push(i);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), rnd = (s => () => (s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0, (s >>> 0) / 4294967296))(77);
  const BOT = ['#2fbf5a', '#ff7a2e', '#25a7e0', '#ffc93c', '#e8384f', '#9a5be0', '#fff0c8', '#12b5a5'].map(G);
  for (const k in by) {
    const [a, lv] = k.split('|'), L = by[k]; if (Q.tier === 0 && a === 'slat' && lv === 'C1') L.splice(0, L.length, ...L.filter((_, i) => i % 2 === 0));
    for (const { g, m } of S.geo[a] || []) {
      
      const im = new THREE.InstancedMesh(g, material(m, { mode: 'pr', lift: LIFT[lv], }), L.length);
      L.forEach((i, j) => im.setMatrixAt(j, M.compose(new THREE.Vector3(i[2], i[3], i[4]), q.setFromAxisAngle(up, i[5]), new THREE.Vector3(i[6], i[7], i[8]))));
      if (m === 'vcb') L.forEach((_, j) => im.setColorAt(j, BOT[rnd() * BOT.length | 0]));
      im.castShadow = !NOSH.test(m) && !/setting|board|bottle|downlight|slat/.test(a); im.receiveShadow = true; im.computeBoundingSphere(); im.name = a; if (m === 'glass' || m === 'clear') im.renderOrder = 6; LV[lv].add(im); (S.inst[a] ||= []).push(im);
    }
  }
  extras(meta); return meta;
}
/* finish switching for the Finishes section */
const BR = { sunset: ['#d8623f', 'brick', 1.9], charcoal: ['#565a86', 'brick', 1.9], sand: ['#f3bd7c', 'brick2', 1.8], crimson: ['#b7323c', 'brick2', 1.8] }, ST = { patina: '#14b3b4', black: '#3b3966', copper: '#f07b3c' }, WD = { walnut: '#c0692f', mahogany: '#a03c30', oak: '#f0bd6e' }, SE = { crimson: '#e4303f', azul: '#2577d6', green: '#58b83f', pebble: '#a9b4d6' };
export function finish(k, v) {
  if (k === 'brick') { const [c, t, u] = BR[v]; FIN.brick.set(c); for (const q in cache) if (cache[q].name === 'brick') { const x = TX[t].clone(); x.repeat.set(1 / u, 1 / u); x.needsUpdate = true; cache[q].map = x; } }
  if (k === 'steel') FIN.steel.set(ST[v]); if (k === 'wood') FIN.wood.set(WD[v]); if (k === 'seat') FIN.seat.set(SE[v]);
}
/** hard-edged cartoon fire. list: [x, y, z, width, height] */
export function flames(list) {
  const fg = new THREE.InstancedBufferGeometry(), pl = new THREE.PlaneGeometry(1, 1); fg.index = pl.index; fg.setAttribute('position', pl.attributes.position); fg.setAttribute('uv', pl.attributes.uv);
  fg.setAttribute('o', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(p => [p[0], p[1], p[2], Math.random()])), 4)); fg.setAttribute('z', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(p => [p[3], p[4]])), 2)); fg.instanceCount = list.length;
  const m = new THREE.Mesh(fg, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uTime: U.uTime },
    vertexShader: `attribute vec4 o; attribute vec2 z; varying vec2 u; varying float s; void main(){u=uv;s=o.w; vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0])); vec3 w=o.xyz+r*position.x*z.x+vec3(0.,(position.y+.5)*z.y,0.); gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(w,1.);}`,
    fragmentShader: `varying vec2 u; varying float s; uniform float uTime; ${FLAME}
      void main(){vec2 p=u; float t=uTime*2.4+s*40.; p.x+=(nn(vec2(p.x*2.+s*9.,p.y*2.-t))-.5)*.6*p.y; float h=p.y+.34*nn(vec2(p.x*4.+s*3.,p.y*2.-t*1.2)); float w=.46*pow(max(0.,1.-h),.55); float d=abs(p.x-.5)/max(w,.001); if(d>1.||h>1.) discard;
      vec3 c=d<.42&&h<.55?vec3(3.0,2.3,.75):d<.75&&h<.8?vec3(2.6,1.05,.10):vec3(1.9,.22,.06); gl_FragColor=vec4(c,1.);}` })); m.frustumCulled = false; return m;
}
export const FX = {};
function extras(meta) {
  // the badge on the front wing, and a smaller one in the water wall
  const lg = tex(A + 'logo.webp', { srgb: true, flip: true }); const [sx, sy, sz] = meta.sign;
  const disc = (r, x, y, z, lv) => {
    const a = new THREE.Mesh(new THREE.CircleGeometry(r, 32), toon({ map: lg, alphaTest: .5 }, { mode: 'pr', rim: 0, lift: LIFT.L1 })); a.geometry.translate(x, y, z); LV[lv].add(a);
    const rim = new THREE.CylinderGeometry(r * 1.05, r * 1.05, .14, 32); rim.rotateX(Math.PI / 2); rim.translate(x, y, z - .08); LV[lv].add(new THREE.Mesh(rim, material('brass', { mode: 'pr', lift: LIFT.L1 }))); return a.material;
  };
  FX.medal = [disc(1.52, sx, sy, sz + .16, 'L1'), disc(.82, (meta.host[0] + meta.host[1]) / 2, 1.55, meta.host[2] + .15, 'L1')];
  // water wall: ribbons of falling water in three flat blues
  const [x0, x1, z] = meta.host;
  FX.waterWall = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime: U.uTime, uCut: U.uCut }, vertexShader: `varying vec2 u; varying vec3 vW; void main(){u=position.xy; vW=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
    fragmentShader: `varying vec2 u; uniform float uTime; ${GLSL.cut} ${FLAME} void main(){${GLSL.doCut} float a=nn(vec2(u.x*7.,u.y*.9+uTime*2.2)),b=nn(vec2(u.x*17.+4.,u.y*1.6+uTime*3.4)); float k=a*.65+b*.45; float foam=smoothstep(.55,.3,u.y+.25*b); vec3 c=k>.74?vec3(1.05,1.25,1.3):k>.5?vec3(.18,.80,1.05):vec3(.04,.48,.92); c=mix(c,vec3(1.1,1.25,1.3),step(.5,foam)); gl_FragColor=vec4(c,.86);}` });
  const wg = new THREE.PlaneGeometry(x1 - x0, 2.38); wg.translate((x0 + x1) / 2, 1.49, z + .02); const wmsh = new THREE.Mesh(wg, FX.waterWall); wmsh.renderOrder = 4; LV.L1.add(wmsh);
  // live fire over the coals
  const [gx0, gx1, gz0, gz1] = meta.grill, P = []; for (let i = 0; i < 4; i++) for (const x of [gx0 + .42, gx1 - .42]) for (let j = 0; j < 4; j++) P.push([x + (Math.random() - .5) * .3, .82, gz0 + .3 + i * 1.92 + j * .42, .42, .5 + Math.random() * .4]);
  FX.flame = flames(P); LV.L1.add(FX.flame);
  // string light bulbs, oversized and coloured
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.075, 8, 6), new THREE.MeshBasicMaterial(), meta.strings.length), M = new THREE.Matrix4(), BC = [[2.4, 1.5, .4], [2.3, .5, .45], [.5, 1.9, 1.7], [1.2, 2.1, .5]].map(c => new THREE.Color(...c)); meta.strings.forEach((p, i) => { bulbs.setMatrixAt(i, M.makeTranslation(...p)); bulbs.setColorAt(i, BC[i % 4]); }); LV.C1.add(bulbs);
  const pts = []; for (let i = 0; i < meta.strings.length; i++) if (i % 8) pts.push(...meta.strings[i - 1].map((v, k) => k === 1 ? v + .06 : v), ...meta.strings[i].map((v, k) => k === 1 ? v + .06 : v)); const lg2 = new THREE.BufferGeometry(); lg2.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); LV.C1.add(new THREE.LineSegments(lg2, new THREE.LineBasicMaterial({ color: 0x2b2745 })));
  // entrance doors
  const [dx0, dx1] = meta.DX, W = (dx1 - dx0) / 2 / 1.03; FX.doors = [0, 1].map(i => { const g = new THREE.Group(); for (const { g: ge, m } of S.geo.door) { const me = new THREE.Mesh(ge, material(m, { mode: 'pr', lift: { value: 0 }, key: 'door' })); if (m === 'glass') me.renderOrder = 6; g.add(me); } g.position.set(i ? dx1 : dx0, 0, meta.F0 - .18); g.scale.set(i ? -W : W, 1, 1); LV.L1.add(g); return g; }); FX.doorA = 0;
}
export function tickBuilding(dt, near) { FX.doorA += ((near ? 1 : 0) - FX.doorA) * Math.min(1, dt * 5); FX.doors?.forEach((d, i) => d.rotation.y = (i ? 1 : -1) * FX.doorA * 1.5); }
export function lampColours() {
  const l = T.lamp, n = T.night; FIN.glow.setRGB(1.3 + 1.1 * l, .95 + .6 * l, .42 + .2 * l); FIN.sign.setRGB(1.5 + .9 * l, 1.05 + .55 * l, .35 + .2 * l); FIN.head?.setRGB(1 + 2 * n, 1 + 1.8 * n, .9 + 1.2 * n); FIN.tail?.setRGB(.8 + 1.6 * n, .08, .10); for (const m of FX.medal || []) m.color.setScalar(1.15 + .5 * l);
}
