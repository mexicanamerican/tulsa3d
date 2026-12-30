// ---------- Tulsa Union Depot, 5 South Boston ----------
// Finished in 1931. Outline and heights from the city map and the 2017 laser scan, details from photographs of all four sides.
// It stands between two bridges, so the main floor is upstairs: the west doors open onto the Boston Avenue deck, and the tracks and 1st Street are a story below.
// Positions in here: a runs east along the tracks, b runs north toward them, z up from the ground, in metres.
const DPU=[Math.cos(GRID),Math.sin(GRID)],DPV=[-Math.sin(GRID),Math.cos(GRID)],DP0=[-20,451],dpW=(a,b)=>[DP0[0]+a*DPU[0]+b*DPV[0],DP0[1]+a*DPU[1]+b*DPV[1]],dpL=(x,y)=>{x-=DP0[0];y-=DP0[1];return[x*DPU[0]+y*DPU[1],x*DPV[0]+y*DPV[1]]};
const DPD=6.33,DPF=DPD+.42,DPM=-6.1,DPC=DPF+10.1,DPQ=DPF+4.7;   // the deck, the main floor, the middle line of the hall, the hall's ceiling, the concourse's
const DPE=Math.PI/2-GRID,depot={inside:false,near:1e9};           // DPE: the way you face coming in
// the deck between the Boston Avenue bridge and the front doors
const DPDECK=[[-65.5,-58],[-47,-58],[-41,-37],[-27,-27],[-20.9,-21],[-20.9,21.2],[-27.5,21.2],[-27.5,45],[-43.5,45],[-43.5,54],[-65.5,54]],dpDeck=()=>DPDECK.map(q=>dpW(...q));
const DPBEN=[-17.0,-14.5,-12.0,-9.5,-7.0],DPCOL=[-13.4,-6.2],DPBED=[[-47.6,-20.5,1.2,6.5],[-47.6,8,1.2,6.5],[-45.4,33,1.4,1.4]];   // rows of benches, columns in the concourse, planted beds on the deck: middle and half sizes
// ---------- where feet can be ----------  a level, null for a wall, undefined for outdoors
function dpFoot(x,y,z=DPF){const[a,b]=dpL(x,y);if(z<3||a<-49||a>2.6||b<-28||b>36)return;const m=b-DPM,M=Math.abs(m);
  if(a<-23.9){if(M<1.55&&a>-25.7)return DPD+(DPF-DPD)*clamp((a+25.55)/.85,0,1);if(a>-25.0&&b>-15.2&&b<3.2)return null;
    if(a>-32.6&&b>7.2&&b<18&&(Math.abs(a+31)<.9&&(Math.abs(b-8.9)<.9||Math.abs(b-16.7)<.9)))return null;for(const[p,q,e,f]of DPBED)if(Math.abs(a-p)<e+.3&&Math.abs(b-q)<f+.3)return null;return}
  if(a<-22.5)return M<1.0?DPF:b>-14.9&&b<21.5?null:undefined;   // the middle doors
  if(b<-13.75||a>1.4)return b<-15?undefined:null;
  if(b<1.75){if(a>-1.95)return null;for(const p of DPBEN)if(Math.abs(a-p)<.72&&M>1.45&&M<6.35)return null;return DPF}
  if(b<3.35)return Math.abs(a+11.9)<4.1?DPF:null;                // under the wide arch
  if(a<-20.1||b>20.3||Math.abs(a+18.6)<.95&&Math.abs(b-6.2)<1.45)return null;for(const p of DPCOL)if(Math.max(Math.abs(a-p),Math.abs(b-11.6))<.75)return null;if(Math.abs(b-17.2)<.65&&Math.abs(Math.abs(a+11)-4.4)<2)return null;return DPF}
const DPSPOT=(a,b,la,lb,p)=>{const w=dpW(a,b),l=dpW(la,lb);return{x:w[0],y:w[1],z:DPF,a:Math.atan2(l[0]-w[0],l[1]-w[1]),p,in:'depot'}};
const DPSPOTS={dhall:()=>DPSPOT(-21.3,DPM,0,DPM+.5,.21),dtick:()=>DPSPOT(-8.25,DPM-.1,0,DPM,.21),dlamp:()=>DPSPOT(-4.0,-1.6,-18,-10.5,.42),darch:()=>DPSPOT(-13.25,-1.4,-11.2,14,.21),dconc:()=>DPSPOT(.9,4.2,-14,17,.21),dboard:()=>DPSPOT(-4.6,8.2,1.8,8.2,.26)};

// ---------- what the outside is made of ----------
const DO={stone:0,low:1,flute:2,key:3,shield:4,wood:5,glass:6,door:7,panel:8,roof:10,conc:11,metal:12,slot:13,pave:14,leaf:15,grass:16,lamp:17,iron:18,sunk:19};
const DEPM={vd:MAYOM.vd,vm:MAYOM.vm,fd:MAYOM.fd+`
// pale limestone, no two blocks quite the same gray, darker where the rain runs
vec3 dS(vec2 q,float h,float l){float r=floor(q.y/h),x=q.x/l+mod(r,2.)*.5+h1(vec2(r,4.))*.3;vec2 f=vec2((.5-abs(fract(x)-.5))*l,(.5-abs(fract(q.y/h)-.5))*h);float w=max(fwidth(q.x),fwidth(q.y)),j=(1.-smoothstep(.004,.016+w,min(f.x,f.y)))*(1.-smoothstep(.03,.22,w)),k=h1(vec2(floor(x),r)+3.),s=vn(vec2(q.x*.9,q.y*.12)+7.);
 vec3 c=mix(vec3(.330,.308,.272),vec3(.450,.415,.352),k*.75+.25*vn(q*1.7));c=mix(c,vec3(.36,.36,.35),step(.8,h1(vec2(floor(x),r)+31.))*.5);return c*(1.-.34*j)*(.74+.34*smoothstep(.15,.6,s))*(.94+.12*vn(q*9.));}
`,color:`
 float K=floor(vB.x+.5);vec3 c=vec3(.5),T=vec3(N.z,0.,-N.x),R=reflect(-V,N);float F=.05+.95*pow(1.-max(dot(V,N),0.),5.),wash=1.,P=pw(vW.xz);AOv=vB.y;vec2 u=vU;float fx=fwidth(u.x)+fwidth(u.y);
 if(K<.5){c=dS(u,.58,1.15);}
 else if(K<1.5){float r=fract(u.y/.98),g=(1.-smoothstep(.05,.10+fx,r))*(1.-smoothstep(.1,.5,fx));c=mix(vec3(.500,.505,.440),vec3(.560,.555,.480),vn(u*vec2(.5,1.4)))*(1.-.50*g)*(.86+.18*vn(vec2(u.x*.8,u.y*.1)));wash=.5;}
 else if(K<2.5){float x=(fract(u.x/.19)-.5)*.19,f=1.-smoothstep(.05,.2,fx),r=length(vec2(x,max(u.y-.62,0.)*.9)),m=smoothstep(.062,.050,r)*step(.10,u.y);c=dS(u+3.,2.,4.)*mix(.85,mix(1.06,.42+.3*step(.03,x),m),f);}
 else if(K<3.5){ // a Greek key
  vec2 q=vec2(fract(u.x/.52),u.y);float f=1.-smoothstep(.08,.35,fx),h=0.;vec2 g=floor(q*vec2(6.,6.));h=max(step(g.y,.5),step(4.5,g.y));h=max(h,step(g.x,.5));h=max(h,step(abs(g.x-4.),.5)*step(1.5,g.y));h=max(h,step(abs(g.y-2.),.5)*step(1.5,g.x)*step(g.x,4.5));h=max(h,step(abs(g.x-2.),.5)*step(1.5,g.y)*step(g.y,3.5));c=dS(u+9.,2.,4.)*mix(.8,mix(.50,1.08,h),f);}
 else if(K<4.5){ // carved shields along the roofline. u: -1 to 1 across, 0 to 1 up
  float x=abs(u.x),e=1.-smoothstep(.02,.12,fx),z=fract((u.y+x*.28)*4.5),h=.5+.5*smoothstep(.30,.45,abs(z-.5));h*=1.-.5*step(.70,x)*step(x,.80);h=mix(h,1.05,step(.80,x));c=dS(u*vec2(.4,1.)+5.,3.,3.)*mix(.85,h,e);}
 else if(K<5.5){c=vec3(.150,.062,.032)*(.8+.35*vn(u*vec2(30.,2.)));wash=.5;}
 else if(K<7.5){float w=step(6.5,K);vec2 id=floor(vW.xz*.45)+floor(vW.y*.3);vec3 g=cityR(vW+N*2.,R)*F*1.1+vec3(.012,.014,.016)*uDay+vec3(1.,.70,.36)*uN*P*(w>.5?.62:.10+.42*step(.42,h1(id)))*(.65+.45*vn(u*.8+id));c=vec3(.018,.021,.024);glow+=g;wash=.05;}
 else if(K<8.5){ // zigzag panels over the windows
  float x=u.x*3.,e=1.-smoothstep(.05,.3,fx*3.),z=abs(fract(x)-.5)*2.,b=min(min(u.x,1.-u.x)*3.,min(u.y,1.-u.y)*1.6),h=max(mR(fract(u.y*2.4+z*.5)-.5,.20),step(b,.10));c=dS(u*2.+2.,3.,3.)*mix(.8,mix(.55,1.05,h),e);}
 else if(K<10.5){c=vec3(.30,.29,.265)*(.8+.35*vn(vW.xz*.4));wash=0.;}
 else if(K<11.5){c=vec3(.330,.310,.275)*(.80+.30*vn(vec2(u.x*.7,u.y*2.)))*(.95+.1*vn(u*11.));wash=.3;}
 else if(K<12.5){c=vec3(.105,.030,.024)*(.9+.2*vn(u*3.));wash=.4;}
 else if(K<13.5){float x=(fract(u.x)-.5),m=smoothstep(.30,.24,length(vec2(x,max(u.y-.78,0.)*1.3)))*step(.06,u.y),f=1.-smoothstep(.15,.7,fx);c=dS(u+1.,2.,4.)*mix(.6,mix(1.,.06,m),f);}
 else if(K<14.5){ // the deck: warm concrete in big squares, brick beside the building
  vec2 q=u;float bk=step(-29.5,q.x),j=max(mR((fract(q.x/1.8)-.5)*1.8,.02+fx*.5),mR((fract(q.y/1.8)-.5)*1.8,.02+fx*.5))*(1.-smoothstep(.1,.5,fx));vec2 g=vec2(q.x/.2+mod(floor(q.y/.1),2.)*.5,q.y/.1);c=mix(vec3(.420,.365,.290),vec3(.480,.420,.335),vn(q*.35)*.6+.4*h1(floor(q/1.8)))*(1.-.35*j);
  c=mix(c,mix(vec3(.165,.075,.052),vec3(.260,.130,.092),mix(h1(floor(g)),.5,smoothstep(.03,.12,fx))),bk*.9);c*=.9+.15*vn(q*3.);wash=.2;}
 else if(K<15.5){float l=vn(u*27.)*.55+vn(u*8.)*.45;c=mix(vec3(.016,.036,.011),vec3(.095,.150,.040),l);NN=normalize(N+(vec3(vn(u*29.),vn(u*31.+4.),vn(u*27.+9.))-.5)*1.3);AOv*=.5+.6*l;wash=.3;}
 else if(K<16.5){c=mix(vec3(.060,.095,.025),vec3(.130,.165,.050),vn(u*6.)*.5+.5*vn(u*31.));wash=.2;}
 else if(K<17.5){c=vec3(.45,.40,.30);glow+=vec3(1.,.78,.46)*(.10*uDay+uN*P*1.9);wash=0.;}
 else if(K<18.5){c=vec3(.020,.019,.018);wash=.2;}
 else{c=dS(u+4.,2.,4.)*.42;wash=.5;}
 diffuseColor.rgb=c;glow+=c*street(vW.xz)*exp(-vW.y/7.)*.5+c*smoothstep(.2,.9,-N.y)*(uHor*.12+uZen*.08+uSunC*max(uSun.y,0.)*.16)*uDay;
 // at night, warm lights at the foot of each front and gold ones up in the towers
 if(uN>.01&&wash>0.){float z=vW.y-${DPD.toFixed(2)},ns=.6+.4*abs(dot(N,vec3(.7,0.,.714))),f=(.62*exp(-max(z-.8,0.)/5.5)*step(0.,z)*(.72+.28*sin(dot(vW.xz,vec2(1.1,1.5))))+.10*step(z,0.))*ns;f=max(f,step(10.2,z)*.75*exp(-max(z-10.4,0.)/5.)*ns);glow+=c*vec3(1.,.74,.40)*f*wash*uN*P*(1.-.5*max(N.y,0.));}`};
let depotDoor=null,depotG=null;
function depotFront(scene){const K=bdKit(dpW,DPU,DPV),{qd,fr,bx,lathe}=K,k=DO,B=DPD,PI=Math.PI;
  const wall=(F,s0,s1,z0,z1,d,m=k.stone,o=1)=>{if(s1-s0>.01&&z1-z0>.01)qd(F(s0,z0,d),F(s1,z0,d),F(s1,z1,d),F(s0,z1,d),m,o,[[s0,z0],[s1,z0],[s1,z1],[s0,z1]])};
  const unit=(F,s0,s1,z0,z1,d,m,U_=[0,1,0,1],o=1)=>qd(F(s0,z0,d),F(s1,z0,d),F(s1,z1,d),F(s0,z1,d),m,o,[[U_[0],U_[2]],[U_[1],U_[2]],[U_[1],U_[3]],[U_[0],U_[3]]]);
  // a wall from s0 to s1 with openings cut in it. H: [middle, half width, bottom, top, rise]. rise>0 rounds the top: how high the curve goes above `top`
  const cut=(F,s0,s1,z0,z1,d,H,m=k.stone,back=.32)=>{let s=s0;for(const[c,w,zb,zt,r=0]of [...H].sort((p,q)=>p[0]-q[0])){wall(F,s,c-w,z0,z1,d,m);wall(F,c-w,c+w,z0,zb,d,m);const n=r?12:1,P=i=>r?[c-Math.cos(PI*i/n)*w,zt+Math.sin(PI*i/n)*r]:[c-w+2*w*i/n,zt];
      for(let i=0;i<n;i++){const p=P(i),q=P(i+1);qd(F(...p,d),F(...q,d),F(q[0],z1,d),F(p[0],z1,d),m,1,[p,q,[q[0],z1],[p[0],z1]]);qd(F(...p,d-back),F(...q,d-back),F(...q,d),F(...p,d),m,.55,[[0,0],[.2,0],[.2,.3],[0,.3]])}
      qd(F(c-w,zb,d-back),F(c-w,zb,d),F(c-w,zt,d),F(c-w,zt,d-back),m,.6);qd(F(c+w,zb,d),F(c+w,zb,d-back),F(c+w,zt,d-back),F(c+w,zt,d),m,.6);qd(F(c-w,zb,d),F(c+w,zb,d),F(c+w,zb,d-back),F(c-w,zb,d-back),m,.85);s=c+w}wall(F,s,s1,z0,z1,d,m)};
  // what fills a hole: glass in copper-colored frames. n: panes across, t: heights of the crossbars above the sill
  const pane=(F,[c,w,zb,zt,r=0],d,{n=2,t=[],bar=0,g=k.glass}={})=>{qd(F(c-w,zb,d),F(c+w,zb,d),F(c+w,zt,d),F(c-w,zt,d),g);const f=(s0,s1,z0,z1,p=.07)=>bx(F,s0,s1,z0,z1,d-.02,d+p,k.wood,1,'');f(c-w,c-w+.10,zb,zt);f(c+w-.10,c+w,zb,zt);f(c-w,c+w,zb,zb+.10);if(!r)f(c-w,c+w,zt-.10,zt);for(let i=1;i<n;i++)f(c-w+2*w*i/n-.05,c-w+2*w*i/n+.05,zb,zt);for(const q of t)f(c-w,c+w,zb+q-.04,zb+q+.04);
    if(r){f(c-w,c+w,zt-bar,zt+.08,.10);const N=12,P=(i,e)=>[c-Math.cos(PI*i/N)*(w-e),zt+Math.sin(PI*i/N)*Math.max(.02,r-e)];for(let i=0;i<N;i++){qd(F(c,zt,d),F(...P(i+1,0),d),F(...P(i,0),d),F(c,zt,d),g);qd(F(...P(i,0),d+.07),F(...P(i,.12),d+.07),F(...P(i+1,.12),d+.07),F(...P(i+1,0),d+.07),k.wood)}}};
  const ring=(F,[c,w,,zt,r],d,w1=.34)=>{const N=14,P=(i,e)=>[c-Math.cos(PI*i/N)*(w+e),zt+Math.sin(PI*i/N)*(r+e)];for(const[e0,e1,p]of[[0,.10,.05],[.10,w1,.12]])for(let i=0;i<N;i++){qd(F(...P(i,e0),d+p),F(...P(i+1,e0),d+p),F(...P(i+1,e1),d+p),F(...P(i,e1),d+p),k.stone,1,[[0,0],[.3,0],[.3,.2],[0,.2]]);qd(F(...P(i,e1),d+p),F(...P(i+1,e1),d+p),F(...P(i+1,e1),d),F(...P(i,e1),d),k.stone,.9)}};
  const shield=(F_,s,zt,w,h,d=.2,at=0)=>{const F=(s,z,d)=>F_(s,z,d+at);bx(F,s-w*.62,s+w*.62,zt-h*.78,zt+h*.12,0,d*.7,k.stone);bx(F,s-w*.34,s+w*.34,zt+h*.12,zt+h*.24,-.2,d,k.stone);bx(F,s-w*.5,s+w*.5,zt-h*.55,zt+h*.10,0,d,k.stone);unit(F,s-w*.5,s+w*.5,zt-h*.62,zt+h*.10,d+.012,k.shield,[-1,1,0,1]);const p=[F(s-w*.5,zt-h*.62,d+.012),F(s,zt-h*.80,d*.5),F(s+w*.5,zt-h*.62,d+.012)];qd(p[0],p[1],p[2],p[0],k.stone,.8)};
  const cope=(F,s0,s1,z,d,b=.55)=>{bx(F,s0,s1,z-.10,z+.10,d-b,d+.09,k.stone,1);qd(F(s1,z-1.3,d-b+.06),F(s0,z-1.3,d-b+.06),F(s0,z,d-b+.06),F(s1,z,d-b+.06),k.stone,.8,[[s1,0],[s0,0],[s0,1.3],[s1,1.3]])};
  // little arched flutes at the top of the flat piers
  const pier=(F,s,w,z0,z1,d)=>{bx(F,s-w,s+w,z0,z1,d,d+.10,k.stone,1,'b');unit(F,s-w+.05,s+w-.05,z1-.72,z1-.10,d+.112,k.flute,[s-w,s+w-.1,0,1])};
  // a flat stone fin with a pointed foot and a square of Greek key on each side
  const fin=(F,s,z0,z1,d,w=.36)=>{for(const e of[-1,0,1])bx(F,s+e*w*.62-w*.31,s+e*w*.62+w*.31,z0+(e?.35:0),z1-(e?.18:0),d,d+(e?.20:.34),k.stone);for(const e of[-1,1]){const c=s+e*(w+.32);bx(F,c-.28,c+.28,z1-1.15,z1-.52,d,d+.09,k.stone);unit(F,c-.26,c+.26,z1-1.13,z1-.54,d+.10,k.key,[0,.52,0,1])}};
  // ----- the two great fronts: three arches between two towers. low: the east one, which has a whole story under it -----
  const front=(F,low)=>{const A=[-4.13,0,4.13],w=1.45,zs=B+3.9,H=A.map(c=>[c,w,low||c?B+.93:DPF,zs,w]),ZP=B+8.05,ZT=B+11.9,d1=-1.25;
    cut(F,-7.4,7.4,B,ZP,0,H,k.stone,.5);for(const h of H){ring(F,h,0);if(low||h[0])pane(F,h,-.42,{t:[],bar:.66});bx(F,h[0]-.26,h[0]+.26,zs+w+.30,B+6.45,0,.24,k.stone);bx(F,h[0]-.17,h[0]+.17,zs+w-.02,zs+w+.32,0,.20,k.stone);if(low||h[0])bx(F,h[0]-w,h[0]+w,B,B+.93,-.3,.02,k.stone,.9)}
    for(const s of[-6.5,-2.065,2.065,6.5]){const q=Math.abs(s)>5?.92:.6;bx(F,s-q,s+q,B-(low?.2:0),B+.80,0,.16,k.stone)}for(const s of[-2.065,2.065])bx(F,s-.09,s+.09,B+5.2,B+6.1,0,.07,k.stone);
    // the frame around the name
    for(const[a,b,z0,z1]of[[-4.85,4.85,B+6.42,B+6.56],[-4.85,4.85,B+7.68,B+7.82],[-4.85,-4.73,B+6.42,B+7.82],[4.73,4.85,B+6.42,B+7.82]])bx(F,a,b,z0,z1,0,.10,k.stone);wall(F,-4.73,4.73,B+6.56,B+7.68,.012,k.sunk,.8);
    cope(F,-7.4,7.4,ZP,0,1.3);for(const e of[-1,1]){fin(F,e*6.85,B+6.0,B+8.9,0,.40);const G=e>0?fr(low?90:-90,0,F(7.4,0,0).slice(0,2)):fr(low?-90:90,0,F(-7.4,0,0).slice(0,2));e>0?wall(G,0,1.3,B,ZP,0):wall(G,-1.3,0,B,ZP,0)}
    // set back above: three small windows, and carved shields along the top
    const U3=[-2.5,0,2.5].map(c=>[c,.80,B+8.35,B+9.6]);cut(F,-6.6,6.6,ZP-.3,ZT,d1,U3,k.stone,.25);for(const h of U3){pane(F,h,d1-.2,{n:1});for(const[a,b,z0,z1]of[[-1.02,-.82,8.2,9.85],[.82,1.02,8.2,9.85],[-1.02,1.02,9.62,9.85]]){bx(F,h[0]+a,h[0]+b,B+z0,B+z1,d1,d1+.10,k.stone);unit(F,h[0]+a,h[0]+b,B+z0,B+z1,d1+.11,k.flute,[0,b-a,.2,.9])}}
    cope(F,-6.6,6.6,ZT,d1);shield(F,0,ZT+.45,1.15,2.3,.2,d1);for(const e of[-1,1]){shield(F,e*2.6,ZT+.25,.78,1.5,.2,d1);pier(F,e*4.35,.42,ZP,B+10.2,d1)}
    // the towers
    for(const e of[-1,1]){const s=e*6.55,D=-2.45,z0=low?0:B-.3,sq=(h,a,b,m=k.stone)=>bx(F,s-h,s+h,a,b,D-h,D+h,m,1,'b');bx(F,s-2.05,s+2.05,B-.2,ZP,D-2.05,-.75,k.stone,1,'b');sq(2.05,ZP,B+9.4);sq(1.93,B+9.4,B+13.0);sq(2.0,B+13.0,B+13.25);if(low)bx(F,s-2.05,s+2.05,0,B-.2,D-2.05,-.75,k.low,1,'b')
      const T=[[0,1],[1,0],[0,-1],[-1,0]];T.forEach(([x,y],i)=>{const c=F(s+x*1.93,0,D+y*1.93).slice(0,2),t=(low?0:180)+(y?y>0?0:180:x>0?90:-90),G=fr(t,0,c);unit(G,-1.6,1.6,B+11.75,B+12.3,.02,k.key,[0,3.12,0,1]);for(const q of[-1,0,1])bx(G,q*.24-.12,q*.24+.12,B+11.0+(q?.3:0),B+14.0-(q?.25:0),0,q?.14:.24,k.stone)});
      const c=F(s,0,D).slice(0,2),r=1.95,t0=22.5;lathe(c,[[r,B+13.2],[r*.97,B+13.45],[r*.97,B+13.6]],8,k.stone,{sm:false,t0,t1:t0+360});for(let i=0;i<8;i++){const p=(t0+i*45)*DEG,q=p+45*DEG,Rr=r*.93,P=[c[0]+Math.cos(p)*Rr,c[1]+Math.sin(p)*Rr],Q=[c[0]+Math.cos(q)*Rr,c[1]+Math.sin(q)*Rr];qd([...P,B+13.6],[...Q,B+13.6],[...Q,B+15.05],[...P,B+15.05],k.slot,1,[[0,0],[3,0],[3,1],[0,1]])}
      lathe(c,[[r*.95,B+15.05],[r*1.0,B+15.15],[r*1.0,B+15.35],[r*.7,B+15.42],[.05,B+15.45]],8,k.stone,{sm:false,t0,t1:t0+360});
      // a rounded shoulder where the outer corner meets the base
      bx(F,s+(e>0?1.9:-2.35),s+(e>0?2.35:-1.9),B-.2,B+.8,D-1.6,D+2.2,k.stone)}};
  const Wf=fr(180,0,[-24.1,DPM]),Ef=fr(0,0,[29.9,DPM]);front(Wf,false);front(Ef,true);
  // under the east front: big plain windows and grooves in the painted wall
  {const H=[-4.13,0,4.13].map(c=>[c,1.25,1.25,3.75]);cut(Ef,-7.4,7.4,0,B-.35,0,H,k.low);for(const h of H)pane(Ef,h,-.28);bx(Ef,-7.45,7.45,B-.35,B+.1,-.2,.14,k.stone);for(const e of[-1,1]){const G=fr(e>0?90:-90,0,[29.9,DPM+e*7.4]);e>0?wall(G,0,1.3,0,B,0,k.low):wall(G,-1.3,0,0,B,0,k.low)}}
  // ----- the hall between the towers, seen over the wings -----
  const hallS=fr(-90,0,[0,-14.7]),hallN=fr(90,0,[0,2.5]),Zh=B+11.4,mir=a=>3.7-a,WW=[-14.9,-11.9,-8.9].map(c=>[c,.85]),PW_=[-21.1,-19.8,-4.0,-2.7].map(c=>[c,.5]),all=[...WW,...PW_];
  for(const[F,sg]of[[hallS,1],[hallN,-1]]){const H=[];for(const[c,w]of all)for(const q of[c,mir(c)]){const z0=DPF+6.3+(w<.8?.6:0),z1=DPF+9.3;H.push([q*sg,w,z0,z1])}
    const lo=sg>0?-20.5:-25.6,hi=sg>0?25.6:20.5;cut(F,lo,hi,sg>0?12.6:11.4,Zh,0,H.filter(h=>h[0]>lo+.6&&h[0]<hi-.6),k.stone,.3);for(const h of H)if(h[0]>lo+.6&&h[0]<hi-.6)pane(F,h,-.24,{n:h[1]>.8?2:1,t:[1.5]});
    cope(F,lo,hi,Zh,0);for(const q of[-18.3,-5.5,mir(-18.3),mir(-5.5)])pier(F,q*sg,.5,12.4,B+10.7,0);for(let i=0;i<9;i++)shield(F,lerp(lo+2,hi-2,i/8),Zh+.12,.5,.9,.16)}
  // the stepped gable on the track side, with three carved panels
  {const c=11.9,St=[[8.6,.75],[6.4,1.35],[4.2,1.95],[2.0,2.5]];for(const[w,h]of St){wall(hallN,c-w,c+w,Zh,Zh+h,.06);bx(hallN,c-w,c+w,Zh+h-.12,Zh+h+.08,-.5,.14,k.stone);qd(hallN(c+w,Zh,-.45),hallN(c-w,Zh,-.45),hallN(c-w,Zh+h,-.45),hallN(c+w,Zh+h,-.45),k.stone,.8)}for(const q of[-2.3,0,2.3])unit(hallN,c+q-.95,c+q+.95,Zh-.1,Zh+.75,.09,k.panel,[0,1,0,1]);shield(hallN,c,Zh+2.75,.8,1.6)}
  // roofs over the two rooms you can walk into. The rest of the building stands on plain blocks from the map
  const top=(a0,a1,b0,b1,z)=>qd([a0,b0,z],[a1,b0,z],[a1,b1,z],[a0,b1,z],k.roof);top(-23,-.7,-14.4,2.3,17.2);top(-20.9,2.4,2.3,21.1,11.75);
  // ----- the wing along 1st Street -----
  const Zs=13.7,grooved=(F,s0,s1,H)=>{cut(F,s0,s1,0,B-.35,0,H,k.low);for(const h of H)pane(F,h,-.28,{n:h[1]>.9?2:1});bx(F,s0-.06,s1+.06,B-.35,B+.55,-.2,.10,k.stone)};
  // tall windows with a zigzag panel over them. pr: in pairs
  const tall=(F,cs,w,z0,z1)=>{for(const c of cs){pane(F,[c,w,z0,z1],-.26,{n:1,t:[(z1-z0)*.62]});unit(F,c-w,c+w,z1+.10,z1+.88,.015,k.panel);for(const e of[-1,1])bx(F,c+e*(w+.09)-.07,c+e*(w+.09)+.07,z0-.1,z1+1.0,0,.06,k.stone)}};
  {const F=fr(-90,0,[0,-20.6]),n=12,x=i=>-20.9+(i+.5)*48.2/n,cs=[...Array(n).keys()].map(x),up=cs.map(c=>[c,.55,B+1.0,B+4.3]),dn=cs.filter((c,i)=>i!==5&&i!==6).map(c=>[c,.55,1.2,4.1]),mid_=[(x(5)+x(6))/2,1.55,0,2.5,1.5];
    grooved(F,-20.9,27.3,[...dn,mid_].sort((p,q)=>p[0]-q[0]));ring(F,mid_,0,.7);cut(F,-20.9,27.3,B+.5,Zs,0,up);tall(F,cs,.55,B+1.0,B+4.3);cope(F,-20.9,27.3,Zs,0);for(let i=0;i<=n;i+=2)pier(F,clamp(-20.9+i*48.2/n,-20.3,26.7),.55,B+.55,B+6.2,0);for(let i=0;i<=n;i++)shield(F,clamp(-20.9+i*48.2/n,-20.4,26.8),Zs+.12,.48,.95,.16)}
  // its two ends
  for(const[t,A,low]of[[180,-20.9,false],[0,27.3,true]]){const F=fr(t,0,[A,-17.65]),H=[[-.62,.5,B+1.0,B+4.2],[.62,.5,B+1.0,B+4.2]];if(low)grooved(F,-2.95,2.95,[[-1.35,.55,0,3.7],[.75,.8,1.2,3.7]]);cut(F,-2.95,2.95,B+(low?.5:0),Zs,0,H);for(const h of H)pane(F,h,-.26,{n:1,t:[2]});unit(F,-1.15,1.15,B+4.35,B+5.2,.015,k.panel,[0,2,0,1]);bx(F,-1.35,1.35,B+.8,B+.98,0,.12,k.stone);bx(F,-2.95,2.95,B,B+.8,0,.10,k.stone);cope(F,-2.95,2.95,Zs,0);for(const e of[-1,1]){pier(F,e*2.4,.5,B+.8,B+6.0,0);shield(F,e*1.7,Zs+.12,.5,1.0,.16)}}
  // ----- the wing along the tracks -----
  const Zn=12.65;
  {const F=fr(0,0,[26.4,5.6]);grooved(F,-3.1,3.1,[[-1.2,.5,1.2,3.7],[.6,.5,1.2,3.7]]);const H=[[-.62,.5,B+1.0,B+4.2],[.62,.5,B+1.0,B+4.2]];cut(F,-3.1,3.1,B+.5,Zs,0,H);for(const h of H)pane(F,h,-.26,{n:1,t:[2]});unit(F,-1.15,1.15,B+4.35,B+5.2,.015,k.panel,[0,2,0,1]);cope(F,-3.1,3.1,Zs,0);for(const e of[-1,1])pier(F,e*2.5,.5,B+.5,B+6.0,0);shield(F,0,Zs+.12,.5,1.0,.16);const G=fr(90,0,[0,8.7]);wall(G,-26.4,-24.4,0,B,0,k.low);wall(G,-26.4,-24.4,B,Zs,0);cope(G,-26.4,-22.4,Zs,0)}
  {const F=fr(0,0,[24.4,13.1]),H=[[-2.0,1.15,B+.95,B+3.4,1.15],[1.9,1.15,B+.95,B+3.4,1.15]];grooved(F,-4.4,4.4,[[-2.6,.55,0,2.2],[-2.0,1.0,3.2,4.6],[1.9,1.0,3.2,4.6],[2.6,.75,0,2.3]].filter((q,i)=>i!==0&&i!==3));for(const s of[-2.6,2.6])bx(F,s-.6,s+.6,0,2.2,-.05,.05,k.metal);cut(F,-4.4,4.4,B+.5,Zn,0,H);for(const h of H){ring(F,h,0,.26);pane(F,h,-.28,{bar:.4})}cope(F,-4.4,4.4,Zn,0);pier(F,-3.9,.4,B+.5,B+5.4,0);pier(F,3.9,.4,B+.5,B+5.4,0);
    // the small porch at its corner
    const P=fr(0,0,[25.6,18.7]);bx(P,-1.5,1.5,0,5.4,-3.4,0,k.stone,1,'b');bx(P,-.95,.95,0,3.4,-.02,.05,k.metal);bx(P,-.95,.95,2.5,3.3,.0,.07,k.glass);bx(P,-1.55,1.55,5.3,5.6,-3.4,.08,k.stone);shield(P,0,5.55,.45,.8,.14)}
  // facing the tracks: the upper floor hangs out over the platform side on curved concrete brackets
  {const N0=fr(90,0,[0,17.5]),N1=fr(90,0,[0,21.2]),seg=[-13.4,-7.6,-1.8],H=[...seg.map(c=>[-c,1.95,B+2.7,B+3.0,1.15])];
    cut(N0,-24.4,-2.2,0,B,0,[-20.5,-15.5,-10.5,-5.5].map(c=>[c,1.0,2.6,4.4]),k.conc);for(const c of[-20.5,-15.5,-10.5,-5.5])pane(N0,[c,1.0,2.6,4.4],-.28);wall(N0,-2.2,20.9,0,B,0,k.conc,.7);const E2=[-20.6,-16.2].map(c=>[c,1.2,B+1.0,B+3.4,1.2]);cut(N0,-24.4,-10.1,B,Zn,0,E2);for(const h of E2){ring(N0,h,0,.26);pane(N0,h,-.28,{bar:.4})}cope(N0,-24.4,-10.1,Zn,0);
    const Nm=fr(90,0,[0,20.5]);cut(Nm,-10.1,-2.2,B-.6,Zn,0,[[-6.2,2.9,B+.6,B+3.6,1.0]]);pane(Nm,[-6.2,2.9,B+.6,B+3.6,1.0],-.28,{n:4,t:[1.6]});cope(Nm,-10.1,-2.2,Zn,0);
    cut(N1,-2.2,15.4,B-.6,Zn,0,H);for(const h of H){pane(N1,h,-.28,{n:4});for(const q of[-.9,-.45,0,.45,.9]){const x=h[0]+q*1.75,z=h[3]+1.15*Math.sqrt(1-q*q*.8)+.12;bx(N1,x-.2,x+.2,z,z+.75,0,.07,k.stone)}bx(N1,h[0]-1.95,h[0]+1.95,B+2.5,B+2.7,0,.10,k.stone)}cope(N1,-2.2,15.4,Zn,0);bx(N1,-2.2,15.4,B-.05,B+.25,0,.12,k.stone);
    // the taller corner room, with one round-topped window each way
    const h=[18.1,1.0,B+.95,B+3.5,1.0];cut(N1,15.4,21,B-.6,Zn+1.1,.12,[h]);ring(N1,h,.12,.28);pane(N1,h,-.18,{bar:.3});cope(N1,15.4,21.0,Zn+1.1,.12);shield(N1,18.1,Zn+1.3,.55,1.2,.2);for(const s of[15.9,20.5])pier(N1,s,.45,B+.3,B+5.6,.12);const Wn=fr(180,0,[-21.0,19.35]);wall(Wn,-1.98,1.85,B-.6,Zn+1.1,0);cope(Wn,-1.98,1.85,Zn+1.1,0);
    for(const s of[15.4,9.55,3.75,-2.2,20.4])pier(N1,clamp(s,-1.7,20.4),.5,B+.3,B+5.4,s>15?.12:0);
    // the underside and the brackets
    qd([-21,17.5,B-.6],[-21,21.3,B-.6],[2.2,21.3,B-.6],[2.2,17.5,B-.6],k.conc,.45);qd([2.2,17.5,B-.6],[2.2,20.5,B-.6],[10.1,20.5,B-.6],[10.1,17.5,B-.6],k.conc,.45);
    for(const s of[-9.6,-2.2,3.75,9.55,15.4,20.4]){const e=s<-3?2.8:3.5,R_=[[.75,0],[.75,3.2],[.95,4.1],[1.6,4.9],[2.7,5.3],[e,5.45]];for(let i=0;i<5;i++){const[d0,z0]=R_[i],[d1,z1]=R_[i+1];qd(N0(s-.5,z0,d0),N0(s+.5,z0,d0),N0(s+.5,z1,d1),N0(s-.5,z1,d1),k.conc,.8);for(const q of[-.5,.5])qd(N0(s+q,z0,0),N0(s+q,z0,d0),N0(s+q,z1,d1),N0(s+q,z1,0),k.conc,.6)}bx(N0,s-.6,s+.6,5.4,B-.6,0,e+.1,k.conc,.7)}
    const Es=fr(0,0,[10.1,19]);wall(Es,-1.5,1.5,B-.6,Zn,0);cope(Es,-1.5,1.5,Zn,0)}
  // beside the front, on the deck: a wall with a pair of windows, then the arches under the canopy
  {const F=fr(180,0,[-23.4,5.35]),H=[[-.62,.5,B+1.0,B+4.2],[.62,.5,B+1.0,B+4.2]];cut(F,-2.75,2.75,B,Zn,0,H);for(const h of H)pane(F,h,-.26,{n:1,t:[2]});unit(F,-1.15,1.15,B+4.35,B+5.0,.015,k.panel,[0,2,0,1]);bx(F,-2.75,2.75,B,B+.8,0,.10,k.stone);cope(F,-2.75,2.75,Zn,0);for(const e of[-1,1])pier(F,e*2.25,.42,B+.8,B+5.5,0);
    const G=fr(180,0,[-21.0,12.8]),A=[-2.7,1.5].map(c=>[c,1.35,B+.95,B+3.2,1.35]);cut(G,-4.7,4.7,B,Zn,0,A);for(const h of A){ring(G,h,0,.28);pane(G,h,-.3,{bar:.5,n:3})}cope(G,-4.7,4.7,Zn,0);const Q=fr(90,0,[0,8.1]);wall(Q,21,23.4,B,Zn,0);
    // the canopy, and the two stone piers it rests on
    const z=B+4.75;bx(fr(180,0,[-27.9,12.8]),-5.1,5.1,z,z+.85,-6.9,4.5,k.stone);bx(fr(180,0,[-27.9,12.8]),-5.25,5.25,z+.62,z+.92,-6.9,4.65,k.stone);qd([-32.3,7.8,z-.01],[-32.3,17.8,z-.01],[-21.1,17.8,z-.01],[-21.1,7.8,z-.01],k.conc,.7);
    for(const b of[8.9,16.7]){const c=fr(180,0,[-31,b]);bx(c,-.6,.6,B,B+1,-.6,.6,k.stone);bx(c,-.5,.5,B+1,z,-.5,.5,k.stone);bx(c,-.75,.75,z-.6,z,-.75,.75,k.stone);bx(c,-.5,.5,z+.9,z+1.7,-.5,.5,k.stone);bx(c,-.35,.35,z+1.7,z+1.95,-.35,.35,k.stone)}for(const a of[-29.5,-25.2])for(const b of[10.4,15.2]){lathe([a,b],[[.02,z-.14],[.20,z-.10],[.24,z-.02]],10,k.lamp);light(...dpW(a,b),z-.3,[1,.76,.44],.9,0,.3)}}
  // ----- steps, doors and lamps out front -----
  for(let i=0;i<3;i++)bx(Wf,-1.75,1.75,B-.05,B+.14*(i+1),-.6,1.45-i*.36,k.stone,.95,'b');for(const e of[-1,1]){bx(Wf,e*1.62-.03,e*1.62+.03,B+.1,B+1.1,1.25,1.31,k.iron);bx(Wf,e*1.62-.03,e*1.62+.03,B+.42,B+1.36,.1,.16,k.iron);qd(Wf(e*1.62,B+1.05,1.31),Wf(e*1.62,B+1.31,.1),Wf(e*1.62,B+1.37,.1),Wf(e*1.62,B+1.11,1.31),k.iron)}
  pane(Wf,[0,1.45,B+3.0,B+3.9,1.45],-.42,{n:1,bar:.25,g:k.door});for(const e of[-1,1])bx(Wf,e*1.32-.13,e*1.32+.13,DPF,B+3.0,-.5,-.36,k.wood);bx(Wf,-1.45,1.45,B+2.9,B+3.12,-.5,-.34,k.wood);
  for(const s of[-9.8,-5.0,-2.6,2.6,5.0,9.8])lathe(Wf(s,0,4.6).slice(0,2),[[.24,B-.05],[.24,B+.62],[.20,B+.70],[.01,B+.72]],12,k.conc);
  for(const s of[-6.5,6.5]){bx(Wf,s-2.4,s+2.4,B-.05,B+.48,.75,2.3,k.conc);bx(Wf,s-2.2,s+2.2,B+.40,B+.52,.95,2.1,k.leaf);for(let i=0;i<5;i++)lathe(Wf(s-1.8+i*.9,0,1.5).slice(0,2),[[.30,B+.45],[.44,B+.70],[.30,B+.98],[.02,B+1.08]],8,k.leaf)}
  for(const[p,q,e,f]of DPBED){const F=fr(180,0,[p,q]);bx(F,-f,f,B-.05,B+.45,-e,e,k.conc);bx(F,-f+.2,f-.2,B+.38,B+.50,-e+.2,e-.2,k.grass);for(let i=0;i<Math.max(1,f/1.25|0);i++){const c=F(-f+1.3+i*2.5,0,Math.sin(i*2.3)*.5).slice(0,2);lathe(c,[[.34,B+.44],[.50,B+.66],[.36,B+.92],[.02,B+1.0]],9,k.leaf)}}
  for(const[a,b]of[[-30.4,-16.5],[-30.4,3.4],[-41.5,-24],[-41.5,8]]){lathe([a,b],[[.20,B-.05],[.17,B+.5],[.07,B+.7],[.055,B+3.5],[.12,B+3.6],[.04,B+3.7]],8,k.iron);lathe([a,b],[[.09,B+3.68],[.24,B+3.9],[.24,B+4.15],[.05,B+4.4]],10,k.lamp);light(...dpW(a,b),B+4.0,[1,.76,.44],1,0,.35);flood(...dpW(a,b),[1,.74,.42],8,.4)}
  // ----- the deck itself: its floor, its edge, a stone rail where it drops off, and the columns under it -----
  {const P=DPDECK,V=P.map(q=>new THREE.Vector2(...q)),z=6.24;for(const t of THREE.ShapeUtils.triangulateShape(V,[])){const q=t.map(i=>P[i]);const up=(q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0])>0?q:[q[0],q[2],q[1]],p=up.map(r=>[...r,z]),w=p.map(r=>[r[0],r[1]]);qd(p[0],p[1],p[2],p[0],k.pave,1,[w[0],w[1],w[2],w[0]]);const u=p.map(r=>[r[0],r[1],z-1.3]);qd(u[0],u[2],u[1],u[0],k.conc,.4)}
    for(let i=0;i<P.length;i++){const[a0,b0]=P[i],[a1,b1]=P[(i+1)%P.length],l=Math.hypot(a1-a0,b1-b0),n=[(b1-b0)/l,-(a1-a0)/l],F=(s,z,d=0)=>[a0+(a1-a0)*s/l+n[0]*d,b0+(b1-b0)*s/l+n[1]*d,z];wall(F,0,l,z-1.3,z,0,k.conc,.8);if([0,4,8,9,10].includes(i))continue;const e=i===7?3.4:0;bx(F,0,l-e,z,z+.18,-.34,.06,k.conc);bx(F,0,l-e,z+.86,z+1.04,-.36,.08,k.conc);for(let s=.35;s<l-e-.2;s+=.42)bx(F,s-.09,s+.09,z+.18,z+.86,-.23,-.05,k.conc,.85,'tb');for(let s=0;s<=l-e+.1;s+=(l-e)/Math.max(1,Math.round((l-e)/5)))bx(F,s-.22,s+.22,z,z+1.12,-.38,.10,k.conc)}
    for(let a=-62;a<-24;a+=9.2)for(let b=-50;b<44;b+=11.5)if(inPoly(...dpW(a,b),dpDeck())&&!(b>33&&a>-45))bx(fr(180,0,[a,b]),-.45,.45,0,z-1.2,-.45,.45,k.conc,.6,'tb')}
  const m=K.mesh(mat({...DEPM,side:THREE.DoubleSide}));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scene.add(m);
  // ----- the name, in plain raised capitals -----
  {const c=document.createElement('canvas');c.width=1024;c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='800 104px Archivo,sans-serif';try{g.letterSpacing='4px'}catch{}g.fillText('TULSA \u00b7 UNION \u00b7 DEPOT',514,70,990);const t=new THREE.CanvasTexture(c);t.anisotropy=8;const p=[],n=[],v=[],I_=[];for(const F of[Wf,Ef]){const i=p.length/3;for(const[s,z,x,y]of[[-4.6,B+6.62,0,0],[4.6,B+6.62,1,0],[4.6,B+7.62,1,1],[-4.6,B+7.62,0,1]]){const q=F(s,z,.05),r=dpW(q[0],q[1]);p.push(r[0],q[2],-r[1]);v.push(x,y)}I_.push(i,i+1,i+2,i,i+2,i+3)}
    const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));b.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(v),2));b.setIndex(I_);const o=new THREE.Mesh(b,new THREE.ShaderMaterial({uniforms:{...U,t:{value:t}},transparent:true,depthWrite:false,vertexShader:GLAND+'varying vec2 u;void main(){u=uv;vec4 q=vec4(position,1.);q.y+=land(q.xz)-uLc;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:'uniform sampler2D t;uniform float uN,uDay;varying vec2 u;void main(){float a=texture2D(t,u).a,s=texture2D(t,u+vec2(-.0035,.03)).a;vec3 c=mix(vec3(.05,.045,.04),vec3(.56,.52,.44),a)*(.05+.95*uDay)+a*vec3(1.,.74,.40)*.42*uN;gl_FragColor=vec4(c,max(a,s*.85));}'}));o.frustumCulled=false;scene.add(o)}
  // the doors, shut, for whenever the hall itself is not being drawn
  {const D=bdKit(dpW,DPU,DPV),F=D.fr(180,0,[-24.1,DPM]);D.qd(F(-1.19,DPF,-.44),F(1.19,DPF,-.44),F(1.19,B+2.9,-.44),F(-1.19,B+2.9,-.44),k.door);for(const[a,b,z0,z1]of[[-1.19,-1.05,0,2.5],[1.05,1.19,0,2.5],[-.12,.12,0,2.5],[-1.19,1.19,0,.28],[-1.19,1.19,2.32,2.5]])D.bx(F,a,b,DPF+z0,DPF+z1,-.45,-.39,k.wood);depotDoor=D.mesh(mat({...DEPM,side:THREE.DoubleSide}));scene.add(depotDoor)}
  // ----- for the height map and the night -----
  const R2=(a0,a1,b0,b1)=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(q=>dpW(...q)),col=[186,178,160];mark(R2(-24.1,-.7,-14.7,2.5),17.2,'Union Depot',col);mark(R2(27.2,29.9,-13.5,1.3),17.2,'Union Depot',col);mark(R2(-21,2.4,2.4,21.2),11.8,'Union Depot',col);for(const a of[-22.6,28.3])for(const e of[-1,1])mark(R2(a-1.9,a+1.9,DPM+e*6.55-1.9,DPM+e*6.55+1.9),B+15.4,'Union Depot',col);
  for(const s of[-6.5,-2,2,6.5]){flood(...dpW(-26,DPM+s),[1,.74,.42],9,.5);flood(...dpW(32.5,DPM+s),[1,.74,.42],9,.5)}}
// every frame: is it near, and is anyone in it
function depotStep(){const p=camera.position,[a,b]=dpL(p.x,-p.z);depot.near=Math.hypot(a+24,b-DPM);depot.inside=mode==='street'&&eye.in==='depot';const on=ROOMS.depot.ok&&(depot.inside||a<-23.5&&a>-52&&Math.abs(b-DPM)<20);depotDoor.visible=!on;if(depotG)depotG.visible=on;if(on)depotRoomStep(a,p.y,b)}
// at the depot, one sign over the arch leads to the concourse, and another leads back. Both keep to the aisles between the benches
function depotSigns(){const P=(a,b)=>[...dpW(a,b),DPF];for(const back of[0,1]){const b=document.createElement('button');b.className='lab sign';b.textContent=back?'Waiting room':'Concourse';b.setAttribute('aria-label',b.textContent+', Union Depot');b.onclick=()=>{seq=null;user();hint('');const[a,c]=dpL(eye.x,eye.y),x=a<-12?-19.3:-4.2,l=dpW(...(back?[0,DPM]:[-9,18]));follow(0,back?[P(-11.9,4.8),P(-11.9,1),P(-19.3,1),P(-19.3,DPM)]:[...(c>.35?[]:[P(a,DPM),P(x,DPM),P(x,1)]),P(-11.9,1),P(-11.9,4.6),P(-10.2,6)],()=>{eg.a=near2(eg.a,Math.atan2(l[0]-eg.x,l[1]-eg.y));eg.p=.2})};$('labs').append(b);const q=P(-11.9,back?3.1:2.0);labs.push({b,sg:'ex',v:'depot',when:()=>dpL(eye.x,eye.y)[1]>2.5===!!back,x:q[0],y:q[1],z:DPF+(back?4.3:5.3),w:0})}}

// ---------- what it hands the city ----------  see src/cards.js for what each line means
card('depot',{
 rooms:{depot:{up:()=>[()=>depotInside(scene)],what:()=>[depotG]}},
 door:()=>({n:'Union Depot',k:'dhall',p:dpW(-31.5,DPM),a:DPE+Math.PI,z:DPD,far:dpW(-36.5,DPM),way:[[...dpW(-26.2,DPM),DPD],[...dpW(-24.6,DPM),DPF],[...dpW(-20.9,DPM),DPF]],tag:[...dpW(-24.6,DPM),DPD+3.1],ex:[...dpW(-22.9,DPM),DPF+2.45]}),
 dir:{s:'Train station, 5 South Boston Avenue',x:'The doors are up on the Boston Avenue bridge deck, under the middle arch. The building is closed for renovation right now, so this is the hall the way it was built.',at:'Middle doors, Boston Avenue side',inn:'The waiting room. The ticket windows are straight ahead, and the wide arch on the left leads to the concourse.',out:'Outside the front doors, up on the deck.'},
 face:()=>[DPE,.18],spots:DPSPOTS,flat:()=>[padBox(dpL,-34,31,-21,22),dpW(0,0),7,15,-1.3],signs:depotSigns,
 first:1,stand:(x,y)=>{if(eg.z<=3)return;const f=dpFoot(x,y,eg.z);if(f!==undefined)return f!==null&&[f,dpL(x,y)[0]>-23.4&&'depot']},foot:dpFoot,
 zone:()=>{const[a,b]=dpL(eye.x,eye.y);return b>2.5?'Concourse':a<-21.6?'Boston Avenue doors':a>-5?'Ticket windows':'Waiting room'},
 step:depotStep,ride:()=>[depotG],closed:()=>depot.inside&&[depotG],
 afoot:{'Union Depot':()=>[...dpW(-54,DPM-4),DPD,...dpW(-24,DPM),W/Hh<.8?.13:.20]},});
