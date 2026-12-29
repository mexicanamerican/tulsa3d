// ---------- rooms ----------
// Every place you can walk into is its own file in src/rooms/. None of them hold up the opening: the city appears first, then the rooms
// are fetched and set up one small piece at a time while nothing is moving. Wherever you are headed jumps to the front of the line.
// To add one: write src/rooms/NAME.js, add a NAME line here, and give it a door in app.js (DOORS). build.mjs finds the file by itself.
//   up: what to run, in order, once the file is here.  what: the groups it made, hidden until everything is ready
const ROOMS={
 bok:{up:()=>[()=>arenaInside(scene),arenaSigns,arenaMaps,arenaSeats],what:()=>[arenaGroup,bowlGroup]},
 phil:{up:()=>[philAtlas,philCarve,()=>philInside(scene)],what:()=>[philG]},
 phc:{up:()=>[...pcSteps],what:()=>[pcG,pcI,pcU]},
 cains:{up:()=>[()=>cainsInside(scene)],what:()=>[cainG]},
 dome:{up:()=>[domeAtlas,()=>domeInside(scene)],what:()=>[domeG]},
 mayo:{up:()=>[()=>mayoInside(scene)],what:()=>[mayoG]},
 depot:{up:()=>[()=>depotInside(scene)],what:()=>[depotG]},
 salt:{up:()=>[saltPaint,...utHand,()=>uticaSquare(scene),()=>saltFront(scene),()=>saltInside(scene)],what:()=>[utG,saltG]},
 phb:{up:()=>[...vbSteps],what:()=>[vbG,vbI]},
 church:{up:()=>[()=>churchInside(scene)],what:()=>[churchG]}};
const roomReady=k=>!!ROOMS[k].ok;
const LAZY=!!window.__lazy;   // the tests get every room up front, except the one that checks this
let roomLine=Object.keys(ROOMS),roomBusy=false,waiting=null;
const nextFrame=()=>TEST&&!LAZY?Promise.resolve():new Promise(r=>requestAnimationFrame(r));
const someoneWaits=()=>Object.values(ROOMS).some(r=>r.soon&&!r.ok);
// a free moment: the next frame, or if the camera is on its way somewhere, the first one after it gets there. Unless that is where it's going
const freeMoment=async()=>{do await nextFrame();while(!someoneWaits()&&(flight||blend||glide||go))};
// a file asked for in the seconds while an update goes out can come back missing, and the browser would remember that. So the second try uses a fresh address
const fetchRoom=(k,again='')=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=FILES[k]+again;s.onload=ok;s.onerror=()=>{s.remove();again?no(Error('could not load '+FILES[k])):fetchRoom(k,'?'+Date.now()).then(ok,no)};document.head.append(s)});
async function openRoom(k){const r=ROOMS[k];if(!r.here){await fetchRoom(k);r.here=true}
  if(!r.built){for(const f of r.up()){await freeMoment();f();for(const g of r.what())if(g)g.visible=false}r.built=true}
  // its materials are prepared by the graphics chip on the side, then each piece is drawn once, very small
  const groups=r.what(),t=tiny();R.setRenderTarget(t);const made=groups.map(g=>R.compileAsync(g,camera,scene));R.setRenderTarget(null);await Promise.all(made);
  const parts=[];for(const g of groups)g.traverse(o=>{if(o.isMesh)parts.push(o);if(o.castShadow)o.customDepthMaterial=landShadow()});
  for(const o of parts){await freeMoment();drawOnce(t,q=>q===o,groups)}
  t.dispose();r.ok=true;if(k==='bok')shadowAt=null}
async function openRooms(){if(roomBusy)return;roomBusy=true;while(roomLine.length){const k=roomLine.shift();try{await openRoom(k)}catch(e){console.warn('room',k,e);ROOMS[k].lost=true}}roomBusy=false}
// someone is headed for this one
function headFor(k){const r=ROOMS[k];if(!r||r.ok)return;r.soon=true;if(r.lost||roomLine.includes(k)){r.lost=false;roomLine=[k,...roomLine.filter(q=>q!==k)]}if(ready)openRooms()}
// before the city appears, for someone who followed a link to this room. On a very slow connection it stops waiting and they see the city meanwhile
const openFirst=k=>{headFor(k);openRooms();return Promise.race([new Promise(r=>{const look_=()=>roomReady(k)||ROOMS[k].lost?r():setTimeout(look_,30);look_()}),new Promise(r=>setTimeout(r,4000))])};
// do it now if the room is ready, or the moment it is
function whenReady(k,then){waiting=null;if(roomReady(k))return then();headFor(k);waiting={k,then};hint('Opening the doors.',60000)}
const LOST='The inside didn\u2019t load. Check your connection, or reload the page.';
function roomStep(){if(!waiting)return;const w=waiting;if(roomReady(w.k)){waiting=null;hint('');w.then()}else if(ROOMS[w.k].lost){waiting=null;hint(LOST,9000)}}
// ---------- getting the graphics ready ----------
const tiny=()=>new THREE.WebGLRenderTarget(16,16,{type:THREE.HalfFloatType,samples:TEST?0:4});
// one very small picture of just the parts that `keep` picks. Lights always stay on, or it would prepare the wrong thing
function drawOnce(t,keep,groups){const was=[];scene.traverse(o=>{was.push([o,o.visible,o.frustumCulled]);o.frustumCulled=false;if(o.isMesh||o.isPoints||o.isLine)o.visible=keep(o);else if(!groups||groups.includes(o))o.visible=true});
  R.setRenderTarget(t);R.render(scene,camera);for(const[o,v,f]of was){o.visible=v;o.frustumCulled=f}R.setRenderTarget(null)}
// the city itself, and the close-up people, trees and cars, before the opening screen goes away. Then nothing has to be prepared at the moment you land
async function warm(){const t=tiny();R.setRenderTarget(t);const made=R.compileAsync(scene,camera);R.setRenderTarget(null);await made;R.shadowMap.needsUpdate=true;drawOnce(t,()=>true);t.dispose();shadowAt=null}
