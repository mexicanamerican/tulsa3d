// Serves the site, plus two small jobs: the latest airport weather report for Tulsa, and photos sent in by phone (photos.js).
// The weather service does not allow browsers on other sites to call it, so the page asks us and we ask it.
import { receive, review, remind } from './photos.js';
import { SAFE } from './safe.js';
import PLACES from './places.json'; // made by npm run build

const REPORT = 'https://aviationweather.gov/api/data/metar?ids=KTUL&format=raw';

async function report() {
  const r = await fetch(REPORT, {
    headers: { 'user-agent': 'tulsa3d.com (https://github.com/mexicanamerican/tulsa3d)' },
    cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 300, '300-599': -1 } }, // one real request every five minutes, however many visitors
    signal: AbortSignal.timeout(4500), // two of these have to fit in the 12 seconds the page waits
  });
  const text = r.ok ? (await r.text()).trim() : '';
  if (!/KTUL \d{6}Z/.test(text)) throw new Error(`weather service answered ${r.status}`);
  return text;
}

// The weather service sometimes just doesn't answer. Asking twice nearly always works, and if it doesn't, the last good report is still the airport's own.
// The page reads the time inside it and won't use one that is too old.
const LAST = 'https://tulsa3d.com/api/weather/last', plain = (text, age) => new Response(text, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': `public, max-age=${age}` } });
async function weather(ctx) {
  const shelf = globalThis.caches?.default;
  try {
    const text = await report().catch(report);
    if (shelf) ctx.waitUntil(shelf.put(LAST, plain(text, 7200)));
    return plain(text, 300);
  } catch (e) {
    const old = await shelf?.match(LAST);
    console.error(JSON.stringify({ message: old ? 'weather failed, sent the last good report' : 'weather failed', error: String(e) }));
    if (old) return plain(await old.text(), 60);
    return new Response('Weather is unavailable right now.', { status: 502, headers: { 'cache-control': 'no-store' } });
  }
}

// A link to one place, like /city/enso, opens the same city. Only the title and address at the top change, so a text or a post shows the place's name.
async function place(request, env, slug) {
  const seen = request.headers.get('if-none-match');
  const page = await env.ASSETS.fetch(new Request(new URL('/city/', request.url), { headers: seen ? { 'if-none-match': seen } : {} }));
  const name = Object.hasOwn(PLACES, slug) && PLACES[slug].replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  if (!name || page.status !== 200) return page;
  const about = `Go straight to ${name} in the 3D city, under today's real sun and weather.`, link = `https://tulsa3d.com/city/${slug}`;
  const retitle = head => head.replace(/<title>[^<]*/, `<title>${name} in 3D | Tulsa3D`)
    .replace(/(<meta (?:property="og:title"|property="og:description"|property="og:url"|name="description") content=")[^"]*/g, (m, tag) => tag + (tag.includes('title') ? `${name}, downtown Tulsa in 3D` : tag.includes('url') ? link : about))
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${link}`);
  // the page is large and only its first lines change, so everything from <style> on passes straight through
  let start = new Uint8Array(0), done = false;
  const body = page.body.pipeThrough(new TransformStream({
    transform(chunk, c) {
      if (done) return c.enqueue(chunk);
      const all = new Uint8Array(start.length + chunk.length); all.set(start); all.set(chunk, start.length); start = all;
      const at = new TextDecoder('latin1').decode(all).indexOf('<style'); // one letter per byte, so this is a byte position
      if (at < 0) return;
      done = true; c.enqueue(new TextEncoder().encode(retitle(new TextDecoder().decode(all.subarray(0, at))))); c.enqueue(all.subarray(at));
    },
    flush(c) { if (!done) c.enqueue(start); },
  }));
  const headers = new Headers(page.headers); headers.delete('content-length');
  return new Response(body, { headers });
}

// The owner's own address, tulsa3d.com/me: this browser is left out of the visitor count from now on (see COUNT in build.mjs).
// The mark is set here because Safari forgets, after a week, anything a page writes for itself.
const owner = (path, url) => new Response(null, { status: 302, headers: { location: new URL(path === '/me' ? '/?me' : '/city/?me', url).href, 'set-cookie': 'mine=1; Path=/; Max-Age=34560000; Secure; SameSite=Lax', 'cache-control': 'no-store' } });

async function answer(request, env, ctx) {
    const path = new URL(request.url).pathname;
    if (path === '/api/weather') return weather(ctx);
    if (path === '/api/photo') return receive(request, env, ctx);
    if (path === '/me' || path === '/city/me') return owner(path, request.url);
    if (path === '/review' || path.startsWith('/review/')) return review(request, env);
    const to = path.match(/^\/city\/([\w-]+)\/?$/);
    if (to) return place(request, env, to[1].toLowerCase());
    return env.ASSETS.fetch(request);
}

export default {
  async fetch(request, env, ctx) {
    const r = await answer(request, env, ctx), out = new Response(r.body, r);
    for (const [k, v] of Object.entries(SAFE)) if (!out.headers.has(k)) out.headers.set(k, v); // the private pages bring stricter ones of their own
    return out;
  },
  scheduled(event, env, ctx) { ctx.waitUntil(remind(env)); },
};
