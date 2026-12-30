// ---------- what a city brings ----------
// The engine never names a building. Everything here is any city; everything about one city is in its own folder, cities/NAME/:
//   city.json   its name, where it is, its time zone, its weather station, the angle of its street grid. The page has it as CITY
//   city.gz     the map
//   *.js        its own buildings and stories, loaded after the engine. A city with none of these still works
// A place that is more than a plain building hands over a card. Every line is optional:
//   where it stands   flat: [how far outside it a spot is, its door, level for, blends over, step] for level ground.  span: how far to look.  land: changes the ground itself
//   how it is built   raise, crown, finish: built before the recipes' trims, after them, after the streets.  hole: where the walls are left out.  instead: {name: draws this mapped building its own way}
//                     hollow: (x,y) the plain far-off houses it replaces.  trees, grove, parked: what it plants and parks.  treeless, lawn: where no tree, or no park tree, may grow.  plates: signs
//   going in          rooms: its files (rooms.js).  door: the way in.  dir: the words for it.  face: which way you look once in.  spots: places to step to.  ui: buttons of its own.  signs, zone: green signs inside, and the name of the spot you are on. The room's file adds these two
//   being there       stand: (x,y) what is underfoot there: [height, inside?], false for no way through, undefined for not mine.  first: ask it before the others.  foot: the same floor for a tap; slopes if it is on the hill's own level
//                     touch: something to tap.  pace, ring, close, day, bright, glow: walking speed, tap circle, nearest sign, and how bright it looks
//   each frame        step, draw.  ride: what moves with the land, at `level`.  closed: what is drawn in a closed room.  sealed: nothing of the city in view.  still: nobody on the streets.  busy, stop: mid-climb
//   outdoors          area: [name, (x,y)] a part of town with its own name.  yard, within: open grounds with a floor of their own.  deck, deckZ: a raised walk.  afoot: {name: where to stand for a good look}
//   people            standing, gathered, indoors: who is there, and the floors they keep to
const CARDS=[],CARD={},STANDS=[],card=(k,c)=>{c.k=k;CARDS.push(c);CARD[k]=c};
const HISTORY={},ALSO={},historyOf=n=>HISTORY[n]||HISTORY[ALSO[n]];   // the stories, and other names for the same place
function cardsUp(){for(const c of CARDS){Object.assign(ROOMS,c.rooms);if(c.door){const d=c.door();d.in=c.k;DOORS.push(d)}if(c.dir)DIR[c.k]=c.dir;Object.assign(ONFOOT,c.afoot)}
  STANDS.push(...CARDS.filter(c=>c.stand&&c.first),...CARDS.filter(c=>c.stand&&!c.first&&!c.area));STOPS=TL=CITY.stops||[];$('tour').hidden=$('gotour').hidden=!STOPS.length;if(window.__test&&!LAZY)roomLine=Object.keys(ROOMS)}
