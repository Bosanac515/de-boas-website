// The first two minutes: look, walk, jump, talk, eat, and where to go next. You can skip it, and you can have it again.
import { G, CAM, IN, hear, SPOT, goTo } from './play.js';
import { crowd, live } from './people.js';
import { byName } from './cast.js';
import { P, save, gain } from './level.js';
import { FOOD } from './food.js';
import { sfx } from './audio.js';
const $ = s => document.querySelector(s), touch = matchMedia('(pointer:coarse)').matches, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)); let on = 0, i = 0, a = 0, lastYaw = 0, base = null, hit_ = {}, wait = 0;
const who = n => { const c = byName(n), q = c && live(c); return q ? { p: [q.pos.x, q.pos.y, q.pos.z], n, who: 1 } : null; };
const STEPS = [
  { t: 'Look around', d: touch ? 'Drag anywhere on the screen.' : 'Move the mouse.', ok: () => a > 1.6 }, { t: 'Walk to the front door', d: touch ? 'Use the stick. Push it all the way to run.' : 'W, A, S and D. Hold Shift to run.', at: () => ({ p: [-8.6, 0, 17.5], n: 'Front door' }), ok: () => Math.hypot(G.p.x + 8.6, G.p.z - 17.5) < 2.6 || G.p.z < 15 },
  { t: 'Jump, then jump again', d: touch ? 'Tap Jump twice.' : 'Space, twice. The second one spins.', ok: () => hit_.spin }, { t: 'Say hello to Inês', d: touch ? 'Walk up and tap Talk.' : 'Walk up to her and press E.', at: () => who('Inês'), ok: () => hit_.talk && G.st !== 'talk' },
  { t: 'Eat something', d: 'The malagueta pepper by the front door will do. It does something to you.', at: () => ({ p: FOOD.pimenta.at, n: FOOD.pimenta.n }), ok: () => hit_.eat && G.st !== 'eat' }, { t: 'Look from above', d: touch ? 'Tap Fly. Tap it again to come back.' : 'Press T to borrow a toucan. Press T again to come back.', ok: () => hit_.fly && G.st !== 'fly' } ];
export function initTutor() { hear.push((k) => { hit_[k] = 1; }); $('#tskip').onclick = () => end(1); }
export function start() { on = 1; i = 0; a = 0; hit_ = {}; lastYaw = CAM.yaw; wait = 0; show(); } const show = () => { const e = $('#tut'); e.hidden = !on; document.documentElement.classList.toggle('teach', !!on); if (!on) return; const s = STEPS[i]; $('#tut b').textContent = s.t; $('#tut span').textContent = s.d; $('#tut i').innerHTML = STEPS.map((_, k) => `<u class="${k < i ? 'on' : k === i ? 'now' : ''}"></u>`).join(''); };
function end(skip) { on = 0; P.tut = 1; save(); show(); G.ui.me?.(1); if (!skip) { gain(40, 'You know the ropes'); G.ui.say?.('That’s everything. Now get De Boas its first star.'); sfx('win'); } G.ui.track?.(); }
export const guiding = () => on ? STEPS[i].at?.() || { none: 1 } : null, teaching = () => !!on;
export function tickTutor(dt) { if (!on || !G.on) return; a += Math.abs(wrap(CAM.yaw - lastYaw)); lastYaw = CAM.yaw; if (G.sp > 0) hit_.spin = 1; if (wait > 0) { if ((wait -= dt) <= 0) { if (++i >= STEPS.length) return end(); a = 0; show(); $('#tut').classList.remove('done'); } return; } if (STEPS[i].ok()) { wait = .8; sfx('good'); $('#tut').classList.add('done'); } }
