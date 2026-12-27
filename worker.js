// Serves the site, plus two small jobs: the latest airport weather report for Tulsa, and photos sent in by phone (photos.js).
// The weather service does not allow browsers on other sites to call it, so the page asks us and we ask it.
import { receive, review, remind } from './photos.js';

const REPORT = 'https://aviationweather.gov/api/data/metar?ids=KTUL&format=raw';

async function weather() {
  try {
    const r = await fetch(REPORT, {
      headers: { 'user-agent': 'tulsa3d.com (https://github.com/mexicanamerican/tulsa3d)' },
      cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 300, '300-599': -1 } }, // one real request every five minutes, however many visitors
      signal: AbortSignal.timeout(8000),
    });
    const text = r.ok ? (await r.text()).trim() : '';
    if (!/KTUL \d{6}Z/.test(text)) throw new Error(`weather service answered ${r.status}`);
    return new Response(text, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=300' } });
  } catch (e) {
    console.error(JSON.stringify({ message: 'weather failed', error: String(e) }));
    return new Response('Weather is unavailable right now.', { status: 502, headers: { 'cache-control': 'no-store' } });
  }
}

export default {
  fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === '/api/weather') return weather();
    if (path === '/api/photo') return receive(request, env);
    if (path === '/review' || path.startsWith('/review/')) return review(request, env);
    return env.ASSETS.fetch(request);
  },
  scheduled(event, env, ctx) { ctx.waitUntil(remind(env)); },
};
