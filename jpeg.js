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
