// The "Send a photo" form. Photos are redrawn small on the phone before they leave it, which also removes everything the camera hid in them.
const $ = i => document.getElementById(i), D = $('send'), F = D.querySelector('form');
let photos = [], osm = '', spot = '', key, widget, token = '', busy = false;
const say = (t, bad) => { $('smsg').textContent = t; $('smsg').className = bad ? 'bad' : ''; };

export function openSend(where = '', id = '') {
  F.reset(); photos = []; spot = ''; thumbs(); osm = id; F.where.value = where; say(''); D.classList.remove('done'); D.showModal(); human();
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

// Where the photo was taken and which way the phone pointed, if the phone wrote it down. Used once to find the building, then thrown away.
export function whereTaken(buf) {
  try {
    const d = new DataView(buf); let i = 2; if (d.getUint16(0) !== 0xffd8) return '';
    while (i < d.byteLength - 10 && !(d.getUint16(i) === 0xffe1 && d.getUint32(i + 4) === 0x45786966)) { if (d.getUint8(i) !== 0xff || d.getUint8(i + 1) === 0xda) return ''; i += 2 + d.getUint16(i + 2); }
    const t = i + 10, le = d.getUint16(t) === 0x4949, u16 = o => d.getUint16(t + o, le), u32 = o => d.getUint32(t + o, le);
    const tags = o => { const m = {}; for (let n = u16(o), k = 0; k < n; k++) m[u16(o + 2 + k * 12)] = o + 2 + k * 12; return m; }, g = tags(u32(tags(u32(4))[0x8825] + 8));
    const num = (e, k = 0) => u32(u32(e + 8) + k * 8) / u32(u32(e + 8) + k * 8 + 4), deg = e => num(e) + num(e, 1) / 60 + num(e, 2) / 3600, letter = e => String.fromCharCode(d.getUint8(t + e + 8));
    const lat = deg(g[2]) * (letter(g[1]) === 'S' ? -1 : 1), lon = deg(g[4]) * (letter(g[3]) === 'W' ? -1 : 1), dir = g[17] ? num(g[17]) : NaN;
    return Number.isFinite(lat) && Number.isFinite(lon) ? [lat.toFixed(6), lon.toFixed(6), Number.isFinite(dir) ? Math.round(dir) % 360 : ''].join() : '';
  } catch { return ''; }
}

async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const im = new Image(); im.src = url; await im.decode();
    const k = Math.min(1, 2560 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .86)); c.width = 0; if (!b) throw 0; return b;
  } finally { URL.revokeObjectURL(url); }
}
function thumbs() {
  $('sth').replaceChildren(...photos.map((b, i) => { const q = document.createElement('button'), m = new Image(); q.type = 'button'; q.setAttribute('aria-label', `Remove photo ${i + 1}`); m.src = URL.createObjectURL(b); m.onload = () => URL.revokeObjectURL(m.src); m.alt = ''; q.append(m); q.onclick = () => { photos.splice(i, 1); thumbs(); }; return q; }));
  $('sadd').textContent = photos.length ? 'Add another photo' : 'Take or choose a photo'; $('sadd').parentElement.hidden = photos.length > 2;
}
F.photo.onchange = async () => {
  const picked = [...F.photo.files].slice(0, 3 - photos.length); F.photo.value = ''; if (!picked.length) return; say('Getting your photo ready');
  try { for (const f of picked) { spot ||= whereTaken(await f.slice(0, 262144).arrayBuffer()); photos.push(await shrink(f)); } say(''); } catch { say("That file isn't a photo we can open. Try another one.", true); } thumbs();
};
F.onsubmit = async e => {
  e.preventDefault(); if (busy) return;
  if (!photos.length && !F.note.value.trim()) return say('Add a photo, or tell us what you know.', true);
  if (!token) return say('One moment, still checking that you are a person. Then tap Send again.', true);
  busy = true; $('sgo').disabled = true; say('Sending');
  const d = new FormData(); for (const k of ['where', 'note', 'name']) d.set(k, F[k].value); d.set('osm', osm); d.set('spot', spot); d.set('own', F.own.checked ? 'yes' : ''); d.set('cf-turnstile-response', token); photos.forEach((b, i) => d.append('photo', b, `${i + 1}.jpg`));
  try { const r = await fetch('/api/photo', { method: 'POST', body: d }), m = (await r.json()).message; if (r.ok) { D.classList.add('done'); $('sok').focus(); } else say(m, true); }
  catch { say("That didn't go through. Check your signal and try again.", true); }
  busy = false; $('sgo').disabled = false; token = ''; if (widget) turnstile.reset(widget);
};
for (const b of D.querySelectorAll('[data-close]')) b.onclick = () => D.close();
D.onclick = e => { if (e.target === D && !photos.length && !F.note.value) D.close(); };
$('again').onclick = () => openSend();
// put together here so address collectors don't pick it up from the page
for (const a of document.querySelectorAll('[data-mail]')) a.onclick = () => { a.href = 'mailto:' + ['photos', 'tulsa3d.com'].join('@') + '?subject=' + encodeURIComponent('Photo: ' + (F.where.value || 'downtown Tulsa')); };
