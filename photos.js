// Photos and notes sent in from a phone. Everything lands in a private bucket under new/. Nothing here ever shows it to the public:
// only someone signed in through Cloudflare Access can open /review, where each one is kept or deleted. Unkept ones expire after 30 days.
import { createRemoteJWKSet, jwtVerify } from 'jose';
import REVIEW from './review.html';

const MB = 1024 * 1024, MAX_PHOTOS = 3, MAX_PHOTO = 4 * MB, MAX_WAITING = 300;
const say = (status, message) => Response.json({ message }, { status, headers: { 'cache-control': 'no-store' } });
const line = (v, n) => String(v ?? '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, n);

// Returns the JPEG with everything but the picture removed (location, camera, comments, anything tacked on the end), or null if it isn't a sound JPEG.
export function cleanJpeg(b) {
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  const keep = [b.subarray(0, 2)]; let i = 2, sized = false;
  while (i + 4 <= b.length) {
    if (b[i] !== 0xff) return null;
    const m = b[i + 1], n = (b[i + 2] << 8) | b[i + 3], end = i + 2 + n;
    if (m === 0xff) { i++; continue; }
    if (m < 0xc0 || (m >= 0xd0 && m <= 0xd9) || n < 2 || end > b.length) return null;
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      const h = (b[i + 5] << 8) | b[i + 6], w = (b[i + 7] << 8) | b[i + 8];
      if (n < 8 || !w || !h || w > 4096 || h > 4096) return null; sized = true;
    }
    if (!((m >= 0xe1 && m <= 0xef && m !== 0xee) || m === 0xfe)) keep.push(b.subarray(i, end));
    i = end;
    if (m === 0xda) { // picture data runs to the end marker
      if (!sized) return null;
      for (let j = i; j + 1 < b.length; j++) if (b[j] === 0xff && b[j + 1] === 0xd9) { keep.push(b.subarray(i, j + 2)); return new Blob(keep, { type: 'image/jpeg' }); }
      return null;
    }
  }
  return null;
}

const ready = env => env.PHOTOS && env.SEND_LIMIT && env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET && env.SITE_HOSTS;
const hosts = env => env.SITE_HOSTS.split(',').map(h => h.trim()).filter(Boolean);
const sameSite = request => request.headers.get('origin') === new URL(request.url).origin;

async function human(token, ip, env) {
  if (typeof token !== 'string' || !token || token.length > 2048) return false;
  try {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', signal: AbortSignal.timeout(10000), body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token, remoteip: ip }),
    });
    const v = await r.json();
    return r.ok && v.success === true && v.action === 'photo' && hosts(env).includes(v.hostname);
  } catch { return false; }
}

export async function receive(request, env) {
  if (!ready(env)) return say(503, 'The photo form is not switched on yet.');
  if (request.method === 'GET') return Response.json({ key: env.TURNSTILE_SITE_KEY }, { headers: { 'cache-control': 'public, max-age=300' } });
  if (request.method !== 'POST') return say(405, 'Not allowed.');
  if (!sameSite(request)) return say(403, 'Please send this from tulsa3d.com.');
  const ip = request.headers.get('cf-connecting-ip') || 'unknown', size = Number(request.headers.get('content-length'));
  if (!(await env.SEND_LIMIT.limit({ key: ip })).success) return say(429, "That's a lot at once. Give it a minute and try again.");
  if (!size || size > MAX_PHOTOS * MAX_PHOTO + MB) return say(413, 'Those photos are too big.');
  let f; try { f = await request.formData(); } catch { return say(400, "That didn't come through. Please try again."); }
  if (!(await human(f.get('cf-turnstile-response'), ip, env))) return say(403, "We couldn't confirm you're a person. Please try again.");

  const files = f.getAll('photo').filter(p => typeof p === 'object' && p.size), info = { where: line(f.get('where'), 120), osm: line(f.get('osm'), 12).replace(/\D/g, ''), note: line(f.get('note'), 1000), name: line(f.get('name'), 40) };
  if (!info.where) return say(400, 'What are we looking at? A sign, a street or a corner is enough.');
  if (!files.length && !info.note) return say(400, 'Add a photo or a note.');
  if (f.get('own') !== 'yes') return say(400, 'Please check the box so we can use it.');
  if (files.length > MAX_PHOTOS || files.some(p => p.size > MAX_PHOTO)) return say(413, `Up to ${MAX_PHOTOS} photos at a time, please.`);
  const photos = []; for (const p of files) { const c = cleanJpeg(new Uint8Array(await p.arrayBuffer())); if (!c) return say(415, "One of those isn't a photo we can read."); photos.push(c); }
  if ((await waiting(env)).length >= MAX_WAITING) return say(503, "We're swamped with photos right now. Please try again in a few days.");

  const id = crypto.randomUUID();
  for (const [i, p] of photos.entries()) await env.PHOTOS.put(`new/${id}/${i + 1}.jpg`, await p.arrayBuffer(), { httpMetadata: { contentType: 'image/jpeg' } });
  await env.PHOTOS.put(`new/${id}/info.json`, JSON.stringify({ ...info, photos: photos.length, sent: new Date().toISOString() }));
  return say(200, 'Got it.');
}

const waiting = async (env, box = 'new') => (await env.PHOTOS.list({ prefix: box + '/', delimiter: '/' })).delimitedPrefixes;

// ---- the private side ----
let keys;
async function signedIn(request, env) {
  const token = request.headers.get('cf-access-jwt-assertion');
  if (!token || !env.ACCESS_TEAM || !env.ACCESS_AUD) return false;
  try { keys ||= createRemoteJWKSet(new URL(env.ACCESS_TEAM + '/cdn-cgi/access/certs')); await jwtVerify(token, keys, { issuer: env.ACCESS_TEAM, audience: env.ACCESS_AUD }); return true; } catch { return false; }
}

const LOCK = { 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-robots-tag': 'noindex' };
export async function review(request, env) {
  if (!env.PHOTOS || !(await signedIn(request, env))) return new Response('This page is private.', { status: 403, headers: LOCK });
  const [, , act, box, id, file] = new URL(request.url).pathname.split('/'), get = request.method === 'GET';
  if (!act && get) {
    const nonce = crypto.randomUUID();
    return new Response(REVIEW.replaceAll('{{NONCE}}', nonce), { headers: { ...LOCK, 'content-type': 'text/html; charset=utf-8', 'content-security-policy': `default-src 'none'; img-src 'self'; connect-src 'self'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'` } });
  }
  if (box !== 'new' && box !== 'kept') return new Response('Not found', { status: 404, headers: LOCK });
  if (act === 'list' && get) {
    const all = await Promise.all((await waiting(env, box)).slice(0, 40).map(async p => { const o = await env.PHOTOS.get(p + 'info.json'); return o && { id: p.split('/')[1], ...(await o.json()) }; }));
    return Response.json(all.filter(Boolean).sort((a, b) => b.sent.localeCompare(a.sent)), { headers: LOCK });
  }
  if (!/^[0-9a-f-]{36}$/.test(id || '')) return new Response('Not found', { status: 404, headers: LOCK });
  if (act === 'photo' && get && /^[1-3]\.jpg$/.test(file || '')) {
    const o = await env.PHOTOS.get(`${box}/${id}/${file}`);
    return o ? new Response(o.body, { headers: { ...LOCK, 'content-type': 'image/jpeg', 'content-security-policy': "default-src 'none'; sandbox" } }) : new Response('Not found', { status: 404, headers: LOCK });
  }
  if (request.method !== 'POST' || !sameSite(request)) return new Response('Not allowed', { status: 403, headers: LOCK });
  const mine = (await env.PHOTOS.list({ prefix: `${box}/${id}/` })).objects.map(o => o.key);
  if (act === 'keep' && box === 'new') for (const k of mine) { const o = await env.PHOTOS.get(k); if (o) await env.PHOTOS.put(k.replace('new/', 'kept/'), await o.arrayBuffer(), { httpMetadata: o.httpMetadata }); }
  else if (act !== 'delete') return new Response('Not found', { status: 404, headers: LOCK });
  if (mine.length) await env.PHOTOS.delete(mine);
  return new Response(null, { status: 204, headers: LOCK });
}

// Once a day, one email if anything is waiting.
export async function remind(env) {
  if (!env.PHOTOS || !env.MAIL || !env.REVIEW_EMAIL) return;
  const n = (await waiting(env)).length; if (!n) return;
  await env.MAIL.send({ from: 'photos@tulsa3d.com', to: env.REVIEW_EMAIL, subject: `Tulsa3D: ${n} waiting for you`, text: `${n === 1 ? 'Somebody' : 'People'} sent something in for the city.\n\nLook at it here: https://tulsa3d.com/review\n\nAnything you don't keep is deleted 30 days after it was sent.` });
}
