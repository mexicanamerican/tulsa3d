// ---------- Boston Avenue Church, 13th and Boston ----------
// Finished in 1929. Measured from the city map, the architects' west elevation and auditorium plan, and photographs.
// Positions in here: a runs east, b north, z up, in metres from the middle of the round sanctuary. This one is square to north, not to downtown.
// The tower stands over the north doors on 13th Street. A long hall runs south from it, the round sanctuary is on the west, the classrooms on the east.
const CH0=[515.1,-958.1],chW=(a,b)=>[CH0[0]+a,CH0[1]+b],chL=(x,y)=>[x-CH0[0],y-CH0[1]];
const CTA=24.5,CTB=22,CTX=5.3,CTY=5.2,CHG=2.25;           // tower: middle, half its width and depth. The main floor is up a flight of steps
const ch={inside:false,near:1e9};

// ---------- where feet can be ----------  a level, null for a wall, undefined for outdoors
const CP=9;                                               // the pulpit: every row of seats is an arc around it
const CWL=[[3.4,12.9],[-2.4,14.05]],CSO=[[11.6,6.2],[3.4,12.9]];   // the flat walls between the curve and the chancel (north side; the south side mirrors it)
const chSide=(p,q,a,b)=>((q[0]-p[0])*(b-p[1])-(q[1]-p[1])*(a-p[0]))/Math.hypot(q[0]-p[0],q[1]-p[1]);   // metres to the left of the line from p to q
const chWall=(a,b)=>{b=Math.abs(b);return Math.min(17.75-Math.hypot(a,b),12.1-a,chSide(...CSO,a,b),a>-2.4?chSide(...CWL,a,b):b>14.05?-2.4-a:99)};   // how far you are from the nearest sanctuary wall, less than 0 outside
const chMain=(a,b)=>1.75+.8*clamp((Math.hypot(a-CP,b)-6.5)/15.5,0,1),chBal=r=>6+.32*clamp((r-12.1)/.98,0,5);
const CUPZ=6.7,CSTR=[5.3,12.7,17.2,19.0];                   // upstairs landing, and the stair up to the balcony: from, to, and its two sides
const chAisle=(a,b)=>{const t=Math.atan2(b,CP-a),d=Math.hypot(a-CP,b);return[-37,-12,12,37].some(k=>Math.abs(Math.sin(t-k*DEG))*d<.62)};
const chStage=(a,b)=>a>4.6+Math.max(0,Math.abs(b)-3)*.55;
function chFoot(x,y,z=0){const[a,b]=chL(x,y);if(a<-24||a>64||b<-36||b>36)return;const t=a-CTA,B=b-(CTB+CTY);
  // the front steps and the doors
  if(B>-.6&&B<7.6&&Math.abs(t)<7.2&&!(eye.in&&B<=-.55)){if(B<=0)return Math.abs(t)<.5?CHG:null;if(Math.abs(t)>5.75)return null;return B<3?CHG:B<7.2?CHG*(7.2-B)/4.2:undefined}
  if(!eye.in&&z<1.6)return;
  // foyer, long hall, passage, lobby
  if(b>19.35&&b<=26.65)return Math.abs(t)<3.95?CHG:null;
  if(b>18.7&&b<=19.35)return Math.abs(t)<1.55?CHG:null;
  if(a>21.05&&b>-18.6&&b<=18.7)return Math.abs(t)<(Math.abs((b+19)%6.33-3.17)<2.3?3.2:2.75)&&!(b<-17.2)?CHG:null;
  const N_=b>0;if(N_&&a>12.95&&a<=21.05)return Math.abs(b-15.4)<(a>20.4?.62:.95)?CHG:null;
  if(N_&&chWall(a,b)<.45&&b>12.4&&a>-2.3&&a<14.2){const up=z>4.5;
    if(chWall(a,b)>-1.05)return Math.abs(a-.3)<.55?up?lerp(chBal(Math.hypot(a,b)),CUPZ,clamp((.45-chWall(a,b))/1,0,1)):CHG:null;          // through the wall, downstairs or up
    if(b>CSTR[2]+.25&&b<CSTR[3]-.2&&a>CSTR[0]&&a<=CSTR[1]&&(up||a>10.2))return CHG+(CUPZ-CHG)*(CSTR[1]-a)/(CSTR[1]-CSTR[0]);
    if(up)return a<=CSTR[0]&&a>-1.9&&b<18.7?CUPZ:null;
    if(a>CSTR[1]-.05&&b>14.45&&b<18.8)return CHG;return a>-1.9&&b>14.0&&b<16.75?CHG:null}
  const w=chWall(a,b);if(w<0)return null;const r=Math.hypot(a,b);
  if(z>4.5){if(r<12.35||w<.42||a>4)return null;const tb=Math.atan2(Math.abs(b),-a)/DEG;return w<1.15||r>16.85||[13,40,66].some(k=>Math.abs(Math.sin((tb-k)*DEG))*r<.5)?chBal(r):null}
  if(w<.42)return null;if(chStage(a,b)){if(a>4.6&&a<8.6&&Math.abs(b)<4.6&&Math.hypot(a-6.7,b)>.95&&!(Math.abs(b)<2.7&&a<5.5)&&!(b>2.2&&a<6.4)&&!(a>7.9))return 2.3;return null}
  for(const k of CCOL)if(Math.hypot(a-k[0],b-k[1])<.42)return null;
  if(Math.hypot(a-3.2,b-4.9)<1.25)return null;            // the piano
  const d=Math.hypot(a-CP,b);return d<6.55||r>14.65||w<1.25||chAisle(a,b)?chMain(a,b):null}
const CCOL=[-60,-36,-12,12,36,60].map(t=>[-Math.cos(t*DEG)*15.3,Math.sin(t*DEG)*15.3]);
const chIn=(x,y)=>{const[a,b]=chL(x,y);return b<CTB+CTY-.3&&b>-19.2&&a<28.6&&a>-18};
const CHSPOT=(a,b,z,la,lb,p)=>{const w=chW(a,b),l=chW(la,lb);return{x:w[0],y:w[1],z,a:Math.atan2(l[0]-w[0],l[1]-w[1]),p,in:'church'}};
const CHSPOTS={cfoyer:()=>CHSPOT(CTA,25.6,CHG,CTA,0,.10),chall:()=>CHSPOT(CTA,14.6,CHG,CTA,-18,.13),clobby:()=>CHSPOT(4.8,15.6,CHG,-1.2,14.2,.02),cpews:()=>CHSPOT(-10.56,-4.16,chMain(-10.56,-4.16),9.5,-.3,.10),cdome:()=>CHSPOT(-5.67,-3.12,chMain(-5.67,-3.12),3,.2,.80),cpulpit:()=>CHSPOT(7.75,0,2.3,-10,0,.16),cglass:()=>CHSPOT(-6.97,12.04,chMain(-6.97,12.04),-17.5,3.2,.10)};
CHSPOTS.cbalc=()=>{const t=(180+40)*DEG,r=12.75;return CHSPOT(Math.cos(t)*r,Math.sin(t)*r,chBal(r),9,1.5,-.07)};

// ---------- what it's made of ----------
const CO={stone:0,gran:1,terra:2,glass:3,metal:4,cop:5,fin:6,bronze:7,door:8,conc:9,roof:10,step:11,tower:12,fig:13,leaf:14,warm:15,pane:16,rib:17};
// leaded glass, drawn for this model in the colors of the real windows: a blue and violet border, and light pouring down the middle.
// p: metres from the middle, and up from the sill. e: how blurred. ld: 1 on the lead
const CHGL=`vec3 chPal(float h){return h<.40?vec3(.80,.86,1.):h<.62?vec3(1.,.66,.16):h<.78?vec3(.50,.30,.86):h<.91?vec3(.30,.66,.95):vec3(.92,.36,.44);}
vec3 chGl(vec2 p,float e,out float ld){float ax=abs(p.x),s=p.x>0.?1.:0.;vec3 c;vec2 d;
 if(ax>.70){vec2 q=vec2((ax-.70)/.125,p.y/.19);vec2 i=floor(q);float h=h1(i+s*9.+3.);c=h<.42?vec3(.10,.17,.80):h<.70?vec3(.36,.14,.72):h<.86?vec3(.20,.52,.92):h<.94?vec3(.86,.12,.16):vec3(1.,.62,.12);d=abs(fract(q)-.5);d=(.5-d)*vec2(.125,.19);}
 else{float j=floor(ax/.14),y=p.y+ax*1.9*(p.y>6.9?-.6:1.),P=.62+.5*h1(vec2(j,s+4.)),k=y/P+h1(vec2(j,s))*4.;c=chPal(h1(vec2(j+s*7.,floor(k))));if(p.y>6.9)c=mix(c,vec3(1.,.70,.24),.55);d=vec2((.5-abs(fract(ax/.14)-.5))*.14,(.5-abs(fract(k)-.5))*P);}
 ld=1.-smoothstep(.009,.017+e,min(d.x,d.y));ld*=1.-smoothstep(.03,.14,e);return mix(c,vec3(.66,.62,.80),smoothstep(.04,.30,e));}`;
const CHFS=CHGL+`
float cRib(float x,float w){return 1.-smoothstep(w*.4,w,abs(x));}
// the terra cotta: ribs falling like water, crossed by chevrons
float cCarve(vec2 p){float h=.55*cRib(abs(fract(p.x/.21)-.5)-.0,.34);float y=p.y+abs(p.x)*1.35;h+=.75*cRib(fract(y/.82)-.5,.20)+.45*cRib(fract(y/.82+.32)-.5,.10);vec2 q=vec2(p.x,mod(p.y,2.1)-1.05);float r=length(q),a=atan(q.y,q.x);h=mix(h,1.05*(1.-smoothstep(.02,.07,abs(r-.20-.05*cos(a*7.))))+.8*(1.-smoothstep(.03,.09,r)),1.-smoothstep(.27,.31,r));return h;}
vec3 cStone(vec2 q,float sd,out float jt){float g=.86,b=floor(q.y/g),k=h1(vec2(b,sd)),f=fract(q.y/g),y=f<(.38+.24*k)?0.:1.;float h0=.38+.24*k;vec2 s=vec2(.62+.75*h1(vec2(b*2.+y,sd+3.)),y<.5?h0*g:(1.-h0)*g);float v=y<.5?f*g:(f-h0)*g,x=q.x/s.x+k*5.+y*.5;vec2 c=vec2(floor(x),b*2.+y);vec2 e=vec2((.5-abs(fract(x)-.5))*s.x,min(v,s.y-v));float w=max(fwidth(q.x)*.7,fwidth(q.y)),fl=1.-smoothstep(.03,.16,w);jt=(1.-smoothstep(.004,.012+w,min(e.x,e.y)))*fl;
 float r=h1(c+sd);vec3 a=mix(vec3(.488,.440,.362),vec3(.590,.548,.468),r);a=mix(a,vec3(.500,.415,.310),step(.80,h1(c*1.7+2.))*.45);a=mix(vec3(.540,.494,.413),a,.35+.65*fl);return a*(.93+.13*vn(q*vec2(3.,9.)))*(.92+.14*vn(q*.31+sd));}
`;
const CHURCHM={vd:'attribute vec2 aB;attribute vec2 aU;varying vec2 vB;varying vec2 vU;',vm:'vB=aB;vU=aU;',fd:CHFS+'varying vec2 vB;varying vec2 vU;',color:`
 float K=floor(vB.x+.5);vec2 q=vW.xz-vec2(${CH0[0]},${-CH0[1]});vec3 c=vec3(.5),T=vec3(N.z,0.,-N.x),R=reflect(-V,N);float F=.05+.95*pow(1.-max(dot(V,N),0.),5.),wash=1.,P=pw(vW.xz);AOv=vB.y;bool tw=length(q-vec2(${CTA},${-CTB}.))<8.6;
 if(K<.5){float j;c=cStone(vU,floor(N.x*2.+N.z*5.),j);c*=1.-.20*j;float st=vn(vec2(vU.x*1.7,vU.y*.10));c*=1.-.20*smoothstep(.52,.85,st);NN=normalize(N+T*(vn(vU*7.)-.5)*.06);}
 else if(K<1.5){c=mix(vec3(.24,.235,.23),vec3(.40,.385,.37),vn(vU*31.))*(.85+.2*vn(vU*1.3));}
 else if(K<2.5||K>12.5&&K<13.5||K>16.5){float e=.012,h=cCarve(vU),hx=cCarve(vU+vec2(e,0.))-h,hy=cCarve(vU+vec2(0.,e))-h;if(K>16.5){h=cRib(fract(vU.x/.13)-.5,.42);hx=cRib(fract((vU.x+e)/.13)-.5,.42)-h;hy=0.;}float w=1.-smoothstep(.03,.14,fwidth(vU.y));c=mix(vec3(.500,.345,.150),vec3(.620,.455,.225),vn(vU*vec2(3.,1.2)));c*=mix(.84,.50+.56*clamp(h,0.,1.),w);NN=normalize(N-(T*hx+vec3(0.,hy,0.))*w*1.5);if(K>3.&&K<14.){c=mix(vec3(.530,.390,.195),vec3(.660,.510,.290),vn(vU*3.));NN=N;}SPC=.03;SPN=NN;}
 else if(K<3.5){float ld,e=fwidth(vU.y)*.8;vec3 g=chGl(vec2(vU.x,vU.y),e,ld);c=vec3(.012,.013,.017)+g*.016*(1.-ld);glow+=cityR(vW+N*2.,R)*F*(.55+.5*h1(floor(vU*vec2(5.,2.6))))+g*g*(1.-ld)*uN*P*(.40+.34*vn(vU*.8));wash=.12;}
 else if(K<4.5){c=vec3(.020,.020,.022);wash=.3;}
 else if(K<5.5){float v=vn(vec2(vU.x*7.,vU.y*2.)+N.xz*3.),r=abs(fract(vU.x)-.5);c=mix(vec3(.120,.235,.180),vec3(.235,.385,.305),v);c*=.68+.5*smoothstep(.0,.42,.5-r);c*=1.-.35*cRib(fract(vU.y*2.)-.92,.09);c=mix(c,vec3(.075,.10,.075),smoothstep(.62,.9,vn(vec2(vU.x*3.,vU.y*.6)))*.6);glow+=c*uN*P*vec3(1.,.90,.62)*(.36+.34*vU.y);wash=.25;SPC=.02;}
 else if(K<6.5){float r=abs(fract(vU.x)-.5);c=vec3(.016,.022,.022);glow+=cityR(vW+N*2.,R)*F*.8+uN*P*vec3(1.,.72,.36)*(.42-.22*smoothstep(52.,58.,vW.y))*smoothstep(.02,.10,.5-r)*(.8+.3*sin(vW.x*3.+vW.z*2.));wash=0.;}
 else if(K<7.5){float e=step(.40,abs(fract(vU.x)-.5));c=mix(vec3(.055,.048,.040),vec3(.11,.095,.075),e);glow+=cityR(vW+N*2.,R)*F*.5*(1.-e)+uN*P*vec3(1.,.82,.50)*(1.-e)*.34;wash=.5;}
 else if(K<8.5){float x=vU.x,ax=abs(x),y=vU.y,top=3.02-ax*.62;c=vec3(.030,.022,.016);float l=(ax-.055)/.255,i=floor(l),f=fract(l);float m=step(.16,f)*step(f,.84)*step(0.,l)*step(l,2.)*step(.34,y)*step(y,top-.22);float h=h1(vec2(i+(x>0.?3.:0.),floor((y+abs(f-.5)*.3)/.62)));m*=step(.045,fract((y+abs(f-.5)*.3)/.62));glow+=m*(pow(chPal(h),vec3(1.7))*(uN*P*.46+.022*uDay)+cityR(vW+N*2.,R)*F*.7);c=mix(c,vec3(.40,.27,.09),step(abs(ax-.06),.02)*step(.9,y)*step(y,1.5));wash=.4;}
 else if(K<9.5){vec2 g=vU/vec2(1.52,4.4);float j=(.5-abs(fract(g.x)-.5))*1.52,s=step(abs(fract(vU.x/3.04)-.5)*3.04,.20)*step(1.1,vU.y)*step(vU.y,7.4);c=vec3(.46,.42,.35)*(.9+.12*vn(vU*2.))*(1.-.3*(1.-smoothstep(.01,.03,j)));c=mix(c,vec3(.02),s);glow+=s*(cityR(vW+N*2.,R)*F+step(.6,h1(floor(vU.xx/3.04)))*uN*P*vec3(1.,.74,.42)*.8);}
 else if(K<10.5){c=vec3(.20,.19,.175)*(.8+.35*vn(vW.xz*.5))*(.9+.2*vn(vW.xz*3.));wash=.2;}
 else if(K<11.5){c=vec3(.50,.465,.40)*(.88+.2*vn(vU*4.))*(1.-.25*step(.965,fract(vU.x/1.83)));}
 else if(K<12.5){float f=fract((vU.y-.4)/3.35)*3.35,w=fwidth(vU.y)+.01,s=smoothstep(2.35-w,2.35+w,f),ax=abs(vU.x),m=smoothstep(.016,.03,abs(ax-.30))*smoothstep(.03,.05,abs(f-1.2))*step(.05,f);float rm=h1(vec2(floor((vU.y-.4)/3.35),floor(N.x*2.)+vB.x));vec3 g=cityR(vW+N*2.,R)*F+vec3(.012)*uDay+step(.42,rm)*uN*P*vec3(1.,.77,.45)*(.55+.45*rm);c=mix(vec3(.015),vec3(.125,.075,.034)*(.75+.5*cRib(fract(vU.x/.12)-.5,.34)),s);glow+=g*(1.-s)*m;wash=.35;}
 else if(K<14.5){float l=vn(vU*vec2(30.,30.))*.55+vn(vU*9.)*.45;c=mix(vec3(.016,.034,.010),vec3(.095,.150,.042),l);NN=normalize(N+(vec3(vn(vU*29.),vn(vU*31.+4.),vn(vU*27.+9.))-.5)*1.4);AOv*=.5+.6*l;wash=.3;}
 else if(K<15.5){c=vec3(.03);float l=smoothstep(3.3,.4,length(vec2(vU.x*1.6,vU.y-4.4)));glow+=vec3(1.,.66,.36)*(.035+.12*l+uN*(.10+.62*l));wash=0.;}
 else if(K<16.5){vec2 g=fract(vU/vec2(.52,1.3));float m=step(.06,g.x)*step(g.x,.94)*step(.03,g.y),r=h1(floor(vW.xz/2.6)+floor(vW.y/4.));c=vec3(.02);glow+=m*(cityR(vW+N*2.,R)*F+step(.62,r)*uN*P*vec3(1.,.76,.44)*(.5+.5*r));wash=.2;}
 diffuseColor.rgb=c;glow+=c*street(vW.xz)*exp(-vW.y/7.)*.5+c*smoothstep(.2,.9,-N.y)*(uHor*.12+uZen*.08+uSunC*max(uSun.y,0.)*.13)*uDay;
 // floodlights: up the walls from the lawn, and up the tower from the roofs around it
 if(uN>.01&&N.y<.6){float z=vW.y,f=.40*exp(-z/12.)*(.66+.34*sin(dot(vW.xz,vec2(.62,.71))));if(tw)f=max(f,smoothstep(12.,26.,z)*(.46*exp(-max(z-22.,0.)/22.)+.13));glow+=c*vec3(1.,.80,.52)*f*wash*uN*P*1.15;}`};

// ---------- putting it together ----------
let churchG=null;
function churchOut(scene){const K=bdKit(chW,[1,0],[0,1]),{qd,fr,bx,lathe,vt,G}=K,k=CO,tri=(a,b,c,m,o=1,uv)=>qd(a,b,c,a,m,o,uv&&[...uv,uv[0]]);
  // a pleated wall: n sharp folds standing dp out of a wall at depth d. tp: how far each fold's pointed top rises
  const pl=(F,s0,s1,z0,z1,d,dp,n,{tp=0,m=k.stone,o=1,back=.35,tm=m}={})=>{const w=(s1-s0)/n,O=Array.isArray(o)?[o[0],o[0],o[1],o[1]]:o;for(let i=0;i<n;i++){const a=s0+i*w,c=a+w/2,b=a+w;qd(F(a,z0,d),F(c,z0,d+dp),F(c,z1,d+dp),F(a,z1,d),m,O,[[a,z0],[c,z0],[c,z1],[a,z1]]);qd(F(c,z0,d+dp),F(b,z0,d),F(b,z1,d),F(c,z1,d+dp),m,O,[[c,z0],[b,z0],[b,z1],[c,z1]]);
      if(tp){const q=[c,z1+tp,d+dp*.25];tri(F(a,z1,d),F(c,z1,d+dp),F(...q),tm,1,[[a,0],[c,0],[c,tp]]);tri(F(c,z1,d+dp),F(b,z1,d),F(...q),tm,1,[[c,0],[b,0],[c,tp]]);tri(F(b,z1,d),F(b,z1,d-back),F(...q),tm,.85);tri(F(a,z1,d-back),F(a,z1,d),F(...q),tm,.85);tri(F(b,z1,d-back),F(a,z1,d-back),F(...q),tm,.8)}}};
  const wall=(F,s0,s1,z0,z1,d,m=k.stone,o=1)=>qd(F(s0,z0,d),F(s1,z0,d),F(s1,z1,d),F(s0,z1,d),m,o,[[s0,z0],[s1,z0],[s1,z1],[s0,z1]]);
  const ret=(F,s,z0,z1,d0,d1,right,o=.75,m=k.stone)=>right?qd(F(s,z0,d1),F(s,z0,d0),F(s,z1,d0),F(s,z1,d1),m,o,[[0,z0],[d1-d0,z0],[d1-d0,z1],[0,z1]]):qd(F(s,z0,d0),F(s,z0,d1),F(s,z1,d1),F(s,z1,d0),m,o,[[0,z0],[d1-d0,z0],[d1-d0,z1],[0,z1]]);
  const top=(a0,a1,b0,b1,z,m=k.roof)=>qd([a0,b0,z],[a1,b0,z],[a1,b1,z],[a0,b1,z],m,.9);
  // praying hands: a stepped stone stalk that opens into two pointed palms
  const hands=(a,b,z,s,h)=>{for(const[r0,r1,y0,y1]of[[.50,.46,0,.40],[.40,.35,.40,.62]])for(let i=0;i<8;i++){const p=i*Math.PI/4+.3927,q=p+Math.PI/4,R=(t,r)=>[a+Math.cos(t)*r*s,b+Math.sin(t)*r*s];qd([...R(p,r0),z+y0*h],[...R(q,r0),z+y0*h],[...R(q,r1),z+y1*h],[...R(p,r1),z+y1*h],k.stone,.9);tri([...R(p,r1),z+y1*h],[...R(q,r1),z+y1*h],[a,b,z+y1*h+.01],k.stone)}
    for(const t of[0,90,180,270]){const F=fr(t,.08*s,undefined),g=(x,y,d)=>{const q=F(x*s,z+y*h,d*s);return[q[0]+a,q[1]+b,q[2]]};qd(g(-.17,.58,.20),g(0,.58,.30),g(0,1,.02),g(-.10,.86,.10),k.fig,1,[[-.2,0],[0,0],[0,1],[-.1,.8]]);qd(g(0,.58,.30),g(.17,.58,.20),g(.10,.86,.10),g(0,1,.02),k.fig,1,[[0,0],[.2,0],[.1,.8],[0,1]])}};
  // a square block with pleated sides
  const blk=(a0,a1,b0,b1,z1,{z0=0,p=.85,dp=.16,tp=.42,skip='',gran=true}={})=>{for(const[t,at,h,q]of[[90,[(a0+a1)/2,b1],(a1-a0)/2,'n'],[0,[a1,(b0+b1)/2],(b1-b0)/2,'e'],[-90,[(a0+a1)/2,b0],(a1-a0)/2,'s'],[180,[a0,(b0+b1)/2],(b1-b0)/2,'w']]){if(skip.includes(q))continue;const F=fr(t,0,at);pl(F,-h,h,z0,z1,0,dp,Math.max(2,Math.round(h*2/p)),{tp,o:z0<1?[.72,1]:1});if(gran&&z0<1)bx(F,-h-.12,h+.12,0,.75,-.2,dp+.12,k.gran,.75,'b')}top(a0+.2,a1-.2,b0+.2,b1-.2,z1-.55)};

  // ----- the round sanctuary: eleven tall windows between twelve folded piers -----
  const pol_=(t,r)=>[Math.cos(t*DEG)*r,Math.sin(t*DEG)*r],strip=(t0,r0,t1,r1,z0,z1,m,o=1,uv)=>qd([...pol_(t0,r0),z0],[...pol_(t1,r1),z0],[...pol_(t1,r1),z1],[...pol_(t0,r0),z1],m,o,uv||[[t0*.325,z0],[t1*.325,z0],[t1*.325,z1],[t0*.325,z1]]),HW=2.95;
  for(let i=0;i<12;i++){const c=180+(i-5.5)*15,e0=i===0,e1=i===11,A=c-7.5+HW,B=c+7.5-HW,s0=e0?c-1:A,s1=e1?c+1:B,P=[[s0,18.05],[s0+.45,18.72],[lerp(s0,s1,.25),18.98],[lerp(s0,s1,.5),18.62],[lerp(s0,s1,.75),18.98],[s1-.45,18.72],[s1,18.05]];
    for(let j=0;j<6;j++){const[a,b]=[P[j],P[j+1]];strip(a[0],a[1],b[0],b[1],0,13.9,k.stone,[.7,.7,1,1]);}
    // the crown of each pier: finer folds, pointed
    const n=7;for(let j=0;j<n;j++){const a=lerp(s0+.3,s1-.3,j/n),b=lerp(s0+.3,s1-.3,(j+1)/n),m=(a+b)/2,z1=15.35+(j%2?.0:.18);strip(a,18.66,m,19.06,13.9,z1,k.stone);strip(m,19.06,b,18.66,13.9,z1,k.stone);const q=[...pol_(m,18.7),z1+.38];tri([...pol_(a,18.66),z1],[...pol_(m,19.06),z1],q,k.stone);tri([...pol_(m,19.06),z1],[...pol_(b,18.66),z1],q,k.stone);tri([...pol_(b,18.66),z1],[...pol_(a,18.66),z1],q,k.stone,.8)}
    strip(s0+.3,18.4,s1-.3,18.4,13.9,14.0,k.stone);}
  for(let i=0;i<11;i++){const t=180+(i-5)*15,F=fr(t,18.05),H=.95;
    wall(F,-H,H,0,.35,0,k.gran,.6);wall(F,-H,H,.35,1.65,-.12,k.pane,.7);wall(F,-H,H,1.65,3.55,.02,k.stone,.85);qd(F(-H,3.55,.02),F(H,3.55,.02),F(H,3.7,-.25),F(-H,3.7,-.25),k.stone,.9);
    ret(F,-H,1.6,15.6,-.42,.12,true,.6);ret(F,H,1.6,15.6,-.42,.12,false,.6);ret(F,-H-.02,.3,1.7,-.2,.12,true,.6,k.gran);ret(F,H+.02,.3,1.7,-.2,.12,false,.6,k.gran);
    // the glass folds in and out like a W
    const X=[-H,-H*.5,0,H*.5,H],D=[-.32,-.06,-.32,-.06,-.32];for(let j=0;j<4;j++)qd(F(X[j],3.65,D[j]),F(X[j+1],3.65,D[j+1]),F(X[j+1],11.85,D[j+1]),F(X[j],11.85,D[j]),k.glass,1,[[X[j],0],[X[j+1],0],[X[j+1],8.2],[X[j],8.2]]);for(let j=0;j<5;j++)bx(F,X[j]-.035,X[j]+.035,3.6,11.9,D[j]-.06,D[j]+.10,k.metal,1,'tb');for(let j=1;j<4;j++)for(let i=0;i<4;i++){const z=3.65+j*2.05;qd(F(X[i],z-.04,D[i]+.03),F(X[i+1],z-.04,D[i+1]+.03),F(X[i+1],z+.04,D[i+1]+.03),F(X[i],z+.04,D[i]+.03),k.metal)}
    // terra cotta over it, folded the same way, ending in a pair of points
    const Y=[-H-.1,-H*.5,0,H*.5,H+.1],E=[.10,.62,.28,.62,.10],Z=[15.7,16.45,15.9,16.45,15.7];for(let j=0;j<4;j++){qd(F(Y[j],11.85,E[j]),F(Y[j+1],11.85,E[j+1]),F(Y[j+1],Z[j+1],E[j+1]),F(Y[j],Z[j],E[j]),k.terra,1,[[Y[j],0],[Y[j+1],0],[Y[j+1],Z[j+1]-11.85],[Y[j],Z[j]-11.85]]);qd(F(Y[j],11.85,-.3),F(Y[j+1],11.85,-.3),F(Y[j+1],11.85,E[j+1]),F(Y[j],11.85,E[j]),k.terra,.5);qd(F(Y[j+1],14.6,-.2),F(Y[j],14.6,-.2),F(Y[j],Z[j],-.2),F(Y[j+1],Z[j+1],-.2),k.terra,.8);qd(F(Y[j],Z[j],E[j]),F(Y[j+1],Z[j+1],E[j+1]),F(Y[j+1],Z[j+1],-.2),F(Y[j],Z[j],-.2),k.terra)}}
  {const L=[];for(let t=72;t<=288;t+=6){const q=pol_(t,18.5);L.push([Math.min(q[0],16.4),q[1]])}L.push([16.4,-17.6],[16.4,17.6],L[0]);for(let i=0;i<L.length-1;i++)tri([4,0,15.3],[...L[i],14.6],[...L[i+1],14.6],k.roof,.9)}
  // the square corners where the circle meets the hall, and the hall's roof
  blk(-2.6,1.8,13,19.2,15.2);blk(1.8,12,13,20.9,15.2);blk(12,16.4,13,18.9,15.2);blk(-1.6,16.4,-20.8,-13,15.2);blk(16.3,32.7,-20.9,17,15.6,{gran:false});
  hands(1.8,20.8,14.9,1.25,3.6);hands(12,20.8,14.9,1.25,3.6);hands(-1.5,-20.7,14.9,1.25,3.6);

  // ----- the two entrances: three pointed doors, three tall windows, three figures -----
  const lancet=(F,s,w,z0,zs,zp,d,m,uv0)=>{const P=[[-w,z0],[w,z0],[w,zs],[0,zp],[-w,zs]],U=q=>[q[0],q[1]-uv0],f=q=>F(s+q[0],q[1],d);qd(f(P[0]),f(P[1]),f(P[2]),f(P[4]),m,1,[P[0],P[1],P[2],P[4]].map(U));tri(f(P[4]),f(P[2]),f(P[3]),m,1,[P[4],P[2],P[3]].map(U))};
  // stone filling the wall around a pointed opening
  const spand=(F,s,w,zs,zp,z1,d)=>{qd(F(s-w,zs,d),F(s,zp,d),F(s,z1,d),F(s-w,z1,d),k.stone,.85,[[s-w,zs],[s,zp],[s,z1],[s-w,z1]]);qd(F(s,zp,d),F(s+w,zs,d),F(s+w,z1,d),F(s,z1,d),k.stone,.85,[[s,zp],[s+w,zs],[s+w,z1],[s,z1]])};
  const figure=(F,s,z,h,horse)=>{const c=F(s,0,.12).slice(0,2);lathe(c,[[.30,z],[.44,z+.04*h],[.40,z+.34*h],[.30,z+.52*h],[.37,z+.70*h],[.33,z+.78*h],[.13,z+.83*h],[.17,z+.88*h],[.18,z+.94*h],[.11,z+.99*h],[.01,z+h]],10,k.fig);for(const e of[-1,1]){tri(F(s+e*.02,z+.60*h,.62),F(s+e*.20,z+.50*h,.45),F(s+e*.02,z+.80*h,.50),k.fig)}if(horse){const p=fr(0,0,[0,0]);for(const e of[-.17,.17])bx(F,s+e-.07,s+e+.07,z-.75,z+.1,.25,.5,k.fig);lathe(F(s,0,.55).slice(0,2),[[.01,z-.05],[.26,z+.05],[.28,z+.30],[.17,z+.52],[.12,z+.72],[.01,z+.86]],10,k.fig)}};
  const entry=(F,ht,horse)=>{const c=.51*ht,w=.66;for(const s of[-c,0,c]){const open=s===0&&!horse;
      if(!open)lancet(F,s,w,CHG,CHG+2.60,CHG+3.02,-.50,k.door,CHG);spand(F,s,w,CHG+2.60,CHG+3.02,5.5,-.42);
      // the gable over each door, and a group of figures standing on it
      for(const[e,z0,zp,d]of[[w+.16,5.0,6.1,.10],[w-.06,5.5,6.9,.26]]){qd(F(s-e,z0-.55,d-.5),F(s,zp-.55,d),F(s,zp,d),F(s-e,z0,d-.5),k.rib,1,[[-e,0],[0,.9],[0,1.5],[-e,.6]]);qd(F(s,zp-.55,d),F(s+e,z0-.55,d-.5),F(s+e,z0,d-.5),F(s,zp,d),k.rib,1,[[0,.9],[e,0],[e,.6],[0,1.5]])}
      lancet(F,s,w-.10,5.3,6.0,7.5,-.12,k.rib,5.3);for(const e of[-.3,0,.3])lathe(F(s+e,0,.10).slice(0,2),[[.12,6.7],[.16,6.9],[.12,7.7+(e?0:.35)],[.08,7.9+(e?0:.35)],[.09,8.05+(e?0:.35)],[.01,8.2+(e?0:.35)]],7,k.fig);
      lancet(F,s,w-.16,7.4,13.6,14.7,-.42,k.glass,7.4);for(const e of[-w+.16,0,w-.16])bx(F,s+e-.035,s+e+.035,7.4,e?13.6:14.6,-.42,-.30,k.metal,1,'tb');for(let z=9;z<13.6;z+=1.5)bx(F,s-w+.16,s+w-.16,z-.03,z+.03,-.42,-.34,k.metal);
      for(const e of[-1,1]){const A=w-.16,B=w;bx(F,s+(e>0?A:-B),s+(e>0?B:-A),7.0,13.7,-.5,-.22,k.stone,.9);const g=(x,z,d)=>F(s+e*x,z,d);e>0?qd(g(0,14.7,-.22),g(A,13.6,-.22),g(B,13.7,-.22),g(0,15.0,-.22),k.stone):qd(g(A,13.6,-.22),g(0,14.7,-.22),g(0,15.0,-.22),g(B,13.7,-.22),k.stone)}
      spand(F,s,w,13.7,15.0,15.3,-.30);wall(F,s-w,s+w,15.0,19.8,-.35,k.stone,.85);bx(F,s-.5,s+.5,14.9,15.25,-.3,.45,k.terra);figure(F,s,15.25,3.5,horse)}
    // piers between them
    for(const[a,b,n]of[[-ht,-c-w,3],[-c+w,-w,2],[w,c-w,2],[c+w,ht,3]]){pl(F,a,b,CHG*0,19.8,0,.24,n,{o:[.75,1]});ret(F,a,CHG,19.8,-.6,0,false);ret(F,b,CHG,19.8,-.6,0,true)}};
  const Fn=fr(90,0,[CTA,CTB+CTY]),Fs=fr(-90,0,[CTA,-28.9]);entry(Fn,CTX,false);entry(Fs,5,true);
  {// the middle door stands open
    const w=.66,z=CHG;ret(Fn,-w,z,z+2.6,-1.1,-.3,false,.8);ret(Fn,w,z,z+2.6,-1.1,-.3,true,.8);wall(Fn,-w,w,z,z+3.1,-1.1,k.warm);qd(Fn(-w,z,-1.1),Fn(-w,z,0),Fn(w,z,0),Fn(w,z,-1.1),k.step);for(const e of[-1,1])qd(Fn(e*w,z,-.46),Fn(e*(w-.02),z,-1.06),Fn(e*(w-.02),z+2.6,-1.06),Fn(e*w,z+2.6,-.46),k.door,1,[[0,0],[.6,0],[.6,2.6],[0,2.6]])}

  // ----- the tower -----
  const face=(t)=>{const ns=Math.abs(t)===90,hn=ns?CTY:CTX,ht=ns?CTX:CTY,F=fr(t,0,[CTA+Math.round(Math.cos(t*DEG))*hn,CTB+Math.round(Math.sin(t*DEG))*hn]),c=.51*ht,w=.60,north=t===90,z0=north?19.8:14.8;
    for(const s of[-c,0,c]){const g=(a,b)=>{for(const[p,q,d0,d1]of[[-w,0,-.55,-.16],[0,w,-.16,-.55]])qd(F(s+p,a,d0),F(s+q,a,d1),F(s+q,b,d1),F(s+p,b,d0),k.tower,1,[[p,a],[q,a],[q,b],[p,b]])};if(!north)wall(F,s-w,s+w,z0,19.8,-.5);g(19.8,43.7);
      for(const[p,q,d0,d1]of[[-w,0,-.42,-.02],[0,w,-.02,-.42]])qd(F(s+p,43.7,d0),F(s+q,43.7,d1),F(s+q,46.7,d1),F(s+p,46.7,d0),k.terra,1,[[p,0],[q,0],[q,3],[p,3]]);g(46.7,50.8);spand(F,s,w,50.8,51.6,52.6,-.35);bx(F,s-w,s+w,52.0,52.6,-.9,-.3,k.stone)}
    // corner piers stop at one height, the pair between them climb past it
    for(const[a,b]of[[-ht,-c-w],[c+w,ht]]){pl(F,a,b,z0,50.6,0,.26,3);const A=a<0?a+.18:a+.05,B=b>0?b-.18:b-.05;pl(F,A,B,50.6,51.9,-.12,.22,2,{tp:1.15,tm:k.fig,back:.7})}
    for(const[a,b]of[[-c+w,-w],[w,c-w]]){pl(F,a,b,z0,52.4,.10,.30,2);bx(F,a+.05,b-.05,52.4,55.4,-.95,.22,k.stone,1,'b');for(let i=0;i<2;i++){const s=lerp(a+.05,b-.05,(i+.5)/2),h=(b-a-.1)/4;for(const[x,y,x2,y2]of[[-h,.22,h,.22],[h,.22,h,-.95],[h,-.95,-h,-.95],[-h,-.95,-h,.22]])tri(F(s+x,55.4,y),F(s+x2,55.4,y2),F(s,57.0,-.30),k.fig,1,[[x,0],[x2,0],[0,1.6]])}}
    for(const s of[-c-w,-w,c-w])ret(F,s,z0,52.4,-.55,.05,true,.7);for(const s of[-c+w,w,c+w])ret(F,s,z0,52.4,-.55,.05,false,.7);
    // dark glass fins behind the points
    pl(F,-3.95+(ns?0:.0),3.95,51.8,58.0,-(hn-4.0),.34,9,{m:k.fin})};
  for(const t of[90,0,-90,180])face(t);top(CTA-CTX+.4,CTA+CTX-.4,CTB-CTY+.4,CTB+CTY-.4,52.3);
  // copper crown: four rings of upright leaves, each set inside the last
  {const R_=(t,h)=>h/Math.pow(Math.pow(Math.abs(Math.cos(t)),4.4)+Math.pow(Math.abs(Math.sin(t)),4.4),1/4.4),P=(t,h,z)=>[CTA+Math.cos(t)*R_(t,h),CTB+Math.sin(t)*R_(t,h),z];
    [[56.9,59.3,4.30,4.12,36],[58.6,60.8,3.62,3.44,32],[60.1,62.2,2.92,2.72,28],[61.5,63.4,2.20,1.98,20]].forEach(([z0,z1,h0,h1,n])=>{for(let i=0;i<n;i++){const a=i/n*6.28319,b=(i+1)/n*6.28319,m=(a+b)/2,o=1.055;qd(P(a,h0,z0),P(m,h0*o,z0-.22),P(m,h1*o,z1),P(a,h1,z1),k.cop,[.7,.7,1,1],[[0,0],[.5,0],[.5,1],[0,1]]);qd(P(m,h0*o,z0-.22),P(b,h0,z0),P(b,h1,z1),P(m,h1*o,z1),k.cop,[.7,.7,1,1],[[.5,0],[1,0],[1,1],[.5,1]]);const q=P(m,h1*.99,z1+.62);tri(P(a,h1,z1),P(m,h1*o,z1),q,k.cop,1,[[0,1],[.5,1],[.5,1.3]]);tri(P(m,h1*o,z1),P(b,h1,z1),q,k.cop,1,[[.5,1],[1,1],[.5,1.3]]);tri(P(b,h1,z1),P(a,h1,z1),q,k.cop,.7,[[0,.4],[1,.4],[.5,.8]])}for(let i=0;i<n;i++)tri([CTA,CTB,z1-.1],P(i/n*6.28319,h1,z1-.05),P((i+1)/n*6.28319,h1,z1-.05),k.cop,.6)});
    // and the hands on top: tall blades of glass and metal facing the four winds
    for(let j=0;j<8;j++){const t=j*45,F=fr(t,0,[CTA,CTB]),big=j%2===0;for(const[r0,r1,y]of big?[[.05,.42,68.6],[.42,.80,67.1],[.80,1.20,65.7],[1.20,1.62,64.5]]:[[.05,.45,66.9],[.45,.85,65.4],[.85,1.2,64.3]]){const w=.05,z=62.6,q=(d,z,s)=>F(s*w,z,d);for(const s of[-1,1]){const v=[q(r0,z,s),q(r1,z,s),q(r1,y-.55,s),q((r0+r1)/2,y,s),q(r0,y-.55,s)],U_=[[0,z],[1,z],[1,y],[.5,y],[0,y]];s>0?(qd(v[1],v[0],v[4],v[2],k.bronze,1,[U_[1],U_[0],U_[4],U_[2]]),tri(v[2],v[4],v[3],k.bronze,1,[U_[2],U_[4],U_[3]])):(qd(v[0],v[1],v[2],v[4],k.bronze,1,[U_[0],U_[1],U_[2],U_[4]]),tri(v[4],v[2],v[3],k.bronze,1,[U_[4],U_[2],U_[3]]))}qd(q(r1,z,-1),q(r1,z,1),q(r1,y-.55,1),q(r1,y-.55,-1),k.bronze,1,[[0,0],[.1,0],[.1,1],[0,1]])}}}
  // shoulders: a tall block and a lower one stepping down each side, with hands at the corners
  blk(CTA-CTX-4.6,CTA-CTX+.3,CTB-3.7,CTB+3.7,21.6,{skip:'e',p:.92,dp:.2,tp:.55});blk(CTA-CTX-8.9,CTA-CTX-4.4,CTB-3.2,CTB+3.0,18.7,{skip:'e',p:.92,dp:.2,tp:.55});blk(CTA+CTX-.3,CTA+CTX+3.0,CTB-3.7,CTB+3.7,21.6,{skip:'w',p:.92,dp:.2,tp:.55});
  for(const b of[CTB-2.9,CTB+2.9]){hands(CTA-CTX-.9,b,21.1,1.9,6.2);hands(CTA+CTX+1.6,b,21.1,1.6,5.2)}hands(CTA-CTX-6.6,CTB+2.4,18.3,1.35,4.0);
  // the south front: a lower block with a shoulder each side
  {const S_=-28.9;blk(CTA-5,CTA+5,S_+.02,-20.8,21.3,{skip:'s',z0:0,p:.92,dp:.2,tp:.55});const F=Fs,c=.51*5;for(const s of[-c,0,c])wall(F,s-.66,s+.66,19.8,21.0,-.3);for(const[a,b,n]of[[-5,-c-.66,3],[-c+.66,-.66,2],[.66,c-.66,2],[c+.66,5,3]])pl(F,a,b,19.8,21.3,0,.24,n,{tp:.6});blk(CTA-8.2,CTA-4.9,S_+1.2,-20.8,17.6,{skip:'e',p:.92,dp:.2});blk(CTA+4.9,CTA+8.2,S_+1.2,-20.8,17.6,{skip:'w',p:.92,dp:.2});for(const a of[CTA-4,CTA+4])for(const b of[-27.6,-22.2])hands(a,b,20.9,1.8,6.0)}

  // ----- steps, side walls and lanterns, north and south -----
  for(const F of[Fn,Fs]){const n=15,r=CHG/n;bx(F,-5.9,5.9,0,CHG,-.6,3.0,k.step,1,'b');for(let i=1;i<n;i++)bx(F,-5.9,5.9,0,CHG-i*r,3.0+(i-1)*.3,3.0+i*.3,k.step,1,'b');
    for(const e of[-1,1]){const a=e>0?5.9:-7.05,b=e>0?7.05:-5.9;bx(F,a,b,0,2.75,.2,6.3,k.stone,.95,'b');bx(F,a-.12,b+.12,2.75,2.95,.1,6.3,k.stone);const s=(a+b)/2,q=F(s,0,7.0).slice(0,2);bx(F,s-.72,s+.72,0,3.5,6.28,7.72,k.stone,.95,'b');bx(F,s-.55,s+.55,3.5,4.05,6.45,7.55,k.stone);for(let i=0;i<4;i++){const g=fr(i*90,.0,q);for(const[x,z1,d]of[[.34,5.0,.34],[.20,5.6,.40],[.07,6.1,.44]])qd(g(-x,4.05,d),g(x,4.05,d),g(x,z1,d*.8),g(-x,z1,d*.8),k.bronze,1,[[.02,0],[.98,0],[.98,1],[.02,1]])}light(...chW(...q),5.0,[1,.80,.48],1.1,0,.3);
      for(const z of[1.0,2.0])bx(F,s*.36-.02,s*.36+.02,CHG*.0+.0,.9,3.4,3.44,k.metal,1,'b');
      const g=e>0?7.05:-9.6;bx(F,g,g+2.55,0,1.15,.2,3.2,k.leaf,.8,'b');bx(F,e>0?9.6:-13.4,e>0?13.4:-9.6,0,.9,-1.2,.6,k.leaf,.8,'b')}
    // handrails
    for(const s of[-1.9,1.9]){for(let i=0;i<4;i++){const d=3.1+i*1.35,z=CHG*(7.2-d)/4.2;bx(F,s-.02,s+.02,Math.max(0,z-.05),z+.95,d-.02,d+.02,k.metal)}const A=[3.1,CHG*(7.2-3.1)/4.2+.95],B=[7.15,.97];for(const o of[-.025,.025])qd(F(s+o,A[1],A[0]),F(s+o,B[1],B[0]),F(s+o,B[1]+.05,B[0]),F(s+o,A[1]+.05,A[0]),k.metal);qd(F(s-.025,B[1]+.05,B[0]),F(s+.025,B[1]+.05,B[0]),F(s+.025,A[1]+.05,A[0]),F(s-.025,A[1]+.05,A[0]),k.metal)}}
  for(let i=0;i<9;i++){const t=128+i*13,q=pol_(t,20.1);if(Math.abs(t-180)<4)continue;lathe(q,[[.55,0],[.8,.35],[.72,.75],[.3,1.0],[.01,1.05]],9,k.leaf,{o:[.5,.8,1,1,1]})}

  // ----- the classrooms on the east, four stories -----
  const wing=(a0,a1,b0,b1,h)=>{for(const[t,at,hf]of[[90,[(a0+a1)/2,b1],(a1-a0)/2],[0,[a1,(b0+b1)/2],(b1-b0)/2],[-90,[(a0+a1)/2,b0],(a1-a0)/2],[180,[a0,(b0+b1)/2],(b1-b0)/2]]){const F=fr(t,0,at),e=1.5,L=hf-e,n=Math.round(L*2/2.35),w=L*2/n;for(const s of[-hf,hf-e]){pl(F,s,s+e,0,h+1.4,.12,.2,2,{tp:.6,o:[.75,1]})}
      for(let i=0;i<n;i++){const c=-L+(i+.5)*w,g=.52,p=w/2-g;pl(F,c-w/2,c-g,0,h,0,.20,1,{tp:.5,o:[.75,1]});pl(F,c+g,c+w/2,0,h,0,.20,1,{tp:.5,o:[.75,1]});ret(F,c-g,0,h,-.28,0,true);ret(F,c+g,0,h,-.28,0,false);const W=(z0,z1,m=k.stone)=>wall(F,c-g,c+g,z0,z1,m===k.pane?-.28:-.12,m,.85);W(0,2.1);W(2.1,7.9,k.pane);W(7.9,9.1);lancet(F,c,g,9.1,11.3,11.9,-.28,k.pane,0);spand(F,c,g,11.3,11.9,12.2,-.12);W(12.2,h);wall(F,c-g,c+g,4.75,5.2,-.24,k.metal)}bx(F,-hf-.1,hf+.1,0,.75,-.2,.3,k.gran,.75,'b')}top(a0+.2,a1-.2,b0+.2,b1-.2,h-.6);for(const a of[a0+.75,a1-.75])for(const b of[b0+.75,b1-.75])hands(a,b,h+1.0,1.5,4.4);for(let i=1;i<6;i++)hands(a0+.4,lerp(b0,b1,i/6),h-.1,.7,2.1);for(const a of[a0+4.9,a0+9.1])for(const b of[b0+.4,b1-.4])hands(a,b,h-.1,.7,2.1)};
  wing(43.9,57.9,-25.5,24.4,14.4);
  // the glass hall between them, and the low 1965 building behind
  for(const[t,b]of[[90,8.3],[-90,-9]]){const F=fr(t,0,[38.3,b]);wall(F,-5.7,5.7,0,9.4,0,k.pane,.8);for(let i=0;i<=7;i++){const s=-5.6+i*1.6;bx(F,s-.05,s+.05,0,9.4,0,.14,k.metal,1,'tb')}for(const z of[3.3,6.4])bx(F,-5.7,5.7,z-.05,z+.05,0,.12,k.metal);bx(F,-5.7,5.7,9.4,10.1,-.3,.25,k.stone)}top(32.7,43.9,-9,8.3,9.8);
  {const a0=57.9,a1=90.5,b0=-26,b1=26;for(const[t,at,h]of[[90,[(a0+a1)/2,b1],(a1-a0)/2],[0,[a1,0],26],[-90,[(a0+a1)/2,b0],(a1-a0)/2]]){const F=fr(t,0,at);bx(F,-h,h,0,8.6,-.4,0,k.conc,.95,'b');bx(F,-h-.1,h+.1,8.6,9.0,-.4,.12,k.stone)}top(a0,a1,b0,b1,8.7)}

  const m=K.mesh(mat({...CHURCHM,side:THREE.DoubleSide}));m.castShadow=m.receiveShadow=true;scene.add(m);
  // ----- for the height map, the reflections and the night -----
  const N_='Boston Avenue Church',col=[158,142,116],R2=(a0,a1,b0,b1)=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(q=>chW(...q)),mk=(r,h)=>mark(r,h,N_,col);
  mk(R2(43.9,57.9,-25.5,24.4),15,N_);mk(R2(57.9,90.5,-26,26),9);mk(R2(32.7,43.9,-9,8.3),10);mk(Array.from({length:40},(_,i)=>{const q=pol_(i*9,18.6);return chW(Math.min(q[0],16.4),q[1])}),16);mk(R2(-1.6,16.4,-20.8,20.8),15);mk(R2(16.3,32.7,-20.9,19),15.6);mk(R2(CTA-8.2,CTA+8.2,-28.9,-20.8),20);mk(R2(CTA-CTX-8.9,CTA+CTX+3,CTB-3.7,CTB+3.7),20);mk(R2(CTA-CTX,CTA+CTX,CTB-CTY,CTB+CTY),66);
  for(const[a,b]of[[-24,0],[-17,17],[-17,-17],[2,27],[10,31],[40,31],[50,31],[24,-37]])flood(...chW(a,b),[1,.80,.54],15,.7);light(...chW(CTA,CTB),66.5,[1,.88,.62],5.5,3.4,.3);
  for(const[a,b,s]of[[3.5,27.5,.72],[-7.5,25.0,.78],[-16.8,18.2,.75]])treeList.push([...chW(a,b),s,a,.4])}
// every frame: which side of the doors you are on
function churchStep(){const p=camera.position,[a,b]=chL(p.x,-p.z);ch.near=Math.hypot(a-8,b);ch.inside=mode==='street'&&eye.in==='church';if(!churchG)return;churchG.visible=ROOMS.church.ok&&ch.inside;if(ch.inside)churchRoomStep(a,p.y,b)}
// in the church the two best rooms aren't in sight from the door, so signs lead to them
function churchSigns(){const C=(a,b,z=CHG)=>[...chW(a,b),z],T=[C(20.9,15.4),C(8,15.4),C(.3,15.1)];
  for(const[t,q,when,pts,look_]of[['Sanctuary',C(21.1,15.4,5.35),()=>eye.x>chW(20.9,0)[0],[C(22.6,15.4),...T,C(.2,12.9),C(-2.4,12.75),C(-7.4,12.7,2.5),C(-4.2,9.9,2.3)],[7,0]],['Sanctuary',C(.3,13.7,5.35),()=>eye.x<chW(20.9,0)[0]&&eye.z<4.5&&chWall(...chL(eye.x,eye.y))<0,[C(.3,15.1),C(.2,12.9),C(-2.4,12.75),C(-7.4,12.7,2.5),C(-4.2,9.9,2.3)],[7,0]],['Balcony',C(11.6,18.1,4.9),()=>eye.x<chW(20.9,0)[0]&&eye.z<4.5&&chWall(...chL(eye.x,eye.y))<0,[C(13.4,15.8),C(13.3,18.1),C(5.0,18.1,CUPZ),C(.3,16,CUPZ),C(.2,13,6.4)],[4,-2]]]){const b=document.createElement('button');b.className='lab sign';b.textContent=t;b.setAttribute('aria-label',t+', Boston Avenue Church');b.onclick=()=>{seq=null;user();hint('');const l=chW(...look_);follow(0,pts.map(p=>[...p]),()=>{eg.a=near2(eg.a,Math.atan2(l[0]-eg.x,l[1]-eg.y));eg.p=.12})};$('labs').append(b);labs.push({b,sg:'ex',v:'church',when,x:q[0],y:q[1],z:q[2],w:0})}}

// ---------- what it hands the city ----------  see src/cards.js for what each line means
card('church',{
 rooms:{church:{up:()=>[()=>churchInside(scene)],what:()=>[churchG]}},
 door:()=>({n:'Boston Avenue Church',k:'cfoyer',p:chW(CTA,35.4),a:0,far:chW(CTA,37.6),way:[[...chW(CTA,34.6),0],[...chW(CTA,30),CHG],[...chW(CTA,27.4),CHG],[...chW(CTA,24.6),CHG]],tag:[...chW(CTA,27.6),5.7],ex:[...chW(CTA,26.7),5.0]}),
 dir:{s:'Methodist church, 1301 South Boston Avenue',x:'The main doors are at the top of the steps on 13th Street, under the tower. The middle one is open.',at:'Main doors, 13th Street',inn:'The foyer, under the tower. The long hall is straight ahead. For the sanctuary, take the first door on the right.',out:'Outside the main doors, on 13th Street.'},
 face:()=>[Math.PI,.12],spots:CHSPOTS,flat:()=>[padBox(chL,-19,62,-30,33),chW(24.5,38),14,34],signs:churchSigns,
 instead:{'Boston Avenue United Methodist Church':()=>{}},   // churchOut draws it
 stand:(x,y)=>{const f=chFoot(x,y,eg.z);if(f!==undefined)return f!==null&&[f,chIn(x,y)&&'church']},foot:chFoot,
 zone:()=>{const[a,b]=chL(eye.x,eye.y);return b>19.3?'Foyer':a>20.9?'Long hall':chWall(a,b)>-.1?eye.z>4.5?'Balcony':'Sanctuary':'Lobby'},
 step:churchStep,ride:()=>[churchG],closed:()=>ch.inside&&[churchG],
 afoot:{'Boston Avenue Church':()=>[...chW(7,99),0,...chW(22,20),W/Hh<.8?.40:.50]},});
