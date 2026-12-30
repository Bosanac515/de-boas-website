// Run `node stamp.mjs` after changing anything in js/ or css/. Browsers keep files for hours; this gives each changed file a new address in index.html so everyone gets it at once.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const v = f => f + '?v=' + createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 8);
let h = readFileSync('index.html', 'utf8').replace(/((?:src|href)=")((?:\.\/)?(?:js|css)\/[\w.-]+\.(?:js|css))(?:\?v=\w+)?"/g, (_, a, f) => `${a}${v(f.replace('./', ''))}"`);
h = h.replace(/(<script type="importmap">)([\s\S]*?)(<\/script>)/, (_, a, m, z) => { const o = JSON.parse(m); for (const k in o.imports) if (k.startsWith('./js/')) delete o.imports[k]; for (const f of readdirSync('js')) if (f.endsWith('.js')) o.imports['./js/' + f] = './' + v('js/' + f); return a + JSON.stringify(o) + z; });
writeFileSync('index.html', h); console.log('stamped', (h.match(/\?v=\w+/g) || []).length, 'links');
