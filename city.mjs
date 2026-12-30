// A city from a folder: makeCity('cities/tulsa/', 'public/') writes OUT/city/index.html and its files in OUT/f/.
// The engine is src/, and it never names a building. What makes it one city is the folder: city.json, city.gz (the map), page.html (the words) and any code of its own. src/cards.js says how that code plugs in.
import fs from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { buildSync, transformSync } from 'esbuild';

export const read = f => fs.readFileSync(f, 'utf8');
const inline = js => js.replace(/<\/script/g, '<\\/script');
export const bundle = o => inline(buildSync({ bundle: true, minify: true, format: 'iife', write: false, legalComments: 'eof', ...o }).outputFiles[0].text);
export const fill = (html, values) => html.replace(/\{\{(\w+)\}\}/g, (m, k) => { if (!(k in values)) throw Error('No value for ' + m); return values[k]; });
// Files in /f/ carry a fingerprint of what is in them, so a phone keeps them for good and a new version gets a new name.
export const keeper = OUT => (name, data) => { const [, base, ext] = name.match(/^(.+)\.(\w+)$/), file = `f/${base}.${createHash('sha256').update(data).digest('hex').slice(0, 10)}.${ext}`; fs.writeFileSync(OUT + file, data); return '/' + file; };

export function makeCity(HOME, OUT, { REPO, BY, page = h => h, changes = true }) {
  fs.mkdirSync(OUT + 'f', { recursive: true }); fs.mkdirSync(OUT + 'city', { recursive: true }); const keep = keeper(OUT), CITY = JSON.parse(read(HOME + 'city.json'));
  const PARTS = [...['shaders', 'cards', 'slope', 'tiles', 'walls', 'shapes', 'city', 'town', 'people', 'trims', 'cars', 'street', 'signs', 'storm', 'live', 'sound', 'flight', 'rooms', 'app'].map(f => `src/${f}.js`), ...(CITY.parts || []).map(f => `${HOME}${f}.js`)];
  const ROOMS = ['src/rooms/', HOME + 'rooms/'].flatMap(d => fs.existsSync(d) ? fs.readdirSync(d).filter(f => f.endsWith('.js')).map(f => [f.slice(0, -3), d + f]) : []);
  // The parts and the rooms share one set of names, so they stay as written and only the insides of functions are shortened.
  // Checking them all together first catches a name used twice.
  const { parts: _, ...ABOUT } = CITY, FACTS = `const CITY=${JSON.stringify(ABOUT)};`;
  const all = [FACTS, ...PARTS.map(read), ...ROOMS.map(r => read(r[1]))];
  transformSync(all.join('\n'), { minify: true });
  // after that, the only comments and indents left are the ones inside the shaders
  const small = js => transformSync(js, { minify: true, legalComments: 'none', target: 'es2022' }).code.replace(/(^|[\s;{}])\/\/ [^\n`]*(?=\n)/gm, '$1').replace(/[ \t]*\n[ \t]*/g, '\n');
  const FONT = keep('archivo.woff2', fs.readFileSync('src/archivo.woff2'));
  // The map, folded smaller for the trip: the thousands of plain houses are put in order, neighbor by neighbor, so each is a short step from the last.
  function packed() {
    const D = JSON.parse(gunzipSync(fs.readFileSync(HOME + 'city.gz'))), R = [], walk = (x, y) => { let n = 1 << 16, r = 0; for (let s = n >> 1; s; s >>= 1) { const a = x & s ? 1 : 0, b = y & s ? 1 : 0; r += s * s * ((3 * a) ^ b); if (!b) { if (a) { x = n - 1 - x; y = n - 1 - y; } [x, y] = [y, x]; } } return r; };
    for (let i = 0; i < D.far.length; i += 6) R.push(D.far.slice(i, i + 6));
    R.sort((a, b) => walk(a[0] + 32768, a[1] + 32768) - walk(b[0] + 32768, b[1] + 32768));
    D.far = [0, 1, 2, 3, 4, 5].map(c => R.map((r, i) => c < 2 ? r[c] - (i ? R[i - 1][c] : 0) : r[c]));
    // what was changed in the designer and put live, by the map's number for each building. One that is no longer on the map is left out
    if (changes && fs.existsSync(HOME + 'changes.json')) { const line = new Map(JSON.parse(read('data/ids.json')).map((v, i) => [String(v), i])), C = Object.entries(JSON.parse(read(HOME + 'changes.json'))).filter(([id]) => line.has(id)); if (C.length) D.ch = C.map(([id, { f, k, r, low, all, roof, up }]) => [line.get(id), { f, k, r, low, all, roof, up }]); }
    return gzipSync(JSON.stringify(D), { level: 9 });
  }
  const FILES = { map: keep('map.bin', packed()), tex: keep('tex.avif', fs.readFileSync('src/tex.avif')), texj: keep('tex.jpg', fs.readFileSync('src/tex.jpg')), people: keep('people.bin', fs.readFileSync('src/folk.bin')), moves: keep('moves.bin', fs.readFileSync('src/moves.bin')), redo: keep('redo.js', small(read('src/redo.js'))), ...Object.fromEntries(ROOMS.map(([r, f]) => [r, keep(r + '.js', small(read(f)))])) };
  // the words around the city: a part of page.html for each {{part}} of the page
  const WORDS = { head: `<title>${CITY.name} in 3D</title>`, hello: `<h1>${CITY.name}</h1>`, tour: '', inside: '', about: `<h2>${CITY.name}</h2><p>${BY}</p><p>Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>, Open Database License.</p>`,
    name: CITY.name, town: CITY.name[0].toLowerCase() + CITY.name.slice(1), site: CITY.site }; for (const [, k, v] of (fs.existsSync(HOME + 'page.html') ? read(HOME + 'page.html') : '').matchAll(/<!-- (\w+) -->\n([\s\S]*?)\n(?=<!-- \w+ -->|$(?![\s\S]))/g)) WORDS[k] = fill(v, { BY });
  const three = keep('three.js', bundle({ entryPoints: ['src/three.js'], globalName: 'THREE' })), app = keep('app.js', small([FACTS, ...PARTS.map(f => f.endsWith('/history.js') ? read(f).replace(/,\s*from:\[[\s\S]*?\]\}/g, '}') : read(f)), 'start();'].join('\n'))); // the sources of the histories stay in the repo, the page doesn't show them
  fs.writeFileSync(OUT + 'city/index.html', page(fill(read('src/index.html'), { ...WORDS, REPO, FILES: JSON.stringify(FILES), font: FONT, map: FILES.map, tex: FILES.tex, three, app })));
  return { CITY, FILES, FONT, three, app, keep };
}
