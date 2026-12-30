// What this browser remembers. A save that's missing, cut short or from another version never stops the game: whatever doesn't fit is left out.
const kind = v => Array.isArray(v) ? 'list' : v === null || v === undefined ? 'none' : typeof v === 'boolean' ? 'number' : typeof v;
export function load(key, base) { try { const v = JSON.parse(localStorage.getItem(key)); return kind(v) === kind(base) ? v : base; } catch { return base; } }
/** base, with every saved value of the right kind laid over it */
export const like = (base, v) => { const o = { ...base }; if (kind(v) === 'object') for (const k in base) if (k in v && kind(v[k]) === kind(base[k])) o[k] = kind(v[k]) === 'object' ? { ...base[k], ...v[k] } : v[k]; return o; };
