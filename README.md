<p align="center"><a href="https://tulsa3d.com"><img src="docs/social-preview.jpg" alt="Tulsa3D: downtown Tulsa in 3D, with the Tulsa flag flying over the BOK Tower. Finished buildings are solid, the rest are outlines."></a></p>

# Tulsa3D

Downtown Tulsa in your browser, running on the city's real time, sun and weather. Fly over it, land on a street, and walk into the BOK Center, Cain's Ballroom, the Mayo Hotel, Union Depot, the Philtower and Philcade lobbies (with the 1929 tunnel under 5th Street between them), the tiled lobby of the Pythian Building, the Blue Dome or Boston Avenue Church. Two miles southeast, Utica Square is there too, with Salt Yoga open inside. A little farther south is Philbrook: the villa, its rooms, and the gardens all the way down to the temple. It works on a phone.

**[tulsa3d.com](https://tulsa3d.com)** · **[Enter the city](https://tulsa3d.com/city/)** · **[How to help](CONTRIBUTING.md)**

94 of the 1,660 mapped buildings match their real photos so far. The rest are plain blocks. If you know this city, you can fix that.

| | |
| --- | --- |
| ![The Tulsa skyline at sunset](site/sunset.jpg) | ![Inside the BOK Center lobby](site/lobby.jpg) |
| ![The Philtower lobby and its carved vaults](site/philtower.jpg) | ![A band on stage at Cain's Ballroom](site/cains.jpg) |
| ![The Father's Day storm at night](site/storm.jpg) | ![The Centennial Clock at 3rd and Boston](site/clock.jpg) |

## Help build it

You don't need to write code, or own a computer. On your phone, open [tulsa3d.com](https://tulsa3d.com), tap **Send a photo**, and send any picture you took of Tulsa.

With a GitHub account you can also:

- **[Photograph a building](https://github.com/mexicanamerican/tulsa3d/issues/new?template=photos.yml)** from the sidewalk
- **[Tell us what's wrong](https://github.com/mexicanamerican/tulsa3d/issues/new?template=correction.yml)**: a sign, a color, a missing story
- **[Record a real sound](https://github.com/mexicanamerican/tulsa3d/issues/new?template=sound.yml)**: rain, a train, a crowd
- **[Claim a building](https://github.com/mexicanamerican/tulsa3d/issues/new?template=building.yml)** and match its facade. It's a few lines of JavaScript.
- **[Open another door](https://github.com/mexicanamerican/tulsa3d/issues/new?template=interior.yml)** and model a place people love

The [contributing guide](CONTRIBUTING.md) walks through a building from start to finish.

## Run it

You need [Node.js](https://nodejs.org) 22 or newer.

```sh
git clone https://github.com/mexicanamerican/tulsa3d
cd tulsa3d
npm install
npm start
```

Open the address it prints. The simulator is at `/city/`, and every place has its own link, like `/city/enso`.

## Where things are

`src/` is the engine: any city. `cities/tulsa/` is Tulsa: its map, its buildings, its stories and the words on the page. The engine never names a building. Each place hands it a card that says how the place is built, where its door is and what's underfoot, and [`src/cards.js`](src/cards.js) lists everything a card can say. `tests/bare.py` opens a city with only a map and a name, to keep it that way.

| | |
| --- | --- |
| `cities/tulsa/heroes.js` | What each building looks like. Most contributions land here. |
| `cities/tulsa/history.js` | The story each place tells when you get there, with sources |
| `src/city.js`, `cities/tulsa/landmarks.js` | Streets, trees and traffic, and the buildings modeled by hand |
| `src/cars.js`, `src/street.js` | the sedan, SUV and pickup, drawn from numbers, and the trees, signals and signs along the curb |
| `src/people.js`, `src/rooms/folk.js`, `tools/folk` | the people on foot, where they go and how they are drawn, and the one in the Tulsa flag shirt you can follow |
| `cities/tulsa/rooms/fans.js`, `src/moves.bin`, `tools/folk/moves.py`, `tools/folk/band.py` | the band at Cain's and the crowds: dancing and clapping in time with the song at Cain's, in the seats at the BOK Center, and the hockey players there. The movements were recorded from real people |
| `cities/tulsa/pythian.js`, `cities/tulsa/rooms/pyt.js` | the Pythian Building: the terra cotta fronts, the tiled lobby, the stair and the balcony |
| `cities/tulsa/philcade.js`, `cities/tulsa/rooms/phc.js` | the Philcade: the carved street fronts, the gold arcade, and the tunnel to the Philtower |
| `cities/tulsa/philbrook.js`, `cities/tulsa/rooms/phb.js` | Philbrook Museum of Art: the hill, the villa, the gardens and the rooms you can walk into |
| `cities/tulsa/arena.js`, `cities/tulsa/cains.js`, `cities/tulsa/philtower.js`, `cities/tulsa/bluedome.js`, `cities/tulsa/church.js`, `cities/tulsa/mayo.js`, `cities/tulsa/depot.js`, `cities/tulsa/salt.js` | The outsides, doors and floors of the BOK Center, Cain's Ballroom, the Philtower, the Blue Dome, Boston Avenue Church, the Mayo Hotel, Union Depot and Salt Yoga at Utica Square |
| `cities/tulsa/rooms/`, `src/rooms.js` | Their insides, one file each, fetched when you come near one, and let go again after you leave |
| `src/live.js`, `src/storm.js`, `cities/tulsa/clock.js` | Real time, sun and weather, the 2023 Father's Day storm, the Centennial Clock |
| `src/shaders.js` | Windows, reflections, water and sky |
| `src/cards.js`, `city.mjs` | What a city can bring, and how its folder becomes a page |
| `cities/tulsa/city.json`, `cities/tulsa/page.html` | Tulsa's name, place, time zone and weather station, and the words around the city |
| `src/walls.js`, `src/trims.js` | What ordinary walls are made of, and what a recipe can add to them |
| `src/app.js` | Camera, controls and the interface |
| `site/` | The landing page |
| `tools/` | Turns OpenStreetMap data and a USGS laser scan into the city, buildings and hills alike |
| `src/flight.js` | Every takeoff, flight and landing: one planned path over the real rooftops and down the open streets |
| `cities/tulsa/guthrie.js`, `site/music/` | Guthrie Green's stage and light show, and the [real recordings](docs/music.md) you hear there and at Cain's |
| `worker.js`, `photos.js`, `review.html` | Serves the site on Cloudflare, fetches the weather, and takes in photos sent by phone. [How it's set up](docs/hosting.md). |

`npm run build` writes everything to `public/`. `npm test` checks both pages at phone and laptop sizes.

## Credits

Created by [Mario Garcia](https://www.linkedin.com/in/mariojgarcia). Built with Claude.

## License

The code is [MIT](LICENSE). Map data, sound recordings and a few other parts have their own terms, listed in [CREDITS.md](CREDITS.md).

An independent community project, not affiliated with or endorsed by the City of Tulsa or any place shown here.
