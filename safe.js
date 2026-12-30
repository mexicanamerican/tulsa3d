// Sent with every page. They tell the browser to stay on the secure address, not to guess at file types, not to let another site
// put ours inside a frame, and that we never ask for the camera, microphone or location. Taking a photo in the photo form still works.
// build.mjs puts them on the files, worker.js on everything it answers itself.
export const SAFE = {
  'strict-transport-security': 'max-age=15552000',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'SAMEORIGIN',
  'content-security-policy': "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'",
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
};
