// ---------- rooms ----------
// Every place you can walk into is its own file in src/rooms/. None of them hold up the opening: the city appears first, then the rooms
// are fetched only when you come near one or are headed there, and set up one small piece at a time while nothing is moving. Places you have left behind
// give their memory on the graphics chip back. So the city can keep growing, and a visit only ever carries what is around you.
// To add one: write src/rooms/NAME.js, add a NAME line here, and give it a door in app.js (DOORS). build.mjs finds the file by itself.
//   r: how near is near, in metres. Leave it out for a place that shows nothing until you are at its door. More for one with an outside of its own
//   far: how far away it can be let go, which has to be farther than it can be seen
//   crowd: people who come in once the room is there.  needs: what has to be there first.  file: when it isn't called NAME
//   big, back: a picture it draws for itself, too large to keep once you have left, and how to draw it again
//   up: what to run, in order, once the file is here.  what: the groups it made, hidden until everything is ready
const ROOMS={
 kit:{up:()=>[],what:()=>[]},   // no place, only parts for the ones that need it
 bok:{crowd:'seated',r:560,far:700,up:()=>[()=>arenaInside(scene),arenaSigns,arenaMaps,arenaSeats],what:()=>[arenaGroup,bowlGroup]},
 phil:{big:()=>UP.uV.value.renderTarget,back:()=>philCarve(),up:()=>[philAtlas,philCarve,()=>philInside(scene)],what:()=>[philG]},
 phc:{needs:['kit'],r:340,far:480,up:()=>[...pcSteps],what:()=>[pcG,pcI,pcU]},
 cains:{crowd:'dancers',up:()=>[()=>cainsInside(scene)],what:()=>[cainG]},
 dome:{up:()=>[domeAtlas,()=>domeInside(scene)],what:()=>[domeG]},
 mayo:{up:()=>[()=>mayoInside(scene)],what:()=>[mayoG]},
 depot:{up:()=>[()=>depotInside(scene)],what:()=>[depotG]},
 salt:{r:900,far:2650,up:()=>[saltPaint,...utHand,()=>uticaSquare(scene),()=>saltFront(scene),()=>saltInside(scene)],what:()=>[utG,saltG]},
 pyt:{needs:['kit'],r:300,far:430,up:()=>[...pySteps],what:()=>[pyG,pyI]},
 phb:{needs:['kit'],r:1300,far:2850,up:()=>[...vbSteps],what:()=>[vbG,vbI]},
 folk:{up:()=>[folkOpen,folkBuild],what:()=>[folkG]},   // the people on the street: fetched when you come down near it
 church:{up:()=>[()=>churchInside(scene)],what:()=>[churchG]},
 // the crowds come after the room they are in. Both are in rooms/fans.js
 dancers:{file:'fans',needs:['folk','cains'],up:()=>[...fanSteps(),cainsCrowd,cainsBand],what:()=>[dancersG]},
 seated:{file:'fans',needs:['folk','bok'],big:()=>seatPic,back:()=>seatPics(),up:()=>[...fanSteps(),seatPics,seatCrowd,iceTeams],what:()=>[seatedG]}};
const roomReady=k=>!!ROOMS[k].ok;
const LAZY=!!window.__lazy;   // the tests get every room up front, except the one that checks this
let roomLine=window.__test&&!LAZY?Object.keys(ROOMS):[],roomBusy=false,waiting=null;
const nextFrame=()=>TEST&&!LAZY?Promise.resolve():new Promise(r=>requestAnimationFrame(r));
const someoneWaits=()=>Object.values(ROOMS).some(r=>r.soon&&!r.ok&&!r.lost);
// a free moment: the next frame, or if the camera is on its way somewhere, the first one after it gets there. Unless that is where it's going
// Someone who never stops walking still gets everything, only more slowly
const freeMoment=async()=>{let n=0;do await nextFrame();while(!someoneWaits()&&(flight||blend||(glide||go)&&n++<6))};
// a file asked for in the seconds while an update goes out can come back missing, and the browser would remember that. So the second try uses a fresh address
const fetchRoom=(k,again='')=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=FILES[k]+again;s.onload=ok;s.onerror=()=>{s.remove();again?no(Error('could not load '+FILES[k])):fetchRoom(k,'?'+Date.now()).then(ok,no)};document.head.append(s)});
const got_=new Set();
async function openRoom(k){const r=ROOMS[k];for(const q of r.needs||[])if(!ROOMS[q].ok)await openRoom(q);const f=r.file||k;if(!got_.has(f)){await fetchRoom(f);got_.add(f)}
  if(!r.built){for(const f of r.up()){await freeMoment();await f();for(const g of r.what())if(g)g.visible=false}r.built=true}
  await warmRoom(k);r.ok=true;r.seen=roomTick;if(k==='folk'){folkG.visible=true;shadowAt=null}if(k==='bok')shadowAt=null}
// its materials are prepared by the graphics chip on the side, then each piece is drawn once, very small
async function warmRoom(k){const r=ROOMS[k],groups=r.what(),t=tiny();R.setRenderTarget(t);const made=groups.map(g=>R.compileAsync(g,camera,scene));R.setRenderTarget(null);await Promise.all(made);
  const parts=[];for(const g of groups)g.traverse(o=>{if(o.isMesh)parts.push(o);if(o.castShadow)o.customDepthMaterial=o.userData.depth||landShadow()});
  for(const o of parts){await freeMoment();if(k==='folk')R.shadowMap.needsUpdate=true;drawOnce(t,q=>q===o,groups)}
  t.dispose();r.cold=false}
async function openRooms(){if(roomBusy)return;roomBusy=true;while(roomLine.length){const k=roomLine.shift(),r=ROOMS[k];r.busy=true;try{r.ok?r.cold&&await warmRoom(k):await openRoom(k)}catch(e){console.warn('room',k,e);r.lost=!r.ok}r.busy=false}roomBusy=false}
// someone is headed for this one
function headFor(k){const r=ROOMS[k];if(!r)return;r.seen=roomTick;if(r.ok&&!r.cold)return;r.soon=true;wake(r);if(!r.busy){r.lost=false;roomLine=[k,...roomLine.filter(q=>q!==k)]}if(ready)openRooms()}
const wake=r=>{if(r.gone){r.gone=false;r.back()}};
// now and then: what has come near is fetched, and what was left behind lets go, except for the last few places you were. Nothing has to be built again:
// the shapes stay in ordinary memory, and three.js hands them back to the graphics chip the next time they are drawn
const KEEP=3;let roomTick=0;
function roomsNear(){roomTick++;if(!ready||TEST&&!LAZY||roomTick%30)return;const c=camera.position,q=ROOMS.folk;let more=false;if((c.y<170||mode==='street'||chasing||flight)&&!q.ok&&!q.busy&&roomTick-(q.wait||-1e9)>600&&!q.coming){q.coming=true;folkFetch().then(()=>{if(!q.ok&&!q.busy){roomLine.push('folk');openRooms()}}).catch(e=>{console.warn('people',e);q.coming=false;q.wait=roomTick})}
  const call=(k,m,near)=>{const r=ROOMS[k];r.m=m;if(m>=near&&eye.in!==k)return;r.seen=roomTick;if((!r.ok||r.cold)&&!r.lost&&!r.busy&&!roomLine.includes(k)){wake(r);roomLine.push(k);more=true}};
  for(const d of DOORS){const k=d.in,r=ROOMS[k],p=d.p,m=Math.hypot(c.x-p[0],-c.z-p[1],Math.max(0,c.y-30));call(k,m,r.r||150);if(r.crowd&&r.ok&&!r.cold)call(r.crowd,m,eye.in===k?1e9:60)}
  if(more)openRooms();if(flight||blend)return;
  const old=Object.keys(ROOMS).filter(k=>{const r=ROOMS[k];return r.ok&&!r.cold&&!r.busy&&!roomLine.includes(k)}).sort((a,b)=>ROOMS[b].seen-ROOMS[a].seen).slice(KEEP);for(const k of old){const r=ROOMS[k];if(roomTick-r.seen>600&&r.m>(r.far||250))letGo(k)}}
function letGo(k){const r=ROOMS[k],pic=new Set();r.cold=true;for(const g of r.what())g?.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.isInstancedMesh)o.dispose();for(const m of[o.material].flat())if(m?.uniforms)for(const u in m.uniforms){const t=m.uniforms[u].value;if(t?.isCanvasTexture)pic.add(t)}});pic.forEach(t=>t.dispose());if(r.big){r.big().dispose();r.gone=true}}
// before the city appears, for someone who followed a link to this room. On a very slow connection it stops waiting and they see the city meanwhile
const openFirst=k=>{headFor(k);openRooms();return Promise.race([new Promise(r=>{const look_=()=>roomReady(k)||ROOMS[k].lost?r():setTimeout(look_,30);look_()}),new Promise(r=>setTimeout(r,4000))])};
// do it now if the room is ready, or the moment it is
function whenReady(k,then){waiting=null;headFor(k);if(roomReady(k))return then();waiting={k,then};hint('Opening the doors.',60000)}
const LOST='The inside didn\u2019t load. Check your connection, or reload the page.';
function roomStep(){roomsNear();if(!waiting)return;const w=waiting;if(roomReady(w.k)){waiting=null;hint('');w.then()}else if(ROOMS[w.k].lost){waiting=null;hint(LOST,9000)}}
// ---------- getting the graphics ready ----------
const tiny=()=>new THREE.WebGLRenderTarget(16,16,{type:THREE.HalfFloatType,samples:TEST?0:4});
// one very small picture of just the parts that `keep` picks. Lights always stay on, or it would prepare the wrong thing
function drawOnce(t,keep,groups){const was=[];scene.traverse(o=>{was.push([o,o.visible,o.frustumCulled]);o.frustumCulled=false;if(o.isMesh||o.isPoints||o.isLine)o.visible=keep(o);else if(!groups||groups.includes(o))o.visible=true});
  R.setRenderTarget(t);R.render(scene,camera);for(const[o,v,f]of was){o.visible=v;o.frustumCulled=f}R.setRenderTarget(null)}
// the city itself, and the close-up people, trees and cars, before the opening screen goes away. Then nothing has to be prepared at the moment you land
async function warm(){const t=tiny();R.setRenderTarget(t);const made=R.compileAsync(scene,camera);R.setRenderTarget(null);await made;R.shadowMap.needsUpdate=true;drawOnce(t,()=>true);t.dispose();shadowAt=null}
