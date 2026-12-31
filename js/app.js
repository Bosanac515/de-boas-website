// Boot, tour camera, modes and the frame loop.
import { THREE, Q, U, T, WX, scene, camera, initRenderer, renderer, sizePixels, draw, PX, sceneTarget, setTime, initSunShadow, pictures, sun, lens, LENS, tidy } from './world.js';
import { LV, LIFT, S, FIN, FX, loadBuilding, tickBuilding, lampColours } from './build.js';
import { SITE, near, far, life, buildGround, buildWater, buildGreen, buildContext, buildCars, tickSite, siteTime, m2s, onDrop } from './site.js';
import { crowd, populate, tickPeople, doorNear, _f, arriveGroup, initNav, CLK } from './people.js';
import { begin, end, tickBits, lookFrom } from './draw.js';
import { prepare, thin, sunSets } from './thin.js';
import { tune, initAuto, autoOn, AUTO } from './auto.js';
import { FUN, buildFun, tickFun, firework, mesh } from './fun.js';
import { G, CAM, IN, tell, initPlay, tickPlay, drawFood, notice, goTo, stop } from './play.js';
import { initJobs, tickJobs } from './jobs.js';
import { initQuests, tickQuests } from './quests.js';
import { sfx, beat, bps, hush } from './audio.js';
import { initLevel, tickLevel } from './level.js';
import { initGear, tickGear } from './gear.js';
import { buildGolf, initGolf, tickGolf } from './golf.js';
import { stuff, initPark3, tickPark } from './park.js';
import { buildExplore, flags, initExplore, tickExplore } from './explore.js';
import { initBeasts, tickBeasts } from './beasts.js';
import { tickTutor } from './tutor.js';
import { initWeather, tickWeather } from './weather.js';
import { tickService, clear } from './service.js';
import { tickShow, remember, SHOW } from './show.js';
import { initUI, UI } from './ui.js';

const $ = s => document.querySelector(s), clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const app = { mode: 'tour', s: 0, hour: 10.1, auto: true, lift: 0, liftT: 0, look: [0, 0], ready: false, floor: 0, cover: false, meta: null };

/* ---------- tour: one stop per chapter, with the points the camera passes on the way to the next ---------- */
const STOPS = [
  { p: [-21.5, 1.75, 25.2], t: [-7.2, 3.75, 9], f: 56, h: 10.1, via: [[[-13, 1.7, 26], [-8.2, 3.0, 10]]] },
  { p: [-6.0, 1.66, 24.2], t: [-9.3, 2.25, 10], f: 46, h: 10.3, via: [[[-8.4, 1.66, 17], [-8.6, 1.9, 8]], [[-8.62, 1.64, 13.4], [-8.6, 1.65, 6]]] },
  { p: [-9.5, 1.62, 11.75], t: [-8.35, 1.52, 8.6], f: 60, h: 10.8, via: [[[-11.6, 1.64, 10.6], [-11.8, 1.4, 4]]] },
  { p: [-13.2, 1.86, 9.3], t: [-8.9, 1.05, -.6], f: 58, h: 11.2, via: [[[-11.9, 1.7, 6.5], [-10.6, 1.1, -2]], [[-10.9, 1.64, 2.6], [-11.0, 1.0, -4]]] },
  { p: [-9.7, 1.62, -.55], t: [-11.7, .98, -3.25], f: 52, h: 11.8, via: [[[-7.3, 1.62, -1.2], [-3, 1.4, -3.3]], [[-3.9, 1.62, -3.05], [2, 1.4, -3.1]], [[.5, 1.62, -3.05], [8, 1.3, -1.5]]] },
  { p: [7.7, 1.58, -2.35], t: [10.9, 1.06, .95], f: 50, h: 12.4, cut: true },
  { p: [-15.3, 5.92, 2.75], t: [-5.6, 5.12, 5.9], f: 56, h: 19.0, via: [[[-13.3, 5.95, 2.9], [-9, 5.3, -3]], [[-11, 5.95, 1.7], [-6, 5.2, -10]]] },
  { p: [-12.4, 6.05, .15], t: [-5.6, 4.75, -11], f: 58, h: 20.35, via: [[[-22, 14, -10], [-4, 4, -4]]] },
  { p: [-26, 30, 37], t: [-.5, 5.4, .5], f: 38, h: 15.6, lift: 1, via: [[[-80, 60, 70], [10, 0, 0]]] },
  { p: [-185, 150, 190], t: [70, 0, 40], f: 38, h: 10.4 }];
if (innerWidth < innerHeight) [[0, [-17, 1.7, 32], [-8.4, 3.6, 10], 42], [1, [-7.4, 1.66, 26], [-8.7, 2.4, 10], 40], [8, [-40, 46, 58], [-1, 4, 0], 36], [9, [-250, 240, 130], [36, 0, 6], 38]].forEach(([i, p, t, f]) => Object.assign(STOPS[i], { p, t, f })); // phones held upright
export const N_STOPS = STOPS.length;
const v = a => new THREE.Vector3(...a), segs = STOPS.map((k, i) => { const n = STOPS[i + 1]; if (!n || k.cut) return null; const P = [k.p, ...(k.via || []).map(q => q[0]), n.p].map(v), T_ = [k.t, ...(k.via || []).map(q => q[1]), n.t].map(v); return [new THREE.CatmullRomCurve3(P, false, 'centripetal'), new THREE.CatmullRomCurve3(T_, false, 'centripetal')]; });
const cP = new THREE.Vector3(), cT = new THREE.Vector3(), gP = v(STOPS[0].p), gT = v(STOPS[0].t); let gF = 40, vF = 40;
const ease = u => u * u * u * (u * (u * 6 - 15) + 10);
let fade = 0; const FILM = 6.6; // seconds per stop: about a minute in all
function tourAt(s) {
  const i = clamp(Math.floor(s), 0, STOPS.length - 1), a = STOPS[i], b = STOPS[i + 1]; let u = clamp((s - i - .30) / .70, 0, 1); fade = 0;
  if (!b || u <= 0) { cP.set(...a.p); cT.set(...a.t); gF = a.f; app.liftT = a.lift || 0; return [a.h, i]; }
  if (a.cut || calm) { const q = Math.abs(u - .5) * 2; fade = 1 - clamp((q - .15) / .5, 0, 1); const k = u < .5 ? a : b, d = u < .5 ? u * .9 : (u - 1) * .9; cP.set(...k.p); cT.set(...k.t); const dir = cT.clone().sub(cP).normalize(); cP.addScaledVector(dir, d); gF = k.f; app.liftT = k.lift || 0; return [k.h, u < .5 ? i : i + 1]; }
  const e = ease(u); segs[i][0].getPoint(e, cP); segs[i][1].getPoint(e, cT); gF = lerp(a.f, b.f, e); app.liftT = lerp(a.lift || 0, b.lift || 0, clamp((e - .55) / .45, 0, 1)); if (a.lift) app.liftT = 1 - clamp(e / .5, 0, 1); return [lerp(a.h, b.h, e), u < .5 ? i : i + 1];
}
/* ---------- plan and seat views ---------- */
const PLAN = { 1: { p: [-10.6, 34, 1.2], t: [-10.6, 0, 1.0] }, 2: { p: [-10.6, 34, 3.6], t: [-10.6, 0, 3.4] } }; const SEAT = { yaw: 0, pitch: 0, p: v([0, 0, 0]) };
export function sitAt(id) {
  const tb = app.meta.tables.find(t => t.id === id), L = app.meta.seats.filter(s => s[0] === id); // the seat with the best view: across the table, facing the room or the water
  const want = tb.zone === 'Upper deck' || tb.zone === 'Lakeside patio' ? [.35, -1] : tb.zone === 'Upstairs bar' && id !== 'BAR' ? [.2, -1] : [(-7 - tb.x), (1 - tb.z)]; const wl = Math.hypot(...want) || 1; const s = L.map(q => [q, (-Math.sin(q[3]) * want[0] - Math.cos(q[3]) * want[1]) / wl]).sort((a, b) => b[1] - a[1])[0][0];
  const y = (s[4] === 2 ? app.meta.H2 : 0) + (s[5] === 'stool' ? 1.45 : 1.2); SEAT.p.set(s[1], y, s[2]); SEAT.yaw = s[3] + Math.PI; SEAT.y0 = SEAT.yaw; SEAT.pitch = -.16; app.mode = 'seat'; app.table = tb; crowd.target = id; crowd.keep = id; clear(); crowd.view = s; clearTable(id); app.snap = 1; UI.onMode();
}
function clearTable(id) { for (const p of crowd.all) if (p.seatAt && p.seatAt[0] === id && p.st !== 'walk') p.hidden = 1; }
export function setMode(m) { if (app.mode === 'show' && m !== 'show') UI.shown?.(); app.mode = m; app.look = [0, 0]; if (m !== 'seat') { crowd.target = null; crowd.keep = null; crowd.view = null; clear(); for (const p of crowd.all) p.hidden = 0; } const was = G.on; G.on = m === 'play'; if (m !== 'show' && m !== 'tour' && m !== 'film') app.floorCut = 0; if (!G.on) { if (was) stop(); U.uCut.value.w = 0; IN.keys = {}; crowd.me = null; } document.documentElement.classList.toggle('lock', m !== 'tour'); app.snap = 1; UI.onMode(); }
/* ---------- frame ---------- */
let last = 0, vh = 1, vw = 1, hourNow = 10.1, dirty = true; const lid = {};
function size() { vw = innerWidth; vh = innerHeight; sizePixels($('#gl'), vw, vh); camera.aspect = vw / vh; if (app.ready) paint(); } // a resize is drawn at once, so the picture is never blank
function updateShadow() { // always cast from the closed-up building, whatever is lifted or hidden
  if (!renderer.shadowMap.needsUpdate) return;
  const st = Object.values(LV).map(g => [g, g.visible, g.position.y]); for (const [g] of st) { g.visible = true; g.position.y = 0; g.updateMatrixWorld(true); } sunSets(); renderer.setRenderTarget(shRT); renderer.render(scene, shCam); renderer.setRenderTarget(null); renderer.shadowMap.needsUpdate = false; for (const [g, a, b] of st) { g.visible = a; g.position.y = b; g.updateMatrixWorld(true); }
}
const inHouse = () => { const p = camera.position, m = app.meta; return p.z < m.F0 && p.z > m.N1 && p.x > m.W0 && p.x < m.E0 && p.y < 7.5; };
const shRT = new THREE.WebGLRenderTarget(1, 1), shCam = new THREE.PerspectiveCamera(1, 1, .1, .2); shCam.layers.enable(1); shCam.position.set(0, 900, 0); shCam.lookAt(0, 1000, 0);
// small things are skipped when they'd be specks, and floors you can't see are skipped altogether
const SMALL = [], UP = []; const TINY = new Set(); function smalls() { for (const k of ['setting', 'board', 'bottle', 'food_plate', 'downlight', 'chair_wood', 'table4', 'table6', 'stool', 'pendant', 'bench', 'market', 'skewer', 'skewer2']) for (const m of S.inst[k] || []) { if (/setting|board|bottle|food|downlight|skewer/.test(k)) SMALL.push(m), TINY.add(m); if (m.parent === LV.L2) UP.push(m); } }
function cull() { const p = camera.position, away = Math.hypot(p.x, p.y - 3, p.z) > 32, low = inHouse() && p.y < 3.6 && !(p.x < -11 && p.z > 5) && !G.on; for (const o of SMALL) { const b = o.boundingSphere || (o.computeBoundingSphere(), o.boundingSphere); o.visible = !away && (!G.on || p.distanceTo(b.center) - b.radius < 9); } for (const o of UP) o.visible = !low && !(away && TINY.has(o)) && !o.userData.off; thin(camera, G.on, PX.h); }
export function applyHour(h, force) { hourNow = h; setTime(h, force); lampColours(); siteTime(); LENS.bloom = .55 + .45 * T.night; document.documentElement.style.setProperty('--night', T.night.toFixed(2)); }
/** lids: floors above you spring off, and spring back when you leave */
function lids(dt) {
  const lv = G.on ? G.level : 0, want = { C1: lv === 1, L2: lv === 1, R1: lv === 1, R2: lv > 0 }; for (const k in want) { const o = lid[k] ||= { y: 0, v: 0 }, t = want[k] ? 1 : 0; o.y += (t - o.y) * Math.min(1, dt * (t ? 9 : 12)); if (Math.abs(t - o.y) < .01) o.y = t; if (app.mode !== 'play') o.y = 0; }
  crowd.level = G.on ? lv : 0;
}
document.addEventListener('visibilitychange', () => { hush(document.hidden); if (document.hidden) { IN.keys = {}; IN.hold = false; } });
/** laptops drop the graphics when they sleep or switch chips: say so, then come back where you were */
function mind(cv) {
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); app.ready = false; document.exitPointerLock?.(); document.documentElement.classList.remove('ready'); $('#load b').textContent = 'Lost the picture. Bringing it back'; $('#load span').textContent = 'Your progress is saved.'; setTimeout(() => { $('#load b').textContent = 'Refresh the page to carry on.'; }, 5000); });
  cv.addEventListener('webglcontextrestored', () => location.reload());
}
let ema = .016, bad = 0;
export function frame(now) {
  requestAnimationFrame(frame); if (!app.ready || app.shot || document.hidden || app.cover && !G.on) { last = now; return; }
  tune((now - last) / 1000); const raw = Math.min(.1, (now - last) / 1000); last = now; ema += (raw - ema) * (Math.abs(raw - ema) > .012 ? .5 : .15); try { step(Math.min(.05, ema)); } catch (e) { if (bad++ < 5) console.error(e); } // steady steps: one late frame doesn't jerk the camera
}
const paint = () => { updateShadow(); renderer.info.reset(); draw(); };
export function step(dt) {
  U.uTime.value += dt; const t = U.uTime.value; { const b = beat(); if (b === null) { CLK.b += dt * bps(); CLK.o = undefined; } else { CLK.o ??= Math.ceil(CLK.b - b); const w = b + CLK.o; CLK.b = Math.abs(w - CLK.b) > 1 ? w : Math.max(CLK.b, w); } } let hourT = app.hour; const touring = app.mode === 'tour' || app.mode === 'film', play = app.mode === 'play';
  if (app.mode === 'film') { app.film += dt; app.s = Math.min(STOPS.length - 1, app.film / FILM); if (app.film > FILM * (STOPS.length - 1) + 4.5) { app.film = 0; UI.filmEnd(); } }
  begin();
  if (touring) { const [h] = tourAt(app.s); if (app.auto) hourT = h; if (app.section) { cP.set(...app.section.p); cT.set(...app.section.t); gF = app.section.f; app.liftT = 0; fade = 0; if (app.auto && app.section.h) hourT = app.section.h; } }
  else if (app.mode === 'show') { gF = tickShow(dt, cP, cT); fade = 0; if (app.auto) hourT = 11; }
  else if (play) { UI.pad(dt); tickPlay(dt, t); tickJobs(dt, t); cP.copy(CAM.p); cT.copy(CAM.t); gF = vF = CAM.fov; app.liftT = 0; fade = 0; if (app.auto) hourT = 11.3; if (G.st === 'fly') scene.fog.far = 1200; } else if (app.mode === 'seat') { cP.copy(SEAT.p); cT.set(cP.x + Math.sin(SEAT.yaw) * Math.cos(SEAT.pitch), cP.y + Math.sin(SEAT.pitch), cP.z + Math.cos(SEAT.yaw) * Math.cos(SEAT.pitch)); gF = vw < vh ? 72 : 60; app.liftT = 0; fade = 0; }
  if (app.auto) app.hour = hourT; else hourT = app.hour; if (Math.abs(hourT - hourNow) > .001) { const d = hourT - hourNow; applyHour(Math.abs(d) < .012 ? hourT : hourNow + d * Math.min(1, dt * 4.5)); }
  const k = app.snap || play ? 1 : 1 - Math.exp(-dt * (app.section ? 2.6 : 7)); gP.lerp(cP, k); gT.lerp(cT, k); vF += (gF - vF) * (app.snap ? 1 : 1 - Math.exp(-dt * 7)); const por = vw / vh; camera.position.copy(gP); camera.up.set(0, 1, 0); if (app.section?.top && touring || app.mode === 'show' && app.floorCut) camera.up.set(0, 0, -1); camera.lookAt(gT); if (touring && !app.section?.top) { camera.rotateY(-app.look[0] * .05); camera.rotateX(-app.look[1] * .03); }
  camera.fov = por < 1 && touring ? 2 * Math.atan(Math.tan(vF * Math.PI / 360) * lerp(1, Math.min(1.75, 1.15 / por), .9)) * 180 / Math.PI : vF; const pan = UI.pan(por); if (pan[0] || pan[1]) camera.setViewOffset(vw, vh, -pan[0] * vw, -pan[1] * vh, vw, vh); else camera.clearViewOffset(); camera.near = play && CAM.near || clamp(camera.position.y * .02, .12, play ? 1 : 3); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); lookFrom(camera); camera.getWorldDirection(_f); { const hi = camera.position.y > 40, c = 1 - WX.fog * (play || app.mode === 'seat' ? 1 : .5); scene.fog.near = (hi ? 260 : 90) * c * c * c; scene.fog.far = (hi ? 1500 : 900) * Math.pow(c, 2.6) + (WX.fog > 0 ? 75 : 0); }
  app.lift += (app.liftT - app.lift) * (app.snap ? 1 : Math.min(1, dt * 7)); if (app.lift < .002) app.lift = 0; app.snap = 0; const L = app.lift; lids(dt); for (const [g, d, u] of [['C1', 5.2, 9], ['L2', 5.2, 9], ['R1', 5.6, 9], ['R2', 12.5, 9]]) { const o = lid[g]; LV[g].position.y = L * d + (o ? o.y * o.y * u : 0); LIFT[g].value = LV[g].position.y; LV[g].visible = !(o && o.y >= 1); } if (G.st === 'lift' && G.lift.ph === 2) for (const g in LV) LV[g].visible = false; else LV.L1.visible = true; if (near.children.length) FX.lidded = lid.R1?.y > .5;
  const pl = touring && app.section?.floor || app.mode === 'show' && app.floorCut; if (pl) { LV.R2.visible = LV.R1.visible = false; LV.L2.visible = LV.C1.visible = pl !== 1; } crowd.xray = !!pl || L > .01 || play;
  tickPeople(dt, t, camera, play ? notice : null); tickSite(dt, camera); if (!FUN.hide) { tickFun(dt, t, camera, play ? G.p : null); tickGolf(dt, t); tickPark(dt, t); tickExplore(dt, t); tickBeasts(dt, t); tickGear(dt, t); } tickWeather(dt, t, camera); tickService(dt, play && G.st === 'free' ? Math.hypot(G.v.x, G.v.z) : 0); if (play) { tickLevel(dt); tickTutor(dt); } if (play) { drawFood(t, camera, G.level); tickQuests(dt, t, camera); } tickBits(dt, camera); end(); tickBuilding(dt, doorNear.v || doorNear.me && play || touring && app.s > 1.2 && app.s < 2.05); cull();
  paint(); $('#fade').style.opacity = fade.toFixed(3); UI.tick(dt);
}
/* ---------- boot: everything the first picture needs, then nothing changes under you ---------- */
const mark = n => performance.mark(n), tick = () => new Promise(r => setTimeout(r, 0));
export async function boot() {
  const cv = $('#gl'); mind(cv); try { initRenderer(cv); if (!renderer.capabilities.isWebGL2 || !window.DecompressionStream) throw 0; } catch { document.documentElement.classList.add('nogl'); $('#load b').textContent = 'This browser can’t show the 3D restaurant. The menu, drawings and details below still work.'; return; }
  const bar = p => { $('#load i').style.width = p + '%'; $('#load span').textContent = Math.round(p) + '%'; }; let got = 0;
  const meta = await loadBuilding(n => bar(Math.min(70, (got += n) / 488604 * 70))); app.meta = meta; mark('data');
  initSunShadow(); buildGround(meta); buildWater(); buildContext(); buildGreen(meta); remember(() => { buildFun(meta); buildGolf(mesh); stuff(mesh); buildExplore(mesh); flags(mesh); }); buildCars(); initNav(meta); populate(meta); initPlay(meta); initJobs(meta); initQuests(meta); initLevel(); initGear(); initGolf(); initPark3(meta); initExplore(); initBeasts(); initWeather(meta, app, () => applyHour(hourNow)); smalls(); prepare(scene); tidy(scene); mark('built');
  vw = innerWidth; vh = innerHeight; sizePixels(cv, vw, vh); camera.aspect = vw / vh; addEventListener('resize', size); applyHour(10.1, true); app.snap = 1; tourAt(app.s); gP.copy(cP); gT.copy(cT); bar(80);
  renderer.setRenderTarget(sceneTarget()); const cmp = renderer.compileAsync(scene, camera); renderer.setRenderTarget(null); await Promise.all([pictures(), Promise.race([cmp, new Promise(r => setTimeout(r, 6000))])]); mark('compiled'); bar(95); await tick();
  onDrop.f = c => arriveGroup(1.2, [-7, 31]); FUN.onGoal = () => { tell('goal'); sfx('goal'); UI.say('Gol!'); for (let i = 0; i < 4; i++) setTimeout(() => firework(FUN.ball.p.x + (Math.random() - .5) * 9, 7 + Math.random() * 4, FUN.ball.p.z + (Math.random() - .5) * 6), i * 260); crowd.party = Math.max(crowd.party, 3); };
  crowd.onServe = m => UI.serve(m); app.ready = true; for (let i = 0; i < 3; i++) step(.016); await tick(); step(.016); bar(100); document.documentElement.classList.add('ready'); mark('ready'); last = performance.now(); requestAnimationFrame(frame); app.full = true; await tick(); UI.icons(renderer);
}
initUI(app, { setMode, sitAt, SEAT, camera, applyHour, PX, AUTO, autoOn, resize: () => { PX.w = 0; size(); } }); initAuto(() => { PX.w = 0; size(); });
boot().catch(e => { console.error(e); $('#load b').textContent = 'The 3D restaurant didn’t load. Refresh to try again.'; });
window.__db = { app, step, camera, scene, setMode, sitAt, crowd, applyHour, get r() { return renderer; }, T, Q, LV, SITE, FUN, G, CAM, IN, goTo, U, v, sim(n) { for (let i = 0; i < n * 20; i++) { U.uTime.value += .05; begin(); tickPeople(.05, U.uTime.value, camera); tickSite(.05, camera); } }, set(p, t, f) { app.section = { p, t, f }; app.snap = 1; } };
