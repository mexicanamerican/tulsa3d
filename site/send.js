// The "Send a photo" form. Photos are redrawn small on the phone before they leave it, which also removes everything the camera hid in them.
import { whereTaken, shrink } from './photo.js';
import { hidden, tell } from './hidden.js';
const $ = i => document.getElementById(i), D = $('send'), F = D.querySelector('form');
let inside = [], photos = [], osm = '', spot = '', ai = '', key, widget, token = '', busy = false;
const say = (t, bad) => { $('smsg').textContent = t; $('smsg').className = bad ? 'bad' : ''; };

export function openSend(where = '', id = '') {
  F.reset(); photos = []; inside = []; spot = ai = ''; thumbs(); osm = id; F.where.value = where; say(''); D.classList.remove('done'); D.showModal(); human();
}

const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
async function human() { // Cloudflare's check that you're a person, loaded only when the form is open
  try {
    if (!key) { const r = await fetch('/api/photo'); if (!r.ok) throw 0; key = (await r.json()).key; }
    if (!window.turnstile) await load('https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit');
    if (widget) return turnstile.reset(widget);
    widget = turnstile.render('#sbot', { sitekey: key, action: 'photo', theme: 'light', size: 'flexible', callback: t => { token = t; }, 'expired-callback': () => { token = ''; }, 'error-callback': () => { token = ''; } });
  } catch { D.classList.add('mail'); }
}

function thumbs() {
  $('sth').replaceChildren(...photos.map((b, i) => { const q = document.createElement('button'), m = new Image(); q.type = 'button'; q.setAttribute('aria-label', `Remove photo ${i + 1}`); m.src = URL.createObjectURL(b); m.onload = () => URL.revokeObjectURL(m.src); m.alt = ''; q.append(m); q.onclick = () => { photos.splice(i, 1); inside.splice(i, 1); thumbs(); }; return q; }));
  $('sadd').textContent = photos.length ? 'Add another photo' : 'Take or choose a photo'; $('sadd').parentElement.hidden = photos.length > 2;
  // what each photo was carrying, so people can see what comes out
  const n = inside.reduce((s, h) => s + h.count, 0), row = ([a, v]) => { const d = document.createElement('div'), p = document.createElement('span'), q = document.createElement('span'); p.textContent = a; q.textContent = String(v).slice(0, 120); q.style.color = 'inherit'; d.append(p, q); return d; }, title = t => { const b = document.createElement('b'); b.textContent = t; return b; };
  $('shid').hidden = !n; $('shs').textContent = `${n} hidden detail${n === 1 ? '' : 's'} in ${photos.length > 1 ? 'these photos' : 'this photo'}. See ${n === 1 ? 'it' : 'them'}`;
  $('shl').replaceChildren(...inside.flatMap((h, i) => h.count ? [...(inside.length > 1 ? [title(`Photo ${i + 1}`)] : []), ...tell(h).map(row), title('All of it'), ...h.all.map(row)] : []));
}
F.photo.onchange = async () => {
  const picked = [...F.photo.files].slice(0, 3 - photos.length); F.photo.value = ''; if (!picked.length) return; say('Getting your photo ready');
  try { for (const f of picked) { const buf = await f.arrayBuffer(), h = hidden(buf); if (h.ai === 'made') { say("That file says it was made with AI. We need the real Tulsa, so pick a photo you took.", true); thumbs(); return; } const small = await shrink(f); ai ||= h.ai; spot ||= whereTaken(buf); photos.push(small); inside.push(h); } say(''); } catch { say("That file isn't a photo we can open. Try another one.", true); } thumbs();
};
F.onsubmit = async e => {
  e.preventDefault(); if (busy) return;
  if (!photos.length && !F.note.value.trim()) return say('Add a photo, or tell us what you know.', true);
  if (!token) return say('One moment, still checking that you are a person. Then tap Send again.', true);
  busy = true; $('sgo').disabled = true; say('Sending');
  const d = new FormData(); for (const k of ['where', 'note', 'name']) d.set(k, F[k].value); d.set('osm', osm); d.set('spot', spot); d.set('ai', ai); d.set('own', F.own.checked ? 'yes' : ''); d.set('cf-turnstile-response', token); photos.forEach((b, i) => d.append('photo', b, `${i + 1}.jpg`));
  try { const r = await fetch('/api/photo', { method: 'POST', body: d }), m = (await r.json()).message; if (r.ok) { D.classList.add('done'); $('sok').focus(); } else say(m, true); }
  catch { say("That didn't go through. Check your signal and try again.", true); }
  busy = false; $('sgo').disabled = false; token = ''; if (widget) turnstile.reset(widget);
};
for (const b of D.querySelectorAll('[data-close]')) b.onclick = () => D.close();
D.onclick = e => { if (e.target === D && !photos.length && !F.note.value) D.close(); };
$('again').onclick = () => openSend();
// put together here so address collectors don't pick it up from the page
for (const a of document.querySelectorAll('[data-mail]')) a.onclick = () => { a.href = 'mailto:' + ['photos', 'tulsa3d.com'].join('@') + '?subject=' + encodeURIComponent('Photo: ' + (F.where.value || 'downtown Tulsa')); };
