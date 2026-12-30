// Works out which building a photo shows, and which wall, from whatever we have: what the sender typed, the signs in the picture,
// and where the phone was and which way it pointed. Plain arithmetic, no network, so tests can check every step.
import SPOTS from './spots.json'; // made by npm run build: [map ID, name, x1, y1, x2, y2, ...] in metres

const LAT = 36.1525, LON = -95.9905, KY = 110944, KX = 89887; // where 0,0 is, and metres in a degree here. Checked against four towers: within 5 cm
const GRID = .409, SIDES = ['east', 'north', 'west', 'south'];
export const toMap = (lat, lon) => [(lon - LON) * KX, (lat - LAT) * KY];
const toEarth = (x, y) => [+(LAT + y / KY).toFixed(6), +(LON + x / KX).toFixed(6)];

const B = SPOTS.map(([id, name, ...f]) => {
  const p = []; for (let i = 0; i < f.length; i += 2) p.push([f[i], f[i + 1]]);
  let a = 0; p.forEach((q, i) => { const r = p[(i + 1) % p.length]; a += q[0] * r[1] - r[0] * q[1]; }); if (a < 0) p.reverse(); // corners run counterclockwise, so walls face right of the way they run
  return { id, name, p, c: [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length], key: words(name) };
});
const BY = new Map(B.map(b => [b.id, b]));

function words(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f'\u2019.]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter(w => w && w !== 'the' && w !== 'of' && w !== 'and'); }
const COMMON = new Set('building tower center centre parking garage tulsa oklahoma downtown company co inc llc street st avenue ave office offices plaza hotel church bar grill cafe restaurant shop store bank'.split(' '));
const pairs = w => w.length < 2 ? [w] : Array.from({ length: w.length - 1 }, (_, i) => w.slice(i, i + 2));
function alike(a, b) { if (a === b) return 1; if (a.length < 3 || b.length < 3) return 0; const x = pairs(a), y = pairs(b), n = x.length + y.length; let k = 0; for (const p of x) { const i = y.indexOf(p); if (i >= 0) { k++; y.splice(i, 1); } } return 2 * k / n; }
// how well some words match a name: every word of the name should be there, and everyday words like "building" count for little
export function match(said, key) {
  if (!key.length || !said.length) return 0; let got = 0, all = 0;
  for (const w of key) { const v = COMMON.has(w) ? .2 : 1; all += v; let best = 0; for (const s of said) best = Math.max(best, s === w ? 1 : COMMON.has(s) || COMMON.has(w) ? 0 : alike(s, w)); got += v * (best > .72 ? best : 0); }
  const squashed = alike(said.join(''), key.join('')); return Math.max(got / all * (key.every(w => COMMON.has(w)) ? .5 : 1), squashed > .7 ? squashed : 0);
}

const near = (b, q) => { // metres from a point to the closest wall
  let d = 1e9; b.p.forEach((a, i) => { const c = b.p[(i + 1) % b.p.length], x = c[0] - a[0], y = c[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * x + (q[1] - a[1]) * y) / (x * x + y * y || 1))); d = Math.min(d, Math.hypot(a[0] + x * t - q[0], a[1] + y * t - q[1])); }); return d;
};
const hit = (b, q, v) => { // metres along a line of sight to the building, or nothing
  let d = Infinity; b.p.forEach((a, i) => { const c = b.p[(i + 1) % b.p.length], x = c[0] - a[0], y = c[1] - a[1], k = v[0] * y - v[1] * x; if (Math.abs(k) < 1e-9) return; const s = ((a[0] - q[0]) * y - (a[1] - q[1]) * x) / k, t = ((a[0] - q[0]) * v[1] - (a[1] - q[1]) * v[0]) / k; if (s > 0 && t >= 0 && t <= 1) d = Math.min(d, s); }); return d;
};
const walls = b => b.p.map((a, i) => { const c = b.p[(i + 1) % b.p.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1e-6; return { a, c, l, n: [(c[1] - a[1]) / l, -(c[0] - a[0]) / l], m: [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2] }; });
const sideOf = n => SIDES[((Math.round((Math.atan2(n[1], n[0]) - GRID) / (Math.PI / 2)) % 4) + 4) % 4];
// the biggest wall that faces a direction
const facing = (b, n) => walls(b).map(w => ({ w, s: (w.n[0] * n[0] + w.n[1] * n[1]) * Math.min(w.l, 30) })).sort((p, q) => q.s - p.s)[0].w;

export function locate({ where = '', osm = '', signs = [], numbers = [], at = null, dir = null }) {
  const typed = words(where), read = signs.map(s => ({ ...s, k: words(s.text) })).filter(s => s.k.length), v = dir === null ? null : [Math.sin(dir * Math.PI / 180), Math.cos(dir * Math.PI / 180)];
  const seen = at && v ? B.map(b => [b, hit(b, at, v)]).filter(q => q[1] < 150).sort((p, q) => p[1] - q[1])[0]?.[0] : null;
  const list = B.map(b => {
    const why = []; let s = 0; const t = match(typed, b.key), r = read.map(q => ({ q, m: match(q.k, b.key) })).sort((p, q) => q.m - p.m)[0];
    if (osm && String(b.id) === String(osm)) { s += 3; why.push('picked on the front page'); }
    if (t > .6) { s += 3 * t; why.push(`they called it "${where}"`); }
    if (r && r.m > .6) { s += 2.6 * r.m; why.push(`a sign reads "${r.q.text}"`); }
    if (at) { const d = near(b, at); if (d < 90) { s += 1.6 * Math.exp(-((d / 38) ** 2)); if (d < 40) why.push('the phone was close by'); } if (b === seen) { s += 1.7; why.push('the phone was pointed at it'); } else if (d > 400 && s) s -= 1.5; }
    return { b, s, why, told: t > .6 || r?.m > .6 || String(b.id) === String(osm), sign: r && r.m > .6 ? r.q : null };
  }).filter(q => q.s > .5).sort((p, q) => q.s - p.s).slice(0, 12);
  if (!list.length) return null;
  // a neighbour's sign in the same picture is good evidence
  for (const q of list) for (const o of list) if (o !== q && o.sign && o.sign !== q.sign && near(o.b, q.b.c) < 45) { q.s += .8; q.why.push(`${o.b.name} is right there too`); }
  list.sort((p, q) => q.s - p.s); const [top, next] = list, gap = top.s - (next?.s || 0);
  // which wall: the one facing the phone, or, when two known signs are in the picture, the one that puts them in the right order
  let n = null; if (at) n = [at[0] - top.b.c[0], at[1] - top.b.c[1]];
  if (v) n = [-v[0], -v[1]];
  if (!n) { const pos = { left: 0, middle: 1, right: 2 }, k = list.filter(q => q.sign && q.sign.where in pos && near(q.b, top.b.c) < 60).sort((p, q) => pos[p.sign.where] - pos[q.sign.where]), l = k[0], r = k.at(-1); if (l && r && l.b !== r.b && l.sign.where !== r.sign.where) n = [r.b.c[1] - l.b.c[1], -(r.b.c[0] - l.b.c[0])]; }
  return { ...spot(top.b.id, n), sure: top.told && top.s > 3 && gap > 1 ? 'yes' : top.s > 1.6 && gap > .35 ? 'likely' : 'guess', why: [...new Set(top.why)].slice(0, 4), others: list.slice(1, 4).map(q => ({ id: q.b.id, name: q.b.name })) };
}
// everything needed to put something on a building: where it stands in our map and on Earth, and the wall
export function spot(id, n = null, side = '') {
  const b = BY.get(Number(id)); if (!b) return null; const r = v => Math.round(v * 10) / 10;
  if (SIDES.includes(side)) { const a = GRID + SIDES.indexOf(side) * Math.PI / 2; n = [Math.cos(a), Math.sin(a)]; }
  const w = n && Math.hypot(...n) > .01 ? facing(b, n) : null;
  return { id: b.id, name: b.name, at: b.c.map(r), earth: toEarth(...b.c), side: w ? sideOf(w.n) : '', wall: w ? { from: w.a.map(r), to: w.c.map(r), length: r(w.l) } : null };
}
export const around = id => { const b = BY.get(Number(id)); return b ? B.filter(q => Math.hypot(q.c[0] - b.c[0], q.c[1] - b.c[1]) < 85 || q === b).map(q => [q.id, q.name, ...q.p.flat()]) : []; };
export const NAMES = B.filter(b => b.name).map(b => [b.id, b.name]).sort((a, b) => a[1].localeCompare(b[1]));
// the outlines around a point, for a small map
export const nearby = (q, r) => B.filter(b => Math.hypot(b.c[0] - q[0], b.c[1] - q[1]) < r).map(b => ({ id: b.id, name: b.name, p: b.p, d: near(b, q) }));
