// ---------- the people on the street ----------
// Ten everyday people and one man in a Tulsa flag shirt, from the Microsoft Rocketbox library (MIT License, see CREDITS.md), made small by tools/folk.
// src/folk.bin holds, for each one: the shape, two lighter shapes for farther off, one picture, and 22 bones through a recorded walk and a way of standing.
// Where they are and what they are doing is decided in src/people.js. This only draws them.
let folkRaw=null;
async function folkOpen(){const b=await folkFetch();
  const n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));let at=4+n+H.gz;const geo=await new Response(new Blob([new Uint8Array(b,4+n,H.gz)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const pics=H.who.map(w=>{const p=new Blob([new Uint8Array(b,at,w.pic)],{type:'image/webp'});at+=w.pic;return p}),imgs=[];for(const p of pics){const i=new Image(),u=URL.createObjectURL(p);i.src=u;await i.decode();URL.revokeObjectURL(u);imgs.push(i)}folkRaw={H,geo,imgs}}
// move each corner with the bones it hangs on, a little of the walk and a little of the standing, by how much this person is moving
const BONES=`attribute vec4 aB;attribute vec3 aK;uniform sampler2D tB;
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void bones(int row,vec3 p,vec3 n,float k,inout vec3 P,inout vec3 N){for(int i=0;i<3;i++){float w=(i==0?aK.x:i==1?aK.y:aK.z)*k;if(w<.001)continue;int b=int((i==0?aB.x:i==1?aB.y:aB.z)+.5);vec4 q=texelFetch(tB,ivec2(b*2,row),0);q/=length(q);P+=w*(qr(q,p)+texelFetch(tB,ivec2(b*2+1,row),0).xyz);N+=w*qr(q,n);}}`;
const SKIN='attribute vec4 aI;'+BONES+`
void pose(inout vec3 p,inout vec3 n){vec3 P=vec3(0.),N=vec3(0.);if(aI.y>.01){float a=floor(aI.x),f=aI.x-a;bones(int(a),p,n,(1.-f)*aI.y,P,N);bones(int(mod(a+1.,WN)),p,n,f*aI.y,P,N);}if(aI.y<.99){float a=floor(aI.z),f=aI.z-a,k=1.-aI.y;bones(int(WN+a),p,n,(1.-f)*k,P,N);bones(int(WN+mod(a+1.,SN)),p,n,f*k,P,N);}p=vec3(P.z,P.y,-P.x);n=vec3(N.z,N.y,-N.x);}`;
const DYE=`vec3 dye(float q){float h=fract(q*.713)*8.;return h<1.?vec3(.40,.055,.05):h<2.?vec3(.05,.10,.24):h<3.?vec3(.09,.19,.13):h<4.?vec3(.44,.30,.10):h<5.?vec3(.16,.27,.40):h<6.?vec3(.28,.28,.29):h<7.?vec3(.60,.57,.50):vec3(.27,.10,.20);}`;
// what they wear. Some have another color of the same shirt
const CLOTHES=`uniform sampler2D tP;uniform vec4 uFk;varying vec2 vT;varying float vS,vQ;
`+DYE+`
vec3 dress(inout vec3 n,out float skin){vec4 t=texture2D(tP,vT);if(t.a<.45)discard;vec3 c=t.rgb;if(!gl_FrontFacing)n=-n;bool head=vT.x>uFk.x&&vT.y<uFk.y;skin=smoothstep(.10,.30,(c.r-c.b)/(c.r+.02))*smoothstep(1.02,1.35,c.r/(c.g+.001))*(head?1.:.8);if(uFk.z>0.&&fract(vQ*.377)>.34)c=mix(c,dye(vQ)*dot(c,vec3(.3,.5,.2))/uFk.w,vS*uFk.z*smoothstep(.75,.35,skin));
 c=mix(c,vec3(dot(c,vec3(.3,.5,.2))),skin*.24);return c;}`;
function folkBuild(){const{H,geo,imgs}=folkRaw,NB=H.nb,defs=SKIN.replace(/WN/g,H.nw+'.').replace(/SN/g,H.ni+'.');folkG=new THREE.Group();let at=0;
  const take=(T,c)=>{const a=new T(geo.slice(at,at+c*T.BYTES_PER_ELEMENT));at+=c*T.BYTES_PER_ELEMENT;return a},turn=(a,v,c,T)=>{const o=new T(v*c);for(let j=0;j<c;j++)for(let i=0;i<v;i++)o[i*c+j]=a[j*v+i];return o};
  H.who.forEach((w,k)=>{const v=w.nv,s0=at,p=turn(take(Uint16Array,v*3),v,3,Float32Array),t=turn(take(Uint16Array,v*2),v,2,Uint16Array),n=turn(take(Int8Array,v*3),v,3,Int8Array),b=turn(take(Uint8Array,v*3),v,3,Uint8Array),kk=turn(take(Uint8Array,v*3),v,3,Uint8Array),sh=take(Uint8Array,v);at+=(at-s0)%2;const near=take(Uint16Array,w.near),mid=take(Uint16Array,w.mid),far=take(Uint16Array,w.far),r=NB*(H.nw+H.ni),q=take(Int16Array,r*4),l=take(Uint16Array,r*3);
    p.forEach((x,i)=>p[i]=w.lo[i%3]+x/65535*(w.hi[i%3]-w.lo[i%3]));const B=new Float32Array(v*4);for(let i=0;i<v;i++){B.set([b[i*3],b[i*3+1],b[i*3+2],sh[i]],i*4)}
    const D=new Float32Array(r*8);for(let i=0;i<r;i++){for(let j=0;j<4;j++)D[i*8+j]=q[i*4+j]/32767;for(let j=0;j<3;j++)D[i*8+4+j]=w.a[j]+l[i*3+j]/65535*(w.b[j]-w.a[j])}
    const bt=new THREE.DataTexture(D,NB*2,H.nw+H.ni,THREE.RGBAFormat,THREE.FloatType);bt.needsUpdate=true;const pic=new THREE.CanvasTexture(imgs[k]);pic.flipY=false;pic.colorSpace=THREE.SRGBColorSpace;pic.anisotropy=touch?2:6;const un={tB:{value:bt},tP:{value:pic},uFk:{value:new THREE.Vector4(w.hd,w.hy,w.dye,w.ml)}};
    const m=mat({side:THREE.DoubleSide,vd:defs+'attribute vec2 aT;varying vec2 vT;varying float vS,vQ,vZ;',vm:'vT=aT;vS=aB.w;vQ=aI.w;vZ=instanceMatrix[3].y;',fd:CLOTHES+'varying float vZ;',
     color:`float skin;vec3 c=dress(N,skin);NN=N;diffuseColor.rgb=c;AOv=(vZ>.1?.34:gAO(vW.xz))*mix(.55,1.,smoothstep(0.,.9,vW.y-vZ));float nl=dot(N,uSun);
 glow+=c*(street(vW.xz)*(.34+.5*smoothstep(-.4,1.,N.y+.35))+(vZ>.1?uDay*vec3(.34,.33,.31)+uN*vec3(1.,.87,.70)*.55:vec3(0.)))+c*skin*uSunC*vec3(.08,.035,.02)*smoothstep(-.35,.15,nl)*smoothstep(.55,.05,nl)*uDay;float F=pow(1.-max(dot(N,V),0.),4.);glow+=skyR(normalize(vec3(-V.x,.35,-V.z)))*F*(.04+.06*skin)*AOv;`});
    const pose_=s=>{Object.assign(s.uniforms,un);s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec3 nn=vec3(0.,1.,0.);\n#ifdef FOLKN\nnn=objectNormal;\n#endif\npose(transformed,nn);\n#ifdef FOLKN\nobjectNormal=nn;\n#endif\n}')};
    const o=m.onBeforeCompile;m.onBeforeCompile=s=>{o(s);s.vertexShader='#define FOLKN\n'+s.vertexShader;pose_(s)};const key=m.customProgramCacheKey();m.customProgramCacheKey=()=>'folk'+key;
    const dm=landShadow().clone(),dk=landShadow().onBeforeCompile;dm.onBeforeCompile=s=>{dk(s);s.vertexShader=defs+s.vertexShader;pose_(s)};dm.customProgramCacheKey=()=>'folkd';dm.side=THREE.DoubleSide;
    const make=(I,c)=>{const g=new THREE.BufferGeometry(),A=(a,d,z,y)=>g.setAttribute(a,new THREE.BufferAttribute(d,z,y));A('position',p,3);A('normal',n,3,true);A('aT',t,2,true);A('aB',B,4);A('aK',kk,3,true);g.setIndex(new THREE.BufferAttribute(I,1));g.setAttribute('aI',new THREE.InstancedBufferAttribute(new Float32Array(c*4),4));const q=new THREE.InstancedMesh(g,m,c);q.frustumCulled=false;q.castShadow=true;q.receiveShadow=true;q.userData.depth=dm;q.count=1;folkG.add(q);return q};
    folkIM.push({mid,un:{tP:un.tP,uFk:un.uFk},near:make(near,FOLKN),far:make(far,FOLKF),step:w.step/H.nw,nw:H.nw,rest:w.rest/H.ni,ni:H.ni})});
  scene.add(folkG);folkRaw=folkGot=null}

// ---------- a town around you ----------
// Downtown is far too big to fill, so the people and cars that are somewhere you can't see are brought to the streets you are on. Nobody may ever appear or vanish in front of you.
// where you are, whether you have only just come, and what can be seen from there
function about(was){const p=camera.position,[x,y]=mode==='street'?[eg.x,eg.y]:flight?[flight.to.x,flight.to.y]:[p.x+LL.x*50,-p.z-LL.z*50],fx=LL.x,fy=-LL.z,fl=Math.hypot(fx,fy)||1,cone=Math.cos(Math.atan(Math.tan(camera.fov*D2/2)*Math.max(camera.aspect,.5))+.12),h=mode==='street'?eg.h:2;
  return{x,y,fresh:!was||Math.hypot(x-was.x,y-was.y)>45||!!(flight||blend),off:(X,Y)=>Math.hypot(X-x,Y-y),eyeOff:(X,Y)=>Math.hypot(X-p.x,Y+p.z),
   open:(X,Y)=>{const a=X-x,b=Y-y,l=Math.hypot(a,b);for(let s=3;s<l;s+=3)if(heightAt(x+a*s/l,y+b*s/l)>lerp(h,1.7,s/l)+.5)return false;return true},   // nothing stands between you and that spot
   ahead:(X,Y)=>((X-p.x)*fx+(Y+p.z)*fy)/(Math.hypot(X-p.x,Y+p.z)||1)/fl>cone}}                                                                     // it is in front of you
const tooHigh=()=>camera.position.y>260&&!flight||eye.in;
let herdN=0,herdAt=null,flowN=0,flowAt=null;
function gather(){if(herdN++%12||tooHigh())return;const A=about(herdAt),{fresh,off,open,ahead}=A;herdAt=A;
  const free=walkers.filter(w=>w.e!==undefined&&!w.flag),R_=WALKR-10,near=free.filter(w=>off(w.x,w.y)<R_),street=near.filter(w=>open(w.x,w.y)),need=Math.max(CROWD-near.length,CROWD*.45-street.length|0);if(need<=0)return;
  const far=free.filter(w=>off(w.x,w.y)>WALKR+30&&A.eyeOff(w.x,w.y)>WALKR+30),S=[];
  for(let i=0;i<ENDS.length;i+=2){const[t]=onto(A.x,A.y,ENDS[i],ENDS[i+1]),a=ENDS[i],b=ENDS[i+1];if(off(lerp(a[0],b[0],t),lerp(a[1],b[1],t))<R_)S.push(i)}if(!S.length)return;
  for(const w of far.slice(0,fresh?need:Math.min(need,5)))for(let n=0;n<24;n++){const i=S[luck()*S.length|0],a=ENDS[i],b=ENDS[i+1],t=luck(),X=lerp(a[0],b[0],t),Y=lerp(a[1],b[1],t),d=off(X,Y),front=ahead(X,Y),o=d<WALKR+25&&open(X,Y);
    if(d<5||d>WALKR+25||Math.hypot(b[0]-a[0],b[1]-a[1])<30||!fresh&&front&&o&&d<WALKR+2||!o&&luck()<.85||fresh&&(!front&&luck()<.5||luck()*150<d)||free.some(q=>Math.abs(q.x-X)+Math.abs(q.y-Y)<7))continue;
    const k=off(...a)<off(...b)?0:1,e=i+(d>50===luck()<.75?k:1-k);Object.assign(w,{x:X,y:Y,e,cross:false,to:undefined,rest:0,sx:0,sy:0});{const q=laneAt(w,e);w.x+=q[0]-ENDS[e][0];w.y+=q[1]-ENDS[e][1]}atEnd(w);w.h=Math.atan2(w.ty-Y,w.tx-X);break}}   // from far off, most come your way
// the nearest point of a stretch: how far along it, and how far away
function onto(x,y,a,b){const u=b[0]-a[0],v=b[1]-a[1],t=clamp(((x-a[0])*u+(y-a[1])*v)/(u*u+v*v||1),0,1);return[t,Math.hypot(a[0]+u*t-x,a[1]+v*t-y)]}
const alongWay=(r,x,y)=>{let s=0,d=1e9;for(let i=1;i<r.p.length;i++){const[t,q]=onto(x,y,r.p[i-1],r.p[i]);if(q<d){d=q;s=lerp(r.L[i-1],r.L[i],t)}}return[s,d]};
const spot=(r,s)=>{let i=1;while(i<r.L.length-1&&r.L[i]<s)i++;const a=r.p[i-1],b=r.p[i],l=r.L[i]-r.L[i-1]||1,t=(s-r.L[i-1])/l;return[lerp(a[0],b[0],t),lerp(a[1],b[1],t),(b[0]-a[0])/l,(b[1]-a[1])/l,r.z?lerp(r.z[i-1],r.z[i],t):0]};
// the lights, in step with the lamps on the masts in street.js. For someone going this way: under .42 is green, under .48 yellow, then red
const lightFor=(dx,dy)=>(U.uT.value/38+(Math.abs(dx*.919+dy*.394)>.5?.5:0))%1;
const mayCross=(e,q)=>{if(!SIGS.some(g=>Math.hypot(g[0]-e[0],g[1]-e[1])<g[2]+22))return true;const l=Math.hypot(q[0]-e[0],q[1]-e[1])||1;return lightFor((q[0]-e[0])/l,(q[1]-e[1])/l)<.33};
// those near you make room for each other: a step to the side for someone coming, a slower pace behind someone slow. The step is never so big that it leaves the sidewalk
function giveWay(dt){const p=camera.position,W=walkers.filter(w=>w.e!==undefined&&(w.x-p.x)**2+(w.y+p.z)**2<6400),k=Math.exp(-dt*1.6);for(const w of W){w.sx=(w.sx||0)*k;w.sy=(w.sy||0)*k;w.slow=1}
  for(let i=0;i<W.length;i++)for(let j=i+1;j<W.length;j++){const a=W[i],b=W[j];let x=b.x+b.sx-a.x-a.sx,y=b.y+b.sy-a.y-a.sy,d=Math.hypot(x,y);if(d>2.2)continue;
    const same=Math.cos(a.h-b.h)>.5;if(same){const f=x*Math.cos(a.h)+y*Math.sin(a.h),s=Math.abs(y*Math.cos(a.h)-x*Math.sin(a.h));if(s<.7){const w=f>0?a:b,o=f>0?b:a;if(!(o.rest>0))w.slow=Math.min(w.slow,o.v/w.v,d<1.3?.75:1)}}
    if(d<1.15){if(d<.02){x=.01;y=.02;d=.0224}
      // mostly sideways, so nobody is pushed along or held up
      const h=a.h,u=-Math.sin(h),v=Math.cos(h),side=(x*u+y*v)||((a.id&1)-.5),g=Math.sign(side)*(1.15-d)*dt*4;a.sx-=u*g;a.sy-=v*g;b.sx+=u*g;b.sy+=v*g}}
  for(const w of W){const m=Math.hypot(w.sx,w.sy);if(m>.75){w.sx*=.75/m;w.sy*=.75/m}}}
const stopsOn=r=>r.stops||(r.stops=SIGS.flatMap(g=>{const[s,d]=alongWay(r,g[0],g[1]);return d<g[2]&&spot(r,s)[4]<1?[{s,h:g[2]+8.4}]:[]}));
// what a driver looks out for besides the car in front: the light, and someone coming from the side. Of two who meet, one always gives way
function heed(c,want){for(const g of stopsOn(c.r)){const gap=(g.s-c.s)*c.dir-g.h;if(gap<-5||gap<-.5&&c.v>2||gap>50||c.dx===undefined)continue;const p=lightFor(c.dx,c.dy);if(p>=.42&&!(p<.48&&gap<c.v*c.v/11))want=Math.min(want,gap<.6?0:Math.sqrt(6*gap))}
  if(c.px!==undefined&&c.pz<1&&flowAt&&flowAt.off(c.px,c.py)<230){const n=cars.indexOf(c);for(let i=0;i<n;i++){const q=cars[i];if(q.px===undefined||q.pz>1||q.r===c.r&&!q.turn&&!c.turn||Math.abs(q.px-c.px)+Math.abs(q.py-c.py)>40)continue;if(Math.abs(q.dx*c.dy-q.dy*c.dx)<.35)continue;
    for(const t of[0,.8,1.6]){const X=q.px+q.dx*q.v*t-c.px,Y=q.py+q.dy*q.v*t-c.py,a=X*c.dx+Y*c.dy,b=Math.abs(Y*c.dx-X*c.dy);if(a>0&&a<8+c.v*c.v/11&&b<3.4){want=Math.min(want,a<8?0:c.v*.5);break}}}}
  return want}
// at the end of a street a car turns onto the next one. Where the map has none it turns around, if you could see it leave
function turnOff(c){const r=c.r,k=c.dir>0?1:0,e=r.p[k?r.p.length-1:0],N=(r.next??=[])[k]??=routes.flatMap(q=>{if(q===r||q.c===0||q.w<5)return[];const[s,d]=alongWay(q,e[0],e[1]),[,,ux,uy,z]=spot(q,s);if(d>9||Math.abs(z-(r.z?r.z[k?r.z.length-1:0]:0))>1.5)return[];return[1,-1].filter(v=>(v>0||!q.o)&&(v>0?q.len-s:s)>45).map(v=>({q,s,v,ux:ux*v,uy:uy*v}))});
  const go_=N.filter(n=>n.ux*c.dx+n.uy*c.dy>-.6),was=[c.px,c.py,Math.atan2(c.dy,c.dx)];
  if(go_.length){const n=go_.sort(()=>luck()-.5).find(n=>!(n.q.on??=[]).some(q=>q.dir===n.v&&(q.s-n.s)*n.v>-9&&(q.s-n.s)*n.v<16));if(!n){c.s=k?r.len:0;c.v=0;return true}   // wait for a gap
    sendCar(c,n.q,n.s+n.v*4);c.dir=n.v}else if(!r.o&&mode==='street'&&flowAt&&flowAt.off(c.px,c.py)<300&&flowAt.open(c.px,c.py)){c.s=clamp(c.s,0,r.len);c.dir*=-1;c.i=1}else return false;
  c.v=Math.min(c.v,4.5);c.turn={was};return true}
// around the corner: from where the car was to where it should be, a little at a time
function steer(c,x,y,dx,dy,dt){const T=c.turn,near_=a=>a-Math.round(a/6.28319)*6.28319,h=Math.atan2(dy,dx);if(T.was){T.x=T.was[0]-x;T.y=T.was[1]-y;T.a=near_(T.was[2]-h);T.was=null}const k=Math.exp(-dt*1.5);T.x*=k;T.y*=k;T.a*=Math.exp(-dt*1.9);if(Math.abs(T.a)<.01&&Math.hypot(T.x,T.y)<.05){c.turn=null;return[x,y,dx,dy]}const a=h+T.a;return[x+T.x,y+T.y,Math.cos(a),Math.sin(a)]}
const CARS_=touch?22:34,FLOWR=210;
function flow(){if(flowN++%15||tooHigh())return;const A=about(flowAt),{fresh,off,open,ahead}=A;flowAt=A;
  const known=cars.filter(c=>c.px!==undefined&&c.r.c>0),near=known.filter(c=>off(c.px,c.py)<FLOWR&&c.pz<1),street=near.filter(c=>open(c.px,c.py)),need=near.length>CARS_*1.4?0:Math.max(CARS_-near.length,CARS_*.6-street.length|0);if(need<=0)return;
  const spare=known.filter(c=>{const d=Math.min(off(c.px,c.py),A.eyeOff(c.px,c.py));return d>330&&!(d<700&&ahead(c.px,c.py)&&open(c.px,c.py))||c.wt>50&&!open(c.px,c.py)}),S=[];
  for(const r of ways)if(r.c>0)for(let i=1;i<r.p.length;i++)if(onto(A.x,A.y,r.p[i-1],r.p[i])[1]<FLOWR)S.push([r,i]);if(!S.length)return;
  for(const c of spare.slice(0,fresh?need:Math.min(need,2)))for(let n=0;n<16;n++){const[r,i]=S[luck()*S.length|0],s=lerp(r.L[i-1],r.L[i],luck()),[X,Y,,,z]=spot(r,s),d=off(X,Y),o=d<290&&open(X,Y);
    if(d<16||d>FLOWR+50||z>1||!fresh&&o&&(ahead(X,Y)||d<45)||!o&&luck()<.7||s<12||s>r.len-12||stopsOn(r).some(g=>Math.abs(g.s-s)<g.h+2)||r.on.some(q=>Math.abs(q.s-s)<16)||crossing.some(w=>Math.hypot(w.x-X,w.y-Y)<14))continue;   // no gap, no car
    sendCar(c,r,s);c.v=Math.min(c.top,9);c.turn=null;c.wt=0;break}}
