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
process.exit(bad ? 1 : 0);
