# Help build Tulsa

Every contribution makes the city look more like the city. Start small. One building is plenty.

## From your phone

Open [tulsa3d.com](https://tulsa3d.com) and tap **Send a photo**. Any picture you took of Tulsa works, and you don't need the address. Tell us what's in it: a sign, a business, a street, a corner. You don't need an account or a computer. The form removes the location from your photos, and only the maintainers see what you send until it's used.

## Without code

Have a GitHub account? Open one of the [forms](https://github.com/mexicanamerican/tulsa3d/issues/new/choose):

- **Photos.** Stand across the street and shoot each side straight on, corner to corner, sidewalk to roof. Overcast days are best. Skip faces and license plates.
- **Corrections.** Tell us what's wrong and how you know.
- **Sounds.** Thirty seconds or more, recorded by you, with no music playing nearby.

Only send photos and recordings you made yourself. Please don't send screenshots from Google Maps, Street View or real estate sites. Their terms don't let us build from them.

## Match a building

1. **Claim it.** Tap the building on [tulsa3d.com](https://tulsa3d.com) and choose "Claim it on GitHub". The form fills in the building's name and its OpenStreetMap ID. You'll need that number.

2. **Get it running.** See [Run it](README.md#run-it). You also need Python 3 with `pip install shapely`.

3. **Add a recipe.** Open `cities/tulsa/heroes.js`, find `Object.assign(HERO,{`, and add a line starting with one space, then the ID:

   ```js
    60965492:{k:0xa5705a,r:{bw:3.4,fh:3.7,ww:.50,wh:.54,n:2,gap:.4,tx:0,b:[5,3,0xcfc2a7,1],c:[1.6,0,0xd7cdb9]}},
   ```

   | | |
   | --- | --- |
   | `k` | Wall color |
   | `n` | The building's name, if the map has it wrong or has none: `n:'Enso'`. Goes next to `k`. It shows up in search by itself. |
   | `h` | Height in meters, only for a building put up since the 2017 laser scan. Goes next to `k`. The rest are measured. |
   | `bw`, `fh` | Width of one window bay and height of one floor, in meters |
   | `ww`, `wh` | How much of the bay is window, across and up, from 0 to 1 |
   | `n`, `gap` | Windows per bay and the space between them |
   | `mx`, `my` | Panes in each window, across and up |
   | `rec` | How deep the glass sits in the wall, in meters |
   | `t`, `F` | Glass tint and how mirrored it is |
   | `tx` | Wall: 0 brick, 1 stone, 2 concrete, 3 polished |
   | `b` | The base: height, kind, color, wall |
   | `c` | The crown: height, kind, color |

   **The sign.** If you can read it in the photo, add it. It replaces the plain nameplate we put on every named building:

   ```js
   sg:[{t:['INHERITANCE',['JUICERY',.45]],side:'e',u:.5,z:5.6,w:6.6,h:2.1,c:0x1b1c1e,bg:0xf2f1ec,edge:0x1b1c1e,f:'condensed'}]
   ```

   `t` is the words, a line at a time, `side` the wall it's on (`e` `n` `w` `s`), `u` how far along from the left, `z` the height of its middle, and `w` and `h` its size in meters. Add `blade:1` for a sign that sticks out over the sidewalk and `post:1` for one on posts above the roof. `src/signs.js` explains the rest. Copy the words and colors, not the logo artwork.

   **The storefront.** Awnings are `aw:[['w',.06,.94,3.15,.95,1.45,0x1d1e1f,0xeeeae0,30]]`: the side, from and to along the wall, the height of the front edge, the rise, how far out, two colors and how many stripes. There are also round window heads, stepped parapets and more, listed at the top of `src/recipes.js`.

   If one side looks different, add `face:{n:{…}}` with only what changes there (`e`, `n`, `w` and `s` are the sides of the street grid). If lower wings look different, add `low:[[14,{k:…,r:{…}}]]` for the parts under 14 meters. The rest are explained at the top of the file. The quickest way to start is to copy the recipe of a finished building that looks like yours. Count the floors and bays in your photo instead of guessing.

4. **Rebuild the map and look.** The map needs to know the building has a recipe now:

   ```sh
   npm run map
   npm start
   ```

   Open `/city/`, find your building, and compare it with your photo in daylight and at night.

5. **Send a pull request** with your photo next to a screenshot of your version. Include `cities/tulsa/city.gz`, `site/city.json` and `data/ids.json` if they changed.

## Tell a building's story

When you reach a place, a card tells a little of its history. They live in `cities/tulsa/history.js`, and adding one takes four lines:

```js
 'Philtower':{s:'1928, for oilman Waite Phillips',x:'Two to four short sentences.',
  from:['https://where-you-learned-it']},
```

Use the name on the building's tag. Write it in your own words, keep it under 60 words, and list where each fact comes from. Watch for legends: Cain's dance floor doesn't sit on truck springs, however many times you've heard it.

No GitHub? Tap the building on [tulsa3d.com](https://tulsa3d.com), choose **Send a photo**, and tell us the story in the note.

## Add a picture to the front page

The album on [tulsa3d.com](https://tulsa3d.com) stands each picture over its building, so the page stays one screen however many there are. To add one:

1. Copy a line in `site/album.json` and change it. `at` is the building's name on the map, or `[east, north, height]` in meters.
2. Copy a line in `tools/shots.json` and change it: where the camera stands, the hour, and which files the picture shows.
3. Run `npm run pictures`. It takes the picture and makes the small copy. Look at it, then `npm run build`.

**When you change a building, its picture has to keep up.** `npm test` starts by saying which pictures are older than what they show. `npm run pictures` retakes just those, from the same spots.

## Other changes

Open an [idea](https://github.com/mexicanamerican/tulsa3d/issues/new?template=idea.yml) before a big one, so nobody builds something twice. A few things we hold to:

- **It's a simulator, not a game.** No scores, no missions, plain controls.
- **Drag up looks up.** No inverted controls, no on-screen joysticks.
- **It has to run on a phone.** Test at phone size, by touch.
- **No tracking and no accounts.**
- **Say what's real.** If you invented a detail, note it in the About panel.
- **Handle Tulsa's history with care.** For Greenwood and the 1921 Race Massacre, open an issue first, and work from the community and the historical record.
- **No private interiors, security details or real people's likenesses.**

`npm test` needs `pip install playwright && playwright install chromium`. `npm run test:full` drives the whole simulator by touch, trackpad and keys, and takes several minutes.

By contributing, you agree that your code is shared under the [MIT License](LICENSE), and that photos and recordings you send are your own and can be used in the project. If you want a recording included, say so under CC0 in the form.

Be good to each other: [Code of Conduct](CODE_OF_CONDUCT.md).
