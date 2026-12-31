// The four races: where they start, the gates to go through, the medal times, and what's humanly possible. The score server reads this file too.
export const RACES = [
  { k: 'car', min: 17, v: 36, n: 'The Waukee Grand Prix', by: 'car', at: [10, 90], face: 0, t: [27, 34, 48], w: 5, g: [[2, 118], [3, 152], [36, 165], [82, 165], [122, 163], [135, 134], [134, 104], [112, 90], [80, 82], [44, 88], [14, 91]].map(([x, z]) => [x, 1, z]) },
  { k: 'boat', min: 18.5, v: 25, n: 'The Regatta', by: 'boat', at: [-3.6, -46.4], face: Math.PI, t: [29, 37, 54], w: 5, g: [[4, -58], [26, -60], [36, -76], [24, -92], [-6, -92], [-34, -84], [-52, -76], [-74, -66], [-74, -48], [-50, -42], [-24, -50], [-6, -58]].map(([x, z]) => [x, .6, z]) },
  { k: 'foot', min: 8.5, v: 24, n: 'The Lake Trail Dash', by: '', at: [40, -34], face: 1.2, t: [25, 31, 45], w: 3, g: [[52, -42.4], [66, -43], [80, -39.6], [94, -39.6], [105, -46.5], [110, -53], [111, -64], [111.7, -77], [107, -91], [98, -105.5], [88, -109.5]].map(([x, z]) => [x, .9, z]) },
  { k: 'sky', min: 8.5, v: 24, n: 'The Sky Rings', by: 'jet', at: [20, -17.4], face: -1.9, t: [23, 31, 48], w: 2.6, g: [[13, 4, -19], [3, 6, -25], [-9, 5, -25], [-24, 5, -12], [-25, 6, 3], [-20, 9.5, 13], [-9, 11, 9], [3, 11, 7], [11, 8.5, 3], [17, 8, -6], [20, 4, -14]] }];
/** is this a time somebody could really have driven? cs: hundredths of a second, sp: when each gate was reached, in hundredths */
export function fair(r, cs, sp) {
  if (!Number.isInteger(cs) || cs < r.min * 100 || cs > 90000 || !Array.isArray(sp) || sp.length !== r.g.length || sp[sp.length - 1] !== cs) return false;
  for (let i = 0; i < sp.length; i++) { const was = i ? sp[i - 1] : 0; if (!Number.isInteger(sp[i]) || sp[i] <= was && i || sp[i] < was) return false; if (i) { const a = r.g[i - 1], b = r.g[i], d = Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2) - r.w * 2.4; if ((sp[i] - was) / 100 * r.v < d) return false; } }
  return true;
}
