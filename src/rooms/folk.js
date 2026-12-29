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
