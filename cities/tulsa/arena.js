// ---------- the BOK Center: spiral shell outside, walkable lobby, concourse, bowl and ice inside ----------
const AC=[-531,19],AX=.10,ZL=.35,ZB=8.5,ZF=-9;                       // centre, bowl angle, lobby level, balcony level, event floor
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
// a round bar between two points
const strut=(p,q,r,o,n=6,r2=r)=>{const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d);d.forEach((v,i)=>d[i]=v/l);const u=Math.abs(d[2])>.9?[1,0,0]:[0,0,1];let s=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];const m=Math.hypot(...s);s=s.map(v=>v/m);const t=[d[1]*s[2]-d[2]*s[1],d[2]*s[0]-d[0]*s[2],d[0]*s[1]-d[1]*s[0]],c=(P,k,a)=>P.map((v,i)=>v+(s[i]*Math.cos(a)+t[i]*Math.sin(a))*k);for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;quad(c(p,r,a),c(p,r,b),c(q,r2,b),c(q,r2,a),o)}};
// heights along the shell, by bearing: the glass from sill to top, and the seams where each ribbon of the east wall laps the one below
arena.zb=a=>lerp(8.3,4.4,clamp((-7-a)/120,0,1));arena.zt=a=>lerp(31.6,27.6,clamp((-4-a)/128,0,1));
const LEAN=.087,RAKE=.165,lap=(a,h,k)=>h+k*(1-Math.exp(-(a+8)/19))+a*.013;
function arenaShell(scene,S,lit){const st=S(12,0xd3d7db,9,{H:-60}),st2=S(12,0xdfe3e7,23,{H:.2}),st3=S(12,0xe2e6ea,31,{H:28.8}),seam=S(10,0x7d7b74),soff=S(10,0xe3e2dc),white=S(10,0xf1f3f3),zb=arena.zb,zt=arena.zt,c=v=>()=>v;
  const wall=(a0,a1,n,rf,z0,z1,o,lean=0,rake=null,back=0)=>{let u=0;for(let i=0;i<n;i++){const f=k=>a0+(a1-a0)*k/n,A=f(i),B=f(i+1);const pt=(a,t)=>{const z=lerp(z0(a),z1(a),t);let q=a;if(rake)q=a+rake(t)*clamp(1-(a0>a1?a0-a:a-a0)/10,0,1);return[...pol(q,rf(q)+lean*(z-z0(a))),z]};
      const p=[pt(A,0),pt(B,0),pt(B,1),pt(A,1)],w=Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]);if((a1>a0)!==!!back)quad(p[0],p[1],p[2],p[3],{...o,u,v:p[0][2]});else quad(p[1],p[0],p[3],p[2],{...o,u:-u-w,v:p[1][2]});u+=w;
      const m=a=>{const q=pol(a-.4,rf(a-.4)),t=pol(a+.4,rf(a+.4)),l=Math.hypot(t[0]-q[0],t[1]-q[1]),h=Math.hypot(1,lean);return[(t[1]-q[1])/l/h,-lean/h,(t[0]-q[0])/l/h]},[E,G]=((a1>a0)!==!!back?[m(A),m(B)]:[m(B),m(A)]).map(n=>back?n.map(v=>-v):n);N.splice(-12,12,...E,...G,...G,...E);for(let i=0,k=P.length-12;i<4;i++)F[F.length-15+i*4]=P[k+i*3+1]}};   // smooth across the segments, so light rolls instead of stepping
  // a flat strip between two curves, facing up or down
  const strip=(a0,a1,n,r0,z0,r1,z1,o,up=1)=>{for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n,p=[[...pol(a,r0(a)),z0(a)],[...pol(a,r1(a)),z1(a)],[...pol(b,r1(b)),z1(b)],[...pol(b,r0(b)),z0(b)]];let k=0;for(let j=0;j<4;j++){const q=p[j],t=p[(j+1)%4];k+=q[0]*t[1]-t[0]*q[1]}if(k*up<0)p.reverse();quad(...p,o)}};
  // ribbons: each one stands proud of the one below, with a shadow line and a thin metal lip between them
  const ribbons=(a0,a1,n,rf,zs,out,o)=>{for(let i=0;i+1<zs.length;i++){const r=a=>rf(a)+out[i];wall(a0,a1,n,r,zs[i],zs[i+1],o);if(i){const q=a=>rf(a)+out[i-1]-.02;strip(a0,a1,n,q,zs[i],a=>r(a)+.10,zs[i],S(10,0x4d4e4c),-1);wall(a0,a1,n,a=>r(a)+.10,zs[i],a=>zs[i](a)+.17,seam);strip(a0,a1,n,r,a=>zs[i](a)+.17,a=>r(a)+.10,a=>zs[i](a)+.17,seam)}}};
  const L1=a=>lap(a,2.6,5.4),L2=a=>lap(a,7.4,3.7),L3=a=>24.4-(a+9)*.014,top=a=>lerp(28.6,27,clamp((a+9)/121,0,1));
  // north and west: the drum in three long courses
  ribbons(100,222,70,a=>rDr(a)-.2,[c(0),a=>9.4-(a-100)*.03,a=>19.5-(a-100)*.035,c(28.6)],[0,.3,.6],st);wall(-17,-6,6,rDr,c(0),c(28.6),st2);
  // the east wall that carries the name
  ribbons(-9,112,66,rLogo,[c(0),L1,L2,L3,top],[0,.32,.64,.34],st2);strip(-9,112,54,a=>rLogo(a)+.34,top,a=>rDr(a)-1,a=>top(a)+.6,S(10,0xb9bcbe));
  {const g={...S(15,0x46545c,3),H:40},fr=S(10,0x5b6266);wall(12,101,40,a=>rLogo(a)+.10,a=>L1(a)-2.5+(a<20?(20-a)*.10:0),a=>L1(a)-.85,g);for(const k of[-2.5,-.85])wall(12,101,40,a=>rLogo(a)+.17,a=>L1(a)+k-.06+(k<-1&&a<20?(20-a)*.10:0),a=>L1(a)+k+.06+(k<-1&&a<20?(20-a)*.10:0),fr);wall(17,26.5,8,a=>rLogo(a)+.42,a=>L1(a)+.35,a=>L2(a)-.2,g,0,t=>t*1.2);wall(17,26.5,8,a=>rLogo(a)+.5,a=>L1(a)+.28,a=>L1(a)+.42,fr);wall(17,26.5,8,a=>rLogo(a)+.5,a=>(L1(a)+L2(a))/2,a=>(L1(a)+L2(a))/2+.09,fr)}
  // the crown. One band climbs from the southwest, runs round the back and sinks into the roof in front; a second rises inside it to a leaning blade over the doors
  const rA=a=>rDr(a)*.955,kA=a=>clamp((-128-a)/312,0,1),zA=a=>{const k=kA(a);return lerp(38.6,29.4,k*k*(3-2*k)*.72+k*.28)},base=c(28.6),out=.075;
  wall(-128,-440,120,rA,base,zA,st3,out,t=>t*6);wall(-128,-440,120,a=>rA(a)-.55,base,zA,S(10,0x9aa0a3),out,t=>t*6,1);strip(-128,-440,120,a=>rA(a)-.55+out*(zA(a)-28.6),zA,a=>rA(a)+out*(zA(a)-28.6),zA,S(10,0xdfe2e4));
  const rB=a=>rDr(a)*.915,zB=a=>lerp(38.8,30.6,Math.pow(clamp((-33-a)/115,0,1),.8));wall(-33,-150,60,rB,base,zB,st3,out,t=>t*7.5);wall(-33,-150,60,a=>rB(a)-.55,base,zB,S(10,0x9aa0a3),out,t=>t*7.5,1);strip(-40,-150,56,a=>rB(a)-.55+out*(zB(a)-28.6),zB,a=>rB(a)+out*(zB(a)-28.6),zB,S(10,0xdfe2e4));
  // the thickness of each blade, and the dark props that hold the crown up from behind
  const edge=(a,r,z,k)=>{const n=6;for(let i=0;i<n;i++){const q=t=>{const h=lerp(28.6,z,t),b=a+t*k;return[pol(b,r(b)+out*(h-28.6)),pol(b,r(b)-.55+out*(h-28.6)),h]},A=q(i/n),B=q((i+1)/n);quad([...A[1],A[2]],[...A[0],A[2]],[...B[0],B[2]],[...B[1],B[2]],white);quad([...A[0],A[2]],[...A[1],A[2]],[...B[1],B[2]],[...B[0],B[2]],white)}};edge(-33,rB,zB(-33),7.5);edge(-128,rA,zA(-128),6);
  const prop=S(10,0x54585a);for(let a=-134;a>-372;a-=5.2){const h=zA(a)-28.6;if(h>3)strut([...pol(a,rA(a)-.5+out*h*.8),28.6+h*.8],[...pol(a,rA(a)-3-h*.55),29.3],.13,prop,4)}for(const a of[-31,-41,-52,-64])strut([...pol(a+3,rB(a)-.4),zB(a)-2],[...pol(a,rB(a)-8),29.3],.2,prop,5);
  // the roof: pale membrane in broad steps, one long plant room by the east rim, vents
  prism([Array.from({length:72},(_,i)=>pol(i*5,rDr(i*5)-.6))],28,29.2,S(10,0x8b8f90));prism([Array.from({length:60},(_,i)=>pol(i*6,rDr(i*6)*.80))],29.2,30.1,S(10,0x9c9f9e));prism([Array.from({length:48},(_,i)=>pol(i*7.5,rDr(i*7.5)*.56))],30.1,30.8,S(10,0xa9acaa));
  prism([rect(...outL(52,11),9,22,AX-.25)],29.2,33.2,S(10,0xe4e6e6));for(let i=0;i<5;i++)prism([rect(...outL(47.4-i*.6,3+i*4),.2,3,AX-.25)],30,32.6,S(10,0x8f9698));for(const[x,y,w,d,h]of[[-22,16,5,3,1.9],[-6,-15,4,3,1.6],[17,14,3.4,3.4,1.5],[14,-19,5,2.6,1.7],[-34,-8,4,4,1.6]])prism([rect(...outL(x,y),w,d,AX)],30,30.6+h,S(10,0xdcdfdf));for(const a of[-46,-52,-66,-80])prism([circ(...pol(a,rDr(a)+1.5),.62,10)],28.6,30,S(10,0x5d6163));for(const y of[-30,-15,0,15,30])prism([rect(...outL(0,y),84-Math.abs(y),.16,AX)],30.1,30.92,S(10,0x8f9292));
  // west wing: a leaning ribbon with a broad sloping roof, its own door, and a second name
  const rW=a=>rDr(a)+lerp(9,2.5,clamp((-104-a)/150,0,1)),zW=a=>lerp(19.5,11,clamp((-104-a)/150,0,1)),zw0=a=>lerp(5.2,0,clamp((-104-a)/46,0,1)),w1=a=>rDr(a)+lerp(4,1.2,clamp((-120-a)/140,0,1));
  wall(-104,-262,76,rW,zw0,zW,st2,.05,t=>t*8);wall(-104,-150,30,a=>rW(a)-1.1,zw0,zW,S(10,0xb4b9bc),.05,t=>t*8,1);wall(-120,-262,60,w1,c(0),a=>lerp(21,16,clamp((-120-a)/140,0,1)),st);strip(-104,-262,76,rW,zw0,a=>rDr(a)-3,zw0,soff,-1);strip(-96.5,-150,30,a=>rW(a)+.05*(zW(a)-zw0(a))-1.1,zW,a=>rW(a)+.05*(zW(a)-zw0(a))+.05,zW,white);strip(-96.5,-262,76,a=>rW(a)+.05*(zW(a)-zw0(a))+.05,zW,a=>rDr(a)-1,a=>Math.min(zW(a)+5,27.5),S(10,0xa0a5a8));
  {const p=k=>{const h=lerp(5.2,19.5,k),a=-104+k*8;return[pol(a,rW(a)+.05*(h-5.2)),pol(a,rW(a)-1.1+.05*(h-5.2)),h]};for(let i=0;i<6;i++){const A=p(i/6),B=p((i+1)/6);quad([...A[1],A[2]],[...A[0],A[2]],[...B[0],B[2]],[...B[1],B[2]],white);quad([...A[0],A[2]],[...A[1],A[2]],[...B[1],B[2]],[...B[0],B[2]],white)}const g={...S(15,0x46545c,5),H:40};wall(-122,-176,26,a=>rW(a)+.2,a=>zw0(a)+.7,a=>zw0(a)+.7+lerp(2.6,1.1,clamp((-122-a)/54,0,1)),g,.05);for(const k of[6.2,10.4])wall(-103.4+8*k/14.3,-250,60,a=>rW(a)+.05*(zW(a)-zw0(a))*k/14+.12,a=>zw0(a)+k*zW(a)/19.5,a=>zw0(a)+k*zW(a)/19.5+.17,seam)}
  // steel skirt under the glass, rolling back to a white soffit
  const zs=a=>zb(a)-3;wall(-5,-136,80,a=>rGl(a)-.05,zs,zb,st2,.10);strip(-5,-136,80,a=>rGl(a)-.05,zs,a=>rGl(a)-7,a=>zs(a)+.4,soff,-1);strip(-5,-136,80,a=>rGl(a)+.26,zb,a=>rGl(a)-1.2,zb,white);
  // the deck over the front doors: 80 feet of it with nothing holding up the corner. Round lights in the soffit
  {const P0=pol(-5,rGl(-5)-.05),P1=pol(-5,rGl(-5)+.25),W0=pol(5,rLogo(5)-1.5),z0=zs(-5),z1=zb(-5),in_=[pol(-3,rDr(-3)-2),pol(-14,rDr(-14)-1),pol(-24,rDr(-24)-1),pol(-24,rGl(-24)-4)],arc=[-19,-14,-9.5].map(a=>pol(a,rGl(a)-3)),poly=[P0,W0,...in_,...arc];
    quad([...P0,z0],[...W0,z0-.5],[...W0,z1],[...P1,z1],{...st2,u:0});const cap=(z,o,up)=>{const t=THREE.ShapeUtils.triangulateShape(poly.map(p=>new THREE.Vector2(...p)),[]);for(const k of t){const q=k.map(i=>[...poly[i],z]);if(!up)q.reverse();const s=(q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0]);if((s>0)!==!!up)q.reverse();quad(q[0],q[1],q[2],q[2],o)}};cap(z0+.02,soff,0);cap(z1,S(10,0xa9acae),1);
    const e=[W0[0]-P0[0],W0[1]-P0[1]],el=Math.hypot(...e);e[0]/=el;e[1]/=el;const m=[e[1],-e[0]],inP=q=>inPoly(q[0],q[1],poly);for(let i=0;i<11;i++)for(let j=0;j<12;j++){const q=[P0[0]+e[0]*(2.2+i*2.5+(j%2)*1.25)-m[0]*(2+j*2.2),P0[1]+e[1]*(2.2+i*2.5+(j%2)*1.25)-m[1]*(2+j*2.2)];if(!inP(q)||[0,1.6,3.2,4.8].some(t=>!inP([q[0]+Math.cos(t)*1.3,q[1]+Math.sin(t)*1.3])))continue;const r=circ(...q,.72,12);for(let k=1;k<11;k++)quad([...r[0],z0-.02],[...r[k+1],z0-.02],[...r[k],z0-.02],[...r[k],z0-.02],{s:11,c:rgb(0xfff1d6),H:11.1})}
    arena.fascia=[P1,W0,z0,z1]}
  // roof over the lobby, its steel edge and the lights under it
  strip(-16,-140,62,a=>rGl(a)+(28-zb(a))*LEAN-.3,c(28),a=>rDr(a)*.9,c(29),S(10,0xa4a7a6));{const p=pol(-16,rGl(-16)+1.5),q=pol(-16,rDr(-16)-1),h=pol(-13.2,rDr(-13)-1),g=pol(-14.4,rGl(-14.4)+1.2);quad([...g,26.7],[...h,26.7],[...h,29],[...g,28.2],st2);quad([...p,26.7],[...q,26.7],[...h,26.7],[...g,26.7],soff);quad([...g,28.2],[...h,29],[...q,29],[...p,28.2],S(10,0xa4a7a6))}
  // the free end of the glass: white edge tubes and the long brace back to the drum
  const gp=(a,z,o=0)=>{const v=a+(z-zb(a))*RAKE*clamp(1-(-5-a)/10,0,1);return[...pol(v,rGl(v)+(z-zb(a))*LEAN-o),z]};strut(gp(-5,zb(-5),.1),gp(-5,zt(-5)+.3,.1),.2,white,8);{let p=null;for(let i=0;i<=66;i++){const a=-5-131*i/66,q=gp(a,zt(a)+.05,.06);if(p)strut(p,q,.17,white,4);p=q}}
  {const z=23.4,p=gp(-5,z,.2),q=[...pol(9.5,rLogo(9.5)+.3),21.6],m=p.map((v,i)=>(v+q[i])/2);strut(p,m,.22,white,10,.46);strut(m,q,.46,white,10,.24);strut([...pol(9.5,rLogo(9.5)+.2),21.6],[...pol(9.3,rLogo(9.3)+1.1),21.7],.75,white,12);for(const h of[11.5,15.5,19.5,27.3])strut(gp(-5,h,.1),gp(-6.4,h,1.5),.11,white,5);strut(gp(-6.4,zb(-6),1.5),gp(-6.4,30,1.5),.16,white,6)}
  mark([...Array.from({length:40},(_,i)=>{const a=-140+i*3.3;return pol(a,a<-12?rGl(a)-1:rLogo(a)+.5)}),...Array.from({length:44},(_,i)=>{const a=-8+i*5.3;return pol(a,a<100?rLogo(a)+.5:rDr(a)+3)})],33,'BOK Center',rgb(0xb9c0c4));
  for(let i=0;i<26;i++){const a=i/26*360,r=(a<100?rLogo(a):a>220?rGl(a-360):rDr(a)+4)+7;flood(...pol(a,r),[.78,.87,1],26,.46)}
  // the plaza: a pale concrete fan from the street corner to the doors, planted beds in low walls beside it, lights along the edges
  {const pave=S(10,0xc9c3b4),con=S(10,0xb9b4a7),hed=S(10,0x46592c),bulb=lit(0xffe3b4,1.6),low=(p,z,o)=>prism([p],0,z,{...o,H:0});low([pol(-6,rGl(-6)-1),pol(-8,122),pol(-15,147),pol(-24,149),pol(-31,132),pol(-38,rGl(-38)+3),pol(-38,rGl(-38)-5),pol(-24,rGl(-24)-5),pol(-15,86)],.06,pave);
    for(const[a,ra,b,rb]of[[-36.4,100,-28.6,136],[-7.4,116,-12.6,142]]){const p=pol(a,ra),q=pol(b,rb),l=Math.hypot(p[0]-q[0],p[1]-q[1]),t=Math.atan2(q[1]-p[1],q[0]-p[0]),m=[(p[0]+q[0])/2,(p[1]+q[1])/2];prism([rect(...m,l,4.4,t)],0,.72,con);prism([rect(...m,l-.7,3.7,t)],.7,.78,S(10,0x4a3a29));for(let k=-1;k<2;k+=2)prism([rect(m[0]-Math.sin(t)*k*.95,m[1]+Math.cos(t)*k*.95,l-1.4,1.05,t)],.7,1.35,hed);mark(rect(...m,l,4.4,t),1.3);for(let k=0;k<=l;k+=2.6)for(const s of[-2.24,2.24]){const x=p[0]+Math.cos(t)*k-Math.sin(t)*s,y=p[1]+Math.sin(t)*k+Math.cos(t)*s;prism([rect(x,y,.34,.05,t)],.32,.46,bulb)}}
    for(const[a,r]of[[-13,120],[-28,118],[-20,142]]){const p=pol(a,r);prism([circ(...p,.09,7)],0,8.4,S(10,0x3b4043));prism([rect(...p,2.3,.22,a*DEG)],8.3,8.44,S(10,0x3b4043));for(const k of[-1,1]){const x=p[0]+Math.cos(a*DEG)*k*1.05,y=p[1]+Math.sin(a*DEG)*k*1.05;prism([rect(x,y,.5,.26,a*DEG)],8.22,8.3,lit(0xfff0d2,2.4))}flood(...p,[1,.84,.6],15,.34);light(...p,8.2,[1,.86,.62],.9,0,.3)}
    {const jt=S(10,0x9d988b),ln=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[-(q[1]-p[1])/l*.03,(q[0]-p[0])/l*.03];quad([p[0]-n[0],p[1]-n[1],.085],[q[0]-n[0],q[1]-n[1],.085],[q[0]+n[0],q[1]+n[1],.085],[p[0]+n[0],p[1]+n[1],.085],jt)};for(let a=-10;a>-30;a-=2.5)ln(pol(a,96),pol(a,a>-14?122:a>-25?142:130));for(let r=100;r<144;r+=5.5)for(let a=r>124?-13:-9;a>(r>130?-28:-33);a-=2.5)ln(pol(a,r),pol(a-2.5,r))}
    for(let i=0;i<13;i++){const p=pol(-15.4-i*.7,144.2);prism([circ(...p,.09,7)],0,.95,S(10,0x9da2a4))}flood(...pol(-12,97),[1,.86,.62],17,.5)}
  // names in raised letters: dark steel by day, white by night
  const on=(rf,a0,o)=>(s,k)=>{const a=a0+s/rf(a0)/DEG;return[...pol(a,rf(a)+o+k)]};raised(scene,'BOK CENTER',on(rLogo,39,.95),19,27,4.1,[.035,.04,.05],[1.5,1.55,1.7],.5);raised(scene,'BOK CENTER',on(a=>rW(a)+.35,-117,.75),12.2,13.5,2.1,[.035,.04,.05],[1.5,1.55,1.7],.4);
  {const[P1,W0,z0,z1]=arena.fascia,l=Math.hypot(W0[0]-P1[0],W0[1]-P1[1]),e=[(W0[0]-P1[0])/l,(W0[1]-P1[1])/l];raised(scene,'BOK CENTER',(s,k)=>[P1[0]+e[0]*(l*.46+s)+e[1]*(.12+k),P1[1]+e[1]*(l*.46+s)-e[0]*(.12+k)],(z0+z1)/2-.1,11,1.65,[.10,.105,.11],[1.2,1.15,1.05],.22)}}
// words with real depth: the same lettering stacked a few times outward from the wall. at(s,k) gives the spot s metres along and k metres out
function raised(scene,txt,at,z,w,h,day,night,deep){const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const g=c.getContext('2d');g.font='800 150px Archivo';g.textAlign='center';g.textBaseline='middle';try{g.fontStretch='expanded'}catch{}const m=Math.min(980/g.measureText(txt).width,c.height*.98/112);g.translate(512,c.height*.53);g.scale(m,m);g.fillStyle='#fff';g.fillText(txt,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;
  const L=6,K=16,P=[],T=[],X=[];for(let q=0;q<L;q++)for(let i=0;i<=K;i++)for(const v of[0,1]){const p=at((i/K-.5)*w,deep*q/(L-1));P.push(p[0],z+(v-.5)*h,-p[1]);T.push(i/K,v,q/(L-1))}for(let q=0;q<L;q++)for(let i=0;i<K;i++){const b=(q*(K+1)+i)*2;X.push(b,b+2,b+3,b,b+3,b+1)}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));G.setAttribute('aT',new THREE.BufferAttribute(new Float32Array(T),3));G.setIndex(X);
  const o=new THREE.Mesh(G,new THREE.ShaderMaterial({uniforms:{...U,t:{value:t},a:{value:new V3(...day)},b:{value:new V3(...night)}},transparent:true,depthWrite:false,vertexShader:GLAND+'attribute vec3 aT;varying vec3 u,vW;void main(){u=aT;vW=position;gl_Position=projectionMatrix*viewMatrix*onLand(vec4(position,1.));}',fragmentShader:COMMON+'uniform sampler2D t;uniform vec3 a,b;varying vec3 u;void main(){float m=smoothstep(.35,.65,texture2D(t,u.xy).r),f=step(.99,u.z);vec3 c=a*(uHor*.5+uZen*.45+uSunC*.4*uDay)*mix(.6,1.25,f)+b*uN*pw(vW.xz)*mix(.32,1.,f);gl_FragColor=vec4(haze(c),m);}'}));o.renderOrder=12;scene.add(o)}
// ---------- the glass wall, and what the room shares with the city ----------
const UA={uIce:{value:null},uScr:{value:null},uFeed:{value:null},uEv:{value:1},uHs:{value:0}};
let AL,AB,arenaGroup,bowlGroup,screenCv,screenTx,feedRT,feedCam,seatIM,skaters=[],seatList=[],glassM;
let scrT=-9;const game={clock:14*60+22,home:3,away:2,per:2};
// a point on the leaning glass wall, by bearing and height
const GP=(a,z,o=0)=>{const v=a+(z-arena.zb(a))*RAKE*clamp(1-(-5-a)/10,0,1);return[...pol(v,rGl(v)+(z-arena.zb(a))*LEAN-o),z]};arena.GP=GP;
arena.trees=[[-25,16],[-33,21],[-41,18],[-52,20.5],[-68,14.5],[-74,14.5],[-104,12]].map(([a,k])=>pol(a,rGl(a)-k)).filter(p=>bowlD(...p)>=38.5).map(p=>[p[0],p[1],ZL+1]);
// see-through skins: the leaning wall and the street-level glazing here, the rails and rink glass in rooms/bok.js. k: 0 the great wall, 1 street glazing, 2 rails, 3 rink. m: panel columns and rows at the corners
const glassQuads=fill=>{const P=[],N=[],X=[],K=[],M=[];fill((a,b,c,d,k,m)=>{const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const l=Math.hypot(...n)||1;const s=P.length/3;for(const p of[a,b,c,d]){P.push(p[0],p[2],-p[1]);N.push(n[0]/l,n[2]/l,-n[1]/l);K.push(k)}M.push(...(m||[0,0,0,0,0,0,0,0]));X.push(s,s+1,s+2,s,s+2,s+3)});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(N),3));g.setAttribute('aK',new THREE.BufferAttribute(new Float32Array(K),1));g.setAttribute('aM',new THREE.BufferAttribute(new Float32Array(M),2));g.setIndex(X);const o=new THREE.Mesh(g,glassM);o.frustumCulled=false;o.renderOrder=10;return o};
function arenaGlass(scene){glassM=new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,transparent:true,depthWrite:false,vertexShader:GLAND+'attribute float aK;attribute vec2 aM;varying vec3 vW,vN;varying float vK;varying vec2 vM;void main(){vK=aK;vM=aM;vN=normal;vW=position;gl_Position=projectionMatrix*viewMatrix*onLand(vec4(position,1.));}',
   fragmentShader:COMMON+SATIN+`varying vec3 vN;varying float vK;varying vec2 vM;
float ln(float x,float w){float f=abs(fract(x+.5)-.5),a=max(fwidth(x),1e-4);return mix(clamp((w-f)/a+.5,0.,1.),2.*w,smoothstep(.35,1.1,a));}
void main(){vec3 V=normalize(cameraPosition-vW),n=normalize(vN);float s=dot(V,n);if(s<0.)n=-n;float nv=abs(s),D=length(cameraPosition-vW);bool big=vK<1.5,ins=uIn>.5;vec2 pc=floor(vM);
 float F=(big?.09:.04)+.85*pow(1.-nv,4.);vec3 R=reflect(-V,normalize(n+(big?(vec3(h1(pc),h1(pc+3.),h1(pc+7.))-.5)*.012:vec3(0.))+vec3(vn(vW.xy*.35)-.5,0.,vn(vW.yz*.35)-.5)*.012));vec3 rf;
 if(!big)rf=vK>2.5?vec3(.22,.26,.36)*.5:skyR(vec3(R.x,abs(R.y),R.z))*.6;else rf=(s>0.||!ins)?cityR(vW+n*3.,R):mix(vec3(.05,.045,.04)*(1.+5.*uN),skyR(vec3(R.x,abs(R.y),R.z)),.12);if(ins&&big&&s<0.)F*=.35;
 vec3 tint=big?vec3(.13,.27,.255)*(ins?.05:.30)*(uDay+.05):vec3(.02);float a=clamp(F+(big?(ins?.07:mix(.40,.16,uN)):.05),0.,1.);vec3 c=rf*F+tint;
 if(big){float fr=step(.5,h1(pc*vec2(1.,3.)+5.))*.5+.5*step(vM.y,30.);                                 // half the panes carry a faint ceramic frit
  float day=uDay*(ins?.10:.035)*fr;c+=vec3(.75,.85,.85)*day*(uHor+uSunC*.25);a=min(1.,a+day*.9);
  float hz=ln(vM.y,vK<.5?.052:.03),vt=ln(vM.x,vK<.5?.016:.022)*.9,m=max(hz,vt);vec3 wh=vec3(.80,.83,.83)*(ins&&s<0.?(uHor*.55+uZen*.5+uSunC*.16*uDay):(uHor*.62+uZen*.62+uSunC*max(dot(n,uSun),.12)*.42*uDay));wh*=mix(.62,1.,hz);
  float up=clamp((vW.y-5.)/26.,0.,1.);vec3 tn=tone(vM.x*.0035+up*.10)*pw(vW.xz);wh=mix(wh,wh*.35,uN*.8)+tn*uN*(ins?.26:.62)*(.40+.60*up);wh+=vec3(1.,.8,.52)*uN*.10*pw(vW.xz);
  if(vK<.5&&!ins){c+=(tn*.065*(.2+.8*up)+vec3(1.,.74,.42)*.03*(1.-up))*uN*pw(vW.xz);float fz=smoothstep(330.,520.,D)*uN;c+=(vec3(1.,.76,.46)*.34+tn*.20)*fz*pw(vW.xz);a=mix(a,1.,fz*.7);}      // from far away the lit hall itself is not drawn, so the glass glows for it
  c=mix(c,wh,m);a=mix(a,1.,m);}
 c/=max(a,.001);if(big&&!ins)c=haze(c);gl_FragColor=vec4(c,a);}`});
  scene.add(glassQuads(q=>{const A0=-5,A1=-136,n=72,H=10;for(let h=0;h<H;h++)for(let i=0;i<n;i++){const a=A0+(A1-A0)*i/n,b=A0+(A1-A0)*(i+1)/n,f=(v,k)=>lerp(arena.zb(v),arena.zt(v),k/H);q(GP(b,f(b,h)),GP(a,f(a,h)),GP(a,f(a,h+1)),GP(b,f(b,h+1)),0,[i+1,h*2,i,h*2,i,h*2+2,i+1,h*2+2])}
  for(let i=0;i<62;i++){const a=-16-124*i/62,b=-16-124*(i+1)/62,m=(a+b)/2,z=m>-37&&m<-21||m>-112&&m<-100?2.6:0,t=v=>arena.zb(v)-2.6;q([...pol(b,rGl(b)-4.4),z],[...pol(a,rGl(a)-4.4),z],[...pol(a,rGl(a)-4.4),t(a)],[...pol(b,rGl(b)-4.4),t(b)],1,[i+1,z/1.3,i,z/1.3,i,t(a)/1.3,i+1,t(b)/1.3])}
  // the glazed end of the hall, over the front doors
  const e0=pol(-16,rGl(-16)-4.4),e1=pol(-16,rDr(-16)+.2),g0=pol(-16,rGl(-16)+1),w=Math.hypot(e0[0]-e1[0],e0[1]-e1[1])/2.4,zz=arena.zb(-16);q([...e0,2.7],[...e1,2.7],[...e1,zz-2.6],[...e0,zz-2.6],1,[0,2.08,w,2.08,w,(zz-2.6)/1.3,0,(zz-2.6)/1.3]);q([...g0,zz],[...e1,zz],[...e1,27],[...g0,27],0,[0,0,w*1.2,0,w*1.2,16,0,16])}));
  for(let i=0;i<3600;i++)rnd()}   // the ice used to be painted here; this keeps every tree and parked car where it was
// small shape helpers
const lobbyFloor=(x,y)=>{const z=footing(x,y,ZL);return typeof z==='number'&&Math.abs(z-ZL)<.1&&bowlD(x,y)>30.5};
// the people in the lobby and out on the plaza, who stay around there
function arenaWalkers(){const W=[];for(let i=0;i<(touch?46:90);i++){const a=-22-luck()*112,k=7+luck()*16,p=pol(a,rGl(a)-k);if(bowlD(...p)<31||a<-37&&a>-79&&k<12||!lobbyFloor(...p))continue;W.push(newWalker(...p,{home:p,far:7,v:.8+luck()*.4,z:ZL,in:1}))}
  for(let i=0;i<34;i++){const a=-34+luck()*44,p=pol(a,rGl(a)+3+luck()*24);if(!openGround(...p))continue;W.push(newWalker(...p,{home:p,far:14}))}return W}
// where the camera is decides what gets drawn
function arenaStep(dt){const p=camera.position,d=Math.hypot(p.x-AC[0],-p.z-AC[1]);const inn=mode==='street'&&eye.in==='bok';arena.inside=!!inn;const bd=bowlD(p.x,-p.z);arena.bowl=inn&&(bd<24.4||p.y>ZB+.9+(bd-24)/UD*.56);const up=ROOMS.bok.ok;if(arenaGroup){bowlGroup.visible=up&&inn&&(bd<31||arena.bowl);arenaGroup.visible=up&&d<520}UA.uEv.value+=((arena.game?1:0)-UA.uEv.value)*Math.min(1,dt*1.5);UA.uHs.value+=((arena.game?.12:1)-UA.uHs.value)*Math.min(1,dt*1.5);U.uIn.value=inn?1:0;if(folkG)folkG.visible=ROOMS.folk.ok&&!arena.bowl;
  if(up&&bowlGroup.visible){const t=U.uT.value;if(arena.game){playHockey(t,dt);game.clock-=dt;if(game.clock<0)game.clock=20*60}if(ROOMS.seated.ok)seatStep();if(t-scrT>1||t<scrT)paintScreens(t)}}
arena.game=true;let feedN=0;
function drawFeed(){if(!arena.bowl||++feedN%(touch?10:5))return;const c=outL(puck[0]*.55,-17),t=outL(lerp(feedCam.userData.x??0,puck[0],.2),puck[1]);feedCam.userData.x=lerp(feedCam.userData.x??0,puck[0],.2);feedCam.position.set(c[0],4.2,-c[1]);feedCam.lookAt(t[0],ZF+1,-t[1]);feedCam.updateMatrixWorld();const v=scene.children.map(o=>o.visible);scene.children.forEach(o=>{if(o!==bowlGroup&&!o.isLight)o.visible=false});const f=UA.uFeed.value;UA.uFeed.value=null;R.setRenderTarget(feedRT);R.render(scene,feedCam);UA.uFeed.value=f;scene.children.forEach((o,i)=>o.visible=v[i])}
// step straight to a spot inside the arena behind a short fade
const D=(a,k)=>pol(a,rGl(a)-k),look4=(p,q)=>Math.atan2(q[0]-p[0],q[1]-p[1]);
const SPOTS={lobby:()=>{const p=D(-31,13);return{in:'bok',x:p[0],y:p[1],z:ZL,a:look4(p,D(-66,9)),p:.14}},stair:()=>{const p=D(-77,8);return{in:'bok',x:p[0],y:p[1],z:footing(...p,7.6)??ZB,a:look4(p,D(-35,8)),p:-.12}},seats:()=>{const f=SEC[7][0],p=at(f,1.8+14.5*LD,0);return{in:'bok',x:p[0],y:p[1],z:LZ(14),a:look4(p,outL(6,0)),p:-.02}},ice:()=>{const p=outL(-15,-3);return{in:'bok',x:p[0],y:p[1],z:ZF,a:look4(p,outL(10,1)),p:.24}},upper:()=>{const f=SEC[4][0],p=at(f,24+11.5*UD,0);return{in:'bok',x:p[0],y:p[1],z:UZ(11),a:look4(p,outL(-4,-1)),p:-.30}}};

// ---------- what it hands the city ----------  see src/cards.js for what each line means
card('bok',{
 rooms:{bok:{shades:1,crowd:'seated',r:560,far:700,up:()=>[()=>arenaInside(scene),arenaSigns,arenaMaps,arenaSeats],what:()=>[arenaGroup,bowlGroup]},
  seated:{file:'fans',needs:['folk','bok'],big:()=>seatPic,back:()=>seatPics(),up:()=>[...fanSteps(),seatPics,seatCrowd,iceTeams],what:()=>[seatedG]}},
 door:()=>({n:'BOK Center',k:'lobby',p:D(-29,-4),a:Math.atan2(Math.cos(-29*DEG),Math.sin(-29*DEG)),far:D(-29,-21),way:[D(-29,-2),D(-30,9)],tag:[...D(-29,4),4.3],ex:[...D(-29,5.2),3.4],look:{d:150,z:16,p:.17},when:()=>eye.z>=-1}),
 dir:{s:'Arena, 200 South Denver Avenue',x:'The main doors are on Denver Avenue, at the foot of the tall glass wall.',at:'Main doors, Denver Avenue',inn:'Main lobby. The stair ahead climbs to the balcony. Openings on the right lead to the seats.',out:'Outside the main doors, on Denver Avenue.'},
 face:()=>[spotOf('lobby').a,.10],spots:SPOTS,
 flat:()=>[(x,y)=>Math.max(0,Math.hypot(x-AC[0],y-AC[1])-98),pol(-29,112),14,48],finish:(D,scene)=>arenaGlass(scene),trees:()=>arena.trees.map(([x,y,z])=>[x,y,.62,rnd()*6,rnd(),z]),
 stand:(x,y)=>{const z=footing(x,y,eg.z);return z!==undefined?z!==null&&[z,'bok']:info[imap[hi(x,y)]]?.name==='BOK Center'?[0,false]:undefined},foot:footing,
 zone:()=>eye.z<-8.5?'Ice':eye.z>10?'Upper deck':eye.z>6?'Balcony level':eye.z>.2?'Lobby and concourse':'Lower seats',
 step:arenaStep,draw:drawFeed,sealed:()=>arena.bowl,still:()=>arena.bowl,gathered:arenaWalkers,indoors:lobbyFloor,
 ui:()=>{$('gm').onclick=()=>{arena.game=!arena.game;$('gm').setAttribute('aria-pressed',arena.game)}},
 afoot:{'BOK Center':()=>{const d=doorOf('BOK Center');return[d.p[0]+Math.sin(d.a)*38-Math.cos(d.a)*25,d.p[1]+Math.cos(d.a)*38+Math.sin(d.a)*25,0,d.p[0],d.p[1],.03]}},});
