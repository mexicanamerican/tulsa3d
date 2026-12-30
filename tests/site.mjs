// What worker.js adds: the safety headers, and weather that keeps working when the weather service doesn't. Run: npm run build && node tests/site.mjs
import fs from 'node:fs';
import { build } from 'esbuild';
import { SAFE } from '../safe.js';
const made = '/tmp/tulsa3d-site-test.mjs';
await build({ entryPoints: ['worker.js'], bundle: true, format: 'esm', outfile: made, loader: { '.html': 'text' }, logLevel: 'error', nodePaths: ['node_modules'] });
const worker = (await import(made)).default; let bad = 0; const ok = (n, v) => { console.log(v ? 'PASS' : 'FAIL', n); if (!v) bad++; };

const shelf = new Map(), jobs = [], ctx = { waitUntil: p => jobs.push(p) }; console.error = () => {};
globalThis.caches = { default: { put: async (k, r) => shelf.set(k, r), match: async k => shelf.get(k)?.clone() } };
const env = { ASSETS: { fetch: async () => new Response('a page', { headers: { 'content-type': 'text/html' } }) } }, GOOD = 'METAR KTUL 301153Z 36008KT 10SM CLR 02/M04 A3021';
let calls = 0, plan = []; globalThis.fetch = async () => { const p = plan[calls++]; if (!p) throw new DOMException('too slow', 'TimeoutError'); return new Response(p); };
const go = async (path, ...answers) => { calls = 0; plan = answers; const r = await worker.fetch(new Request('https://tulsa3d.com' + path), env, ctx); await Promise.all(jobs); return r; };

let r = await go('/api/weather'); ok('no weather and nothing saved says so', r.status === 502 && calls === 2 && r.headers.get('cache-control') === 'no-store');
r = await go('/api/weather', null, GOOD); ok('a slow first try is asked again', r.status === 200 && calls === 2 && await r.text() === GOOD);
r = await go('/api/weather'); ok('after that, a dead service gets the last good report, kept only briefly', r.status === 200 && await r.text() === GOOD && r.headers.get('cache-control') === 'public, max-age=60');
r = await go('/api/weather', GOOD); ok('a good answer is asked for once', calls === 1 && r.status === 200);

for (const p of ['/', '/city/bok-center', '/api/weather', '/me', '/nothing']) { r = await go(p, GOOD); ok(`${p} carries the safety headers`, Object.entries(SAFE).every(([k, v]) => r.headers.get(k) === v)); }
r = await go('/review'); ok('the private page keeps its own stricter ones', r.status === 403 && r.headers.get('referrer-policy') === 'no-referrer' && r.headers.get('x-content-type-options') === 'nosniff');
const H = fs.readFileSync('public/_headers', 'utf8'); ok('and so do the plain files', Object.entries(SAFE).every(([k, v]) => H.includes(`${k}: ${v}`)) && /\/f\/\*\n  Cache-Control: public, max-age=31536000, immutable/.test(H));
const P = fs.readFileSync('public/privacy.html', 'utf8'); ok('the privacy page is there and linked from both pages', !P.includes('{{') && ['public/index.html', 'public/city/index.html'].every(f => fs.readFileSync(f, 'utf8').includes('href="/privacy"')));
// the photo demo reads what a camera hid, and the real cleaner leaves none of it
await build({ stdin: { contents: "export { hidden } from './site/hidden.js'; export { cleanJpeg } from './jpeg.js';", resolveDir: process.cwd() }, bundle: true, format: 'esm', outfile: made + '2.mjs', logLevel: 'error' });
const { hidden, cleanJpeg } = await import(made + '2.mjs'), pic = fs.readFileSync('public/sample.jpg'), bytes = pic.buffer.slice(pic.byteOffset, pic.byteOffset + pic.length), h = hidden(bytes);
ok('the demo finds the place, the time and the phone', h.lat.toFixed(4) === '36.1522' && h.lon.toFixed(4) === '-95.9949' && h.dir === 284 && h.taken === '2026:06:20 20:41:07' && h.model === 'Pocket Phone 12' && h.count === 17);
ok('and lists every one of them by name', h.all.length === h.count && h.all.every(([a, v]) => a && !a.startsWith('Detail') && v && v !== 'unreadable') && h.all.some(([a, v]) => a === 'Facing, degrees' && v === '284'), JSON.stringify(h.all));
ok('cleaning leaves nothing hidden', hidden(await cleanJpeg(new Uint8Array(bytes)).arrayBuffer()).count === 0);
{ const f = new TextEncoder().encode('\xff\xd8 http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia').buffer, g = new TextEncoder().encode('digitalsourcetype/compositeWithTrainedAlgorithmicMedia').buffer; ok('it spots the AI label', hidden(f).ai === 'made' && hidden(g).ai === 'edited' && h.ai === ''); }
ok('junk does not break it', [new ArrayBuffer(0), new TextEncoder().encode('Exif\0\0II*\0\xff\xff\xff\xff').buffer, bytes.slice(0, 200)].every(b => hidden(b).lat === undefined));
ok('the demo never sends a photo', !/XMLHttpRequest|sendBeacon|WebSocket|FormData/.test(fs.readFileSync('site/xray.js', 'utf8')) && fs.readFileSync('site/xray.js', 'utf8').match(/fetch\(/g).length === 1);
process.exit(bad ? 1 : 0);
