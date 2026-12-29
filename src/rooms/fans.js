// ---------- crowds ----------
// The people from the street, dancing at Cain's and in the seats at the BOK Center. How they move was recorded from real people (Microsoft Rocketbox, MIT License).
// src/moves.bin, made by tools/folk/moves.py, holds each movement once. Here it is hung on every person.
let fansRaw,fanRig,fanK=[];
async function fansOpen(){if(fanK.length)return;const r=await fetch(FILES.moves);if(!r.ok)throw Error('no moves');const b=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));
  const at=4+n,P=folkIM.length-1,R=H.rows,B=new Float32Array(b,at,P*154),dq=new Int16Array(b,at+P*616,R*88),dt=new Int16Array(b,at+P*616+R*176,R*66),W=new Float32Array(R*154);
  for(let j=0;j<22;j++){for(let c=0;c<4;c++)for(let i=0,v=0;i<R;i++){v=v+dq[(j*4+c)*R+i]<<16>>16;W[(i*22+j)*7+c]=v/32767}for(let c=0;c<3;c++)for(let i=0,v=0;i<R;i++){v=v+dt[(j*3+c)*R+i]&65535;W[(i*22+j)*7+4+c]=H.a[c]+v/65535*(H.b[c]-H.a[c])}}
  fansRaw={H,B,W,P};fanRig=H.rig}
// one person's bones through every movement danced by someone like them
function fanBones(k){const{H,B,W}=fansRaw,g=k%2?'f':'m',mine=H.moves.filter(q=>q[1]===g&&(q[6]??k)===k),n=mine.reduce((a,q)=>a+q[3],0),D=new Float32Array(n*176),mv={dance:[],cheer:[],clap:[],sit:[],lounge:[],band:[]};let y=0;
  for(const[kind,,at,rows,beats,off]of mine){mv[kind].push([y,rows,beats,off]);for(let i=0;i<rows;i++,y++)for(let j=0;j<22;j++){const w=((at+i)*22+j)*7,b=(k*22+j)*7,o=(y*22+j)*8,[x,Y,z,s]=[W[w],W[w+1],W[w+2],W[w+3]],[p,q,r,t]=[B[b],B[b+1],B[b+2],B[b+3]],v=[B[b+4],B[b+5],B[b+6]];
      D[o]=s*p+x*t+Y*r-z*q;D[o+1]=s*q-x*r+Y*t+z*p;D[o+2]=s*r+x*q-Y*p+z*t;D[o+3]=s*t-x*p-Y*q-z*r;const c=[Y*v[2]-z*v[1]+s*v[0],z*v[0]-x*v[2]+s*v[1],x*v[1]-Y*v[0]+s*v[2]];
      D[o+4]=v[0]+2*(Y*c[2]-z*c[1])+W[w+4];D[o+5]=v[1]+2*(z*c[0]-x*c[2])+W[w+5];D[o+6]=v[2]+2*(x*c[1]-Y*c[0])+W[w+6]}}
  const t=new THREE.DataTexture(D,44,n,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;fanK[k]={mv,D,un:{...folkIM[k].un,tB:{value:t}}};if(k===fansRaw.P-1)fansRaw=null}
const fanSteps=()=>[fansOpen,...Array.from({length:10},(_,k)=>()=>fanK[k]||fanBones(k))];
// aM: the first row of a movement, how many rows, how many beats it lasts (0: a way of sitting, which only sways) and where in it this person is
const ACT=BONES+`attribute vec4 aM;attribute vec2 aT;attribute float aW;varying vec2 vT;varying float vS,vQ;uniform float uBt,uSw;
void act(inout vec3 p,inout vec3 n){vec3 P=vec3(0.),N=vec3(0.);float a,b,f;if(aM.z<.5){a=aM.x;b=a+1.;f=.5+.5*sin(uSw+aM.w*44.);}else{float r=fract(uBt/aM.z+aM.w)*aM.y;a=floor(r);f=r-a;b=aM.x+mod(a+1.,aM.y);a+=aM.x;}bones(int(a),p,n,1.-f,P,N);bones(int(b),p,n,f,P,N);p=vec3(P.z,P.y,-P.x);n=vec3(N.z,N.y,-N.x);}
`;
// a room's own way of lighting things, put on person k. make(color, vertex declarations, vertex code, fragment declarations, options)
function fanMat(make,k,color,beat,name){const m=make('float skin;vec3 c=dress(N,skin);NN=N;diffuseColor.rgb=c;'+color,ACT,'vT=aT;vS=aB.w;vQ=aW;',CLOTHES,{side:THREE.DoubleSide}),o=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.onBeforeCompile=s=>{o(s);Object.assign(s.uniforms,fanK[k].un,beat);s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nact(transformed,objectNormal);')};m.customProgramCacheKey=()=>name+key;return m}
const fanMesh=(k,from,m,cap,tri=from.geometry.index.array)=>{const g=new THREE.BufferGeometry(),e=from.geometry;for(const a of['position','normal','aT','aB','aK']){const q=e.attributes[a];g.setAttribute(a,new THREE.BufferAttribute(q.array,q.itemSize,q.normalized))}g.setIndex(new THREE.BufferAttribute(tri,1));g.setAttribute('aM',new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4));g.setAttribute('aW',new THREE.InstancedBufferAttribute(new Float32Array(cap),1));const o=new THREE.InstancedMesh(g,m,cap);o.frustumCulled=false;o.count=1;return o};
// a crowd: who is where, facing which way, doing what. The nearer you are to someone, the more of them is drawn, and nobody behind you is
class Fans{constructor(group,list,make,color,beat,name,nearN,midN,most=1e9){this.list=list;this.nearN=nearN;this.midN=midN;this.set=[];const n=Array(10).fill(0);for(const q of list)n[q.k]++;for(let k=0;k<10;k++){const m=fanMat(make,k,color,beat,name),f=folkIM[k],s=[fanMesh(k,f.near,m,nearN),fanMesh(k,f.near,m,midN,f.mid),fanMesh(k,f.far,m,clamp(n[k],1,most))];group.add(...s);this.set.push(s)}}
  draw(reach=1e9){const p=camera.position,d=camera.getWorldDirection(_fd),L=[];for(const q of this.list){const x=q.x-p.x,y=q.z-p.y+1,z=-q.y-p.z,r=x*x+y*y+z*z;if(r>reach*reach||x*d.x+y*d.y+z*d.z<-1.2||x*x+z*z<.8&&Math.abs(y)<1.6)continue;L.push([r,q])}L.sort((a,b)=>a[0]-b[0]);
    for(const s of this.set)for(const o of s)o.count=0;L.forEach(([r,q],i)=>{const o=this.set[q.k][i<this.nearN&&r<60?0:i<this.midN&&r<400?1:2],g=o.geometry.attributes;if(o.count>=g.aW.count)return;if(!q.m)Object.assign(q,fan(q.k,q.x,q.y,q.z,q.h,q.kind,q.r),{id:q.id});const j=o.count++;o.instanceMatrix.array.set(q.m,j*16);g.aM.array.set(q.a,j*4);g.aW.array[j]=q.id});
    for(const s of this.set)for(const o of s){o.visible=o.count>0;if(o.count)o.instanceMatrix.needsUpdate=o.geometry.attributes.aM.needsUpdate=o.geometry.attributes.aW.needsUpdate=true}this.shown=L.length}}
const _fd=new V3();
// someone at x, y on a floor at z, facing h. part: where in the movement, a whole number of bounces from everyone else so all of them land on the beat
const fan=(k,x,y,z,h,kind,r,slow=1)=>{const a=fanK[k].mv[kind],[row,rows,beats,off]=a[r()*a.length|0],s=.95+r()*.09,c=Math.cos(h)*s,d=Math.sin(h)*s;return{k,x,y,z,id:1+(r()*900|0),m:[c,0,-d,0,0,s,0,0,d,0,c,0,x,z,-y,1],a:[row,rows,beats*slow,beats?(off+(r()*beats/2|0)*2/beats+(r()-.5)*.05/beats)%1:r()]}};
// ---- the dance floor at Cain's ----
let dancers;
function cainsCrowd(){dancersG=new THREE.Group();cainG.add(dancersG);let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647,S=[],N_=touch?170:330,dress_=[0,1,2,3,4,1,6,7,4,9],at=(u,v)=>{let k,n=0;do k=dress_[r()*10|0];while(n++<14&&S.some(q=>q[2]===k&&Math.hypot(q[0]-u,q[1]-v)<1.5));return k};
  for(let i=0;i<9000&&S.length<N_;i++){const u=lerp(13.2,SU-.85,1-Math.pow(r(),1.55)),v=lerp(V0+2.1,V1-.7,r());if(u<17&&v<11||u<14&&v>27.6||u<19&&Math.abs(v-19.2)<1.1)continue;const d=u>24?.62:.86;if(S.some(q=>Math.hypot(q[0]-u,q[1]-v)<d))continue;S.push([u,v,at(u,v)])}
  const face=Math.atan2(CU[1],CU[0]),L=S.map(([u,v,k])=>{const w=cw(u,v),q=r(),front=u>24.5;return fan(k,...w,HZ,face+(r()-.5)*(front||r()<.7?.6:2.6),front?q<.30?'clap':q<.48?'cheer':'dance':q<.12?'clap':'dance',r,r()<.25?2:1)});
  // along the bar, up on the balcony, and two at the sound desk
  const more=(u,v,h,z=HZ)=>L.push(fan(at(u,v),...cw(u,v),z,face+h,'dance',r,2));for(let i=0;i<7;i++)more(13.8,29.2+i*.42,Math.PI+(r()-.5));for(let i=0;i<6;i++)more(9.85,i<2?11.1+i*.9:17.2+(i-2)*.95,(r()-.5)*.4,BZ);more(9,24.4,0,.5);more(9,26,.1,.5);
  dancers=new Fans(dancersG,L,HMAT,'diffuseColor.rgb*=.9;glow+=c*hall(vW,N)*1.15+pow(1.-max(dot(N,V),0.),4.)*(pal(uPal)*.10+.01)*.5;',{uBt:UC.uCB,uSw:U.uT},'dancers',touch?5:14,touch?34:110)}
// ---- the seats at the BOK Center ----
// The people close to you are the real thing. Everyone farther away is a small picture of them, taken from twelve sides and two heights when the arena is set up, so a full house costs very little
let seatedG,seated,seatPic;const NEARR=touch?7.5:12,VIEWS=12,ELS=[.07,.52],CELL=touch?[48,72]:[64,96],SPAN=[1.5,2.3];
function seatPics(){const nv=VIEWS*2,w=nv*CELL[0],h=20*CELL[1],t=new THREE.WebGLRenderTarget(w,h,{generateMipmaps:false,minFilter:THREE.LinearMipmapLinearFilter,anisotropy:touch?1:4}),S=new THREE.Scene(),C=new THREE.OrthographicCamera(0,nv*2/3,20,0,-6,6),M=new THREE.Matrix4(),o=[],was=[R.getClearColor(new Color()),R.getClearAlpha(),R.autoClear,R.getRenderTarget()];
  for(let k=0;k<10;k++){const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...fanK[k].un,uBt:{value:.3},uSw:{value:0}},vertexShader:ACT+'varying float vY;void main(){vec3 p=position,n=normal;act(p,n);vT=aT;vS=aB.w;vQ=0.;vY=n.y;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(p,1.);}',
      fragmentShader:CLOTHES+'varying float vY;void main(){float s;vec3 n=vec3(0.,vY,0.),c=dress(n,s);gl_FragColor=vec4(sqrt(c*(.42+.58*max(n.y,0.))),.5+.5*vS*uFk.z*smoothstep(.75,.35,s));}'}),q=fanMesh(k,folkIM[k].near,m,nv*2,folkIM[k].mid);
    for(let up=0;up<2;up++)for(let i=0;i<nv;i++){const a=i%VIEWS/VIEWS*6.28319,e=ELS[i/VIEWS|0],d=new V3(Math.cos(a)*Math.cos(e),Math.sin(e),-Math.sin(a)*Math.cos(e)),x=new V3(0,1,0).cross(d).normalize(),y=d.clone().cross(x),z=1/SPAN[up],c=SPAN[up]*.485,j=up*nv+i;
      M.set(x.x*z,x.y*z,x.z*z,(i+.5)*2/3-x.y*z*c,y.x*z,y.y*z,y.z*z,k*2+up+.5-y.y*z*c,d.x*z,d.y*z,d.z*z,-d.y*z*c,0,0,0,1);q.setMatrixAt(j,M);const mv=fanK[k].mv[up?'cheer':'sit'],v=mv[up?k%mv.length:(k>>1)*3%mv.length];q.geometry.attributes.aM.array.set([v[0],v[1],v[2],.1],j*4)}
    q.count=nv*2;S.add(q);o.push(q)}
  R.setClearColor(0x4a4440,0);R.autoClear=true;t.texture.generateMipmaps=true;R.setRenderTarget(t);R.clear();R.render(S,C);R.setRenderTarget(was[3]);R.setClearColor(was[0],was[1]);R.autoClear=was[2];for(const q of o){q.geometry.dispose();q.material.dispose();q.dispose()}seatPic=t}
function seatCrowd(){seatedG=new THREE.Group();bowlGroup.add(seatedG);let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647,L=[],near=[];
  // two in three wear the home colors
  const shirt=()=>{const home=r()<.66;for(;;){const id=1+(r()*900|0),c=id*.713%1*8|0;if(!home||id*.377%1>.34&&(c===0||c===1||c===5))return id}};
  for(let i=0;i<seatList.length;i++){const q=seatList[i],up=q[4];if(h01(i)>(up?.58-q[6]*.012:.88)||h01(i*3+1)>(touch?.62:1))continue;const h=q[3]+Math.PI+(r()-.5)*.3,stand=r()<.07,x=q[0]+Math.cos(h)*(stand?.22:.06),y=q[1]+Math.sin(h)*(stand?.22:.06);let k;do k=r()*10|0;while(k===near[0]||k===near[1]);near.unshift(k);const v=r();L.push({k,x,y,z:q[2]+(stand?0:SEATZ),h,kind:stand?v<.5?'cheer':'clap':'sit',id:shirt(),r:()=>v})}
  seated=new Fans(seatedG,L,arena.rigM,'',{uBt:{get value(){return U.uT.value*1.9}},uSw:{get value(){return U.uT.value*.6}}},'seated',touch?5:12,touch?60:120,touch?50:90);
  const n=L.length,P=new Float32Array(n*4),Q=new Float32Array(n*3);L.forEach((q,i)=>{P.set([q.x,q.z,-q.y,q.h],i*4);Q.set([q.k*2+(q.kind==='sit'?0:1),q.id,folkIM[q.k].un.uFk.value.z?folkIM[q.k].un.uFk.value.w:1],i*3)});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0]),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array([0,1,0,0,1,0,0,1,0,0,1,0]),3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('aP',new THREE.InstancedBufferAttribute(P,4));g.setAttribute('aQ',new THREE.InstancedBufferAttribute(Q,3));
  const m=arena.rigM('vec4 t=texture2D(tC,vC);if(t.a<.24)discard;vec3 c=t.rgb*t.rgb;if(fract(vQ.x*.377)>.34)c=mix(c,dye(vQ.x)*dot(c,vec3(.3,.5,.2))/vQ.y,smoothstep(.58,.92,t.a)*step(vQ.y,.99));diffuseColor.rgb=c*1.25;','attribute vec4 aP;attribute vec3 aQ;varying vec2 vC,vQ;uniform float uT;','vQ=aQ.yz;','uniform sampler2D tC;varying vec2 vC,vQ;'+DYE,{side:THREE.DoubleSide}),o=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.onBeforeCompile=q=>{o(q);q.uniforms.tC={value:seatPic.texture};q.vertexShader=q.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=vec3(0.,-99.,0.);{float up=mod(aQ.x,2.),H=up>.5?${SPAN[1]}:${SPAN[0]};vec3 d=cameraPosition-aP.xyz-vec3(0.,1.,0.);float l=length(d);if(l>${NEARR.toFixed(1)}){float e=asin(d.y/l)>.29?1.:0.,a=atan(-d.z,d.x)-aP.w,i=mod(floor(a/6.28319*${VIEWS}.+.5),${VIEWS}.),E=e>.5?${ELS[1]}:${ELS[0]};vec3 f=normalize(vec3(d.x,0.,d.z)),x=vec3(f.z,0.,-f.x),y=vec3(0.,cos(E),0.)-f*sin(E);
   transformed=aP.xyz+vec3(0.,H*.485+up*abs(sin(uT*4.+aQ.y))*.06,0.)+x*position.x*H*.66667+y*(position.y-.5)*H+f*.24*max(cos(a),0.);vC=vec2((i+e*${VIEWS}.+position.x+.5)/${VIEWS*2}.,(aQ.x+position.y)/20.);}}`)};m.customProgramCacheKey=()=>'seats'+key;
  const b=new THREE.InstancedMesh(g,m,n),I=new THREE.Matrix4();for(let i=0;i<n;i++)b.setMatrixAt(i,I);b.frustumCulled=false;seatedG.add(b);arena.crowd=n}
const SEATZ=.0;
const seatStep=()=>{if(seatedG&&(seatedG.visible=arena.game&&ROOMS.seated.ok&&!ROOMS.seated.cold))seated.draw(NEARR)};
