// npm run build  ->  public/        the landing page at /, the simulator at /city/
import fs from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { buildSync, transformSync } from 'esbuild';
import { SAFE } from './safe.js';

const REPO = 'https://github.com/mexicanamerican/tulsa3d', SITE = 'https://tulsa3d.com/', OUT = 'public/';
const read = f => fs.readFileSync(f, 'utf8');
// the engine is src/. The city it shows is a folder of its own: see src/cards.js
const HOME = 'cities/tulsa/', CITY = JSON.parse(read(HOME + 'city.json'));
const inline = js => js.replace(/<\/script/g, '<\\/script');
const bundle = o => inline(buildSync({ bundle: true, minify: true, format: 'iife', write: false, legalComments: 'eof', ...o }).outputFiles[0].text);
const fill = (html, values) => html.replace(/\{\{(\w+)\}\}/g, (m, k) => { if (!(k in values)) throw Error('No value for ' + m); return values[k]; });

// Cloudflare's free visitor count: no cookies, no personal data. The token is public; it only says which site a visit belongs to.
// It counts on tulsa3d.com only, and never the owner. Opening tulsa3d.com/me, or any address with ?me on the end, marks that browser as the owner's from then on:
// a note says so there and, for a moment, on every page after, and ?me comes off the address so it can't be shared by accident. Opening /review does the same. worker.js keeps the mark for a year.
// In the city, the owner's browser also gets the speed number (src/rooms/speed.js).
const COUNT = { on: true, token: 'de3019a5629e4df6822abb70507ef13f' };
const VISIT = `try{const q=new URLSearchParams(location.search),k=[...q.keys()].filter(k=>k.trim().toLowerCase()==='me'),me=k.length>0;let mine=me||/(^|; )mine=1/.test(document.cookie);
try{if(me)localStorage.setItem('mine','1');mine=mine||!!localStorage.getItem('mine')}catch{}
if(me){fetch('/me',{redirect:'manual'}).catch(()=>{});k.forEach(k=>q.delete(k));history.replaceState(history.state,'',location.pathname+(q.size?'?'+q:'')+location.hash)}
if(mine){const n=document.createElement('div');n.id='mine';n.setAttribute('role','status');n.textContent=me?'Visits from this browser are not counted.':'Not counted';n.style.cssText='position:fixed;z-index:9999;top:calc(env(safe-area-inset-top) + 14px);left:50%;transform:translateX(-50%);width:max-content;max-width:calc(100vw - 32px);box-sizing:border-box;padding:12px 18px;border-radius:8px;background:#f8f0de;color:#11223b;font:600 15px/1.3 Archivo,sans-serif;text-align:center;box-shadow:0 4px 18px #0006';document.body.append(n);setTimeout(()=>n.remove(),me?7000:3000);
if(window.FILES)addEventListener('load',()=>{const s=document.createElement('script');s.src=FILES.speed;document.body.append(s)})}
if(location.hostname==='tulsa3d.com'&&!mine){const s=document.createElement('script');s.defer=true;s.src='https://static.cloudflareinsights.com/beacon.min.js';s.dataset.cfBeacon='{"token":"${COUNT.token}"}';document.body.append(s)}}catch{}`;
const counted = html => COUNT.on ? html.replace(/<\/body>/, () => `<script>${VISIT}</script></body>`) : html;

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT + 'city', { recursive: true });

// who made it. The name opens an email, and the icon goes to the profile. The address is put together on the tap, so address collectors don't pick it up from the page
const MAKER = { name: 'Mario Garcia', mail: ['admin', 'tulsa3d.com'], link: 'https://www.linkedin.com/in/mariojgarcia' };
const MARK_IN = read('site/linkedin-mark.svg').trim().replace(/<svg [^>]*>/, '<svg viewBox="0 0 16 16" width="20" height="20" fill="currentColor" aria-hidden="true" style="display:block">').replace(/\n\s*/g, '');
const WHO = `<a href="/privacy#contact" aria-label="Email ${MAKER.name}" onclick="this.href='mailto:'+${JSON.stringify(MAKER.mail).replace(/"/g, "'")}.join('@')">${MAKER.name}</a><a class="lin" href="${MAKER.link}" target="_blank" rel="noopener me" aria-label="${MAKER.name} on LinkedIn">${MARK_IN}</a>`;
const LIN = '.lin{display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;min-width:44px;min-height:44px;margin-block:-12px;color:#fff}';
const BY = `Created by ${WHO}<span style="white-space:nowrap">Built with Claude.</span>`;
// the city has to open light, so there the icon is a small file fetched only when the credits are opened
const BY_CITY = BY.replace(MARK_IN, '<img src="/in.svg" alt="" width="20" height="20" loading="lazy">').replace('class="lin"', 'style="display:inline-block;padding:12px;margin:-12px 0;vertical-align:middle"').replace(' style="white-space:nowrap"', '');

// ---- the simulator ----
// Files in /f/ carry a fingerprint of what is in them, so a phone keeps them for good and a new version gets a new name.
const keep = (name, data) => { const [, base, ext] = name.match(/^(.+)\.(\w+)$/), file = `f/${base}.${createHash('sha256').update(data).digest('hex').slice(0, 10)}.${ext}`; fs.writeFileSync(OUT + file, data); return '/' + file; };
fs.mkdirSync(OUT + 'f'); fs.mkdirSync(OUT + 'sound');
const PARTS = [...['shaders', 'cards', 'slope', 'tiles', 'walls', 'shapes', 'city', 'town', 'people', 'trims', 'cars', 'street', 'signs', 'storm', 'live', 'sound', 'flight', 'rooms', 'app'].map(f => `src/${f}.js`), ...CITY.parts.map(f => `${HOME}${f}.js`)];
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
  return gzipSync(JSON.stringify(D), { level: 9 });
}
const FILES = { map: keep('map.bin', packed()), tex: keep('tex.avif', fs.readFileSync('src/tex.avif')), texj: keep('tex.jpg', fs.readFileSync('src/tex.jpg')), people: keep('people.bin', fs.readFileSync('src/folk.bin')), moves: keep('moves.bin', fs.readFileSync('src/moves.bin')), ...Object.fromEntries(ROOMS.map(([r, f]) => [r, keep(r + '.js', small(read(f)))])) };
const three = keep('three.js', bundle({ entryPoints: ['src/three.js'], globalName: 'THREE' })), app = keep('app.js', small([FACTS, ...PARTS.map(f => f.endsWith('/history.js') ? read(f).replace(/,\s*from:\[[\s\S]*?\]\}/g, '}') : read(f)), 'start();'].join('\n'))); // the sources of the histories stay in the repo, the page doesn't show them
fs.writeFileSync(OUT + 'city/index.html', counted(fill(read('src/index.html'), { BY: BY_CITY, FILES: JSON.stringify(FILES), font: FONT, map: FILES.map, tex: FILES.tex, three, app })));
for (const n of ['pour', 'roof', 'trees', 'howl', 'gust']) fs.copyFileSync(`src/${n}.mp3`, OUT + `sound/${n}.mp3`); // storm recordings, fetched when a storm needs them
fs.writeFileSync(OUT + '_headers', '/*\n' + Object.entries(SAFE).map(h => `  ${h.join(': ')}\n`).join('') + '/f/*\n  Cache-Control: public, max-age=31536000, immutable\n/sound/*\n  Cache-Control: public, max-age=604800\n/music/*\n  Cache-Control: public, max-age=604800\n');
// the places people can link to, by the name in the link. worker.js uses it to title the preview
const slug = n => n.normalize('NFD').replace(/[\u0300-\u036f'\u2019.]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/gi, ' ').trim().toLowerCase().replace(/ /g, '-');
const made = [...read(HOME + 'landmarks.js').matchAll(/mark\([^;]*?,(['"])([^'"]+?)\1[,)]/g)].map(m => m[2]), hero = [...read(HOME + 'heroes.js').matchAll(/\bn:(['"])(.+?)\1/g)].map(m => m[2]), out_ = [['', 'Philbrook Museum of Art'], ...read(HOME + 'salt.js').matchAll(/\bid\('([^']+)'/g)].map(m => m[1]), stops = [...read(HOME + 'landmarks.js').matchAll(/^ \{n:(['"])(.+?)\1,s:/gm)].map(m => m[2]), land = [...read(HOME + 'landmarks.js').match(/CITY\.land=(\[\[.*?\]\]);/)[1].matchAll(/\[(['"])(.+?)\1/g)].map(m => m[2]);
fs.writeFileSync('places.json', JSON.stringify(Object.fromEntries([...JSON.parse(gunzipSync(fs.readFileSync(HOME + 'city.gz'))).B.map(b => b[5]).filter(Boolean), ...hero, ...made, ...out_, ...stops, ...land, CITY.guide].map(n => [slug(n), n]))));

// every building's ID, name and outline, so photos sent in can be matched to one (finder.js)
{
  const B = JSON.parse(gunzipSync(fs.readFileSync(HOME + 'city.gz'))).B, IDS = JSON.parse(read('data/ids.json')), one = v => Math.round(v * 10) / 10;
  const steps = a => { const o = []; let x = 0, y = 0; for (let i = 0; i + 1 < a.length; i += 2) { x += a[i]; y += a[i + 1]; o.push(one(x / 5), one(y / 5)); } return o; };
  const open_ = p => p.length > 6 && p[0] === p.at(-2) && p[1] === p.at(-1) ? p.slice(0, -2) : p;
  const own = { 60964213: 'BOK Center', 60964211: 'Mid-Continent Tower', 4127376: '320 South Boston' }; // modelled by hand, so they aren't in the packed list
  const spots = B.map((b, i) => [IDS[i], b[5], ...open_(steps(b[3][0]))]).filter(s => Math.hypot(s[2], s[3]) < 1700);
  for (const [k, i, , g] of JSON.parse(read('data/tulsa.json')).f) if (k === 'a' && own[i]) spots.push([i, own[i], ...open_(g[0][0].map(one))]);
  spots.push([250034172, 'Salt Yoga, Utica Square', 2169.3, -2263.2, 2206.8, -2263.5, 2207.4, -2166.8, 2171, -2166.7]);   // outside downtown
  spots.push([-1, 'Philbrook Museum of Art', 1815.5, -3258, 1845.2, -3258, 1870, -3116, 1815.5, -3116]);
  // places people know by a name the map doesn't have, each put on the building that stands there
  const known = { 'The Blue Dome': [314, 359], 'Union Depot': [-19.5, 451] }, mid = s => { let x = 0, y = 0, n = (s.length - 2) / 2; for (let i = 2; i < s.length; i += 2) { x += s[i] / n; y += s[i + 1] / n; } return [x, y]; };
  for (const n in known) { const s = spots.map(q => [Math.hypot(mid(q)[0] - known[n][0], mid(q)[1] - known[n][1]), q]).sort((a, b) => a[0] - b[0])[0]; if (s[0] < 45) s[1][1] = s[1][1] && s[1][1] !== n ? `${s[1][1]}, ${n}` : n; }
  fs.writeFileSync('spots.json', JSON.stringify(spots));
}

// ---- the landing page ----
const JOBS = [
  ['Photograph a building', 'Straight-on shots of each side, from the sidewalk. One building is plenty.', 'Just your phone', 'photos.yml'],
  ['Fix what we got wrong', 'You know this city. Tell us which sign, color, window or story is off.', 'Just your phone', 'correction.yml'],
  ['Record the real sounds', 'Rain on an awning, a train at the depot, a Friday night crowd. Your own recordings.', 'No code', 'sound.yml'],
  ['Match a facade', 'Turn photos into a few lines that describe windows, base and roofline.', 'Some JavaScript', 'building.yml'],
  ['Open another door', 'Model the inside of a place people love, so visitors can walk in.', 'three.js', 'interior.yml'],
  ['Make it faster on old phones', 'Find what drops frames and trim it without losing the look.', 'three.js and shaders', 'idea.yml'],
].map(([t, d, skill, form]) => `<li><a href="${REPO}/issues/new?template=${form}"${skill === 'Just your phone' ? ' data-send' : ''}><h3>${t}</h3><p>${d}</p><span>${skill}</span></a></li>`).join('');
const about = 'Downtown Tulsa in your browser, with the real time, sun and weather. Open source, and looking for people who know the city to help build it.';
const HEAD = `<meta name="description" content="${about}"><link rel="canonical" href="${SITE}"><meta name="theme-color" content="#11223b">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">
<meta property="og:type" content="website"><meta property="og:site_name" content="Tulsa3D"><meta property="og:title" content="Help us finish Tulsa"><meta property="og:description" content="${about}"><meta property="og:url" content="${SITE}"><meta property="og:image" content="${SITE}share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Downtown Tulsa in 3D with the Tulsa flag flying over the BOK Tower. Finished buildings are solid, the rest are outlines.">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Tulsa3D', url: SITE, description: about, creator: { '@type': 'Person', name: MAKER.name, ...(MAKER.link && { sameAs: MAKER.link }) } })}</script>`;
// counted from the source, so the page stays true as people finish buildings
const DONE = read(HOME + 'heroes.js').match(/^ \d+:\{/gm).length;
const TOTAL = JSON.parse(read('data/ids.json')).length.toLocaleString('en-US');
// the photo album. To add a picture: put NAME.jpg in site/, run `npm run album` for its small copy, and add an entry to site/album.json. `at` is the building it stands over, or [east, north, height]
const ALBUM = JSON.parse(read('site/album.json')), esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
for (const p of ALBUM) for (const f of [`site/${p.img}.jpg`, `site/${p.img}-s.jpg`]) if (!fs.existsSync(f)) throw Error(`The album needs ${f}. For a small copy, run: npm run album`);
fs.writeFileSync(OUT + 'index.html', counted(fill(read('site/index.html'), {
  TITLE: 'Tulsa3D: help build downtown Tulsa in 3D', HEAD, REPO, JOBS, BY, LIN, DONE, TOTAL, CITY: '/city/', NEXT: JSON.stringify([three, app, FILES.map, FILES.tex]), MARK: read('site/mark.txt'),
  FONT: `@font-face{font-family:Archivo;src:url(${FONT}) format("woff2");font-weight:400 900;font-stretch:75% 125%;font-display:swap}`,
  GITHUB: read('site/github-mark.svg').trim().replace('<svg ', '<svg aria-hidden="true" '), FLAG: read('site/flag.svg').replace('<svg ', '<svg role="img" aria-label="The flag of Tulsa" '),
  ALBUM: ALBUM.map(p => `<figure><img loading="lazy" src="/${p.img}.jpg" alt="${esc(p.alt)}" width="${p.size[0]}" height="${p.size[1]}"><figcaption><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p>${p.link ? `<a href="${p.link}">${esc(p.go)}</a>` : ''}</figcaption></figure>`).join('\n'),
  JS: bundle({ entryPoints: ['site/main.js'], loader: { '.json': 'json' } }) })));
fs.writeFileSync(OUT + 'in.svg', read('site/linkedin-mark.svg').replace('currentColor', '#fff'));
fs.cpSync('site/music', OUT + 'music', { recursive: true });
for (const f of fs.readdirSync('site')) if (/\.(jpg|png|ico|webmanifest|txt|xml)$/.test(f) && f !== 'mark.txt' || f === 'favicon.svg') fs.copyFileSync('site/' + f, OUT + f);
fs.writeFileSync(OUT + '404.html', read('site/404.html').replace('{{FONT}}', FONT));
// the photo demo on the privacy page. It runs the same code the photo form and the server do, all on the visitor's own phone
const XRAY = keep('xray.js', buildSync({ entryPoints: ['site/xray.js'], bundle: true, minify: true, format: 'iife', write: false, legalComments: 'none' }).outputFiles[0].text);
fs.writeFileSync(OUT + 'privacy.html', counted(fill(read('site/privacy.html'), { XRAY, REPO, MARK: read('site/mark.txt'), WHO, LIN, FONT: `@font-face{font-family:Archivo;src:url(${FONT}) format("woff2");font-weight:400 900;font-stretch:75% 125%;font-display:swap}` })));
// a stamp made from everything that goes live, the files and the code behind them, so tests/live.mjs can tell when this exact version is up
const STAMP = createHash('sha256');
for (const f of fs.readdirSync(OUT, { recursive: true }).map(String).filter(f => fs.statSync(OUT + f).isFile()).sort()) STAMP.update(f).update(fs.readFileSync(OUT + f));
for (const f of ['worker.js', 'photos.js', 'finder.js', 'jpeg.js', 'safe.js', 'review.html', 'places.json', 'spots.json', 'wrangler.jsonc', 'package-lock.json']) STAMP.update(f).update(fs.readFileSync(f));
fs.writeFileSync(OUT + 'version.txt', STAMP.digest('hex').slice(0, 16) + '\n');
console.log(`public/index.html ${fs.statSync(OUT + 'index.html').size >> 10} KB, public/city/index.html ${fs.statSync(OUT + 'city/index.html').size >> 10} KB, ${DONE} of ${TOTAL} buildings matched`);
