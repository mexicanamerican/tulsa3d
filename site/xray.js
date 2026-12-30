// "What's hiding in your photo?" on the privacy page. Nothing here sends anything: no fetch after the page has loaded, so it works in airplane mode.
// It uses the real parts: the form's own shrinking (photo.js), the server's own cleaner (jpeg.js) and the finder that matches a photo to a building.
import { shrink } from './photo.js';
import { hidden } from './hidden.js';
import { cleanJpeg } from '../jpeg.js';
import { locate, nearby, toMap } from '../finder.js';

const $ = i => document.getElementById(i), el = (t, p, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
const NS = 'http://www.w3.org/2000/svg', sv = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
const COMP = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'], way = d => COMP[Math.round(d / 45) % 8], size = n => n > 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.round(n / 1e3) + ' KB';
let urls = [], turn = 0; const pic = b => { const u = URL.createObjectURL(b); urls.push(u); return u; };
const sample = fetch('/sample.jpg').then(r => r.ok ? r.blob() : null).catch(() => null); // got ready with the page, so the button works with no signal too

function when(s) { const m = String(s || '').match(/^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d)/); if (!m || m[1] === '0000') return ''; const d = new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]); return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) + ' at ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); }

function map(at, dir, id) {
  const R = 170, s = sv('svg', { viewBox: `${-R} ${-R} ${2 * R} ${2 * R}`, role: 'img', 'aria-label': 'Small map of downtown Tulsa with a dot where the photo was taken' }), Y = p => `${(p[0] - at[0]).toFixed(1)} ${(at[1] - p[1]).toFixed(1)}`;
  for (const b of nearby(at, 300)) s.append(sv('path', { d: 'M' + b.p.map(Y).join('L') + 'Z', class: b.id === id ? 'hit' : 'bl' }));
  if (dir !== undefined) { const a = [dir - 26, dir + 26].map(v => v * Math.PI / 180), r = 118; s.append(sv('path', { class: 'cone', d: `M0 0L${a.map(v => `${(Math.sin(v) * r).toFixed(1)} ${(-Math.cos(v) * r).toFixed(1)}`).join('L')}Z` })); }
  s.append(sv('circle', { r: 15, class: 'halo' }), sv('circle', { r: 7, class: 'dot' })); return s;
}

async function show(file, ours) {
  const mine = ++turn; for (const u of urls) URL.revokeObjectURL(u); urls = []; $('xmsg').textContent = 'Looking inside';
  let buf, h; try { buf = await file.arrayBuffer(); h = hidden(buf); } catch { $('xmsg').textContent = "That file wouldn't open. Try another photo."; return; }
  let small = null, clean = null; try { small = await shrink(file); clean = cleanJpeg(new Uint8Array(await small.arrayBuffer())); } catch { /* this browser can't draw that kind of picture */ }
  const left = clean ? hidden(await clean.arrayBuffer()).count : null; if (mine !== turn) return;
  if (!small && !h.count) { $('xmsg').textContent = "That isn't a photo we can open. Try another one."; $('xo').hidden = true; return; }
  $('xmsg').textContent = ours ? 'This is our sample. The place, time and phone in it are made up.' : small ? '' : "This browser can't show that kind of picture, but it can still read what's inside.";
  const at = h.lat === undefined ? null : toMap(h.lat, h.lon), far = at && Math.hypot(...at), town = at && nearby(at, 400).some(b => b.d < 150), found = town ? locate({ at, dir: h.dir ?? null }) : null, time = when(h.taken || h.changed);
  const cam = h.model ? (h.make && !h.model.toLowerCase().startsWith(h.make.toLowerCase().split(' ')[0]) ? h.make + ' ' : '') + h.model : '', spot = found?.name ? `by ${/(Center|Tower|Building|Hotel|Dome|Depot|Library|Courthouse|Museum)$/.test(found.name) && !/^the /i.test(found.name) ? 'the ' : ''}${found.name}` : town ? 'in downtown Tulsa' : at ? far < 160934 ? `${Math.max(1, Math.round(far / 1609))} miles ${way((Math.atan2(at[0], at[1]) * 180 / Math.PI + 360) % 360)} of downtown Tulsa` : 'a long way from Tulsa' : '';

  // 1: what it was carrying
  const tell = [spot && `you were ${spot}`, time && `it was ${time}`, cam && `you were holding ${/^[aeiou]/i.test(cam) ? 'an' : 'a'} ${cam}`].filter(Boolean);
  $('x1h').textContent = h.count ? `Your photo was carrying ${h.count} hidden detail${h.count === 1 ? '' : 's'}.`.replace('Your', ours ? 'This' : 'Your') : 'Nothing hidden in this one.';
  $('x1p').textContent = tell.length ? `Without anyone looking at the picture, it says ${tell.join(tell.length > 2 ? ', ' : ' and ').replace(/, (?=[^,]*you were holding)/, ', and ')}.` : h.count ? 'No place, time or phone, just how the picture was made.' : "Somebody already took it out. Many apps do, and some phones hide the location from websites. Try one straight from your camera, or our sample.";
  const rows = [
    at && ['Exact spot', `${h.lat.toFixed(5)}, ${h.lon.toFixed(5)}`, 'Close enough to pick out one front door. If you took it at home, this is your home address.'],
    h.dir !== undefined && ['Which way you faced', `${way(h.dir)[0].toUpperCase() + way(h.dir).slice(1)}, ${h.dir}°`, 'Handy for us. It tells us which wall you photographed.'],
    h.high !== undefined && ['How high up', `${h.high.toLocaleString('en-US')} feet above sea level`, 'Sometimes enough to guess the floor.'],
    time && ['When', time, 'Down to the minute. A few of these add up to a routine.'],
    cam && ['Your phone or camera', cam, 'The kind you carry.'], h.lens && h.lens !== cam && ['Lens', h.lens, ''], h.software && ['Software', h.software, 'What it was running, or the app that edited it.'],
    h.owner && ['Owner', h.owner, 'A name saved in the camera.'], h.artist && ['Photographer', h.artist, 'A name saved in the camera.'], h.serial && ['Serial number', h.serial, 'The same number is in every photo this camera takes.'],
    h.caption && ['Caption', h.caption, ''], h.thumb && ['A second, tiny copy', 'Yes', 'Some apps forget to update it, so it can show what you cropped out.'], h.notes && ['Notes from an app', 'Yes', 'Left by whatever edited or sorted it.'],
    h.ai && ['AI label', h.ai === 'made' ? 'Made with AI' : 'Changed with AI', h.ai === 'made' ? 'Our form would turn this one down. We need the real Tulsa.' : 'We would keep that one word, so a person knows to double-check.'],
  ].filter(Boolean);
  $('xl').replaceChildren(...rows.map(([a, v, why]) => el('li', {}, el('span', {}, a), el('b', {}, String(v).slice(0, 120)), ...(why ? [el('small', {}, why)] : []))));
  const listed = rows.length; $('xmore').textContent = h.count > listed && h.count ? `The rest is camera settings: shutter, zoom, color and so on.` : '';
  const im = $('xim'); im.hidden = !small; if (small) im.src = pic(small); $('xmap').replaceChildren(...(town ? [map(at, h.dir, found?.id), el('p', {}, 'Drawn on your phone from our own map.')] : [])); $('xsee').classList.toggle('one', !small || !town);

  // 2: the cleaning, for real
  $('x2').hidden = !clean; if (clean) { $('xa').textContent = h.count; const less = clean.size < file.size; $('xas').textContent = less ? size(file.size) : ''; $('xb').textContent = left; $('xbs').textContent = less ? size(clean.size) : ''; $('xcim').src = pic(clean); }

  // 3: what would be kept
  $('xk').replaceChildren(...[['The cleaned photo', clean ? size(clean.size) : 'Yes'], ['What you say it shows', '"' + (found?.name || 'The pizza place by the Blue Dome') + '"'], ['The building it matches', found?.name ? `${found.name}${found.side ? `, ${found.side} side` : ''}` : town ? 'One without a name on our map' : 'We work it out from the signs and your words'], ['What the computer reads', 'Signs, street numbers, floors and the wall'], ['Your note and first name', 'Only if you typed them'], ['When you sent it', new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric' })]].map(([a, v]) => el('li', {}, el('span', {}, a), el('b', {}, v))));
  $('xno').textContent = `Not kept: ${[at && 'the exact spot', h.dir !== undefined && 'the direction', time && 'when you took it', cam && 'your phone', h.count && 'anything else that was hidden'].filter(Boolean).join(', ') || 'nothing to leave out, it was already clean'}.`;
  $('xo').hidden = false; $('xo').focus({ preventScroll: true }); $('xo').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}
$('xf').onchange = e => { const f = e.target.files[0]; if (f) show(f, false); e.target.value = ''; };
$('xs').onclick = async () => { const b = await sample; if (b) show(b, true); else $('xmsg').textContent = "Our sample didn't load. Try one of your own."; };
$('xc').onclick = () => { turn++; for (const u of urls) URL.revokeObjectURL(u); urls = []; $('xo').hidden = true; $('xim').removeAttribute('src'); $('xcim').removeAttribute('src'); $('xl').replaceChildren(); $('xmap').replaceChildren(); $('xk').replaceChildren(); $('xmsg').textContent = 'Cleared.'; $('see').scrollIntoView(); };
