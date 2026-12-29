// ---------- people ----------  built from tapered limbs with smooth shading. Part ids: 0 top, 1 skin, 2 hair, 3 trousers, 4 shoes, 5 stick or bag, 6 helmet
function limb(a,b,r0,r1,id,n=8,cap=true,sq=1){n=Math.max(4,n-2);const d=new V3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length(),q=new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.clone().normalize());const out=[];const g=new THREE.CylinderGeometry(r1,r0,l,n,1,true).translate(0,l/2,0);if(sq!==1)g.scale(1,1,sq);g.applyQuaternion(q).translate(...a);out.push([g,id]);if(cap){const s=new THREE.SphereGeometry(1,n,4);out.push([s.clone().scale(r1,r1*.8,r1*sq).applyQuaternion(q).translate(...b),id],[s.scale(r0,r0*.8,r0*sq).applyQuaternion(q).translate(...a),id])}return out}
const ball=(x,y,z,a,b,c,id,n=10)=>[new THREE.SphereGeometry(1,n,Math.max(5,n*.7|0)).scale(a,b,c).translate(x,y,z),id];
// +x is the way they face
const LOOK=`vec3 look(float id,float q){id=id>10.5?2.:id>9.5?1.:id>8.5?0.:id;vec3 h=vec3(fract(q*.713),fract(q*.291),fract(q*.517));vec3 sk=mix(vec3(.56,.35,.24),vec3(.17,.09,.055),h.y*h.y);
 vec3 top=h.x<.13?vec3(.55):h.x<.25?vec3(.03,.035,.045):h.x<.38?vec3(.05,.09,.22):h.x<.50?vec3(.38,.06,.06):h.x<.60?vec3(.22,.24,.26):h.x<.70?vec3(.10,.22,.16):h.x<.80?vec3(.50,.38,.22):h.x<.9?vec3(.16,.28,.42):vec3(.42,.16,.24);
 vec3 fan=h.x<.40?vec3(.36,.05,.07):h.x<.68?vec3(.045,.075,.19):h.x<.86?vec3(.58):top;if(fract(q*.917)<uFan)top=fan;
 vec3 leg=h.z<.55?vec3(.045,.065,.13):h.z<.75?vec3(.03):h.z<.9?vec3(.26,.21,.14):vec3(.14);return id<.5?top:id<1.5?sk:id<2.5?(h.z>.85?vec3(.045,.075,.19):mix(vec3(.018,.012,.009),vec3(.30,.19,.09),fract(h.z*3.7)*fract(h.z*3.7))):id<3.5?leg:id<4.5?vec3(.05):vec3(.08);}`;
const walkers=[],folkIM=[],FOLKN=touch?6:14,FOLKF=touch?40:80;let folkG,flagGuy;   // flagGuy: one man in a Tulsa flag shirt, somewhere new every visit
// everyone on foot: along the sidewalks, across the plaza, around the lobby
// each one has a place to be, a pace and a look (id). They walk there, sometimes stop for a moment, then pick somewhere new
const ENDS=[];   // both ends of every stretch of sidewalk; ENDS[i^1] is the other end of the same stretch
const person=(x,y,o)=>({x,y,tx:x,ty:y,h:luck()*6.283,v:1.05+luck()*.55,amp:0,rest:luck()*9,id:1+(luck()*900|0),z:0,...o});
const clearWay=(x,y,X,Y,ok)=>{const n=Math.ceil(Math.hypot(X-x,Y-y)/.4);for(let i=0;i<=n;i++)if(!ok(lerp(x,X,i/(n||1)),lerp(y,Y,i/(n||1))))return false;return true};
const openGround=(x,y)=>heightAt(x,y)<.6,lobbyFloor=(x,y)=>{const z=footing(x,y,ZL);return typeof z==='number'&&Math.abs(z-ZL)<.1&&bowlD(x,y)>30.5};
// the corners you could carry on to from the end of a block, counting across the street
function corners(i){const e=ENDS[i];return e.near||(e.near=ENDS.map((q,k)=>k).filter(k=>{if(k>>1===i>>1)return false;const q=ENDS[k],d=Math.hypot(q[0]-e[0],q[1]-e[1]);return d<28&&clearWay(...e,q[0],q[1],openGround)}))}
function nextPlace(w){
  if(w.home){for(let n=0;n<8;n++){const t=luck()*6.283,r=1.5+luck()*w.far,X=w.home[0]+Math.cos(t)*r,Y=w.home[1]+Math.sin(t)*r;if(clearWay(w.x,w.y,X,Y,w.in?lobbyFloor:openGround)){w.tx=X;w.ty=Y;return}}w.rest=3+luck()*5;return}
  if(!w.cross){const c=corners(w.e);if(c.length&&luck()<.85){w.e=c[luck()*c.length|0];w.cross=true;[w.tx,w.ty]=ENDS[w.e];return}}
  w.cross=false;w.e^=1;[w.tx,w.ty]=ENDS[w.e]}
function crowdOnFoot(){const W=[],R_=roads.filter(r=>!r.z&&r.c>0&&r.c<5&&Math.hypot(...r.p[0])<1100);
  // a sidewalk that would run down the middle of another street, as beside a divided one, is no sidewalk
  const inRoad=(x,y,own)=>R_.some(r=>{if(r===own)return false;for(let i=1;i<r.p.length;i++){const a=r.p[i-1],u=r.p[i][0]-a[0],v=r.p[i][1]-a[1],t=clamp(((x-a[0])*u+(y-a[1])*v)/(u*u+v*v||1),0,1);if(Math.hypot(x-a[0]-u*t,y-a[1]-v*t)<r.w/2-.2)return true}return false});
  for(const r of roads){if(r.z||r.c<1||r.c>3)continue;for(let i=1;i<r.p.length;i++){let a=r.p[i-1];const b=r.p[i];let l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<40)continue;a=[lerp(a[0],b[0],13/l),lerp(a[1],b[1],13/l)];if(Math.hypot(...a)>640)continue;const dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l;l-=26;for(const s of[-1,1]){const o=r.w/2+2.1,p=[a[0]-dy*o*s,a[1]+dx*o*s],q=[p[0]+dx*l,p[1]+dy*l],n=ENDS.length;if(!clearWay(...p,...q,openGround)||[.2,.35,.5,.65,.8].filter(t=>inRoad(lerp(p[0],q[0],t),lerp(p[1],q[1],t),r)).length>1)continue;ENDS.push(p,q);   // some sidewalks run under a building

    const k=luck()<.35?0:luck()<.5?1:3;for(let j=0;j<k;j++){const t=luck(),e=n+(luck()<.5?0:1);W.push(person(lerp(p[0],q[0],t),lerp(p[1],q[1],t),{e,tx:ENDS[e][0],ty:ENDS[e][1],rest:luck()<.12?luck()*6:0,h:Math.atan2(ENDS[e][1]-p[1]-dy*l*t,ENDS[e][0]-p[0]-dx*l*t)}))}}}}
  for(let i=0;i<(touch?46:90);i++){const a=-22-luck()*112,k=7+luck()*16,p=pol(a,rGl(a)-k);if(bowlD(...p)<31||a<-37&&a>-79&&k<12||!lobbyFloor(...p))continue;W.push(person(...p,{home:p,far:7,v:.8+luck()*.4,z:ZL,in:1}))}
  for(let i=0;i<34;i++){const a=-34+luck()*44,p=pol(a,rGl(a)+3+luck()*24);if(!openGround(...p))continue;W.push(person(...p,{home:p,far:14}))}
  for(let i=W.length-1;i>0;i--){const j=luck()*(i+1)|0;[W[i],W[j]]=[W[j],W[i]]}
  {const e=luck()*ENDS.length|0,a=ENDS[e],b=ENDS[e^1],t=luck();flagGuy=person(lerp(a[0],b[0],t),lerp(a[1],b[1],t),{e,tx:a[0],ty:a[1],rest:0,v:1.3,h:Math.atan2(a[1]-b[1],a[0]-b[0]),flag:1});W.unshift(flagGuy)}
  walkers.push(...W)}
const WALKN=touch?80:170,crossing=[];   // crossing: who is in the road near you, so cars can wait
function stroll(dt){const M=_m,p=camera.position,drawn=ROOMS.folk.ok&&folkG,L=[],R2=(touch?95:170)**2,ez=1-Math.exp(-dt*7),you=mode==='street'?eg:null;let n=0;crossing.length=0;
  for(const w of walkers){if(w.nt&&U.uN.value<.35)continue;let go=0;
    if(!w.nt){if(w.rest>0)w.rest-=dt;else{const dx=w.tx-w.x,dy=w.ty-w.y,d=Math.hypot(dx,dy);if(d<.08){nextPlace(w);if(w.home)w.rest=1+luck()*9;else if(!w.cross&&luck()<.2)w.rest=1+luck()*4}else{const s=Math.min(d,w.v*dt);w.x+=dx/d*s;w.y+=dy/d*s;go=1;w.ph=(w.ph||0)+s;let t=Math.atan2(dy,dx)-w.h;t-=Math.round(t/6.28319)*6.28319;w.h+=t*ez;if(!w.home&&!w.cross&&luck()<dt*.012)w.rest=2+luck()*6}}
      w.amp+=(go-w.amp)*ez}
    const X=w.x-p.x,Y=w.y+p.z;if(X*X+Y*Y+p.y*p.y>R2)continue;if(w.cross)crossing.push(w);if(!drawn||n>=WALKN)continue;
    let x=w.x,y=w.y;if(you&&Math.abs(p.y-w.z-1.7)<1){const d=Math.hypot(X,Y);if(d<1.3&&d>.01){x+=X/d*(1.3-d);y+=Y/d*(1.3-d)}}   // they step around you
    n++;L.push([X*X+Y*Y+(p.y-1.6)**2,w,x,y])}
  if(!drawn)return;for(const f of folkIM)f.near.count=f.far.count=0;L.sort((a,b)=>a[0]-b[0]);let near=0;
  for(const[d,w,x,y]of L){const f=folkIM[w.flag?10:w.id*7%10],up=near<FOLKN&&(d<(touch?100:260)||w.flag&&chasing),q=up?f.near:f.far,i=q.count;if(i>=q.instanceMatrix.count)continue;if(up)near++;q.count++;const k=w.flag?1:.96+h01(w.id)*.08,c=Math.cos(w.h)*k,s=Math.sin(w.h)*k;M.set(c,0,s,x,0,k,0,w.z,-s,0,c,-y,0,0,0,1);q.setMatrixAt(i,M);
    const a=q.geometry.attributes.aI.array,o=i*4;a[o]=((w.ph||0)/k/f.step+w.id*1.7)%f.nw;a[o+1]=w.nt?0:w.amp;a[o+2]=(U.uT.value/f.rest+w.id*3.1)%f.ni;a[o+3]=w.id}
  for(const f of folkIM)for(const q of[f.near,f.far])q.instanceMatrix.needsUpdate=q.geometry.attributes.aI.needsUpdate=true}
// crowd close to the camera is swapped for the detailed figure
let nearIM,nearAt=[1e9,0,0];const NEARR=9;
function crowdNear(){const p=camera.position;if(!nearIM||Math.hypot(p.x-nearAt[0],p.y-nearAt[1],p.z-nearAt[2])<1.2)return;nearAt=[p.x,p.y,p.z];let n=0;const M=new THREE.Matrix4(),e=crowdIM.instanceMatrix.array;for(let i=0;i<crowdIM.count&&n<260;i++){const x=e[i*16+12]-p.x,y=e[i*16+13]-p.y,z=e[i*16+14]-p.z;if(x*x+y*y+z*z<(NEARR+1.5)*(NEARR+1.5)){M.fromArray(e,i*16);nearIM.setMatrixAt(n,M);nearIM.geometry.attributes.aW.array[n]=i;n++}}nearIM.count=n;nearIM.instanceMatrix.needsUpdate=true;nearIM.geometry.attributes.aW.needsUpdate=true}
// the people's shapes and pictures: one file, fetched when you come down near the street. src/rooms/folk.js turns it into people
let folkGot;const folkFetch=()=>folkGot||=(async()=>{for(const q of['','?'+Date.now()]){const r=await fetch(FILES.people+q);if(r.ok)return r.arrayBuffer()}throw Error('no people')})().catch(e=>{folkGot=null;throw e});
