// Keeps the picture moving. If frames come late it draws distant people with less detail, then uses bigger pixels, and puts it all back when there's room.
import { PX } from './world.js';
import { crowd } from './people.js';
export const AUTO = { on: 1, lv: 0, lock: 0, fps: 0 };
const SLOW = 1 / 43, QUICK = 1 / 57; let sum = 0, n = 0, rest = 4, base = 0, good = 0, ups = 0, resize = null;
function set(lv) { AUTO.lv = lv; crowd.q = [1, .6, .6, .42][lv]; const a = [0, 0, 1, 2][lv]; if (a !== PX.auto) { PX.auto = a; resize?.(); } sum = n = good = 0; rest = 1; }
export function initAuto(f) { resize = f; if (/[?&]q=/.test(location.search)) AUTO.on = 0; }
export function autoOn(v) { AUTO.on = v ? 1 : 0; AUTO.lock = ups = 0; if (!v) set(0); }
/** called with the true length of every frame, in seconds */
export function tune(raw) {
  if (!AUTO.on || AUTO.lock || raw > .3) return; if (rest > 0) { rest -= raw; return; } sum += raw; n++; if (sum < 2.4 || n < 6) return; const a = sum / n; AUTO.fps = 1 / a; sum = n = 0;
  if (a > SLOW) { good = 0; if (!AUTO.lv) base = a; if (AUTO.lv < 3) return set(AUTO.lv + 1); if (a > base * .9) { set(0); AUTO.lock = 1; } /* nothing helped: the screen itself runs slowly, so keep it pretty */ return; }
  if (a < QUICK && AUTO.lv && ups < 2) { if (++good >= 5) { ups++; set(AUTO.lv - 1); } } else good = 0;
}
