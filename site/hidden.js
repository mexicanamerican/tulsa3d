// Reads the notes a camera hides in a picture. Works on any file that carries them the usual way (JPEG, HEIC, PNG, WebP), and never on anything but the bytes it is given.
const AT = { 0x10f: 'make', 0x110: 'model', 0x131: 'software', 0x132: 'changed', 0x13b: 'artist', 0x8298: 'copyright', 0x10e: 'caption', 0x9003: 'taken', 0xa434: 'lens', 0xa431: 'serial', 0xa430: 'owner', 0x829a: 'shutter', 0x829d: 'aperture', 0x8827: 'iso' };
const find = (b, s, from = 0, to = b.length) => { const w = [...s].map(c => c.charCodeAt(0)); for (let i = b.indexOf(w[0], from); i >= 0 && i < to; i = b.indexOf(w[0], i + 1)) if (w.every((c, k) => b[i + k] === c)) return i; return -1; };

import { aiLabel } from './photo.js';

export function hidden(buf) {
  const b = new Uint8Array(buf), out = { count: 0 };
  for (let e = find(b, 'Exif\0\0'); e >= 0; e = find(b, 'Exif\0\0', e + 6)) {
    const t = e + 6, le = b[t] === 0x49 && b[t + 1] === 0x49; if (!le && !(b[t] === 0x4d && b[t + 1] === 0x4d)) continue;
    try { read(new DataView(buf, t), le, out); } catch { /* cut short: keep what was read */ } break;
  }
  if (find(b, 'http://ns.adobe.com/xap/', 0, 4e6) >= 0 || find(b, 'x:xmpmeta', 0, 4e6) >= 0) { out.notes = true; out.count++; }
  out.ai = aiLabel(buf); if (out.ai) out.count++;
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
  for (const m of [main, more]) for (const [k, e] of m) if (AT[k]) try { const v = u16(e + 2) === 2 ? text(e) : num(e); if (v || v === 0) out[AT[k]] = v; } catch { /* skip it */ }
  try { if (main.next && dir(main.next).has(0x201)) { out.thumb = true; out.count++; } } catch { /* no small copy */ }
  try {
    const deg = e => num(e) + num(e, 1) / 60 + num(e, 2) / 3600, lat = deg(gps.get(2)) * (text(gps.get(1)) === 'S' ? -1 : 1), lon = deg(gps.get(4)) * (text(gps.get(3)) === 'W' ? -1 : 1);
    if (Number.isFinite(lat) && Number.isFinite(lon) && (lat || lon)) { out.lat = lat; out.lon = lon; }
    if (gps.has(17)) { const v = num(gps.get(17)); if (Number.isFinite(v)) out.dir = Math.round(v) % 360; }
    if (gps.has(6)) { const v = num(gps.get(6)); if (Number.isFinite(v)) out.high = Math.round(v * 3.28084); }
  } catch { /* no location */ }
}
