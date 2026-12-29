// ---------- the lay of the land ----------
// Everything in this city is placed as if the ground were flat: height 0 is the pavement you stand on, wherever that is. The real slope goes on last, as things are drawn:
// every point moves up by land() at that spot, less the land under the camera, so the camera and everything that steers it can stay in the flat city too.
// Buildings don't lean with the hill. While LIFT holds a level, whatever is built sits square on it, with its walls carried down to meet the ground.
const LNN=1024,LNW=6000,LNC=2*LNW/LNN;let gnd=null,LIFT=null;const PADS={};
const GLAND=`uniform highp sampler2D uGd;uniform float uLc,uLs;float land(vec2 p){vec2 u=clamp((vec2(p.x,-p.y)+${LNW}.)/${LNC}-.5,vec2(0.),vec2(${LNN-1}.001));ivec2 i=min(ivec2(u),ivec2(${LNN-2}));vec2 f=u-vec2(i);
 return mix(mix(texelFetch(uGd,i,0).r,texelFetch(uGd,i+ivec2(1,0),0).r,f.x),mix(texelFetch(uGd,i+ivec2(0,1),0).r,texelFetch(uGd,i+ivec2(1,1),0).r,f.x),f.y);}
vec4 onLand(vec4 w){w.y+=land(w.xz)-uLc;return w;}
`;
// height of the ground at a spot, in metres above the corner at 0,0. The same sum the shader does
const landAt_=(a,x,y)=>{const u=clamp((x+LNW)/LNC-.5,0,LNN-1.001),v=clamp((y+LNW)/LNC-.5,0,LNN-1.001),i=u|0,j=v|0,f=u-i,g=v-j,k=j*LNN+i;return(a[k]*(1-f)+a[k+1]*f)*(1-g)+(a[k+LNN]*(1-f)+a[k+LNN+1]*f)*g};
const land=(x,y)=>landAt_(gnd,x,y);let bare=null;   // bare: before the open buildings got their level ground
function landUp(E){const un=(a,n)=>{const o=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i;o[k]=a[k]+(i?o[k-1]:0)+(j?o[k-n]:0)-(i&&j?o[k-n-1]:0)}return o.map(v=>v/10)};
  const cub=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a))),ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
  // one row at a time: down the columns first, then along
  const up=(G,n,first,step)=>{const at=v=>clamp((v-first)/step,0,n-1),row=new Float32Array(n);let last=NaN;return(x,y)=>{if(y!==last){last=y;const v=at(y),j=Math.min(v|0,n-2),t=v-j,q=k=>clamp(k,0,n-1)*n;for(let i=0;i<n;i++)row[i]=cub(G[q(j-1)+i],G[q(j)+i],G[q(j+1)+i],G[q(j+2)+i],t)}const u=at(x),i=Math.min(u|0,n-2),q=k=>row[clamp(k,0,n-1)];return cub(q(i-1),q(i),q(i+1),q(i+2),u-i)}};
  const near=up(un(E[0],76),76,-1500,40),far=up(un(E[1],61),61,-6000,200);gnd=new Float32Array(LNN*LNN);
  for(let j=0;j<LNN;j++){const y=(j+.5)*LNC-LNW;for(let i=0;i<LNN;i++){const x=(i+.5)*LNC-LNW,w=ss(1300,1470,Math.max(Math.abs(x),Math.abs(y)));gnd[j*LNN+i]=w<=0?near(x,y):w>=1?far(x,y):lerp(near(x,y),far(x,y),w)}}
  vbLand();bare=gnd.slice();
  // the open buildings, and the stage, stand on level ground at the height of their front doors
  const box=(L,a0,a1,b0,b1)=>(x,y)=>{const[a,b]=L(x,y);return Math.hypot(Math.max(a0-a,0,a-a1),Math.max(b0-b,0,b-b1))},gl=(x,y)=>[(x-GC[0])*GU[0]+(y-GC[1])*GU[1],(x-GC[0])*GV[0]+(y-GC[1])*GV[1]];
  for(const[k,d,door,m,b,dz=0]of[['bok',(x,y)=>Math.max(0,Math.hypot(x-AC[0],y-AC[1])-98),pol(-29,112),14,48],['cains',box(cl,-1,44,0,41),cw(-3,VM),14,20],['phil',box(phL,0,43.5,-15,15),phW(-3,0),14,18],['phc',box(phL,-.4,41.5,-86.3,-40),phW(20.55,-37),5,14],['pyt',box(pyL,0,42.5,0,30.7),pyW(4,-2.5),9,13],['dome',box(bdL,-9,9,-9,9),bdDW(9,0),14,16],['church',box(chL,-19,62,-30,33),chW(24.5,38),14,34],['mayo',box(myL,-23,22,-3,48),myW(0,-5),12,16],['green',box(gl,-33,33,-1,15),gp(0,16),13,16],['depot',box(dpL,-34,31,-21,22),dpW(0,0),7,15,-1.3],['salt',box(utL,-64,308,-214,69),utW(-3,0),4,40]]){
    const z=landAt_(bare,...door)+dz,ut=k==='salt';for(let j=0;j<LNN;j++){const y=(j+.5)*LNC-LNW;if(ut?!utNear(2200,y,60):y<-1200||y>1250)continue;for(let i=0;i<LNN;i++){const x=(i+.5)*LNC-LNW;if(ut?!utNear(x,-2200,60):Math.abs(x)>900)continue;const q=d(x,y);if(q>m+b)continue;const w=1-ss(m,m+b,q);gnd[j*LNN+i]=lerp(gnd[j*LNN+i],z,w)}}PADS[k]={z,d}}
  const t=new THREE.DataTexture(gnd,LNN,LNN,THREE.RedFormat,THREE.FloatType);t.magFilter=t.minFilter=THREE.NearestFilter;t.needsUpdate=true;U.uGd.value=t}
// where a building stands. L: its ground floor, a little up the slope from the middle so few shop windows end up under the pavement. sh: how far that is above the ground its measured height counts from
function baseOf(r,k=.6){const c=mid(r),n=r.length,o=offset(ccw(r),2.5),S=[],T=[];for(let i=0;i<n;i++)for(const t of[0,.5]){const x=lerp(o[i][0],o[(i+1)%n][0],t),y=lerp(o[i][1],o[(i+1)%n][1],t);S.push(land(x,y));T.push(landAt_(bare,x,y))}
  S.sort((a,b)=>a-b);T.sort((a,b)=>a-b);const md=S[S.length>>1],m0=T[T.length>>1];for(const q in PADS)if(PADS[q].d(...c)<=0)return{L:PADS[q].z,sh:PADS[q].z-m0};const L=md+k*(S[S.length-1]-md);return{L,sh:L-m0}}
const footOf=R=>Math.min(0,...R.flat().map(p=>land(p[0],p[1])-LIFT))-.4;
// long flat pieces have to bend with the ground, so they are cut until no edge spans more than the land can turn in. at: arrays that go with each corner, [array, how many numbers a corner]
function bend(I,p,at,skip){const out=[],mem=new Map(),st=[],h=(a,b)=>{const x=p[a*3]-p[b*3],z=p[a*3+2]-p[b*3+2];return x*x+z*z},all=[[p,3],...at],
  cut=(a,b)=>{const k=a<b?a*4194304+b:b*4194304+a;let m=mem.get(k);if(m===undefined){m=p.length/3;for(const[q,n]of all)for(let i=0;i<n;i++)q.push((q[a*n+i]+q[b*n+i])/2);if(skip)skip.push(0);mem.set(k,m)}return m};
  for(let t=0;t<I.length;t+=3){if(skip&&skip[I[t]]){out.push(I[t],I[t+1],I[t+2]);continue}st.push(I[t],I[t+1],I[t+2]);while(st.length){const c=st.pop(),b=st.pop(),a=st.pop(),x=h(a,b),y=h(b,c),z=h(c,a),m=Math.max(x,y,z),far=Math.max(Math.abs(p[a*3]),Math.abs(p[a*3+2])),lim=far<1550?14:far<4500?110:300;if(m<=lim*lim)out.push(a,b,c);else if(m===x){const q=cut(a,b);st.push(a,q,c,q,b,c)}else if(m===y){const q=cut(b,c);st.push(a,b,q,a,q,c)}else{const q=cut(c,a);st.push(a,b,q,q,b,c)}}}return out}
// the same for a line of points
function dense(p,z){const o=[p[0]],w=z&&[z[0]];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],far=Math.max(Math.abs(a[0]),Math.abs(a[1])),n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/(far<1550?13:far<4500?100:250));for(let k=1;k<=n;k++){o.push(k===n?b:[lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)]);if(z)w.push(lerp(z[i-1],z[i],k/n))}}return[o,w]}
// shadows are drawn from the sun's side by a material of their own, which has to bend too
let depthM=null;const landShadow=()=>{if(depthM)return depthM;depthM=new THREE.MeshDepthMaterial();depthM.onBeforeCompile=s=>{for(const k of['uGd','uLc','uLs'])s.uniforms[k]=U[k];s.vertexShader=GLAND+s.vertexShader.replace('#include <project_vertex>',`vec4 mvPosition=vec4(transformed,1.);
  #ifdef USE_INSTANCING
  mvPosition=instanceMatrix*mvPosition;
  #endif
  mvPosition=modelMatrix*mvPosition;mvPosition.y+=land(mvPosition.xz)-uLs;mvPosition=viewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`)};return depthM};
