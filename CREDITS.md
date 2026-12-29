# Credits and licenses

The code is under the [MIT License](LICENSE). These parts have their own terms.

| What | Files | Terms |
| --- | --- | --- |
| Building heights, roof steps and the slope of the ground | `data/roofs.json`, `data/ground.json`, `src/city.gz`, `site/city.json` | U.S. Geological Survey, 3D Elevation Program, lidar collected January to March 2017 (OK_Woodward_UTM15_B6_2016). Public domain |
| Map data | `data/*.json`, `src/city.gz`, `site/city.json` | © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [Open Database License](https://opendatacommons.org/licenses/odbl/). If you share a changed copy of the map data, share it under the same license. |
| Measured drawings of Villa Philbrook and its gardens | studied for `src/rooms/phb.js`, not copied here | Historic American Buildings Survey, [HABS OK-62](https://www.loc.gov/item/ok0062), and Historic American Landscapes Survey, [HALS OK-4](https://www.loc.gov/item/ok0085), Library of Congress. Public domain |
| Photographs of the Pythian Building, outside and in | studied for `src/rooms/pyt.js`, not copied here | Eejjmm8888 and other contributors on [Wikimedia Commons](https://commons.wikimedia.org/w/index.php?search=Pythian+Building+Tulsa&title=Special:MediaSearch&type=image), and the [National Register nomination](https://npgallery.nps.gov/AssetDetail/NRIS/82003703). The tile, painting and glass in the simulator are our own |
| Photographs of the Philcade and the architect's 1929 elevation drawings | studied for `src/rooms/phc.js`, not copied here | [Tulsa Tiny Stuff](https://tulsatinystuff.blogspot.com/2017/09/tulsas-philcade-building-past-present.html) and [Decopolis](https://decopolis.net/pages/art-deco-philcade). The carving, painting and lettering in the simulator are our own |
| Rain, wind and tree recordings | `src/*.mp3` | Edited from recordings collected by [Moodist](https://github.com/remvze/moodist), which lists its sounds under the [Pixabay Content License](https://pixabay.com/service/license-summary/) or CC0. **Not covered by the MIT License.** Don't pull them out and redistribute them on their own. We'd like to replace them with our own recordings. |
| Brick, concrete and asphalt | `src/tex.jpg`, `src/tex.avif` | [ambientCG](https://ambientcg.com), CC0 |
| Storm wind and rain curves | in `src/storm.js` | Made with [CM1](https://www2.mmm.ucar.edu/people/bryan/cm1/), MIT License, copyright (c) 2024 George Bryan |
| Typeface | `src/archivo.woff2` | [Archivo](https://github.com/Omnibus-Type/Archivo), SIL Open Font License 1.1, copyright The Archivo Project Authors. This copy leaves out letters and widths we don't use |
| People on the street and in the crowds, and how they walk, dance and clap | `src/folk.bin`, `src/moves.bin` | Made from the [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) avatar library, [MIT License](src/folk-LICENSE.txt), copyright (c) 2020 Microsoft. Simplified by `tools/folk`. One of them wears the Tulsa flag |
| 3D engine | installed from npm | [three.js](https://threejs.org), MIT License |
| Flag of Tulsa | `site/flag.svg`, and a shirt in `src/folk.bin` | Designed by Jordan Winn, CC0 |
| Weather | fetched live | National Weather Service, Aviation Weather Center |
| GitHub logo | `site/github-mark.svg` | From GitHub's [Octicons](https://github.com/primer/octicons). A trademark of GitHub, Inc., used here to link to this project on GitHub. |

Cloudflare is a trademark of Cloudflare, Inc.

Tulsa3D is an independent community project. It is not affiliated with or endorsed by the City of Tulsa, the BOK Center, Cain's Ballroom, GitHub, Cloudflare, or any place or company shown in it. Building and business names are used to identify real places.
