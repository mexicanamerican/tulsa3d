# Hosting

The site is one Cloudflare Worker. The landing page, the simulator and the weather work with no setup beyond `npm run deploy`.

The photo form stays off, and offers an email address instead, until all of this exists:

| Setting | What it is |
| --- | --- |
| `PHOTOS` | A private R2 bucket. Objects under `new/` expire after 30 days. |
| `SEND_LIMIT` | A rate limit binding, counted per visitor |
| `TURNSTILE_SITE_KEY`, `SITE_HOSTS` | The Turnstile widget's public key, and the site's host name |
| `TURNSTILE_SECRET` | Secret. Never in this repository. |
| `ACCESS_TEAM`, `ACCESS_AUD` | The Cloudflare Access team address and application tag that guard `/review` |
| `MAIL`, `REVIEW_EMAIL` | Optional. A once-a-day reminder. `REVIEW_EMAIL` is a secret. |

## What protects it

- Nothing sent in is ever shown to the public. There is no address that serves it except `/review`, which checks the sign-in on every request.
- Photos are redrawn on the phone, then checked and stripped again on the server. Only JPEG is accepted.
- Turnstile, a rate limit, size limits and a cap on how much can wait keep bots from filling the bucket.
- `npm test` includes [an attack list](../tests/photos.mjs). Add to it when you change `photos.js`.

## Visitor counts

Off for now. The site is registered in Cloudflare Web Analytics, which is free, sets no cookies and collects no personal data. To start counting, set `on: true` in `COUNT` at the top of `build.mjs` and push. Each place has its own address, so the numbers also show which places people open from a link. They appear in the Cloudflare dashboard under Web Analytics.
