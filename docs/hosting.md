# Hosting

The site is one Cloudflare Worker. The landing page, the simulator and the weather work with no setup beyond `npm run deploy`.

After every push to `main`, the "Live site" check on GitHub waits for Cloudflare, then makes sure tulsa3d.com is serving that version. It can also be run by hand from the Actions tab.

The photo form stays off, and offers an email address instead, until all of this exists:

| Setting | What it is |
| --- | --- |
| `PHOTOS` | A private R2 bucket. Objects under `new/` expire after 30 days. |
| `SEND_LIMIT` | A rate limit binding, counted per visitor |
| `TURNSTILE_SITE_KEY`, `SITE_HOSTS` | The Turnstile widget's public key, and the site's host name |
| `TURNSTILE_SECRET` | Secret. Never in this repository. |
| `ACCESS_TEAM`, `ACCESS_AUD` | The Cloudflare Access team address and application tag that guard `/review` |
| `AI` | Optional. Cloudflare Workers AI, which reads the signs. Without it, photos are matched from the words and the phone's location only. |
| `MAIL`, `REVIEW_EMAIL` | Optional. A once-a-day reminder. `REVIEW_EMAIL` is a secret. |

## What protects it

- Nothing sent in is ever shown to the public. There is no address that serves it except `/review`, which checks the sign-in on every request.
- Photos are redrawn on the phone, then checked and stripped again on the server. Only JPEG is accepted.
- Turnstile, a rate limit, size limits and a cap on how much can wait keep bots from filling the bucket.
- `npm test` includes [an attack list](../tests/photos.mjs). Add to it when you change `photos.js`.

## Finding the building

Each photo sent in is matched to a building and a wall before anyone looks at it (`finder.js`), from three things: what the sender typed, the signs Workers AI reads in the picture, and where the phone was and which way it pointed, if it saved that. The phone's location is used once and never stored.

On `/review`, the match is on a small map with the reasons under it. Tap another building, type its name or change the side to correct it, then Approve. The photo moves to `kept/`, and `place` in its `info.json` has everything needed to build from: the map ID, the name, the position in our map's metres and in latitude and longitude, the side, and both ends of the wall. `read` has the signs, the wall and the floors as the reader saw them. Check those against the photo. They are a head start, not the truth.

Reading a photo takes about 270 neurons. The first 10,000 a day are free, which is roughly 37 photos. After that it's about a third of a cent each.

## Keeping it quick

The city opens first, with about 810 KB to download. Everything else comes later, when it can't get in the way:

- **Rooms** (`cities/tulsa/rooms/`) are fetched and set up in small steps after the city is on screen, and wait while the camera is moving. The one you are headed for goes first. A new room adds nothing to the opening.
- **Storm recordings** are fetched the first time a storm is heard. Songs, when you get near a stage.
- **Files in `/f/`** have a fingerprint in their name and are kept by the browser for good, so a return visit fetches only what changed. The front page collects the city's files in the background.

`tests/size.mjs` fails if the opening goes over 885 KB or a room over 60 KB.

## Visitor counts

On. Cloudflare Web Analytics is free, sets no cookies and collects no personal data. The numbers are in the Cloudflare dashboard under Web Analytics. Each place has its own address, so they also show which places people open from a link.

Only tulsa3d.com is counted, not copies. Open `https://tulsa3d.com/me` once on each phone, computer or browser you use, and it is left out from then on. A note on the page confirms it. Putting `?me` on the end of any address does the same, and so does opening `/review`. To stop counting, set `on: false` in `COUNT` in `build.mjs`. In the city, that browser also gets a small number under the info button: how many times a second the picture is drawn. Tap it for more. Visitors never see or download it.
