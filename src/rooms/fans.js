// ---------- crowds ----------
// The people from the street, dancing at Cain's and in the seats at the BOK Center. How they move was recorded from real people (Microsoft Rocketbox, MIT License).
// src/moves.bin, made by tools/folk/moves.py, holds each movement once. Here it is hung on every person.
let fansRaw,fanK=[];
async function fansOpen(){if(fanK.length)return;const r=await fetch(FILES.moves);if(!r.ok)throw Error('no moves');const b=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));
  const at=4+n,P=folkIM.length-1,R=H.rows,B=new Float32Array(b,at,P*154),dq=new Int16Array(b,at+P*616,R*88),dt=new Int16Array(b,at+P*616+R*176,R*66),W=new Float32Array(R*154);
  for(let j=0;j<22;j++){for(let c=0;c<4;c++)for(let i=0,v=0;i<R;i++){v=v+dq[(j*4+c)*R+i]<<16>>16;W[(i*22+j)*7+c]=v/32767}for(let c=0;c<3;c++)for(let i=0,v=0;i<R;i++){v=v+dt[(j*3+c)*R+i]&65535;W[(i*22+j)*7+4+c]=H.a[c]+v/65535*(H.b[c]-H.a[c])}}
  fansRaw={H,B,W,P}}
// one person's bones through every movement danced by someone like them
function fanBones(k){const{H,B,W}=fansRaw,g=k%2?'f':'m',mine=H.moves.filter(q=>q[1]===g),n=mine.reduce((a,q)=>a+q[3],0),D=new Float32Array(n*176),mv={dance:[],cheer:[],clap:[],sit:[]};let y=0;
  for(const[kind,,at,rows,beats,off]of mine){mv[kind].push([y,rows,beats,off]);for(let i=0;i<rows;i++,y++)for(let j=0;j<22;j++){const w=((at+i)*22+j)*7,b=(k*22+j)*7,o=(y*22+j)*8,[x,Y,z,s]=[W[w],W[w+1],W[w+2],W[w+3]],[p,q,r,t]=[B[b],B[b+1],B[b+2],B[b+3]],v=[B[b+4],B[b+5],B[b+6]];
      D[o]=s*p+x*t+Y*r-z*q;D[o+1]=s*q-x*r+Y*t+z*p;D[o+2]=s*r+x*q-Y*p+z*t;D[o+3]=s*t-x*p-Y*q-z*r;const c=[Y*v[2]-z*v[1]+s*v[0],z*v[0]-x*v[2]+s*v[1],x*v[1]-Y*v[0]+s*v[2]];
      D[o+4]=v[0]+2*(Y*c[2]-z*c[1])+W[w+4];D[o+5]=v[1]+2*(z*c[0]-x*c[2])+W[w+5];D[o+6]=v[2]+2*(x*c[1]-Y*c[0])+W[w+6]}}
  const t=new THREE.DataTexture(D,44,n,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;fanK[k]={mv,un:{...folkIM[k].un,tB:{value:t}}};if(k===fansRaw.P-1)fansRaw=null}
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
class Fans{constructor(group,list,make,color,beat,name,nearN,midN){this.list=list;this.nearN=nearN;this.midN=midN;this.set=[];const n=Array(10).fill(0);for(const q of list)n[q.k]++;for(let k=0;k<10;k++){const m=fanMat(make,k,color,beat,name),f=folkIM[k],s=[fanMesh(k,f.near,m,nearN),fanMesh(k,f.near,m,midN,f.mid),fanMesh(k,f.far,m,Math.max(1,n[k]))];group.add(...s);this.set.push(s)}}
  draw(reach=1e9){const p=camera.position,d=camera.getWorldDirection(_fd),L=[];for(const q of this.list){const x=q.x-p.x,y=q.z-p.y+1,z=-q.y-p.z,r=x*x+y*y+z*z;if(r>reach*reach||x*d.x+y*d.y+z*d.z<-1.2||x*x+z*z<.8&&Math.abs(y)<1.6)continue;L.push([r,q])}L.sort((a,b)=>a[0]-b[0]);
    for(const s of this.set)for(const o of s)o.count=0;L.forEach(([r,q],i)=>{const o=this.set[q.k][i<this.nearN&&r<60?0:i<this.midN&&r<400?1:2],j=o.count++,g=o.geometry.attributes;o.instanceMatrix.array.set(q.m,j*16);g.aM.array.set(q.a,j*4);g.aW.array[j]=q.id});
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
