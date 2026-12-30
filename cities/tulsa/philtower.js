// ---------- the Philtower lobby, 427 South Boston ----------
// Measured from photographs and checked against the records: a T-shaped hall about 150 feet long and 20 wide, two stories high.
// Five fan-vaulted bays run east from the Boston Avenue doors. Elevators are on the north wall, shops on the south, and a side hall leads to 5th Street.
// In here x runs east from the Boston Avenue wall, y is up and z runs south, all in metres.
const PH0=[145.6,-37.5],PHU=[.9172,.3984],PHV=[-.3984,.9172],phW=(u,v)=>[PH0[0]+u*PHU[0]+v*PHV[0],PH0[1]+u*PHU[1]+v*PHV[1]],phL=(x,y)=>{x-=PH0[0];y-=PH0[1];return[x*PHU[0]+y*PHU[1],x*PHV[0]+y*PHV[1]]};
const PHE=Math.atan2(PHU[0],PHU[1]),PHX=2.4,PB0=5.4,PBW=6,PHH=3,PBC=[0,1,2,3,4].map(i=>PB0+PBW*(i+.5)),PHZ=.02;   // eye bearing to the far end; doors; first bay, bay width, half width; middles of the bays
const phil={inside:false,near:1e9,street:[]};
const PSOFA=[[PBC[1],0],[PBC[3],0]],PPOT=[[17.75,2.45],[23.05,2.45]],PBIN=[[16.35,-2.62],[22.3,-2.62]];
// where feet can be: a level, null for a wall, undefined for outdoors
function philFoot(x,y){const[u,v]=phL(x,y);if(u<-.2&&u>-3&&Math.abs(v)<2.25)return 0;   // under the arch: the coarse height map puts a sliver of wall across it
  if(u<-.2||u>43.4||Math.abs(v)>15.1)return;
  if(u<PHX+.15){if(Math.abs(v)>2.25)return null;return u>PHX-.35&&(v>-.32||v<-1.5)?null:0}
  if(v<-2.6)return Math.abs(u-PBC[2])<1.6&&v>-13.6||u>18.5&&u<19&&Math.abs(v+8.6)<.70&&roomReady('phc')?PHZ:null;if(v>2.6)return Math.abs(u-PBC[0])<1.75&&v<4.4?PHZ:null;
  if(u>35.9||u<PB0&&Math.abs(v)>2.2)return null;if(u<PHX+1.1&&v<-1.55)return null;
  for(const[a,b]of PSOFA)if(Math.hypot(u-a,v+b)<1.2)return null;for(const[a,b]of[...PPOT,...PBIN])if(Math.hypot(u-a,v+b)<.5)return null;return PHZ}
const PSPOT=(u,v,a,p)=>{const q=phW(u,v);return{x:q[0],y:q[1],z:PHZ,a:PHE+a,p,in:'phil'}};
const PSPOTS={phall:()=>PSPOT(4.6,0,0,.17),pvault:()=>PSPOT(12.2,-.9,.12,.62),pelev:()=>PSPOT(12.9,-1.9,-1.26,-.02),pstair:()=>PSPOT(9.9,-2.2,-1.92,.10),psouth:()=>PSPOT(20.2,1.9,1.5708,.12),pclock:()=>PSPOT(29.6,0,0,.18)};

// ---------- the front door on Boston Avenue ----------
const PHOLE=`{vec2 q=vW.xz-vec2(${PH0[0]},${-PH0[1]});float a=dot(q,vec2(${PHU[0]},${-PHU[1]})),b=dot(q,vec2(${PHV[0]},${-PHV[1]}));if(abs(a)<.06&&abs(b)<2.7&&vW.y<4.6+sqrt(max(7.29-b*b,0.)))discard;}`;
let philDoor;
function philFront(scene,S){const w=(u,v,z)=>[...phW(u,v),z],st=S(10,0xd9ccb1),dk=S(10,0x8d8068),gr=S(10,0x3b4148),n=20,arc=(r,z0=4.6)=>[[-r,0],...Array.from({length:n+1},(_,i)=>{const t=Math.PI-i/n*Math.PI;return[Math.cos(t)*r,z0+Math.sin(t)*r]}),[r,0]];
  const band=(A,ua,B,ub,o)=>{for(let i=0;i<A.length-1;i++)quad(w(ua,A[i+1][0],A[i+1][1]),w(ub,B[i+1][0],B[i+1][1]),w(ub,B[i][0],B[i][1]),w(ua,A[i][0],A[i][1]),o)};
  // stepped mouldings around the arch, then the tunnel vault back to the doors
  const P=[[3.62,-.02],[3.62,-.2],[3.36,-.26],[3.2,-.16],[2.98,-.2],[2.86,-.07],[2.69,.08],[2.66,PHX]];for(let i=0;i<P.length-1;i++)band(arc(P[i][0]),P[i][1],arc(P[i+1][0]),P[i+1][1],i===6?S(10,0xc9bb9d):st);
  for(let i=1;i<8;i++){const t=Math.PI*i/8,c=Math.cos(t)*3.03,z=4.6+Math.sin(t)*3.03;prism([rect(...phW(-.24,c),.16,.34,PHE)],z-.17,z+.17,st)}
  for(const e of[-1,1]){prism([rect(...phW(-.13,e*3.2),.34,1.1,Math.atan2(PHU[1],PHU[0]))],0,1.05,gr);}
  // a stand-in for the doors when the lobby itself is not drawn
  const g=new THREE.BufferGeometry(),q=[[-2.66,0],[2.66,0],[2.66,7.3],[-2.66,7.3]].map(([v,z])=>{const p=w(PHX+.05,v,z);return[p[0],p[2],-p[1]]});g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(q.flat()),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(q.flatMap(()=>[-PHU[0],0,PHU[1]])),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([-2.66,0,2.66,0,2.66,7.3,-2.66,7.3]),2));g.setIndex([0,1,2,0,2,3]);
  philDoor=new THREE.Mesh(g,mat({side:THREE.DoubleSide,vd:'varying vec2 vU;',vm:'vU=uv;',fd:'varying vec2 vU;',color:'float b=step(vU.y,2.55),x=abs(vU.x);vec3 c=mix(vec3(.45,.40,.32),mix(vec3(.02),vec3(.42,.27,.10),max(b*step(.32,abs(fract(x/.92)-.5)*2.),0.)),step(x,1.95)*step(vU.y,4.4));diffuseColor.rgb=c;AOv=.55;glow+=vec3(1.,.62,.28)*step(x,1.95)*step(vU.y,4.4)*(.10+.30*uN)*(1.-b*.4);'}));scene.add(philDoor);
  const d=phW(-1.2,0);light(d[0],d[1],4.4,[1,.76,.44],1.4);flood(...phW(-2.5,0),[1,.74,.42],7,.5)}

// ---------- inside ----------  built by rooms/phil.js
const UP={uCam:{value:new V3()},uDay:U.uDay,uN:U.uN,uT:U.uT,uV:{value:null},uA:{value:null}};
let philG=null,phHands=[];
// every frame: is it near, is anyone in it, and what time is it
function philStep(dt){const p=camera.position,[u,v]=phL(p.x,-p.z),d=Math.hypot(Math.max(0,-u,u-43),Math.max(0,Math.abs(v)-15),p.y*.6);phil.near=d;phil.inside=mode==='street'&&eye.in==='phil';
  const on=ROOMS.phil.ok&&(phil.inside||d<34&&u<3&&Math.abs(v)<24);philDoor.visible=!on;if(philG)philG.visible=on;for(const m of phil.street)m.visible=phil.inside;if(!on)return;UP.uCam.value.set(u,p.y,-v);const h=hour%24;phHands[0].rotation.z=-h/12*6.28319;phHands[1].rotation.z=-(h%1)*6.28319}

// ---------- what it hands the city ----------  see src/cards.js for what each line means
card('phil',{
 rooms:{phil:{big:()=>UP.uV.value.renderTarget,back:()=>philCarve(),up:()=>[philAtlas,philCarve,()=>philInside(scene)],what:()=>[philG]}},
 door:()=>({n:'Philtower',k:'phall',p:phW(-3.4,-1),a:PHE+Math.PI,far:phW(-9,-1),way:[phW(-.6,-.95),phW(3.6,-.95),phW(6.2,-.2)],tag:[...phW(-.5,0),3.3],ex:[...phW(2.9,-.6),2.9]}),
 dir:{s:'Office tower and lofts, 427 South Boston Avenue',x:'The brass doors are under the big stone arch on Boston Avenue.',at:'Brass doors, Boston Avenue',inn:'The lobby. Look up. Elevators are on the left, and the hall on the right leads out to 5th Street.',out:'Outside the brass doors, on Boston Avenue.'},
 face:()=>[PHE,.20],spots:PSPOTS,flat:()=>[padBox(phL,0,43.5,-15,15),phW(-3,0),14,18],hole:PHOLE,
 stand:(x,y)=>{if(eye.in==='phil'||eye.in==='phc'){const f=roomReady('phc')?tunFoot(x,y):undefined;if(f!==undefined)return f!==null&&[f,phAt(x,y)]}const f=philFoot(x,y);if(f!==undefined)return f!==null&&[f,phL(x,y)[0]>PHX+.15&&'phil']},
 foot:(x,y,h)=>undFoot(x,y,h),slopes:1,
 zone:()=>{if(eye.z+land(eye.x,eye.y)<phLift()+pcLift()-.35)return pcZone();const[u,v]=phL(eye.x,eye.y);return v<-3?'5th Street hall':v>2.8?'Marble stair':u<PB0?'Boston Avenue doors':u>32?'Clock':'Lobby'},
 step:philStep,ride:()=>[philG],closed:()=>(phil.inside||phc.inside)&&[philG,pcI,pcU],still:()=>phil.inside,glow:.30,
 afoot:{'Philtower':()=>[...phW(-15.5,-2.4),0,...phW(0,0),-.03]},});
