// Is tulsa3d.com serving exactly what is on main? Run by GitHub after every push to main. Cloudflare takes a minute or two to put a push live, so it keeps looking for a while.
// By hand: npm run build && node tests/live.mjs
import fs from 'node:fs';
import { createHash } from 'node:crypto';
const SITE = process.env.SITE || 'https://tulsa3d.com', MINUTES = +(process.env.MINUTES || 8);
const sha = d => createHash('sha256').update(d).digest('hex').slice(0, 12), wait = s => new Promise(r => setTimeout(r, s * 1000));
const get = async path => { const r = await fetch(SITE + path, { headers: { 'user-agent': 'Mozilla/5.0 (Tulsa3D live check)', accept: '*/*', 'cache-control': 'no-cache' }, signal: AbortSignal.timeout(30000) }); return { status: r.status, body: Buffer.from(await r.arrayBuffer()) } };
const names = html => [...new Set(String(html).match(/\/f\/[\w.-]+/g) || [])].sort();

// The build leaves a stamp made from everything in it. Until the site answers with the same one, this version isn't up, even if every file it loads is the same as before.
const stamp = fs.readFileSync('public/version.txt', 'utf8').trim();
const stampProblem = async () => { const r = await get('/version.txt?' + Date.now()), v = String(r.body).trim(); return r.status !== 200 ? 'the site has no version stamp yet' : v !== stamp ? `the site is on version ${v.slice(0, 16)}, not ${stamp} yet` : '' };
// pages can be touched up on the way out, so they are matched by the files they load. Every one of those files must match to the last byte
const pages = { '/': 'public/index.html', '/city/': 'public/city/index.html' };
const pageProblem = async () => { for (const [path, file] of Object.entries(pages)) { const r = await get(path); if (r.status !== 200) return `${path} answered ${r.status}`; const a = names(fs.readFileSync(file)).join(), b = names(r.body).join(); if (a !== b) return `${path} is not this version yet` } };
const fileProblems = async () => { const bad = []; for (const f of fs.readdirSync('public/f')) { const r = await get('/f/' + f); if (r.status !== 200) bad.push(`/f/${f} answered ${r.status}`); else if (sha(r.body) !== sha(fs.readFileSync('public/f/' + f))) bad.push(`/f/${f} is different`) } const p = await get('/city/the-blue-dome'); if (p.status !== 200) bad.push(`a link to a place answered ${p.status}`); return bad };

const end = Date.now() + MINUTES * 60000; let why;
for (;;) {
  try { why = await stampProblem() || await pageProblem(); if (!why) { const bad = await fileProblems(); why = bad.join(', ') } } catch (e) { why = `could not reach the site: ${e.cause?.code || e.message}` }
  if (!why) { console.log(`PASS ${SITE} is serving this version (${stamp}): ${fs.readdirSync('public/f').length} files match`); process.exit(0) }
  if (Date.now() > end) { console.log(`FAIL after ${MINUTES} minutes: ${why}`); process.exit(1) }
  console.log(`waiting: ${why}`); await wait(15);
}
