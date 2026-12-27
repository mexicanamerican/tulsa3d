// ---------- the BOK Center: spiral shell outside, walkable lobby, concourse, bowl and ice inside ----------
const AC=[-531,19],AX=.10,ZL=.35,ZB=8.5,ZF=-9,DEG=Math.PI/180;                       // centre, bowl angle, lobby level, balcony level, event floor
const wrapI=(t,a)=>{let i=0;while(i<t.length-2&&t[i+1][0]<a)i++;const k=clamp((a-t[i][0])/(t[i+1][0]-t[i][0]),0,1);return lerp(t[i][1],t[i+1][1],k*k*(3-2*k)*.5+k*.5)};
const rGl=a=>wrapI([[-150,80],[-135,77],[-114,74],[-97,69.5],[-73,67.5],[-57,72.4],[-42,80.4],[-32,86],[-23,93.6],[-14,101],[-7.5,107],[4,114]],a);  // glass line, metres from the centre, by bearing
const rDr=a=>{const t=(a-3)*DEG;return 1/Math.hypot(Math.cos(t)/81,Math.sin(t)/68.5)};
const pol=(a,r)=>[AC[0]+Math.cos(a*DEG)*r,AC[1]+Math.sin(a*DEG)*r];
const inL=(x,y)=>rot(x-AC[0],y-AC[1],-AX),outL=(x,y)=>{const q=rot(x,y,AX);return[AC[0]+q[0],AC[1]+q[1]]};
const bowlD=(x,y)=>{const q=inL(x,y),a=Math.abs(q[0])-22,b=Math.abs(q[1])-4.5;return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)-8.5};
// frames around the rink: a point on the inner rectangle and the direction the seats face away from
const SEC=[],FR=[];{const add=(n,f,k)=>{for(let s=0;s<n;s++){const g=[];for(let i=0;i<=k;i++)g.push(f((s+i/k)/n));SEC.push(g)}};const L=(x0,y0,x1,y1,nx,ny)=>t=>[lerp(x0,x1,t),lerp(y0,y1,t),nx,ny],K=(cx,cy,a0)=>t=>[cx,cy,Math.cos(a0+t*1.5708),Math.sin(a0+t*1.5708)];
  add(1,L(22,-4.5,22,4.5,1,0),1);add(3,K(22,4.5,0),4);add(4,L(22,4.5,-22,4.5,0,1),1);add(3,K(-22,4.5,1.5708),4);add(1,L(-22,4.5,-22,-4.5,-1,0),1);add(3,K(-22,-4.5,3.1416),4);add(4,L(-22,-4.5,22,-4.5,0,-1),1);add(3,K(22,-4.5,4.7124),4)}
const at=(f,d,z)=>{const p=outL(f[0]+f[2]*(8.5+d),f[1]+f[3]*(8.5+d));return[p[0],p[1],z]};
const LR=24,LD=.84,LZ=i=>-7.95+i*((ZL+7.95)/LR),UR=22,UD=.82,UZ=i=>ZB+.45+i*.56;                    // lower and upper rows
// where feet can be. z is the level they are on now. null blocks, undefined means outside the building
const arena={inside:false,bowl:false};
function footing(x,y,z){const dx=x-AC[0],dy=y-AC[1],r=Math.hypot(dx,dy);if(r>120)return;let a=Math.atan2(dy,dx)/DEG;const lob=a<-16&&a>-140,d=bowlD(x,y),wall=lob?rGl(a)-4.4:rDr(a)-1.4;
  if(r>wall+.6){if(z>3)return null;const solid=lob?false:r<Math.max(rDr(a)+1,a>-6&&a<100?rLogo(a)+1:0);return solid?null:undefined}
  if(r>wall-.6){const door=a>-37&&a<-21||a>-112&&a<-100;return door&&z<2?ZL:null}
  const c=[];                                                                       // every floor under this spot
  if(d<1.6)c.push(ZF);else if(d<LR*LD+1.8)c.push(LZ(Math.min(LR-1,Math.floor((d-1.8)/LD)))+.02);else c.push(ZL);
  if(d>=20.2&&d<24)c.push(ZB+.1);else if(d>=24&&d<24+UR*UD){if(gapUp(x,y)&&d<29.4)c.push(ZB+.1);else c.push(UZ(Math.floor((d-24)/UD)))}
  if(d>28.6&&(d<37||!lob||a<-79&&a>-93))c.push(ZB);
  if(lob&&a<-37&&a>-80){const k=rGl(a)-r;if(k>5&&k<11.2){c.stair=lerp(ZL,ZB,clamp((-38-a)/40,0,1));c.push(c.stair)}}
  const up=d<3?1.25:.62;let b=null;for(const q of c)if(q<z+up&&q>z-1.6&&(b===null||q>b))b=q;if(c.stair>z+up&&b===ZL&&c.stair<ZL+3)return null;if(b===null)return null;
  if(b<1&&b>-.5&&d>24.3&&d<29.7&&!gapLo(x,y))return null;if(b===ZB&&!c.stair&&d>36.6&&lob&&!(a<-79&&a>-93))return null;return b}
const nearAisle=(x,y,w,odd)=>{for(let i=0;i<SEC.length;i++){if(odd&&i%2)continue;const f=SEC[i][0],p=outL(f[0],f[1]),n=rot(f[2],f[3],AX),u=x-p[0],v=y-p[1];if(u*n[0]+v*n[1]>0&&Math.abs(u*n[1]-v*n[0])<w)return true}return false};
const gapLo=(x,y)=>nearAisle(x,y,2.1),gapUp=(x,y)=>nearAisle(x,y,1.5,true);
const rLogo=a=>wrapI([[-12,82],[3,82],[16,84.5],[30,87.5],[47,88.5],[60,87],[72,84],[100,73],[120,72]],a);
// ---------- outside ----------
function arenaShell(scene,S,lit){const st=S(12,0xd9dcdf,9),st2=S(12,0xe6e9eb,23);const wall=(a0,a1,n,rf,z0,z1,o,lean=0,rake=null)=>{let u=0;for(let i=0;i<n;i++){const f=k=>a0+(a1-a0)*k/n,A=f(i),B=f(i+1);const pt=(a,t)=>{const z=lerp(z0(a),z1(a),t);let q=a;if(rake)q=a+rake(t)*clamp(1-(a0>a1?a0-a:a-a0)/10,0,1);return[...pol(q,rf(q)+lean*(z-z0(a))),z]};
      const p=[pt(A,0),pt(B,0),pt(B,1),pt(A,1)],w=Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]);if(a1>a0)quad(p[0],p[1],p[2],p[3],{...o,u});else quad(p[1],p[0],p[3],p[2],{...o,u:-u-w});u+=w}};
  const c=v=>()=>v;
  // main drum, the wall with the sign, the ribbons that climb around it
  wall(-12,222,90,rDr,c(0),c(30),st);wall(-9,112,54,rLogo,c(0),a=>lerp(27.5,21,clamp((a+9)/121,0,1)),st2,.02);{let u=0;for(let i=0;i<54;i++){const a=-9+121*i/54,b=-9+121*(i+1)/54,z=q=>lerp(27.5,21,clamp((q+9)/121,0,1));quad([...pol(a,rLogo(a)+.5),z(a)],[...pol(b,rLogo(b)+.5),z(b)],[...pol(b,rDr(b)-.5),z(b)+1],[...pol(a,rDr(a)-.5),z(a)+1],S(10,0xb9bcbe))}}
  for(const[z0,z1,a0,a1]of[[5.6,7.6,12,96],[10.6,14.4,24,38]])wall(a0,a1,28,a=>rLogo(a)+.16+z0*.02,a=>z0+(a-a0)*.012,a=>z1+(a-a0)*.012,{...S(15,0x4a565c,3),H:40});
  for(const z of[9.6,17.8,24])wall(-8,110,40,a=>rLogo(a)+.22+z*.02,a=>z-(a+8)*.026,a=>z+.22-(a+8)*.026,S(10,0x6d7274));
  // upper ring: a second spiral that ends in a raked blade over the lobby
  const up=a=>lerp(39,32.5,clamp((-20-a)/330,0,1)),ru=a=>rDr(a)*lerp(.93,.86,clamp((-20-a)/330,0,1));wall(-20,-350,120,ru,c(28.5),up,st2,.03,t=>t*7);wall(-20,-350,120,a=>ru(a)-.5,c(28.5),up,{...S(10,0x9b9ea0)},.03,t=>t*7);{const n=120;for(let i=0;i<n;i++){const a=-20-330*i/n,b=-20-330*(i+1)/n,l=v=>.03*(up(v)-28.5),k=v=>i?0:v===a?7:0;quad([...pol(a+k(a),ru(a)-.5+l(a)),up(a)],[...pol(b,ru(b)-.5+l(b)),up(b)],[...pol(b,ru(b)+l(b)),up(b)],[...pol(a+k(a),ru(a)+l(a)),up(a)],S(10,0xd0d3d5))}}
  // west ribbon, starting in its own blade at the 3rd Street door
  wall(-104,-262,70,a=>rDr(a)+lerp(9,2.5,clamp((-104-a)/150,0,1)),a=>lerp(4.6,0,clamp((-104-a)/46,0,1)),a=>lerp(18.5,11,clamp((-104-a)/150,0,1)),st2,.05,t=>t*8);wall(-120,-262,60,a=>rDr(a)+lerp(4,1.2,clamp((-120-a)/140,0,1)),c(0),a=>lerp(21,16,clamp((-120-a)/140,0,1)),st);
  {for(let i=0;i<70;i++){const a=-104-158*i/70,b=-104-158*(i+1)/70,q=v=>rDr(v)+lerp(9,2.5,clamp((-104-v)/150,0,1))+.7,z=v=>lerp(18.5,11,clamp((-104-v)/150,0,1));quad([...pol(b,q(b)),z(b)],[...pol(a,q(a)),z(a)],[...pol(a,rDr(a)-.5),z(a)+.8],[...pol(b,rDr(b)-.5),z(b)+.8],S(10,0xb4b7b9))}}
  // roof, trusses and the white plant boxes
  prism([Array.from({length:72},(_,i)=>pol(i*5,rDr(i*5)-.4))],28,30,S(10,0xa9a9a4));for(let i=-3;i<4;i++){const q=(x,y)=>outL(x,y);for(const s of[-1,1])prism([rect(...q(0,i*13+s*.9),120-Math.abs(i)*12,.35,AX)],30,32.6,{...S(10,0xc9ccce)});for(let k=-6;k<7;k++)prism([rect(...q(k*8,i*13),.3,2.2,AX)],30.4,32.4,S(10,0xb9bcbe))}
  for(const[x,y,w,d,h]of[[34,18,13,6,4.5],[-30,20,10,6,4],[-12,-24,12,5,3.6],[22,-20,8,5,4]])prism([rect(...outL(x,y),w,d,AX)],30,30+h,S(10,0xdfe2e2));
  // steel skirt under the glass, its canopy, and the recessed street wall behind it
  const zb=a=>lerp(7.6,4.2,clamp((-7-a)/120,0,1)),zt=a=>lerp(38,27.5,clamp((-7-a)/128,0,1));arena.zb=zb;arena.zt=zt;
  wall(-5,-136,80,a=>rGl(a)+.25,a=>zb(a)-3.1,zb,st2,.12);{for(let i=0;i<80;i++){const a=-5-131*i/80,b=-5-131*(i+1)/80;quad([...pol(a,rGl(a)+.2),zb(a)-3.1],[...pol(b,rGl(b)+.2),zb(b)-3.1],[...pol(b,rGl(b)-7),zb(b)-2.6],[...pol(a,rGl(a)-7),zb(a)-2.6],S(10,0x8f9294))}
    const a=-5,q=pol(a,rGl(a)+.6),r=pol(a,rGl(a)-15);quad([...q,zb(a)-3.1],[...r,zb(a)-3.1],[...r,zb(a)],[...q,zb(a)],st2);quad([...pol(-5,rGl(-5)+.6),zb(-5)],[...pol(-5,rGl(-5)-16),zb(-5)],[...pol(-24,rGl(-24)-16),zb(-24)],[...pol(-24,rGl(-24)),zb(-24)],S(10,0x9ea1a3))}
  // roof over the lobby
  {const n=62;for(let i=0;i<n;i++){const a=-16-124*i/n,b=-16-124*(i+1)/n,o=v=>rGl(v)+(28-zb(v))*.087-.2;quad([...pol(b,rDr(b)*.88),29.2],[...pol(b,o(b)),28],[...pol(a,o(a)),28],[...pol(a,rDr(a)*.88),29.2],S(10,0xb4b5b2))}for(const a of[-16]){const p=pol(a,rGl(a)+1.6),q=pol(a,rDr(a)-1);quad([...p,26.6],[...q,26.6],[...q,29.2],[...p,28],S(10,0xe4e6e6))}}
  // braces from the free end of the glass back to the drum
  for(const z of[25]){const a=-6+(z-7.6)*.27,p=pol(a,rGl(a)+(z-7.6)*.087-.4),q=pol(a+7,rLogo(a+7)-1),l=Math.hypot(p[0]-q[0],p[1]-q[1]);prism([rect((p[0]+q[0])/2,(p[1]+q[1])/2,l,.55,Math.atan2(p[1]-q[1],p[0]-q[0]))],z-.4,z+.2,S(10,0xe9ebec))}
  mark([...Array.from({length:40},(_,i)=>{const a=-140+i*3.3;return pol(a,a<-12?rGl(a)-1:rLogo(a)+.5)}),...Array.from({length:44},(_,i)=>{const a=-8+i*5.3;return pol(a,a<100?rLogo(a)+.5:rDr(a)+3)})],33,'BOK Center',rgb(0xb9c0c4));
  for(let i=0;i<26;i++){const a=i/26*360,r=(a<100?rLogo(a):a>220?rGl(a-360):rDr(a)+4)+7;flood(...pol(a,r),[.62,.78,1],26,.62)}
  const face=(a,rf,out,z,w,h,t,col,k)=>{const q=w/2/rf(a)/DEG,A=pol(a-q,rf(a-q)),B=pol(a+q,rf(a+q)),l=Math.hypot(B[0]-A[0],B[1]-A[1]),n=[(B[1]-A[1])/l,-(B[0]-A[0])/l],p=pol(a,rf(a));sign(scene,t,p[0]+n[0]*out,p[1]+n[1]*out,z,w,h,Math.atan2(n[0],-n[1]),col,k)};face(38,rLogo,1.15,19.4,30,4.4,'BOK CENTER',[1,.22,.18],2.2);face(-11,rGl,.75,zb(-11)-1.5,11,1.6,'BOK CENTER',[1,1,1],1.6);face(-112,a=>rDr(a)+9,1.6,11.5,14,2.2,'BOK CENTER',[1,.22,.18],2.2)}
// ---------- the glass wall, and what the room shares with the city ----------
const UA={uIce:{value:null},uScr:{value:null},uFeed:{value:null},uEv:{value:1},uHs:{value:0}};
let AL,AB,arenaGroup,bowlGroup,screenCv,screenTx,feedRT,feedCam,crowdIM,seatIM,skaters=[],skIM,seatList=[],glassM;
let scrT=-9;const game={clock:14*60+22,home:3,away:2,per:2};
// a point on the leaning glass wall, by bearing and height
const GP=(a,z,o=0)=>{const v=a+(z-arena.zb(a))*.27*clamp(1-(-5-a)/10,0,1);return[...pol(v,rGl(v)+(z-arena.zb(a))*.087-o),z]};arena.GP=GP;
arena.trees=[[-25,16],[-33,21],[-41,18],[-52,20.5],[-68,14.5],[-74,14.5],[-104,12]].map(([a,k])=>pol(a,rGl(a)-k)).filter(p=>bowlD(...p)>=38.5).map(p=>[p[0],p[1],ZL+1]);
// see-through skins: the leaning wall and the street-level glazing here, the rails and rink glass in rooms/bok.js
const glassQuads=fill=>{const P=[],N=[],X=[],K=[];fill((a,b,c,d,k)=>{const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const l=Math.hypot(...n)||1;const s=P.length/3;for(const p of[a,b,c,d]){P.push(p[0],p[2],-p[1]);N.push(n[0]/l,n[2]/l,-n[1]/l);K.push(k)}X.push(s,s+1,s+2,s,s+2,s+3)});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(N),3));g.setAttribute('aK',new THREE.BufferAttribute(new Float32Array(K),1));g.setIndex(X);const o=new THREE.Mesh(g,glassM);o.frustumCulled=false;o.renderOrder=10;return o};
function arenaGlass(scene){glassM=new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,transparent:true,depthWrite:false,vertexShader:'attribute float aK;varying vec3 vW,vN;varying float vK;void main(){vK=aK;vN=normal;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
   fragmentShader:COMMON+'varying vec3 vN;varying float vK;void main(){vec3 V=normalize(cameraPosition-vW),n=normalize(vN);float s=dot(V,n);if(s<0.)n=-n;float nv=abs(s);float F=(vK<1.5?.10:.04)+.85*pow(1.-nv,4.);vec3 R=reflect(-V,normalize(n+vec3(vn(vW.xy*.35)-.5,0.,vn(vW.yz*.35)-.5)*.014));vec3 rf;if(vK>1.5)rf=vK>2.5?vec3(.22,.26,.36)*.5:skyR(vec3(R.x,abs(R.y),R.z))*.6;else rf=(s>0.||uIn<.5)?cityR(vW+n*3.,R):mix(vec3(.05,.045,.04)*(1.+5.*uN),skyR(vec3(R.x,abs(R.y),R.z)),.12);if(uIn>.5&&vK<1.5&&s<0.)F*=.35;vec3 tint=vK<1.5?vec3(.30,.50,.46)*(uIn>.5?.05:.20)*(uDay+.05):vec3(.02);float a=clamp(F+(vK<1.5?(uIn>.5?.08:mix(.42,.20,uN)):.05),0.,1.);vec3 c=(rf*F+tint)/max(a,.001);if(vK<1.5&&uIn<.5)c=haze(c);gl_FragColor=vec4(c,a);}'});
  scene.add(glassQuads(q=>{const A0=-5,A1=-136,n=60;for(let h=0;h<20;h++)for(let i=0;i<n;i++){const a=A0+(A1-A0)*i/n,b=A0+(A1-A0)*(i+1)/n,f=(v,k)=>lerp(arena.zb(v),arena.zt(v),k/20);q(GP(b,f(b,h)),GP(a,f(a,h)),GP(a,f(a,h+1)),GP(b,f(b,h+1)),0)}
  for(let i=0;i<62;i++){const a=-16-124*i/62,b=-16-124*(i+1)/62,m=(a+b)/2;if(m>-37&&m<-21||m>-112&&m<-100){const z=2.6;q([...pol(b,rGl(b)-4.4),z],[...pol(a,rGl(a)-4.4),z],[...pol(a,rGl(a)-4.4),arena.zb(a)-2.6],[...pol(b,rGl(b)-4.4),arena.zb(b)-2.6],1);continue}q([...pol(b,rGl(b)-4.4),0],[...pol(a,rGl(a)-4.4),0],[...pol(a,rGl(a)-4.4),arena.zb(a)-2.6],[...pol(b,rGl(b)-4.4),arena.zb(b)-2.6],1)}}));
  for(let i=0;i<3600;i++)rnd()}   // the ice used to be painted here; this keeps every tree and parked car where it was
// small shape helpers
function mergeB(L){const p=[],n=[],k=[];for(const[g,id]of L){const q=g.index?g.toNonIndexed():g;p.push(...q.attributes.position.array);n.push(...q.attributes.normal.array);for(let i=0;i<q.attributes.position.count;i++)k.push(id)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n),3));g.setAttribute('aP',new THREE.BufferAttribute(new Float32Array(k),1));return g}
const bxg=(x,y,z,w,h,d)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
function noFace(g,drop){const q=g.toNonIndexed(),p=[],n=[];for(let f=0;f<6;f++){if(drop.includes(f))continue;for(let v=f*6;v<f*6+6;v++){for(let c=0;c<3;c++){p.push(q.attributes.position.array[v*3+c]);n.push(q.attributes.normal.array[v*3+c])}}}const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));o.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n),3));return o}
const h01=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
// where the camera is decides what gets drawn
function arenaStep(dt){const p=camera.position,d=Math.hypot(p.x-AC[0],-p.z-AC[1]);const inn=mode==='street'&&eye.in==='bok';arena.inside=!!inn;const bd=bowlD(p.x,-p.z);arena.bowl=inn&&(bd<24.4||p.y>ZB+.9+(bd-24)/UD*.56);const up=ROOMS.bok.ok;if(arenaGroup){bowlGroup.visible=up&&inn&&(bd<31||arena.bowl);arenaGroup.visible=up&&d<520}UA.uEv.value+=((arena.game?1:0)-UA.uEv.value)*Math.min(1,dt*1.5);UA.uHs.value+=((arena.game?.12:1)-UA.uHs.value)*Math.min(1,dt*1.5);U.uIn.value=inn?1:0;if(up)crowdIM.visible=skIM.visible=nearIM.visible=arena.game;walkIM.visible=!arena.bowl;if(!arena.bowl&&!cains.inside&&!phil.inside)stroll(dt);
  if(up&&bowlGroup.visible){const t=U.uT.value;if(arena.game){crowdNear();playHockey(t,dt);game.clock-=dt;if(game.clock<0)game.clock=20*60}if(t-scrT>1||t<scrT)paintScreens(t)}}
arena.game=true;let feedN=0;
function drawFeed(){if(!arena.bowl||++feedN%(touch?10:5))return;const c=outL(puck[0]*.55,-17),t=outL(lerp(feedCam.userData.x??0,puck[0],.2),puck[1]);feedCam.userData.x=lerp(feedCam.userData.x??0,puck[0],.2);feedCam.position.set(c[0],4.2,-c[1]);feedCam.lookAt(t[0],ZF+1,-t[1]);feedCam.updateMatrixWorld();const v=scene.children.map(o=>o.visible);scene.children.forEach(o=>{if(o!==bowlGroup&&!o.isLight)o.visible=false});const f=UA.uFeed.value;UA.uFeed.value=null;R.setRenderTarget(feedRT);R.render(scene,feedCam);UA.uFeed.value=f;scene.children.forEach((o,i)=>o.visible=v[i])}
