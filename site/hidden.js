// Reads the notes a camera hides in a picture. Works on any file that carries them the usual way (JPEG, HEIC, PNG, WebP), and never on anything but the bytes it is given.
const AT = { 0x10f: 'make', 0x110: 'model', 0x131: 'software', 0x132: 'changed', 0x13b: 'artist', 0x8298: 'copyright', 0x10e: 'caption', 0x9003: 'taken', 0xa434: 'lens', 0xa431: 'serial', 0xa430: 'owner', 0x829a: 'shutter', 0x829d: 'aperture', 0x8827: 'iso' };
// plain names for the lot, so people can read them
const NAMES = { 271: 'Maker', 272: 'Model', 274: 'Which way up', 282: 'Dots per inch, across', 283: 'Dots per inch, down', 296: 'Dots measured in', 305: 'Software', 306: 'Last changed', 315: 'Photographer', 316: 'Phone name', 33432: 'Copyright', 270: 'Caption', 531: 'Color position', 33434: 'Shutter, seconds', 33437: 'Aperture', 34850: 'Exposure program', 34855: 'Light sensitivity (ISO)', 36864: 'Version', 36867: 'Taken', 36868: 'Saved', 36880: 'Time zone', 36881: 'Time zone when taken', 36882: 'Time zone when saved', 37121: 'Color parts', 37377: 'Shutter value', 37378: 'Aperture value', 37379: 'Brightness', 37380: 'Exposure change', 37381: 'Widest aperture', 37382: 'Distance to subject, meters', 37383: 'Light metering', 37384: 'Light source', 37385: 'Flash', 37386: 'Zoom, millimeters', 37396: 'Where it focused', 37500: 'Private notes from the maker', 37510: 'Comment', 37520: 'Fraction of a second, changed', 37521: 'Fraction of a second, taken', 37522: 'Fraction of a second, saved', 40960: 'Flashpix version', 40961: 'Color space', 40962: 'Width', 40963: 'Height', 41495: 'Kind of sensor', 41728: 'File source', 41729: 'Scene type', 41985: 'Special processing', 41986: 'Exposure mode', 41987: 'White balance', 41988: 'Digital zoom', 41989: 'Zoom, as on a film camera', 41990: 'Scene', 41991: 'Gain', 41992: 'Contrast', 41993: 'Saturation', 41994: 'Sharpness', 41996: 'Subject distance range', 42016: 'Photo ID number', 42032: 'Owner', 42033: 'Camera serial number', 42034: 'Lens range', 42035: 'Lens maker', 42036: 'Lens', 42037: 'Lens serial number', 42080: 'Combined picture', 256: 'Width', 257: 'Height', 50341: 'Print settings', 18246: 'Star rating' };
const PLACE = { 0: 'Location version', 1: 'North or south', 2: 'Latitude', 3: 'East or west', 4: 'Longitude', 5: 'Above or below sea level', 6: 'Height, meters', 7: 'Satellite time', 8: 'Satellites used', 9: 'Signal status', 10: 'Signal mode', 11: 'Signal precision', 12: 'Speed measured in', 13: 'Your speed', 14: 'Moving toward, measured from', 15: 'Moving toward', 16: 'Facing, measured from', 17: 'Facing, degrees', 18: 'Map system', 23: 'Target direction, measured from', 24: 'Target direction', 29: 'Satellite date', 31: 'Location could be off by, meters' };
const find = (b, s, from = 0, to = b.length) => { const w = [...s].map(c => c.charCodeAt(0)); for (let i = b.indexOf(w[0], from); i >= 0 && i < to; i = b.indexOf(w[0], i + 1)) if (w.every((c, k) => b[i + k] === c)) return i; return -1; };

import { aiLabel } from './photo.js';

export function hidden(buf) {
  const b = new Uint8Array(buf), out = { count: 0, all: [] };
  for (let e = find(b, 'Exif\0\0'); e >= 0; e = find(b, 'Exif\0\0', e + 6)) {
    const t = e + 6, le = b[t] === 0x49 && b[t + 1] === 0x49; if (!le && !(b[t] === 0x4d && b[t + 1] === 0x4d)) continue;
    try { read(new DataView(buf, t), le, out); } catch { /* cut short: keep what was read */ } break;
  }
  if (find(b, 'http://ns.adobe.com/xap/', 0, 4e6) >= 0 || find(b, 'x:xmpmeta', 0, 4e6) >= 0) { out.notes = true; out.count++; out.all.push(['Notes from an app', 'Yes']); }
  out.ai = aiLabel(buf); if (out.ai) { out.count++; out.all.push(['AI label', out.ai === 'made' ? 'Made with AI' : 'Changed with AI']); }
  return out;
}

function read(d, le, out) {
  const u16 = o => d.getUint16(o, le), u32 = o => d.getUint32(o, le), SIZE = [0, 1, 1, 2, 4, 8, 1, 1, 2, 4, 8, 4, 8];
  const dir = o => { const m = new Map(), n = u16(o); if (n > 500) throw 0; for (let k = 0; k < n; k++) m.set(u16(o + 2 + k * 12), o + 2 + k * 12); m.next = u32(o + 2 + n * 12); return m; };
  const at = e => { const n = SIZE[u16(e + 2)] * u32(e + 4); return n > 4 ? u32(e + 8) : e + 8; };
  const text = e => { let s = ''; for (let i = at(e), n = Math.min(120, u32(e + 4)); n-- > 0; i++) { const c = d.getUint8(i); if (!c) break; s += c < 32 ? ' ' : String.fromCharCode(c); } return s.trim(); };
  const num = (e, k = 0) => { const t = u16(e + 2), o = at(e) + k * SIZE[t]; return t === 3 ? u16(o) : t === 4 ? u32(o) : t === 1 ? d.getUint8(o) : u32(o) / u32(o + 4); };
  const main = dir(u32(4)), more = main.has(0x8769) ? dir(u32(main.get(0x8769) + 8)) : new Map(), gps = main.has(0x8825) ? dir(u32(main.get(0x8825) + 8)) : new Map();
  out.count += main.size + more.size + gps.size - main.has(0x8769) - main.has(0x8825);
  // every one of them, by name
  const show = e => { const t = u16(e + 2), n = u32(e + 4); if (t === 2) return text(e) || '(empty)'; if (t === 7 || t === 1 && n > 4 || t === 6 || n > 8) { const o = at(e), s = t === 7 && n < 9 ? Array.from({ length: n }, (_, i) => d.getUint8(o + i)) : []; return s.length && s.every(c => c > 31 && c < 127) ? String.fromCharCode(...s) : `${(n * SIZE[t]).toLocaleString('en-US')} byte${n * SIZE[t] === 1 ? '' : 's'} of code`; }
    return Array.from({ length: n }, (_, i) => { const v = t === 10 ? d.getInt32(at(e) + i * 8, le) / d.getInt32(at(e) + i * 8 + 4, le) : num(e, i); return Number.isFinite(v) ? String(Math.round(v * 1e4) / 1e4) : '0'; }).join(', '); };
  for (const [m, names] of [[main, NAMES], [more, NAMES], [gps, PLACE]]) for (const [k, e] of m) { if (k === 0x8769 || k === 0x8825) continue; let v; try { v = show(e); } catch { v = 'unreadable'; } out.all.push([names[k] || `Detail number ${k}`, v]); }
  for (const m of [main, more]) for (const [k, e] of m) if (AT[k]) try { const v = u16(e + 2) === 2 ? text(e) : num(e); if (v || v === 0) out[AT[k]] = v; } catch { /* skip it */ }
  try { if (main.next && dir(main.next).has(0x201)) { out.thumb = true; out.count++; out.all.push(['A second, tiny copy of the picture', 'Yes']); } } catch { /* no small copy */ }
  try {
    const deg = e => num(e) + num(e, 1) / 60 + num(e, 2) / 3600, lat = deg(gps.get(2)) * (text(gps.get(1)) === 'S' ? -1 : 1), lon = deg(gps.get(4)) * (text(gps.get(3)) === 'W' ? -1 : 1);
    if (Number.isFinite(lat) && Number.isFinite(lon) && (lat || lon)) { out.lat = lat; out.lon = lon; }
    if (gps.has(17)) { const v = num(gps.get(17)); if (Number.isFinite(v)) out.dir = Math.round(v) % 360; }
    if (gps.has(6)) { const v = num(gps.get(6)); if (Number.isFinite(v)) out.high = Math.round(v * 3.28084); }
  } catch { /* no location */ }
}

// the ones worth knowing about, in plain words: what it is, what it says, and why it matters
export const COMP = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'], way = d => COMP[Math.round(d / 45) % 8];
export function when(s) { const m = String(s || '').match(/^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d)/); if (!m || m[1] === '0000') return ''; const d = new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]); return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) + ' at ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); }
export const camera = h => h.model ? (h.make && !h.model.toLowerCase().startsWith(h.make.toLowerCase().split(' ')[0]) ? h.make + ' ' : '') + h.model : '';
export function tell(h) {
  const at = h.lat !== undefined, time = when(h.taken || h.changed), cam = camera(h);
  return [
    at && ['Exact spot', `${h.lat.toFixed(5)}, ${h.lon.toFixed(5)}`, 'Close enough to pick out one front door. If you took it at home, this is your home address.'],
    h.dir !== undefined && ['Which way you faced', `${way(h.dir)[0].toUpperCase() + way(h.dir).slice(1)}, ${h.dir}°`, 'Handy for us. It tells us which wall you photographed.'],
    h.high !== undefined && ['How high up', `${h.high.toLocaleString('en-US')} feet above sea level`, 'Sometimes enough to guess the floor.'],
    time && ['When', time, 'Down to the minute. A few of these add up to a routine.'],
    cam && ['Your phone or camera', cam, 'The kind you carry.'], h.lens && h.lens !== cam && ['Lens', h.lens, ''], h.software && ['Software', h.software, 'What it was running, or the app that edited it.'],
    h.owner && ['Owner', h.owner, 'A name saved in the camera.'], h.artist && ['Photographer', h.artist, 'A name saved in the camera.'], h.serial && ['Serial number', h.serial, 'The same number is in every photo this camera takes.'],
    h.caption && ['Caption', h.caption, ''], h.thumb && ['A second, tiny copy', 'Yes', 'Some apps forget to update it, so it can show what you cropped out.'], h.notes && ['Notes from an app', 'Yes', 'Left by whatever edited or sorted it.'],
    h.ai && ['AI label', h.ai === 'made' ? 'Made with AI' : 'Changed with AI', h.ai === 'made' ? 'Our form would turn this one down. We need the real Tulsa.' : 'We would keep that one word, so a person knows to double-check.'],
  ].filter(Boolean);
}
