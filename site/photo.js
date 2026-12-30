// What happens to a photo on the phone, before anything is sent. Used by the form (send.js) and by the demo on the privacy page (xray.js).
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

// Whether the file carries the label AI tools put on pictures they made or changed (the news industry's standard one, which Google, OpenAI and Meta use).
// It only finds an honest label. A picture without one can still be fake, which is why a person looks too.
export function aiLabel(buf) {
  const s = new TextDecoder('latin1').decode(new Uint8Array(buf, 0, Math.min(buf.byteLength, 4e6)));
  return /compositeWithTrainedAlgorithmicMedia/.test(s) ? 'edited' : /trainedAlgorithmicMedia/.test(s) ? 'made' : '';
}

export async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const im = new Image(); im.src = url; await im.decode();
    const k = Math.min(1, 2560 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .86)); c.width = 0; if (!b) throw 0; return b;
  } finally { URL.revokeObjectURL(url); }
}
