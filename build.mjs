// npm run build  ->  public/        the landing page at /, the simulator at /city/
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { buildSync } from 'esbuild';

const REPO = 'https://github.com/mexicanamerican/tulsa3d', SITE = 'https://tulsa3d.com/', OUT = 'public/';
const read = f => fs.readFileSync(f, 'utf8'), b64 = f => fs.readFileSync(f).toString('base64');
const inline = js => js.replace(/<\/script/g, '<\\/script');
const bundle = o => inline(buildSync({ bundle: true, minify: true, format: 'iife', write: false, legalComments: 'eof', ...o }).outputFiles[0].text);
const fill = (html, values) => html.replace(/\{\{(\w+)\}\}/g, (m, k) => { if (!(k in values)) throw Error('No value for ' + m); return values[k]; });

// Cloudflare's free visitor count: no cookies, no personal data. Set on to true to start counting. The token is public; it only says which site a visit belongs to.
const COUNT = { on: false, token: 'de3019a5629e4df6822abb70507ef13f' };
const counted = html => COUNT.on ? html.replace(/<\/body>/, `<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${COUNT.token}"}'></script></body>`) : html;

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT + 'city', { recursive: true });

// who made it. Put a link here and the name becomes a link everywhere it appears
const MAKER = { name: 'Mario Garcia', link: 'https://www.linkedin.com/in/mariojgarcia' };
const BY = `Created by ${MAKER.link ? `<a href="${MAKER.link}" target="_blank" rel="noopener author">${MAKER.name}</a>` : `<b>${MAKER.name}</b>`}. Built with Claude.`;

// ---- the simulator: one self-contained file ----
const PARTS = ['shaders', 'recipes', 'city', 'people', 'arena', 'street', 'cains', 'philtower', 'landmarks', 'guthrie', 'signs', 'history', 'storm', 'live', 'clock', 'sound', 'flight', 'app'];
const SOUNDS = ['pour', 'roof', 'trees', 'howl', 'gust'];
const put = { FONT: b64('src/archivo.woff2'), THREE: bundle({ entryPoints: ['src/three.js'], globalName: 'THREE' }), CITY: b64('src/city.gz'), TEX: b64('src/tex.jpg'),
  SND: SOUNDS.map(n => `<script id="snd-${n}" type="text/plain">${b64(`src/${n}.mp3`)}</script>`).join('\n'), APP: inline(PARTS.map(f => read(`src/${f}.js`)).join('\n')) };
const city = read('src/index.html').replace(/\/\*(FONT|THREE|CITY|TEX|SND|APP)\*\//g, (m, k) => put[k]).replace('{{BY}}', BY);
fs.writeFileSync(OUT + 'city/index.html', counted(city));
// the places people can link to, by the name in the link. worker.js uses it to title the preview
const slug = n => n.normalize('NFD').replace(/[\u0300-\u036f'\u2019.]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/gi, ' ').trim().toLowerCase().replace(/ /g, '-');
const made = [...read('src/landmarks.js').matchAll(/mark\([^;]*?,(['"])([^'"]+?)\1[,)]/g)].map(m => m[2]), hero = [...read('src/recipes.js').matchAll(/\bn:(['"])(.+?)\1/g)].map(m => m[2]), stops = [...read('src/landmarks.js').matchAll(/^ \{n:(['"])(.+?)\1,s:/gm)].map(m => m[2]), land = [...read('src/app.js').match(/LAND=(\[\[.*?\]\]);/)[1].matchAll(/\[(['"])(.+?)\1/g)].map(m => m[2]);
fs.writeFileSync('places.json', JSON.stringify(Object.fromEntries([...JSON.parse(gunzipSync(fs.readFileSync('src/city.gz'))).B.map(b => b[5]).filter(Boolean), ...hero, ...made, ...stops, ...land].map(n => [slug(n), n]))));

// every building's ID, name and outline, so photos sent in can be matched to one (finder.js)
{
  const B = JSON.parse(gunzipSync(fs.readFileSync('src/city.gz'))).B, IDS = JSON.parse(read('data/ids.json')), one = v => Math.round(v * 10) / 10;
  const steps = a => { const o = []; let x = 0, y = 0; for (let i = 0; i + 1 < a.length; i += 2) { x += a[i]; y += a[i + 1]; o.push(one(x / 5), one(y / 5)); } return o; };
  const open_ = p => p.length > 6 && p[0] === p.at(-2) && p[1] === p.at(-1) ? p.slice(0, -2) : p;
  const own = { 60964213: 'BOK Center', 60964211: 'Mid-Continent Tower', 4127376: '320 South Boston' }; // modelled by hand, so they aren't in the packed list
  const spots = B.map((b, i) => [IDS[i], b[5], ...open_(steps(b[3][0]))]).filter(s => Math.hypot(s[2], s[3]) < 1700);
  for (const [k, i, , g] of JSON.parse(read('data/tulsa.json')).f) if (k === 'a' && own[i]) spots.push([i, own[i], ...open_(g[0][0].map(one))]);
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
const DONE = read('src/recipes.js').match(/^ \d+:\{/gm).length;
const TOTAL = JSON.parse(read('data/ids.json')).length.toLocaleString('en-US');
fs.writeFileSync(OUT + 'index.html', counted(fill(read('site/index.html'), {
  TITLE: 'Tulsa3D: help build downtown Tulsa in 3D', HEAD, REPO, JOBS, BY, DONE, TOTAL, CITY: '/city/', MARK: read('site/mark.txt'),
  FONT: '@font-face{font-family:Archivo;src:url(/archivo.woff2) format("woff2");font-weight:100 900;font-stretch:62% 125%;font-display:swap}',
  GITHUB: read('site/github-mark.svg').trim().replace('<svg ', '<svg aria-hidden="true" '), FLAG: read('site/flag.svg').replace('<svg ', '<svg role="img" aria-label="The flag of Tulsa" '),
  IMG_sunset: '/sunset.jpg', IMG_lobby: '/lobby.jpg', IMG_cains: '/cains.jpg', IMG_storm: '/storm.jpg', IMG_clock: '/clock.jpg', IMG_philtower: '/philtower.jpg',
  JS: bundle({ entryPoints: ['site/main.js'], loader: { '.json': 'json' } }) })));
fs.copyFileSync('src/archivo.woff2', OUT + 'archivo.woff2');
fs.cpSync('site/music', OUT + 'music', { recursive: true });
for (const f of fs.readdirSync('site')) if (/\.(jpg|png|ico|webmanifest|txt|xml)$/.test(f) && f !== 'mark.txt' || f === 'favicon.svg' || f === '404.html') fs.copyFileSync('site/' + f, OUT + f);
console.log(`public/index.html ${fs.statSync(OUT + 'index.html').size >> 10} KB, public/city/index.html ${fs.statSync(OUT + 'city/index.html').size >> 10} KB, ${DONE} of ${TOTAL} buildings matched`);
