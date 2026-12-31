// The weather over Waukee, right now: rain, snow that settles, fog, wind, thunder, the leaves of the season and the lights of the holidays.
import { THREE, U, T, WX, Q, scene, sunDay, toon } from './world.js';
import { SITE } from './site.js';
import { G } from './play.js';
import { firework } from './fun.js';
import * as net from './net.js';
import { Sph, Cyl, Cone, fuse, burst, shape, put } from './draw.js';
import { crowd } from './people.js';
import { outside } from './audio.js';
const R = Math.random, clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, ss = THREE.MathUtils.smoothstep, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---------- what kinds there are ---------- */
// [cloud, dark, fog, rain, snowfall]. hard (0 to 1) scales the last two
const KIND = { clear: [0, 0, 0, 0, 0], fair: [.22, 0, 0, 0, 0], cloudy: [.62, .02, 0, 0, 0], overcast: [.94, .12, 0, 0, 0], fog: [.86, .05, .92, 0, 0], drizzle: [.92, .18, .10, .45, 0], rain: [.96, .32, .12, 1, 0], storm: [1, .72, .16, 1.25, 0], snow: [.90, .02, .16, 0, 1], ice: [.95, .2, .12, .5, .4] };
const SAY = { clear: 'clear', fair: 'mostly clear', cloudy: 'partly cloudy', overcast: 'overcast', fog: 'foggy', drizzle: 'drizzling', rain: 'raining', storm: 'a thunderstorm', snow: 'snowing', ice: 'icy rain' };
export const WAYS = ['Waukee now', 'Clear', 'Cloudy', 'Rain', 'Storm', 'Snow', 'Fog'];
const OWN = [null, { k: 'clear', f: 74, wind: 5 }, { k: 'cloudy', f: 62, wind: 10 }, { k: 'rain', hard: .8, f: 56, wind: 12 }, { k: 'storm', hard: 1, f: 68, wind: 26 }, { k: 'snow', hard: .7, f: 24, wind: 9, snow: 5 }, { k: 'fog', f: 44, wind: 2 }];
/* ---------- the date in Waukee ---------- */
const PARTS = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
/** there, not here: { m, d, h, day of the year, hours from UTC } */
export function waukee(at = Date.now()) { const p = Object.fromEntries(PARTS.formatToParts(at).map(x => [x.type, +x.value])), as = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute); return { m: p.month, d: p.day, h: p.hour + p.minute / 60, y: Math.round((Date.UTC(p.year, p.month - 1, p.day) - Date.UTC(p.year, 0, 0)) / 864e5), off: Math.round((as - Math.floor(at / 6e4) * 6e4) / 36e5) }; }
/** [autumn, winter], 0 to 1 */
const season = y => [ss(y, 262, 285) - ss(y, 312, 330), y > 180 ? ss(y, 314, 332) : 1 - ss(y, 70, 98)];
/** no connection: an ordinary day for the time of year */
const usual = m => ({ ...[{ k: 'snow', hard: .4, f: 22, wind: 11, snow: 4 }, { k: 'overcast', f: 27, wind: 11, snow: 2.5 }, { k: 'cloudy', f: 41, wind: 13 }, { k: 'rain', hard: .5, f: 54, wind: 13 }, { k: 'fair', f: 65, wind: 10 }, { k: 'clear', f: 77, wind: 8 }, { k: 'clear', f: 82, wind: 7 }, { k: 'fair', f: 79, wind: 6 }, { k: 'clear', f: 70, wind: 8 }, { k: 'fair', f: 56, wind: 10 }, { k: 'overcast', f: 41, wind: 11 }, { k: 'snow', hard: .4, f: 27, wind: 10, snow: 3 }][m - 1], guess: 1 });
/* ---------- state ---------- */
export const SKY = { way: 0, now: 0, real: null, w: { k: 'clear', f: 74, wind: 5 }, rain: 0, snow: 0, lying: 0, wet: 0, wind: 1, from: 300, cover: 0 };
let want = null, relight = null, bolt = 4, flash = 0, boom = 0, shown = { cloud: -1, dark: 0, fog: 0 }, bits = 0, aut = 0, win = 0, day0 = null;
/** pick a kind of weather: 0 is whatever it's doing there */
export function pick(i) { SKY.way = i; aimAt(); }
function aimAt() {
  const d = waukee(); day0 = d; const w = SKY.w = SKY.way ? { hard: 0, snow: 0, ...OWN[SKY.way] } : SKY.real || usual(d.m), K = KIND[w.k] || KIND.clear, h = w.hard ?? 0, cl = w.cloud !== undefined && K[3] + K[4] === 0 && w.k !== 'fog' ? lerp(K[0], w.cloud, .4) : K[0];
  const lie = clamp(w.snow || 0, 0, 40); want = { cloud: cl, dark: K[1] * (.6 + .4 * h), fog: K[2] * (w.k === 'fog' ? 1 : .5 + .7 * h), rain: K[3] * (.25 + .75 * h), snow: K[4] * (.3 + .7 * h), lying: lie < .05 ? 0 : clamp(.30 + .34 * Math.sqrt(lie), 0, 1.15), wet: K[3] ? .55 + .45 * h : w.k === 'fog' ? .35 : 0, wind: clamp((w.wind || 4) / 9, .35, 3.2) };
  [aut, win] = season(d.y); if (want.lying > .4) { win = 1; aut = 0; } else if (SKY.way && w.f > 50) { win = 0; } SKY.from = w.from ?? 300;
}
/** what it's like, in a few words */
export const words = () => { const w = SKY.w; return `${Math.round(w.f)}°F and ${w.k === 'storm' ? 'storming' : w.k === 'snow' && w.hard < .4 ? 'snowing lightly' : w.k === 'rain' && w.hard > .8 ? 'pouring' : SAY[w.k] || 'clear'}`; };
export const brief = () => { const w = SKY.w; return `${Math.round(w.f)}° ${{ clear: 'Clear', fair: 'Fair', cloudy: 'Cloudy', overcast: 'Overcast', fog: 'Fog', drizzle: 'Drizzle', rain: 'Rain', storm: 'Storm', snow: 'Snow', ice: 'Icy' }[w.k] || 'Clear'}`; };
export const live = () => !SKY.way && !!SKY.real;
async function look() { if (document.hidden) return; const j = await net.weather(); if (!j.error && KIND[j.k] && Number.isFinite(j.f)) { SKY.real = j; if (!SKY.way) aimAt(); SKY.onReal?.(); } }
/* ---------- things that fall ---------- */
const BX = [26, 15, 26], HOUSE = [[-18.5, -12.9, 15.6, 14.1, 5.2], [-19.0, .7, 7.8, 13.3, 8.2], [-18.5, -6.3, 7.4, 1, 4.2]]; let rain, snow, drops;
const roofed = `float under(vec3 p){float k=0.; ${HOUSE.map(b => `k=max(k,step(${b[0].toFixed(1)},p.x)*step(p.x,${b[2].toFixed(1)})*step(${b[1].toFixed(1)},p.z)*step(p.z,${b[3].toFixed(1)})*step(p.y,${b[4].toFixed(1)}));`).join(' ')} return k;}`;
function fall(n, geo, vert, frag, uni) { const g = new THREE.InstancedBufferGeometry(); g.index = geo.index; g.setAttribute('position', geo.attributes.position); const a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = R(); g.setAttribute('a', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = 0; const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime: U.uTime, uSky: U.uSky, uSunC: U.uSunC, uV: { value: new THREE.Vector3() }, uP: { value: new THREE.Vector3() }, uK: { value: 1 }, ...uni }, vertexShader: `attribute vec4 a; uniform float uTime,uK; uniform vec3 uV,uP; varying vec2 u; varying float f; ${roofed}\n${vert}`, fragmentShader: `uniform vec3 uSky,uSunC; varying vec2 u; varying float f;\n${frag}` })); m.frustumCulled = false; m.renderOrder = 8; m.visible = false; m.userData.max = n; scene.add(m); return m; }
function build() {
  const n = [340, 620, 900][Q.tier], q = new THREE.PlaneGeometry(1, 1), B = `vec3(${BX.map(x => x.toFixed(1)).join(',')})`;
  rain = fall(n, q, `void main(){ u=position.xy; vec3 v=uV*(.85+.3*a.w), p=mod(a.xyz*${B}+v*uTime-cameraPosition,${B})-${B}*.5+cameraPosition; vec3 d=normalize(v), s=normalize(cross(d,cameraPosition-p)); f=(1.-under(p))*step(-.6,p.y)*smoothstep(1.8,4.6,distance(p,cameraPosition)); vec3 w=p+d*position.y*(.42+.3*a.w)+s*position.x*.018; gl_Position=f>0.?projectionMatrix*viewMatrix*vec4(w,1.):vec4(2.,2.,2.,1.); }`, `void main(){ gl_FragColor=vec4(uSky*1.5+uSunC*.14+vec3(.05,.07,.12),.46*f); }`);
  snow = fall(n + (n >> 1), q, `void main(){ u=position.xy; vec3 v=uV*vec3(1.,.7+.6*a.w,1.), p=a.xyz*${B}+v*uTime; p.x+=sin(uTime*(.6+a.w)+a.x*40.)*.55; p.z+=cos(uTime*(.5+a.y)+a.z*40.)*.55; p=mod(p-cameraPosition,${B})-${B}*.5+cameraPosition; f=(1.-under(p))*step(-.6,p.y)*smoothstep(.8,2.4,distance(p,cameraPosition)); float z=.034+.034*a.w*a.w; vec4 e=viewMatrix*vec4(p,1.); e.xy+=position.xy*z; gl_Position=f>0.?projectionMatrix*e:vec4(2.,2.,2.,1.); }`, `void main(){ gl_FragColor=vec4(uSky*1.25+uSunC*.22+vec3(.10,.11,.16),.95*f); }`);
  // little crowns where it lands
  drops = fall(n >> 2, q, `void main(){ u=position.xy*2.; float t=uTime*2.4+a.w*9., c=floor(t); f=fract(t); vec2 h=fract(sin(vec2(dot(a.xy+c,vec2(12.98,78.23)),dot(a.zy+c,vec2(39.34,11.13))))*43758.5); vec3 p=vec3((h.x-.5)*22.,.02,(h.y-.5)*22.); p.xz+=uP.xz; p.y=uP.y+.03; float o=1.-under(p+vec3(0.,.4,0.)); vec3 w=p+vec3(position.x,0.,position.y)*(.10+.34*f); gl_Position=o>0.?projectionMatrix*viewMatrix*vec4(w,1.):vec4(2.,2.,2.,1.); }`, `void main(){ float r=length(u); if(r>1.||r<.62) discard; gl_FragColor=vec4(uSky*1.6+uSunC*.12,.55*(1.-f)); }`);
}
/* ---------- holidays ---------- */
const HUES = ['#ff3b3f', '#ffd23c', '#2fd06a', '#2fa8ff', '#ff72ae'];
export const holiday = d => d.m === 12 && d.d >= 1 || d.m === 1 && d.d <= 6 ? 'lights' : d.m === 10 && d.d >= 15 || d.m === 11 && d.d === 1 ? 'pumpkins' : '';
export const fires = d => d.m === 12 && d.d === 31 || d.m === 1 && d.d === 1 || d.m === 7 && d.d >= 3 && d.d <= 5;
const GLOW = Object.assign(new THREE.Color('#ffc033'), { k: 2.2 });
shape('X_pumpkin', fuse([...[0, 1, 2, 3, 4, 5].map(i => [Sph(.20, 8, 6), '#ff8a1f', [Math.cos(i * 1.047) * .13, .20, Math.sin(i * 1.047) * .13]]), [Cyl(.03, .05, .14, 6), '#4a7a2a', [0, .42, 0], [0, 0, .2]], [Cone(.05, .09, 3), GLOW, [-.10, .25, .315]], [Cone(.05, .09, 3), GLOW, [.10, .25, .315]], [new THREE.BoxGeometry(.20, .05, .03), GLOW, [0, .13, .325]]]), 'vc', 8);
let lights = null, tree = null; const PUMPS = [[-10.6, 0, 13.2, .1], [-10.1, 0, 13.7, .5], [-6.7, 0, 13.2, -.2], [-6.1, 0, 13.8, -.5], [-11.2, 0, 13.7, .3]];
function deck(meta) {
  if (lights) return; const P = [], run = (a, b, n, dip = .16) => { const k = 6; for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t) - dip * Math.sin(Math.PI * ((i % k) / k)), z = lerp(a[2], b[2], t); P.push([x, y, z]); } };
  const m = meta, X0 = m.W0 - .75, X1 = 7.75, Z = m.F0 + .82, Y2 = 8.02; run([X0, Y2, Z], [X1, Y2, Z], 66); run([X0, Y2, Z], [X0, Y2, 1.0], 30); run([X1, Y2, Z], [X1, Y2, 1.0], 30); run([X1, 4.95, 14.1], [18.9, 4.95, 14.1], 30); run([18.95, 4.95, 14.1], [18.95, 4.95, -5.5], 48);
  // a tree on the lawn by the door, taller than the porch
  const tx = -1.6, tz = 22.65, TIER = [0, 1, 2, 3].map(i => [1.35 + i * 1.02, 1.75 - i * .40, 1.75 - i * .16]); TIER.forEach(([y, r, h], i) => { for (let k = 0, n = 20 - i * 4; k < n; k++) { const u = .06 + .46 * ((k * .618) % 1), a = k * 2.399 + i; P.push([tx + Math.cos(a) * (r * (1 - u) + .03), y - h / 2 + u * h, tz + Math.sin(a) * (r * (1 - u) + .03), 1.35]); } });
  const g = new THREE.SphereGeometry(.062, 6, 5), c = new THREE.Color(), M = new THREE.Matrix4(); lights = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, k: { value: 1 } }, vertexShader: 'varying vec3 c; uniform float uTime; void main(){ vec3 o=instanceMatrix[3].xyz; float w=fract(o.x*3.7+o.z*5.1+o.y*2.3); c=instanceColor*(.75+.65*step(.35,fract(uTime*.45+w))); gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 c; uniform float k; void main(){ gl_FragColor=vec4(c*k,1.); }' }), P.length);
  P.forEach((p, i) => { const s = p[3] || 1; lights.setMatrixAt(i, M.makeScale(s, s, s).setPosition(p[0], p[1], p[2])); lights.setColorAt(i, c.set(HUES[i % 5])); }); lights.frustumCulled = false; scene.add(lights);
  const L = [[Cyl(.16, .20, .8, 8), '#8a5230', [0, .4, 0]], ...TIER.map(([y, r, h], i) => [Cone(r, h, 12), i % 2 ? '#1f8a4a' : '#25994f', [0, y, 0]]), [new THREE.OctahedronGeometry(.26), Object.assign(new THREE.Color('#ffe04a'), { k: 1.6 }), [0, 5.42, 0]], ...[['#ff3b3f', .5, .9, .2], ['#2fa8ff', -.6, 1.0, .8], ['#ffb81f', .1, .8, 1.5]].map(([c_, x, h, z]) => [new THREE.BoxGeometry(.55, .42, .5), c_, [x * 1.7, .21, 1.35 + z * .25], [0, x, 0]])];
  tree = new THREE.Mesh(fuse(L), toon({ color: '#ffffff', vertexColors: true }, { mode: 'sk', rim: .3 })); tree.position.set(tx, 0, tz); tree.castShadow = tree.receiveShadow = true; scene.add(tree);
}
/* ---------- umbrellas ---------- */
const uM = new THREE.Matrix4(), uQ = new THREE.Quaternion(), uE = new THREE.Euler(), uS = new THREE.Vector3(), uP = new THREE.Vector3();
export const roof = (x, z, y = .5) => HOUSE.some(b => x > b[0] && x < b[2] && z > b[1] && z < b[3] && y < b[4]);
const out = p => SKY.rain >= .25 && p.sit < .4 && p.pos.y < 1.5 && !p.hold && !p.held && p.golf === undefined && !(p.dance > 0) && !roof(p.pos.x, p.pos.z);
/** guests caught out in the rain put an umbrella up: the arm first, then the umbrella in the hand */
crowd.under = p => { if (!out(p)) return; p.g[11] = -.12; p.g[12] = .40; p.g[13] = .20; };
crowd.over = p => { if (!out(p)) return; const S = p.size; uM.compose(uP.set(p.handR.x, p.handR.y + .52 * S, p.handR.z), uQ.setFromEuler(uE.set(.05, p.yaw, .03)), uS.setScalar(S)); put('brolly', uM); };
/* ---------- each frame ---------- */
let meta_ = null, light = null, app_ = null, ck = 0, fw = 0, first = 1;
export function initWeather(meta, app, applyHour) { meta_ = meta; app_ = app; relight = applyHour; build(); aimAt(); look(); setInterval(look, 12 * 60e3); document.addEventListener('visibilitychange', () => { if (!document.hidden) look(); }); if (holiday(day0) === 'lights') deck(meta); snap(); }
/** straight to it, with no fading */
export function snap() { if (!want) return; const w = want; SKY.rain = w.rain; SKY.snow = w.snow; SKY.lying = w.lying; SKY.wet = w.wet; SKY.wind = w.wind; WX.cloud = w.cloud; WX.dark = w.dark; WX.fog = w.fog; U.uLeaf.value.set(aut, win); shown.cloud = -1; settle(); }
function settle() { const bare = app_?.mode === 'show'; U.uSnow.value = bare ? 0 : SKY.lying; U.uWet.value = bare ? 0 : SKY.wet; U.uWind.value = SKY.wind; const c = WX.cloud, g = 1 - .20 * Math.max(0, c - .6) / .4 - .34 * WX.dark; SITE.gloom.value.setRGB(g, g, g + .03 * c); if (SITE.clouds) SITE.clouds.count = Math.round(clamp(.22 + c * 1.1, .2, 1) * (WX.fog > .5 ? 0 : 1) * SITE.clouds.instanceMatrix.count); if (SITE.flowers) for (const f of SITE.flowers) f.visible = U.uLeaf.value.y < .5; const w = SITE.water?.material.uniforms; if (w) { w.uWx.value.set(c, WX.fog, clamp((30 - SKY.w.f) / 14, 0, 1) * (bare ? 0 : 1)); w.uFgc.value.copy(scene.fog.color); w.uFgd.value.set(scene.fog.near, scene.fog.far); } }
export function tickWeather(dt, t, cam) {
  if (!want) return; const k = 1 - Math.exp(-dt * .9), mv = (a, b, r = k) => Math.abs(b - a) < .002 ? b : a + (b - a) * r; for (const n of ['rain', 'snow', 'lying', 'wet', 'wind']) SKY[n] = mv(SKY[n], want[n], n === 'lying' || n === 'wet' ? k * .55 : k); for (const n of ['cloud', 'dark', 'fog']) WX[n] = mv(WX[n], want[n]); const lf = U.uLeaf.value; lf.x = mv(lf.x, aut); lf.y = mv(lf.y, win); settle();
  // the clock and the sun
  if (SKY.now && app_.mode === 'play') { if ((ck -= dt) < 0) { ck = 20; const d = waukee(); sunDay(d.y, d.off); app_.auto = false; app_.hour = d.h; } } else if (light) { sunDay(); }
  if (!!SKY.now !== !!light) { light = SKY.now; ck = 0; shown.cloud = -1; if (!light) sunDay(); }
  // lightning, a long way off and never in quick flashes
  if (want.rain > 1 || SKY.w.k === 'storm') { if ((bolt -= dt) < 0) { bolt = 8 + R() * 12; flash = still ? 0 : .5; boom = .5 + R() * 2.2; } } if (flash > 0) flash = Math.max(0, flash - dt * 1.1); if (boom > 0 && (boom -= dt) <= 0) outside.thunder(roof(cam.position.x, cam.position.z, cam.position.y) ? .45 : 1); WX.flash = flash * .5;
  if (Math.abs(WX.cloud - shown.cloud) > .004 || Math.abs(WX.dark - shown.dark) > .004 || Math.abs(WX.fog - shown.fog) > .004 || flash > 0 || shown.flash) { shown = { cloud: WX.cloud, dark: WX.dark, fog: WX.fog, flash: flash > 0 }; relight(); }
  // rain and snow
  const a = (SKY.from + 180) * Math.PI / 180, w = SKY.wind, vx = Math.cos(a) * w, vz = Math.sin(a) * w, up = cam.position.y > 45 || app_.mode === 'show', few = (m, v) => { const n = up ? 0 : Math.round(clamp(v, 0, 1) * m.userData.max); m.geometry.instanceCount = n; m.visible = n > 0; };
  few(rain, SKY.rain); few(snow, SKY.snow); few(drops, SKY.rain); rain.material.uniforms.uV.value.set(vx * 1.6, -14, vz * 1.6); snow.material.uniforms.uV.value.set(vx * .7, -1.25, vz * .7); { const p = drops.material.uniforms.uP.value; p.copy(cam.position); p.y = 0; if (G.on) p.copy(G.p).setY(Math.max(-.5, G.p.y > 3 ? 4.29 : 0)); }
  const ins = roof(cam.position.x, cam.position.z, cam.position.y); SKY.cover += ((ins ? 1 : 0) - SKY.cover) * Math.min(1, dt * 4); outside.mix(SKY.rain * (1 - .72 * SKY.cover), clamp((w - .8) / 2, 0, 1) * (1 - .8 * SKY.cover) + SKY.snow * .12);
  if (SKY.lying > .4 && G.on && G.ground && G.st === 'free' && G.p.y < .4 && !roof(G.p.x, G.p.z) && Math.hypot(G.v.x, G.v.z) > 2.5 && R() < dt * 16) burst({ at: uP.set(G.p.x, G.p.y + .06, G.p.z), w: .3, n: 1, s: 'cube', c: '#eef4ff', v: .8, up: 1.4, g: 7, size: .06, life: .45 });
  // the season's trimmings
  if (lights) { const on = holiday(day0) === 'lights'; lights.visible = on; lights.material.uniforms.k.value = .55 + 1.9 * Math.max(T.night, .5 * WX.dark); tree.visible = on; } if (holiday(day0) === 'pumpkins') for (const p of PUMPS) { uM.makeRotationY(p[3]).setPosition(p[0], p[1], p[2]); put('X_pumpkin', uM); }
  if (T.night > .6 && fires(day0) && (fw -= dt) < 0) { fw = .5 + R() * 2.2; firework(-30 + R() * 60, 22 + R() * 16, -70 + R() * 30); }
}
