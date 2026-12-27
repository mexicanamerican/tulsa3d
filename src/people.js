// ---------- people ----------  built from tapered limbs with smooth shading. Part ids: 0 top, 1 skin, 2 hair, 3 trousers, 4 shoes, 5 stick or bag, 6 helmet
function limb(a,b,r0,r1,id,n=8,cap=true,sq=1){n=Math.max(4,n-2);const d=new V3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length(),q=new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.clone().normalize());const out=[];const g=new THREE.CylinderGeometry(r1,r0,l,n,1,true).translate(0,l/2,0);if(sq!==1)g.scale(1,1,sq);g.applyQuaternion(q).translate(...a);out.push([g,id]);if(cap){const s=new THREE.SphereGeometry(1,n,4);out.push([s.clone().scale(r1,r1*.8,r1*sq).applyQuaternion(q).translate(...b),id],[s.scale(r0,r0*.8,r0*sq).applyQuaternion(q).translate(...a),id])}return out}
const ball=(x,y,z,a,b,c,id,n=10)=>[new THREE.SphereGeometry(1,n,Math.max(5,n*.7|0)).scale(a,b,c).translate(x,y,z),id];
// +x is the way they face
// a standing person built from smooth body sections. ids: 0 shirt, 1 skin, 2 hair, 3 trousers, 4 shoes, 7 hat, 8 phone, 9 sleeve, 10 forearm and hand, 11 long hair
function tube(R,n,cap=3){const p=[],x=[];R.forEach(([cx,y,cz,rx,rz,sq=0])=>{for(let i=0;i<n;i++){const a=i/n*6.28318,c=Math.cos(a),s=Math.sin(a),k=1-sq*Math.max(0,c);p.push(cx+c*rx*k,y,cz+s*rz)}});for(let j=0;j<R.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;x.push(a,a+n,b,b,a+n,b+n)}const add=(j,up)=>{const c=p.length/3;p.push(R[j][0],R[j][1]+(up?.004:-.004),R[j][2]);for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;up?x.push(a,c,b):x.push(b,c,a)}};if(cap&1)add(0,false);if(cap&2)add(R.length-1,true);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));g.setIndex(x);g.computeVertexNormals();return g}
function HUMAN(n=14,m=9){const L=[];
  L.push([tube([[0,.885,0,.112,.160],[-.004,.93,0,.121,.170],[.002,1.00,0,.114,.158],[.006,1.08,0,.107,.148],[.008,1.17,0,.116,.160],[.006,1.27,0,.127,.180],[-.002,1.35,0,.124,.196],[-.008,1.405,0,.106,.192],[-.010,1.44,0,.084,.150],[-.008,1.462,0,.066,.092],[-.006,1.475,0,.058,.066]],n,1),0]);
  L.push([tube([[-.008,1.45,0,.056,.058],[-.002,1.50,0,.050,.051],[.004,1.57,0,.052,.052]],m,0),1]);
  L.push([tube([[.052,1.540,0,.030,.026],[.044,1.552,0,.052,.046],[.028,1.578,0,.074,.061],[.018,1.612,0,.088,.069],[.012,1.650,0,.095,.0755],[.008,1.690,0,.097,.078],[.004,1.728,0,.094,.076],[-.002,1.760,0,.078,.064],[-.008,1.782,0,.046,.040]],n,3),1]);
  L.push([tube([[.105,1.600,0,.012,.013],[.110,1.618,0,.024,.0165],[.112,1.632,0,.022,.0125],[.106,1.655,0,.014,.0085],[.098,1.682,0,.008,.006]],6,3),1]);
  for(const s of[-1,1])L.push([tube([[.006,1.622,s*.076,.008,.004],[.000,1.640,s*.081,.016,.007],[-.004,1.664,s*.083,.018,.008],[-.002,1.682,s*.080,.010,.005]],6,3),1]);
  L.push([tube([[-.030,1.612,0,.062,.070],[-.026,1.650,0,.080,.0815],[-.018,1.700,0,.092,.0855],[-.010,1.740,0,.100,.0835],[-.006,1.772,0,.088,.073],[-.010,1.796,0,.058,.050],[-.014,1.806,0,.026,.022]],n,3),2]);
  L.push([tube([[-.062,1.400,0,.030,.070],[-.056,1.480,0,.040,.082],[-.046,1.560,0,.052,.088],[-.034,1.640,0,.072,.090],[-.022,1.720,0,.090,.088],[-.014,1.775,0,.086,.074],[-.014,1.808,0,.040,.036]],m,3),11]);
  for(const s of[-1,1]){
    L.push([tube([[-.004,1.418,s*.158,.040,.034],[-.006,1.400,s*.182,.056,.044],[-.008,1.350,s*.204,.058,.047],[-.012,1.260,s*.222,.051,.045],[-.014,1.165,s*.234,.050,.045],[-.012,1.140,s*.236,.049,.044]],m,3),9]);
    L.push([tube([[-.012,1.155,s*.236,.040,.036],[-.004,1.100,s*.240,.041,.036],[.018,1.020,s*.242,.034,.030],[.046,.935,s*.240,.025,.022],[.054,.910,s*.239,.028,.018],[.062,.875,s*.238,.038,.018],[.070,.835,s*.236,.036,.016],[.074,.795,s*.232,.024,.013],[.074,.772,s*.230,.010,.008]],m,3),10]);
    L.push([tube([[.030,.880,s*.196,.010,.008],[.052,.865,s*.206,.014,.010],[.076,.832,s*.212,.012,.009],[.084,.812,s*.213,.006,.005]].map(q=>[q[0]+.028,...q.slice(1)]),5,3),10]);
    L.push([tube([[.000,.085,s*.108,.046,.043],[-.004,.13,s*.106,.043,.040],[-.012,.25,s*.103,.052,.049],[-.012,.36,s*.101,.060,.055],[.002,.47,s*.098,.056,.052],[.010,.53,s*.096,.062,.056],[.010,.66,s*.092,.076,.068],[.004,.80,s*.086,.088,.080],[-.002,.90,s*.078,.100,.086],[-.002,.95,s*.070,.098,.086]],m,0),3]);
    L.push([tube([[.045,.004,s*.110,.130,.044],[.046,.022,s*.110,.132,.047],[.036,.050,s*.110,.122,.044],[.012,.078,s*.109,.080,.040],[-.004,.100,s*.108,.050,.040]],m,3),4]);}
  return L}
const STAND=()=>HUMAN(touch?12:16,touch?8:10);
const SIT=()=>[...limb([.02,.52,0],[.03,.96,0],.14,.165,0,10,true,1.28),ball(-.02,1.24,0,.098,.122,.088,1,12),ball(.018,1.28,0,.108,.115,.098,2,12),...limb([0,.98,0],[0,1.13,0],.052,.05,1,7,false),
 ...limb([.02,.96,-.21],[-.06,.70,-.25],.055,.047,0,7),...limb([-.06,.70,-.25],[-.30,.62,-.13],.043,.034,1,7),...limb([.02,.96,.21],[-.06,.70,.25],.055,.047,0,7),...limb([-.06,.70,.25],[-.30,.62,.13],.043,.034,1,7),
 ...limb([.02,.52,-.10],[-.40,.52,-.11],.085,.065,3,8),...limb([-.40,.52,-.11],[-.42,.08,-.11],.06,.045,3,7),...limb([.02,.52,.10],[-.40,.52,.11],.085,.065,3,8),...limb([-.40,.52,.11],[-.42,.08,.11],.06,.045,3,7),ball(-.48,.05,-.11,.125,.05,.05,4,8),ball(-.48,.05,.11,.125,.05,.05,4,8)];
const SKATE=()=>[...limb([-.12,.98,0],[.14,1.42,0],.19,.235,0,12,true,1.3),ball(.30,1.70,0,.125,.14,.115,6,12),ball(.36,1.65,0,.085,.09,.08,1,10),
 ...limb([.12,1.44,-.27],[.34,1.14,-.32],.105,.085,0,8),...limb([.34,1.14,-.32],[.62,.98,-.12],.08,.07,0,8),ball(.66,.96,-.10,.085,.085,.075,5,8),...limb([.12,1.44,.27],[.30,1.20,.34],.105,.085,0,8),...limb([.30,1.20,.34],[.52,1.12,.12],.08,.07,0,8),ball(.55,1.10,.10,.085,.085,.075,5,8),
 ...limb([-.10,.98,-.13],[.16,.56,-.16],.155,.12,3,9),...limb([.16,.56,-.16],[.08,.16,-.18],.10,.075,4,8),...limb([-.10,.98,.13],[-.06,.54,.20],.155,.12,3,9),...limb([-.06,.54,.20],[-.36,.18,.28],.10,.075,4,8),
 ...limb([-.03,.09,-.18],[.26,.09,-.18],.055,.05,5,7),...limb([-.48,.12,.30],[-.20,.09,.30],.055,.05,5,7),...limb([.50,1.16,.10],[1.32,.06,-.22],.017,.017,5,5),...limb([1.30,.045,-.22],[1.62,.045,-.12],.03,.028,5,5)];
const LOOK=`vec3 look(float id,float q){id=id>10.5?2.:id>9.5?1.:id>8.5?0.:id;vec3 h=vec3(fract(q*.713),fract(q*.291),fract(q*.517));vec3 sk=mix(vec3(.56,.35,.24),vec3(.17,.09,.055),h.y*h.y);
 vec3 top=h.x<.13?vec3(.55):h.x<.25?vec3(.03,.035,.045):h.x<.38?vec3(.05,.09,.22):h.x<.50?vec3(.38,.06,.06):h.x<.60?vec3(.22,.24,.26):h.x<.70?vec3(.10,.22,.16):h.x<.80?vec3(.50,.38,.22):h.x<.9?vec3(.16,.28,.42):vec3(.42,.16,.24);
 vec3 fan=h.x<.40?vec3(.36,.05,.07):h.x<.68?vec3(.045,.075,.19):h.x<.86?vec3(.58):top;if(fract(q*.917)<uFan)top=fan;
 vec3 leg=h.z<.55?vec3(.045,.065,.13):h.z<.75?vec3(.03):h.z<.9?vec3(.26,.21,.14):vec3(.14);return id<.5?top:id<1.5?sk:id<2.5?(h.z>.85?vec3(.045,.075,.19):mix(vec3(.018,.012,.009),vec3(.30,.19,.09),fract(h.z*3.7)*fract(h.z*3.7))):id<3.5?leg:id<4.5?vec3(.05):vec3(.08);}`;
const FACE=`vec3 cloth(vec3 o,vec3 c,float id){float f=vn(vec2(o.z*17.+o.y*9.,o.y*26.))*.6+vn(vec2(o.z*41.,o.y*34.+o.x*20.))*.4;c*=.80+.36*f;if(id<.5)c*=1.-.35*smoothstep(.012,.0,abs(o.y-.905));return c;}
vec3 face(vec3 o,vec3 c){if(o.x<.03||o.y<1.545||o.y>1.76)return c;float z=abs(o.z);vec2 e=vec2(z-.0305,o.y-1.671);float ey=length((e-vec2(0.,-e.x*e.x*6.))/vec2(.0135,.0056));c*=1.-.30*smoothstep(.026,.006,length(e*vec2(1.,1.25)-vec2(0.,.006)));c=mix(c,vec3(.50,.47,.44)*(.35+c.r),smoothstep(1.12,.88,ey));c=mix(c,vec3(.05,.032,.02),smoothstep(1.05,.85,ey)*smoothstep(.0062,.0048,length(e)));c=mix(c,vec3(.012),smoothstep(.0030,.0020,length(e)));c=mix(c,c*.30,smoothstep(.0024,.0008,abs(e.y-.0050+e.x*e.x*7.))*step(abs(e.x),.0145));
 c=mix(c,c*.34,smoothstep(.0044,.0018,abs(e.y-.0195-.05*(z-.012)+pow(max(z-.034,0.),1.)*.36))*smoothstep(.011,.016,z)*smoothstep(.052,.044,z)*.85);
 float my=o.y-1.6035-z*z*5.;c=mix(c,c*vec3(.92,.58,.55),smoothstep(.0072,.0030,abs(my))*smoothstep(.026,.019,z));c=mix(c,c*.35,smoothstep(.0014,.0005,abs(my))*smoothstep(.024,.017,z));c*=1.-.16*smoothstep(.010,.002,abs(o.y-1.591))*smoothstep(.022,.010,z);c*=1.-.30*smoothstep(.0052,.0028,length(vec2(z-.0072,o.y-1.6225)));return mix(c,c*vec3(1.10,.88,.84),.35*smoothstep(.024,.006,length(vec2(z-.046,o.y-1.634))));}`;
const folkSpots=[];let walkIM;const walkers=[];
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
function crowdOnFoot(scene){const g=mergeB(STAND()),W=[];
  for(const r of roads){if(r.z||r.c<1||r.c>3)continue;for(let i=1;i<r.p.length;i++){let a=r.p[i-1];const b=r.p[i];let l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<40)continue;a=[lerp(a[0],b[0],13/l),lerp(a[1],b[1],13/l)];if(Math.hypot(...a)>640)continue;const dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l;l-=26;for(const s of[-1,1]){const o=r.w/2+2.1,p=[a[0]-dy*o*s,a[1]+dx*o*s],q=[p[0]+dx*l,p[1]+dy*l],n=ENDS.length;if(!clearWay(...p,...q,openGround))continue;ENDS.push(p,q);   // some sidewalks run under a building

    const k=luck()<.35?0:luck()<.5?1:3;for(let j=0;j<k;j++){const t=luck(),e=n+(luck()<.5?0:1);W.push(person(lerp(p[0],q[0],t),lerp(p[1],q[1],t),{e,tx:ENDS[e][0],ty:ENDS[e][1],rest:luck()<.12?luck()*6:0,h:Math.atan2(ENDS[e][1]-p[1]-dy*l*t,ENDS[e][0]-p[0]-dx*l*t)}))}}}}
  for(let i=0;i<(touch?46:90);i++){const a=-22-luck()*112,k=7+luck()*16,p=pol(a,rGl(a)-k);if(bowlD(...p)<31||a<-37&&a>-79&&k<12||!lobbyFloor(...p))continue;W.push(person(...p,{home:p,far:7,v:.8+luck()*.4,z:ZL,in:1}))}
  for(let i=0;i<34;i++){const a=-34+luck()*44,p=pol(a,rGl(a)+3+luck()*24);if(!openGround(...p))continue;W.push(person(...p,{home:p,far:14}))}
  for(let i=W.length-1;i>0;i--){const j=luck()*(i+1)|0;[W[i],W[j]]=[W[j],W[i]]}
  walkers.push(...W);const m=mat({color:`diffuseColor.rgb=look(vP,vQ);if(camD<14.){if(abs(vP-1.)<.4)diffuseColor.rgb=face(vO,diffuseColor.rgb);else if(vP<.5||vP>2.5&&vP<3.5||abs(vP-9.)<.4)diffuseColor.rgb=cloth(vO,diffuseColor.rgb,vP);}AOv=vZ>.1?.30:gAO(vW.xz);SHD=1.;glow+=diffuseColor.rgb*(street(vW.xz)*1.2+(vZ>.1?uDay*vec3(.34,.33,.31)+uN*vec3(1.,.87,.70)*.55:vec3(0.)));`,vd:'attribute float aP,aW;varying float vP,vQ,vZ;varying vec3 vO;uniform float uT;',vm:`vO=position;vP=aP;vQ=floor(aW)*1.37+.31;vZ=instanceMatrix[3].y;`,fd:'varying float vP,vQ,vZ;varying vec3 vO;const float uFan=0.;'+LOOK+FACE});
  const o=m.onBeforeCompile;m.onBeforeCompile=s=>{o(s);s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   {float id=floor(aW),mv=min(1.,fract(aW)/.9);float ph=uT*6.2+id*2.1;float sd=sign(position.z);float am=.42*mv;
    if(position.y<.96&&aP>2.5&&aP<8.5){float k=(.96-position.y);transformed.x+=sin(ph+(sd>0.?0.:3.14))*k*am*(position.y<.5?1.05:1.);transformed.y+=max(0.,sin(ph+(sd>0.?1.57:4.71)))*k*.10*mv*step(position.y,.52);}
    if(aP>10.5&&fract(id*.377)>.42)transformed=vec3(0.,1.68,0.);if(aP>8.5&&aP<10.5){float k=1.42-position.y;transformed.x-=sin(ph+(sd>0.?0.:3.14))*k*am*.75;}
    transformed.xz+=vec2(sin(uT*.83+id),sin(uT*.61+id*2.))*.013*position.y*(1.-mv);}`)};
  const key=m.customProgramCacheKey();m.customProgramCacheKey=()=>'walk'+key;g.setAttribute('aW',new THREE.InstancedBufferAttribute(new Float32Array(WALKN),1));walkIM=new THREE.InstancedMesh(g,m,WALKN);walkIM.frustumCulled=false;walkIM.castShadow=true;scene.add(walkIM)}
const WALKN=touch?80:170,crossing=[];   // crossing: who is in the road near you, so cars can wait
function stroll(dt){const M=_m,p=camera.position,R2=(touch?95:170)**2,ez=1-Math.exp(-dt*7),you=mode==='street'?eg:null;let n=0;crossing.length=0;
  for(const w of walkers){if(w.nt&&U.uN.value<.35)continue;let go=0;
    if(!w.nt){if(w.rest>0)w.rest-=dt;else{const dx=w.tx-w.x,dy=w.ty-w.y,d=Math.hypot(dx,dy);if(d<.08){nextPlace(w);if(w.home)w.rest=1+luck()*9;else if(!w.cross&&luck()<.2)w.rest=1+luck()*4}else{const s=Math.min(d,w.v*dt);w.x+=dx/d*s;w.y+=dy/d*s;go=1;let t=Math.atan2(dy,dx)-w.h;t-=Math.round(t/6.28319)*6.28319;w.h+=t*ez;if(!w.home&&!w.cross&&luck()<dt*.012)w.rest=2+luck()*6}}
      w.amp+=(go-w.amp)*ez}
    const X=w.x-p.x,Y=w.y+p.z;if(X*X+Y*Y+p.y*p.y>R2)continue;if(w.cross)crossing.push(w);if(n>=WALKN)continue;
    let x=w.x,y=w.y;if(you&&Math.abs(p.y-w.z-1.7)<1){const d=Math.hypot(X,Y);if(d<1.3&&d>.01){x+=X/d*(1.3-d);y+=Y/d*(1.3-d)}}   // they step around you
    const k=.93+h01(w.id)*.14,c=Math.cos(w.h)*k,s=Math.sin(w.h)*k;M.set(c,0,s,x,0,k,0,w.z,-s,0,c,-y,0,0,0,1);walkIM.setMatrixAt(n,M);walkIM.geometry.attributes.aW.array[n++]=w.id+w.amp*.9}
  walkIM.count=n;walkIM.instanceMatrix.needsUpdate=true;walkIM.geometry.attributes.aW.needsUpdate=true}
// crowd close to the camera is swapped for the detailed figure
let nearIM,nearAt=[1e9,0,0];const NEARR=9;
function crowdNear(){const p=camera.position;if(!nearIM||Math.hypot(p.x-nearAt[0],p.y-nearAt[1],p.z-nearAt[2])<1.2)return;nearAt=[p.x,p.y,p.z];let n=0;const M=new THREE.Matrix4(),e=crowdIM.instanceMatrix.array;for(let i=0;i<crowdIM.count&&n<260;i++){const x=e[i*16+12]-p.x,y=e[i*16+13]-p.y,z=e[i*16+14]-p.z;if(x*x+y*y+z*z<(NEARR+1.5)*(NEARR+1.5)){M.fromArray(e,i*16);nearIM.setMatrixAt(n,M);nearIM.geometry.attributes.aW.array[n]=i;n++}}nearIM.count=n;nearIM.instanceMatrix.needsUpdate=true;nearIM.geometry.attributes.aW.needsUpdate=true}
