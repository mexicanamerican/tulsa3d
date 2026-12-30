// ---------- people ----------  built from tapered limbs with smooth shading. Part ids: 0 top, 1 skin, 2 hair, 3 trousers, 4 shoes, 5 stick or bag, 6 helmet
function limb(a,b,r0,r1,id,n=8,cap=true,sq=1){n=Math.max(4,n-2);const d=new V3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length(),q=new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.clone().normalize());const out=[];const g=new THREE.CylinderGeometry(r1,r0,l,n,1,true).translate(0,l/2,0);if(sq!==1)g.scale(1,1,sq);g.applyQuaternion(q).translate(...a);out.push([g,id]);if(cap){const s=new THREE.SphereGeometry(1,n,4);out.push([s.clone().scale(r1,r1*.8,r1*sq).applyQuaternion(q).translate(...b),id],[s.scale(r0,r0*.8,r0*sq).applyQuaternion(q).translate(...a),id])}return out}
const ball=(x,y,z,a,b,c,id,n=10)=>[new THREE.SphereGeometry(1,n,Math.max(5,n*.7|0)).scale(a,b,c).translate(x,y,z),id];
// +x is the way they face
const folkIM=[],WALKN=touch?120:190,FOLKN=touch?6:14,FOLKF=touch?40:80;let folkG,town;   // town: everyone on foot and every moving car. src/town.js decides where they all are. Here they are only drawn
const openGround=(x,y)=>heightAt(x,y)<.6;
// where you are, the way the town wants to know it. at: the spot that matters, which is where you are headed when you fly. feet: where you stand, for the cars. near: the people are here to be seen
const whereYouAre=(walkers,cars)=>{const p=camera.position,s=mode==='street';return{x:p.x,y:-p.z,up:p.y,at:s?[eg.x,eg.y]:flight?[flight.to.x,flight.to.y]:[p.x+LL.x*50,-p.z-LL.z*50],h:s?eg.h:2,look:[LL.x,-LL.z],cone:Math.cos(Math.atan(Math.tan(camera.fov*D2/2)*Math.max(camera.aspect,.5))+.12),street:s,inside:eye.in,flying:!!flight,arriving:!!(flight||blend),feet:eg,night:U.uN.value,near:!!ROOMS.folk.ok,walkers,cars}};
function drawWalkers(){if(!ROOMS.folk.ok||!folkG)return;const M=_m;for(const f of folkIM)f.near.count=f.far.count=0;const L=[...town.close].sort((a,b)=>a[0]-b[0]);let near=0;
  for(const[d,w]of L.slice(0,WALKN)){   // when there are more than can be drawn, the nearest come first
    const f=folkIM[w.flag&&FLAG?10:w.id*7%10],up=w.flag&&chasing||near<FOLKN&&d<(touch?100:260),q=up?f.near:f.far,i=q.count;if(i>=q.instanceMatrix.count)continue;if(up)near++;q.count++;const k=w.flag?1:.96+h01(w.id)*.08,c=Math.cos(w.h)*k,s=Math.sin(w.h)*k;M.set(c,0,s,w.px,0,k,0,w.z,-s,0,c,-w.py,0,0,0,1);q.setMatrixAt(i,M);
    const a=q.geometry.attributes.aI.array,o=i*4;a[o]=((w.ph||0)/k/f.step+w.id*1.7)%f.nw;a[o+1]=w.nt?0:w.amp;a[o+2]=(U.uT.value/f.rest+w.id*3.1)%f.ni;a[o+3]=w.id}
  for(const f of folkIM)for(const q of[f.near,f.far])q.instanceMatrix.needsUpdate=q.geometry.attributes.aI.needsUpdate=true}
// the people's shapes and pictures: one file, fetched when you come down near the street. src/rooms/folk.js turns it into people
let folkGot;const folkFetch=()=>folkGot||=(async()=>{for(const q of['','?'+Date.now()]){const r=await fetch(FILES.people+q);if(r.ok)return r.arrayBuffer()}throw Error('no people')})().catch(e=>{folkGot=null;throw e});
