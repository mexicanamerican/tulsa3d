// ---------- people ----------  built from tapered limbs with smooth shading. Part ids: 0 top, 1 skin, 2 hair, 3 trousers, 4 shoes, 5 stick or bag, 6 helmet
function limb(a,b,r0,r1,id,n=8,cap=true,sq=1){n=Math.max(4,n-2);const d=new V3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length(),q=new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.clone().normalize());const out=[];const g=new THREE.CylinderGeometry(r1,r0,l,n,1,true).translate(0,l/2,0);if(sq!==1)g.scale(1,1,sq);g.applyQuaternion(q).translate(...a);out.push([g,id]);if(cap){const s=new THREE.SphereGeometry(1,n,4);out.push([s.clone().scale(r1,r1*.8,r1*sq).applyQuaternion(q).translate(...b),id],[s.scale(r0,r0*.8,r0*sq).applyQuaternion(q).translate(...a),id])}return out}
const ball=(x,y,z,a,b,c,id,n=10)=>[new THREE.SphereGeometry(1,n,Math.max(5,n*.7|0)).scale(a,b,c).translate(x,y,z),id];
// +x is the way they face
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
  if(w.to!==undefined){w.e=w.to;w.to=undefined;w.cross=true;return atEnd(w)}   // from the very corner
  if(!w.cross){const e=ENDS[w.e],c=corners(w.e).filter(k=>{const q=ENDS[k];return Math.hypot(q[0]-e[0],q[1]-e[1])<12||!ROOMS.folk.ok||mayCross(e,q)});   // around the corner, or over the street that has the light. Nobody stands and waits
    if(c.length&&luck()<.96){w.to=c[luck()*c.length|0];const q=ENDS[w.to];if(clearWay(w.x,w.y,...laneAt(w,w.to),openGround)){w.e=w.to;w.to=undefined;w.cross=true;atEnd(w)}else[w.tx,w.ty]=e;return}}
  w.cross=false;w.e^=1;atEnd(w)}
// where in the width of the sidewalk they walk: people going one way keep to one half, the rest to the other
const laneAt=(w,e)=>{const q=ENDS[e],r=ENDS[e&~1].room||0,h=w.id*.37%1,k=e&1?-.2+h*(r*.5+.1):r*.5+.15+h*Math.max(0,r*.5-.15),o=q.out;return[q[0]+o[0]*Math.min(k,r),q[1]+o[1]*Math.min(k,r)]};
const atEnd=w=>{[w.tx,w.ty]=laneAt(w,w.e)};
function crowdOnFoot(){const W=[],R_=roads.filter(r=>!r.z&&r.c>0&&r.c<5&&Math.hypot(...r.p[0])<1400);
  // a sidewalk that would run down the middle of another street, as beside a divided one, is no sidewalk
  const inRoad=(x,y,own)=>R_.some(r=>{if(r===own)return false;for(let i=1;i<r.p.length;i++){const a=r.p[i-1],u=r.p[i][0]-a[0],v=r.p[i][1]-a[1],t=clamp(((x-a[0])*u+(y-a[1])*v)/(u*u+v*v||1),0,1);if(Math.hypot(x-a[0]-u*t,y-a[1]-v*t)<r.w/2-.2)return true}return false});
  for(const r of roads){if(r.z||r.c<1||r.c>3)continue;for(let i=1;i<r.p.length;i++){let a=r.p[i-1];const b=r.p[i];let l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<40)continue;a=[lerp(a[0],b[0],13/l),lerp(a[1],b[1],13/l)];if(Math.hypot(...a)>1080)continue;const dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l;l-=26;for(const s of[-1,1]){const o=r.w/2+2.1,p=[a[0]-dy*o*s,a[1]+dx*o*s],q=[p[0]+dx*l,p[1]+dy*l],n=ENDS.length;if(!clearWay(...p,...q,openGround)||[.2,.35,.5,.65,.8].filter(t=>inRoad(lerp(p[0],q[0],t),lerp(p[1],q[1],t),r)).length>1)continue;p.out=q.out=[-dy*s,dx*s];p.room=0;for(const m of[.6,1.2,1.8,2.4]){const at=(c,k)=>[c[0]-dy*s*k,c[1]+dx*s*k];if(!clearWay(...at(p,m+.35),...at(q,m+.35),openGround))break;p.room=m}ENDS.push(p,q);   // some sidewalks run under a building

    const k=Math.hypot(...a)>640||luck()<.35?0:luck()<.5?1:3;for(let j=0;j<k;j++){const t=luck(),e=n+(luck()<.5?0:1);W.push(person(lerp(p[0],q[0],t),lerp(p[1],q[1],t),{e,tx:ENDS[e][0],ty:ENDS[e][1],rest:luck()<.12?luck()*6:0,h:Math.atan2(ENDS[e][1]-p[1]-dy*l*t,ENDS[e][0]-p[0]-dx*l*t)}))}}}}
  for(let i=0;i<(touch?46:90);i++){const a=-22-luck()*112,k=7+luck()*16,p=pol(a,rGl(a)-k);if(bowlD(...p)<31||a<-37&&a>-79&&k<12||!lobbyFloor(...p))continue;W.push(person(...p,{home:p,far:7,v:.8+luck()*.4,z:ZL,in:1}))}
  for(let i=0;i<34;i++){const a=-34+luck()*44,p=pol(a,rGl(a)+3+luck()*24);if(!openGround(...p))continue;W.push(person(...p,{home:p,far:14}))}
  for(let i=W.length-1;i>0;i--){const j=luck()*(i+1)|0;[W[i],W[j]]=[W[j],W[i]]}
  {const e=luck()*ENDS.length|0,a=ENDS[e],b=ENDS[e^1],t=luck();flagGuy=person(lerp(a[0],b[0],t),lerp(a[1],b[1],t),{e,tx:a[0],ty:a[1],rest:0,v:1.3,h:Math.atan2(a[1]-b[1],a[0]-b[0]),flag:1});W.unshift(flagGuy)}
  walkers.push(...W)}
const WALKN=touch?120:190,WALKR=touch?130:180,CROWD=touch?34:56,crossing=[];   // crossing: who is in the road near you, so cars can wait
function stroll(dt){const M=_m,p=camera.position,drawn=ROOMS.folk.ok&&folkG,L=[],R2=WALKR**2,ez=1-Math.exp(-dt*7),you=mode==='street'?eg:null;crossing.length=0;if(ROOMS.folk.ok){gather();giveWay(dt)}
  for(const w of walkers){if(w.nt&&U.uN.value<.35)continue;let go=0;
    if(!w.nt){if(w.rest>0)w.rest-=dt;else{const dx=w.tx-w.x,dy=w.ty-w.y,d=Math.hypot(dx,dy);if(d<.08){nextPlace(w);if(w.home)w.rest=1+luck()*9;else if(!w.cross&&luck()<.2)w.rest=1+luck()*4}else{const s=Math.min(d,w.v*(w.slow||1)*dt);w.x+=dx/d*s;w.y+=dy/d*s;go=1;w.ph=(w.ph||0)+s;let t=Math.atan2(dy,dx)-w.h;t-=Math.round(t/6.28319)*6.28319;w.h+=t*ez;if(!w.home&&!w.cross&&luck()<dt*.003)w.rest=2+luck()*4}}
      w.amp+=(go-w.amp)*ez}
    const X=w.x-p.x,Y=w.y+p.z;if(X*X+Y*Y+p.y*p.y>R2)continue;if(w.cross&&w.amp>.3)crossing.push(w);if(!drawn)continue;
    let x=w.x,y=w.y;if(w.sx){x+=w.sx;y+=w.sy}
    if(you&&Math.abs(p.y-w.z-1.7)<1){const d=Math.hypot(X,Y);if(d<1.3&&d>.01){x+=X/d*(1.3-d);y+=Y/d*(1.3-d)}}   // they step around you
    L.push([X*X+Y*Y+(p.y-1.6)**2,w,x,y])}
  if(!drawn)return;for(const f of folkIM)f.near.count=f.far.count=0;L.sort((a,b)=>a[0]-b[0]);let near=0;
  for(const[d,w,x,y]of L.slice(0,WALKN)){   // when there are more than can be drawn, the nearest come first
    const f=folkIM[w.flag?10:w.id*7%10],up=w.flag&&chasing||near<FOLKN&&d<(touch?100:260),q=up?f.near:f.far,i=q.count;if(i>=q.instanceMatrix.count)continue;if(up)near++;q.count++;const k=w.flag?1:.96+h01(w.id)*.08,c=Math.cos(w.h)*k,s=Math.sin(w.h)*k;M.set(c,0,s,x,0,k,0,w.z,-s,0,c,-y,0,0,0,1);q.setMatrixAt(i,M);
    const a=q.geometry.attributes.aI.array,o=i*4;a[o]=((w.ph||0)/k/f.step+w.id*1.7)%f.nw;a[o+1]=w.nt?0:w.amp;a[o+2]=(U.uT.value/f.rest+w.id*3.1)%f.ni;a[o+3]=w.id}
  for(const f of folkIM)for(const q of[f.near,f.far])q.instanceMatrix.needsUpdate=q.geometry.attributes.aI.needsUpdate=true}
// the people's shapes and pictures: one file, fetched when you come down near the street. src/rooms/folk.js turns it into people
let folkGot;const folkFetch=()=>folkGot||=(async()=>{for(const q of['','?'+Date.now()]){const r=await fetch(FILES.people+q);if(r.ok)return r.arrayBuffer()}throw Error('no people')})().catch(e=>{folkGot=null;throw e});
