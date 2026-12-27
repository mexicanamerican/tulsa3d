// Tries to get bad things past the photo form and the review page. Uses a pretend bucket, bot check and sign-in.
import { buildSync } from 'esbuild';
import { generateKeyPair, exportJWK, SignJWT } from 'jose';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const out = path.join(os.tmpdir(), `photos-${process.pid}.mjs`);
buildSync({ entryPoints: ['worker.js'], bundle: true, format: 'esm', platform: 'neutral', mainFields: ['module', 'main'], conditions: ['workerd', 'worker', 'browser', 'import'], loader: { '.html': 'text' }, outfile: out });
const worker = (await import(pathToFileURL(out))).default; fs.rmSync(out);
let bad = 0; const ok = (n, c, x = '') => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : x); if (!c) bad++; };

const box = new Map(), PHOTOS = {
  put: async (k, v, o) => { box.set(k, { v: typeof v === 'string' ? new TextEncoder().encode(v) : new Uint8Array(v), o }); },
  get: async k => { const e = box.get(k); return e && { body: e.v, httpMetadata: e.o?.httpMetadata, arrayBuffer: async () => e.v.slice().buffer, json: async () => JSON.parse(new TextDecoder().decode(e.v)) }; },
  delete: async k => { for (const q of [k].flat()) box.delete(q); },
  list: async ({ prefix, delimiter }) => { const k = [...box.keys()].filter(q => q.startsWith(prefix)); return { objects: k.map(key => ({ key })), delimitedPrefixes: delimiter ? [...new Set(k.map(q => q.slice(0, q.indexOf('/', prefix.length) + 1)))] : [] }; },
};
const TEAM = 'https://team.example', { publicKey, privateKey } = await generateKeyPair('RS256'), other = await generateKeyPair('RS256');
const jwk = { ...(await exportJWK(publicKey)), kid: 'k', alg: 'RS256' }; let verdict = { success: true, action: 'photo', hostname: 'tulsa3d.com' }, calls = 0, limited = false, mail = [];
globalThis.fetch = async u => String(u).startsWith(TEAM) ? Response.json({ keys: [jwk] }) : (calls++, Response.json(verdict));
const env = { PHOTOS, SEND_LIMIT: { limit: async () => ({ success: !limited }) }, TURNSTILE_SITE_KEY: 'site', TURNSTILE_SECRET: 'secret', SITE_HOSTS: 'tulsa3d.com', ACCESS_TEAM: TEAM, ACCESS_AUD: 'aud', MAIL: { send: async m => mail.push(m) }, REVIEW_EMAIL: 'x@example.com', ASSETS: { fetch: async () => new Response('page') } };

const seg = (m, d) => [0xff, m, (d.length + 2) >> 8, (d.length + 2) & 255, ...d], txt = s => [...Buffer.from(s)];
const jpg = (w = 800, h = 600, tail = '') => new Uint8Array([0xff, 0xd8, ...seg(0xe0, txt('JFIF\0')), ...seg(0xe1, txt('Exif\0\0GPS 36.15,-95.99')), ...seg(0xfe, txt('secret comment')), ...seg(0xc0, [8, h >> 8, h & 255, w >> 8, w & 255, 1, 1, 17, 0]), ...seg(0xda, [1, 1, 0, 0, 63, 0]), 1, 2, 3, 0xff, 0, 4, 0xff, 0xd9, ...txt(tail)]);
async function send(over = {}, files = [jpg()], head = {}, e = env) {
  const f = new FormData(), v = { where: 'First Presbyterian Church', note: '', name: '', osm: '60965492', own: 'yes', 'cf-turnstile-response': 'tok', ...over };
  for (const k in v) f.set(k, v[k]); files.forEach(b => f.append('photo', new Blob([b], { type: 'image/jpeg' }), 'a.jpg'));
  const r = new Request('https://tulsa3d.com/api/photo', { method: 'POST', body: f }), body = await r.arrayBuffer();
  return (await worker.fetch(new Request('https://tulsa3d.com/api/photo', { method: 'POST', body, headers: { 'content-type': r.headers.get('content-type'), 'content-length': String(body.byteLength), origin: 'https://tulsa3d.com', ...head } }), e)).status;
}
const latin = k => Buffer.from(box.get(k).v).toString('latin1'), none = async (n, want, p) => { const had = box.size, s = await p; ok(n, s === want && box.size === had, `${s}, stored ${box.size - had}`); };

ok('a good photo is stored', await send({}, [jpg(800, 600, '<script>tail</script>')]) === 200 && box.size === 2);
const key = [...box.keys()].find(k => k.endsWith('1.jpg')), id = key.split('/')[1];
ok('location, comments and hidden extras are gone', !/GPS|Exif|secret|script/.test(latin(key)) && latin(key).endsWith('\xff\xd9'));
await none('a web page renamed .jpg is refused', 415, send({}, [new TextEncoder().encode('<html><script>alert(1)</script>')]));
await none('an SVG is refused', 415, send({}, [new TextEncoder().encode('<svg onload="alert(1)"/>')]));
await none('a PNG is refused', 415, send({}, [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10])]));
await none('a giant picture is refused', 415, send({}, [jpg(60000, 60000)]));
await none('a cut-off photo is refused', 415, send({}, [jpg().slice(0, 60)]));
await none('one bad photo stops the whole batch', 415, send({}, [jpg(), new Uint8Array(50)]));
await none('a file over 4 MB is refused', 413, send({}, [new Uint8Array(4.2 * 1024 * 1024)]));
await none('more than three photos are refused', 413, send({}, [jpg(), jpg(), jpg(), jpg()]));
await none('no building, no entry', 400, send({ where: ' ' }));
await none('nothing to say, no entry', 400, send({}, []));
await none('needs permission to use it', 400, send({ own: '' }));
await none('another site cannot post here', 403, send({}, [jpg()], { origin: 'https://evil.example' }));
await none('no bot check, no entry', 403, send({ 'cf-turnstile-response': '' }));
for (const [n, v] of [['a failed bot check', { ...verdict, success: false }], ['a bot check from another site', { ...verdict, hostname: 'evil.example' }], ['a bot check for another form', { ...verdict, action: 'login' }]]) { const was = verdict; verdict = v; await none(n + ' is refused', 403, send()); verdict = was; }
limited = true; { const c = calls; await none('too many at once is refused before any work', 429, send()); ok('  and costs nothing', calls === c); } limited = false;
await none('off until every key is set', 503, send({}, [jpg()], {}, { ...env, TURNSTILE_SECRET: undefined }));
ok('a note alone is fine', await send({ note: 'Wrong sign\u0000 <img src=x onerror=alert(1)>' }, []) === 200);

const token = (k = privateKey, aud = 'aud', exp = '5m') => new SignJWT({ email: 'x' }).setProtectedHeader({ alg: 'RS256', kid: 'k' }).setIssuer(TEAM).setAudience(aud).setExpirationTime(exp).sign(k);
const good = await token(), at = async (p, t = good, o = {}) => worker.fetch(new Request('https://tulsa3d.com' + p, { ...o, headers: { ...(t && { 'cf-access-jwt-assertion': t }), ...o.headers } }), env);
for (const [n, t] of [['a stranger', ''], ['a made-up pass', 'a.b.c'], ['a pass signed by someone else', await token(other.privateKey)], ['a pass for another app', await token(privateKey, 'nope')], ['an expired pass', await token(privateKey, 'aud', '-1m')]])
  ok(`${n} cannot see or change anything`, (await Promise.all(['/review', '/review/list/new', `/review/photo/new/${id}/1.jpg`].map(p => at(p, t)).concat(at(`/review/delete/new/${id}`, t, { method: 'POST', headers: { origin: 'https://tulsa3d.com' } })))).every(r => r.status === 403));
ok('the review page opens for you', (await at('/review')).status === 200 && (await (await at('/review/list/new')).json()).length === 2);
{ const r = await at(`/review/photo/new/${id}/1.jpg`); ok('photos are only ever served as pictures', r.headers.get('content-type') === 'image/jpeg' && r.headers.get('x-content-type-options') === 'nosniff'); }
ok('you cannot wander out of the bucket', (await at('/review/photo/new/..%2f..%2fx/1.jpg')).status === 404 && (await at('/review/photo/secret/' + id + '/1.jpg')).status === 404);
const post = p => at(p, good, { method: 'POST', headers: { origin: 'https://tulsa3d.com' } });
ok('another site cannot press your buttons', (await at(`/review/delete/new/${id}`, good, { method: 'POST', headers: { origin: 'https://evil.example' } })).status === 403 && box.has(key));
await worker.scheduled({}, env, { waitUntil: p => { env.p = p; } }); await env.p; ok('one reminder a day, with no details in it', mail.length === 1 && /2 waiting/.test(mail[0].subject));
await post(`/review/keep/new/${id}`); ok('keep moves it', !box.has(key) && box.has(`kept/${id}/1.jpg`) && box.has(`kept/${id}/info.json`));
await post(`/review/delete/kept/${id}`); ok('delete deletes it', ![...box.keys()].some(k => k.includes(id)));
// links to one place
const cityPage = fs.readFileSync('public/city/index.html'), cut = n => new ReadableStream({ start(c) { for (let i = 0; i < cityPage.length; i += n) c.enqueue(new Uint8Array(cityPage.subarray(i, i + n))); c.close(); } });
const visit = (p, n = 65536, h = {}) => worker.fetch(new Request('https://tulsa3d.com' + p, { headers: h }), { ...env, ASSETS: { fetch: async r => new URL(r.url).pathname !== '/city/' ? new Response('', { status: 404 }) : r.headers.get('if-none-match') ? new Response(null, { status: 304 }) : new Response(cut(n), { headers: { 'content-type': 'text/html', etag: '"a"' } }) } });
const enso = await (await visit('/city/enso')).text(), whole = cityPage.toString();
ok('a link to a place says its name in the preview', enso.includes('<title>Enso in 3D | Tulsa3D</title>') && enso.includes('og:title" content="Enso, downtown Tulsa in 3D"') && enso.includes('og:url" content="https://tulsa3d.com/city/enso"') && enso.includes('canonical" href="https://tulsa3d.com/city/enso"'), enso.slice(0, 900));
ok('and the rest of the page is untouched', enso.slice(enso.indexOf('<style')) === whole.slice(whole.indexOf('<style')) && await (await visit('/city/enso', 777)).text() === enso);
ok('a name nobody has gets the normal page', await (await visit('/city/not-a-place')).text() === whole && await (await visit('/city/constructor')).text() === whole);
ok('capitals and a slash at the end still work', await (await visit('/city/Enso/')).text() === enso); ok('a page you already have is not sent again', (await visit('/city/enso', 9, { 'if-none-match': '"a"' })).status === 304);
process.exit(bad ? 1 : 0);
