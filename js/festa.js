// The big night. Three jobs, one evening, and one very grumpy man with a notebook.
import { G, tell } from './play.js';
import { crowd, live, later } from './people.js';
import { byName } from './cast.js';
import { P, chapter, save, pay, gain, title } from './level.js';
import { shiftNow, JOBS } from './jobs.js';
import { goTo } from './play.js';
import { deed, news, LIFE } from './lives.js';
import { card } from './mini.js';
import { sfx } from './audio.js';
export const ready = c => c.n === 'Inês' && P.ch === 4 && !P.fest;
const RUN = ['cook', 'bar', 'drum'], SAY = ['Sr. Valdemar’s at his table. He’s already sighed twice. Cook something.', 'He ate it. He didn’t say anything. That’s good, I think. The bar’s three deep. Go!', 'They’re all here. Every one of them. Zeca’s handing you the sticks.'];
export function begin() { let i = 0; const got = []; const step = () => { G.hold = 1; card({ title: ['Dinner first', 'Then the bar', 'Then the drums'][i], text: `Inês: “${SAY[i]}”`, keys: [], btns: [['Go', () => { G.hold = 0; G.festa = n => { got.push(n); if (++i < 3) step(); else done(); }; shiftNow(RUN[i]); }]] }); }; const done = () => { G.festa = null; const s = got.reduce((a, b) => a + b, 0); if (s < 3) { G.hold = 1; card({ title: 'Not tonight', text: 'Sr. Valdemar closed his notebook. Inês says he’ll be back tomorrow. He always is.', note: `${s} stars. You need three.`, btns: [['Another go', () => { G.hold = 0; begin(); }], ['Later', () => { G.hold = 0; }]] }); return; } G.hold = 1; sfx('win'); const v = byName('Sr. Valdemar'); if (v) deed(v, 'quest'); const h = Math.max(1, Math.round((P.st.time || 0) / 360) / 10); card({ title: 'Five stars', stars: 3, text: `“I’ve written nine hundred reviews and been surprised twice. Now it’s three times. ${s >= 8 ? 'I may have cried. It was the onions.' : 'Go. Take a coat, for the slide.'}”`, note: `Sr. Valdemar, The Waukee Weekly. It took you ${h} hours, ${P.st.shifts || 0} shifts and ${LIFE.met} people.`, btns: [['Join the party', () => { G.hold = 0; P.fest = 1; save(); news('De Boas has five stars. The whole town’s on the dance floor.'); goTo('dance'); crowd.party = 60; G.show = 26; gain(300, 'The big night'); pay(500, 'The house split the tips'); for (const p of crowd.all) if (p.who && !p.job && p.st === 'stand') p.react = 2; tell('fest'); }]] }); }; step(); }
