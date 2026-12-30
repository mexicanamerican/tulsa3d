// ---------- the Mayo Hotel, 115 West 5th ----------
// Finished in 1925. Outline from the city map and the 2017 laser scan, details from photographs of both street fronts and the lobby.
// Positions in here: a runs east along 5th Street, b runs north into the building, z up, in metres from the middle of the front doors.
// The two-story lobby sits under the light court in the middle of the block. You come in at street level, go up four steps to a hall, then on to the lobby.
const MYU=[Math.cos(GRID),Math.sin(GRID)],MYV=[-Math.sin(GRID),Math.cos(GRID)],MY0=[-146.23,-183.35],myW=(a,b)=>[MY0[0]+a*MYU[0]+b*MYV[0],MY0[1]+a*MYU[1]+b*MYV[1]],myL=(x,y)=>{x-=MY0[0];y-=MY0[1];return[x*MYU[0]+y*MYU[1],x*MYV[0]+y*MYV[1]]};
const MYF=.62,MYZ=MYF+4.2,MYC=MYF+9.0,MYB=[15.5,21.1,26.7,32.3,37.9],MYP=5.1,MYA=8.9,MYLD=MYF+2.24;   // main floor, mezzanine, ceiling, rows of piers, how far out they stand, the side walls, the landing on the stair
const MYE=-GRID;                                            // the way you face coming in
const mayo={inside:false,near:1e9};

// ---------- where feet can be ----------  a level, null for a wall, undefined for outdoors
const myStep=a=>3.55-.42*(1-(a/4.4)**2);                   // the front edge of the first step, which bows toward the doors
const MYFUR=[[3.62,18.3,.55,1.75],[3.62,23.9,.55,1.75],[3.62,29.5,.55,1.75],[3.62,35.0,.55,1.55],[2.25,16.95,.5,.5],[2.25,19.7,.5,.5],[2.3,22.5,.5,.5],[2.3,25.3,.5,.5],[2.3,28.1,.5,.5],[2.3,30.9,.5,.5],[2.3,33.7,.5,.5],[8.2,12.9,.6,1.5]];   // sofas and armchairs: middle, half depth, half length. The other side mirrors it
const MYCOL=[[2.9,5.35],[2.9,9.7]];
function mayoFoot(x,y,z=0){const[a,b]=myL(x,y),A=Math.abs(a);if(b<-7||b>47.4||A>9.4)return;
  if(b<-.2)return A<1.7?0:A<4.9&&b>-3.4?null:undefined;       // under the canopy, between the columns
  if(b<.75)return a>-1&&a<-.1?0:null;                       // the west door stands open
  if(b<5&&z<MYF+1){const s=b-myStep(a);if(s<0)return A<3.5?.02:null;if(s<1.28)return A<4.1&&Math.abs(a-1.3)>.2?.02+(MYF-.02)*Math.min(1,s/1.28):null}
  const up=z>MYF+2.9;
  // the stair: up the middle to the landing, then left or right along the wall
  if(A<1.42&&b>38.35&&b<42.1&&!up)return MYF+(MYLD-MYF)*clamp((b-38.4)/3.64,0,1);
  if(b>=42.1&&b<43.55&&A<5.35&&z>MYF+1.4)return A<1.55?MYLD:MYLD+(MYZ-MYLD)*clamp((A-1.6)/3.6,0,1);
  if(up)return b>16&&(A>5.6&&A<8.5&&b<47.1||b>44.05&&b<47.1)&&!(A>5&&A<5.7)?MYZ:null;
  if(b<10.2){if(A>7)return null;for(const[p,q]of MYCOL)if(Math.max(Math.abs(A-p),Math.abs(b-q))<.72)return null;return MYF}
  if(A>8.45||b>43.3)return null;
  if(b>41.6&&A<5.5||b>38&&A>=1.42&&A<1.8||b<16.1&&b>14.9&&A>7.9)return null;
  if(A>4.4&&A<5.75&&MYB.some(q=>Math.abs(b-q)<.8))return null;
  for(const[p,q,e,f]of MYFUR)if(Math.abs(A-p)<e+.22&&Math.abs(b-q)<f+.22)return null;
  return MYF}
const MYSPOT=(a,b,z,la,lb,p)=>{const w=myW(a,b),l=myW(la,lb);return{x:w[0],y:w[1],z,a:Math.atan2(l[0]-w[0],l[1]-w[1]),p,in:'mayo'}};
const MYSPOTS={mhall:()=>MYSPOT(-.5,2.3,.02,-.2,30,.16),mlobby:()=>MYSPOT(0,16.9,MYF,0,40,.14),mceil:()=>MYSPOT(0,21.4,MYF,.4,30,.72),mstair:()=>MYSPOT(0,31.6,MYF,0,44,.15),mland:()=>MYSPOT(0,42.75,MYLD,0,10,.06),mmezz:()=>MYSPOT(-2.7,44.3,MYZ,1.5,14,-.06)};

// ---------- what the outside is made of ----------
const MO={stone:0,gran:1,iron:2,arch:3,shop:4,navy:5,frieze:6,dent:7,bal:8,flute:9,cream:10,small:11,crown:12,panel:13,bronze:14,lamp:15,leaf:16,roof:17,glass:18,warm:19,tub:20,dark:21,soil:22};
const MHOLE=`{vec2 q=vW.xz-vec2(${MY0[0]},${-MY0[1]});float a=dot(q,vec2(${MYU[0]},${-MYU[1]})),b=dot(q,vec2(${MYV[0]},${-MYV[1]}));if(abs(b)<.08&&abs(a)<1.5&&vW.y<3.7||b>.3&&b<48.3&&abs(a)<9.&&vW.y<10.6)discard;}`;   // the doorway, and the walls of the light court where they would cut through the lobby;
const MAYOM={vd:'attribute vec2 aB;attribute vec2 aU;varying vec2 vB;varying vec2 vU;',vm:'vB=aB;vU=aU;',fd:`varying vec2 vB;varying vec2 vU;
float mR(float x,float w){return 1.-smoothstep(w*.4,w,abs(x));}
// smooth cut stone in courses, with thin joints
vec3 mStone(vec2 q,float h,float l){float r=floor(q.y/h),x=q.x/l+mod(r,2.)*.5;vec2 f=vec2((.5-abs(fract(x)-.5))*l,(.5-abs(fract(q.y/h)-.5))*h);float w=max(fwidth(q.x),fwidth(q.y)),j=(1.-smoothstep(.004,.014+w,min(f.x,f.y)))*(1.-smoothstep(.03,.2,w));float k=h1(vec2(floor(x),r)+3.);vec3 c=mix(vec3(.470,.432,.368),vec3(.590,.552,.482),k*.7+.3*vn(q*2.3));return c*(1.-.30*j)*(.93+.13*vn(q*vec2(3.,.5)));}
// someone's window: the sky in it by day, and at night the lamp may be on
vec3 pane(vec2 id,vec3 R,float F,float on,float P){float r=h1(id);return cityR(vW+N_*2.,R)*F*(.75+.5*h1(id+7.))+vec3(.016,.017,.019)*uDay+step(1.-on,r)*uN*P*vec3(1.,.74,.43)*(.38+.5*h1(id+2.));}
`.replace(/N_/g,'normalize(vN)'),color:`
 float K=floor(vB.x+.5);vec3 c=vec3(.5),T=vec3(N.z,0.,-N.x),R=reflect(-V,N);float F=.05+.95*pow(1.-max(dot(V,N),0.),5.),wash=1.,P=pw(vW.xz);AOv=vB.y;float fx=fwidth(vU.x)+fwidth(vU.y);vec2 u=vU;
 if(K<.5){c=mStone(u,.62,1.24);}
 else if(K<1.5){c=mix(vec3(.17,.17,.175),vec3(.34,.335,.335),vn(u*37.)*.7+.3*vn(u*9.));}
 else if(K<2.5){c=vec3(.016,.016,.018);wash=.3;}
 else if(K<3.5){ // tall round-topped windows: a fan at the top, a grid below. u: metres from the middle and from where the arch starts
  float r=length(u),w=.028+fx*.6,m=0.;if(u.y>0.){m=max(mR(r-.52,w),mR(sin(atan(u.x,u.y)*3.)*r/3.,w)*step(.12,r));}else{m=max(mR(abs(abs(u.x)-.33),w),mR((fract(u.y/.62)-.5)*.62,w));}m=max(m,smoothstep(.86,.90,u.y>0.?r:abs(u.x)));float rail=step(u.y,-1.18)*(.45+.55*step(.5,abs(sin(u.x*22.)*cos(u.y*18.))));
  c=mix(vec3(.02),vec3(.035,.034,.033),m);vec3 g=cityR(vW+N*2.,R)*F+vec3(.014)*uDay+uN*P*vec3(1.,.64,.32)*(.26+.16*vn(vW.xz*.6));glow+=g*(1.-m)*(1.-rail*.85);wash=.12;}
 else if(K<4.5){float m=max(mR(abs(u.x)-.98,.05),mR(u.y-2.35,.05));vec3 g=cityR(vW+N*2.,R)*F+vec3(.02,.018,.015)*uDay+uN*P*vec3(1.,.62,.30)*(.12+.26*smoothstep(3.,.8,u.y))*(.7+.5*vn(vec2(u.x*2.+vW.x*.3,u.y*1.5)));c=vec3(.03);glow+=g*(1.-m);wash=.1;}
 else if(K<5.5){c=vec3(.022,.028,.062)*(.8+.4*vn(u*3.));wash=.7;}
 else if(K<6.5){float x=(fract(u.x/1.1+.5)-.5)*1.1,r=length(vec2(x,u.y-.35)),f=1.-smoothstep(.04,.25,fx);float h=mR(r-.22,.05)+mR(r-.10,.05)*.7+mR(abs(abs(x)-.42)-.03,.02)*step(abs(u.y-.35),.24);c=mStone(u,2.,3.);c*=mix(.93,.72+.42*clamp(h,0.,1.),f);}
 else if(K<7.5){float x=abs(fract(u.x/.17)-.5),f=1.-smoothstep(.03,.12,fx);c=mStone(u,2.,3.)*mix(.78,mix(.40,1.,smoothstep(.34,.28,x)),f);}
 else if(K<8.5){float x=(fract(u.x/.24)-.5)*.24,y=u.y,b=.045+.04*sin(clamp(y/.62,0.,1.)*3.14),f=1.-smoothstep(.05,.2,fx),g=smoothstep(b,b+.02,abs(x))*step(.10,y)*step(y,.66);c=mStone(u+3.,2.,3.)*mix(1.-.42*step(.10,y)*step(y,.66),1.-.86*g,f);}
 else if(K<9.5){float a=u.x*6.28318,f=1.-smoothstep(.10,.45,fwidth(u.x));NN=normalize(N+T*sin(a)*.55*f);c=mStone(vec2(floor(u.x/10.)*.4,u.y),1.35,9.)*(1.-.34*f*smoothstep(.55,1.,cos(a)));}
 else if(K<10.5){ // the pale floor above the columns: one sash window to a bay. u.x counts bays
  float x=(fract(u.x)-.5)*3.65,y=u.y,m=smoothstep(.60+fx,.60,abs(x))*smoothstep(1.02,1.02+fx,y)*smoothstep(2.86+fx,2.86,y);c=mStone(vec2(u.x*3.65,y),.72,1.22);c*=1.-.35*mR(abs(x)-.64,.05)*step(.98,y)*step(y,2.95)-.25*mR(y-.96,.05)*step(abs(x),.8);
  float fr=max(max(mR(abs(x)-.55,.05),mR(y-1.94,.05)),max(mR(y-1.06,.05),mR(y-2.82,.05)));vec3 g=pane(vec2(floor(u.x),floor(N.x*3.)+90.),R,F,.35,P);c=mix(c,mix(vec3(.02),vec3(.50,.47,.40),fr),m);glow+=g*m*(1.-fr);wash=1.-m*.9;AOv*=1.-.3*m*smoothstep(2.4,2.86,y);}
 else if(K<11.5){ // the last brick floor: small windows close together
  float x=(fract(u.x*2.)-.5)*1.825,y=u.y,m=smoothstep(.46+fx,.46,abs(x))*smoothstep(.85,.85+fx,y)*smoothstep(2.35+fx,2.35,y);vec2 q=vec2(u.x*3.65,y);float r=floor(y/.076),j=1.-smoothstep(.06,.2,fx/.076);c=mix(vec3(.105,.052,.038),vec3(.180,.088,.064),h1(vec2(floor(q.x/.22+mod(r,2.)*.5),r))*j+.5*(1.-j))*(.9+.2*vn(q*.7));
  float fr=max(mR(abs(x)-.42,.05),mR(y-1.6,.05));vec3 g=pane(vec2(floor(u.x*2.),floor(N.x*3.)+60.),R,F,.30,P);c=mix(c,mix(vec3(.02),vec3(.50,.47,.40),fr),m);c=mix(c,vec3(.55,.51,.44),mR(y-.78,.08)*step(abs(x),.6));glow+=g*m*(1.-fr);wash=1.-m*.9;}
 else if(K<12.5){ // two pale floors at the top: a square window below, a round-topped one above
  float x=(fract(u.x)-.5)*3.65,y=u.y,a1=smoothstep(.62+fx,.62,abs(x))*smoothstep(.75,.75+fx,y)*smoothstep(2.5+fx,2.5,y),rr=length(vec2(x,max(y-5.35,0.))),a2=smoothstep(.74+fx,.74,rr)*smoothstep(3.75,3.75+fx,y),m=max(a1,a2),y2=y<3.?y-1.62:y-4.75;
  c=mStone(vec2(u.x*3.65,y),.80,1.22);c*=1.-.30*mR(rr-.98,.07)*step(3.6,y)-.35*mR(abs(x)-1.12,.05)*step(.3,y)*step(y,6.6)-.25*mR(y-3.05,.10)*step(abs(x),1.1);
  float fr=max(max(mR(abs(x)-.03,.04),mR(y2,.05)),max(mR(abs(x)-.57,.05)*step(y,3.),mR(rr-.70,.05)*step(3.,y)));vec3 g=pane(vec2(floor(u.x),floor(N.x*3.)+step(3.,y)*20.),R,F,.42,P);c=mix(c,mix(vec3(.02),vec3(.50,.47,.40),fr),m);glow+=g*m*(1.-fr);wash=1.-m*.9;}
 else if(K<13.5){float ax=abs(u.x),h=mR(length(vec2(ax-.34,u.y))-.20,.05)+mR(length(vec2(ax-.34,u.y))-.08,.05)+mR(length(vec2(ax,u.y*.8))-.12,.06)+mR(max(ax-.86,abs(u.y)-.30),.05);c=mStone(u,2.,4.)*(.66+.5*clamp(h,0.,1.));}
 else if(K<14.5){ // the front doors: rose bronze with a tall pane in each. u: metres from the middle of the leaf, and up
  float gl=step(abs(u.x),.27)*step(.62,u.y)*step(u.y,2.18),fr=step(abs(u.x),.31)*step(.58,u.y)*step(u.y,2.22);c=mix(vec3(.47,.225,.150)*(.9+.2*vn(u*vec2(30.,2.))),vec3(.10,.05,.03),fr*(1.-gl));vec3 g=cityR(vW+N*2.,R)*F+vec3(1.,.72,.40)*(.10*uDay+.42*uN*P);c=mix(c,vec3(.02),gl);glow+=g*gl;if(gl<.5)glow+=cityR(vW+N*2.,R)*vec3(.62,.32,.22)*.16;}
 else if(K<15.5){c=vec3(.42,.36,.26);glow+=vec3(1.,.80,.50)*(.10*uDay+uN*P*(1.15+.6*u.y));wash=0.;}
 else if(K<16.5){float l=vn(u*31.)*.55+vn(u*9.)*.45;c=mix(vec3(.014,.034,.010),vec3(.085,.150,.040),l);NN=normalize(N+(vec3(vn(u*29.),vn(u*31.+4.),vn(u*27.+9.))-.5)*1.3);AOv*=.5+.6*l;wash=.4;}
 else if(K<17.5){c=vec3(.20,.19,.175)*(.8+.35*vn(vW.xz*.5));wash=.2;}
 else if(K<18.5){float m=max(mR((fract(u.x/.55)-.5)*.55,.035),mR((fract(u.y/1.0)-.5),.035));c=vec3(.02);glow+=(1.-m)*(vec3(1.,.80,.52)*uN*P*.30+(uZen*.6+uHor*.5)*uDay*.34);wash=.1;}
 else if(K<19.5){c=mStone(u,.62,1.24);glow+=c*vec3(1.,.74,.44)*uN*P*.75;}
 else if(K<20.5){c=vec3(.028,.027,.030);}
 else if(K<21.5){c=vec3(.020,.018,.017);glow+=cityR(vW+N*2.,R)*F*.5;wash=.2;}
 else{float q=h1(floor(vW.xz*14.));c=q>.72?mix(vec3(.75,.55,.10),vec3(.62,.60,.55),step(.86,q)):vec3(.05,.08,.03);wash=.4;}
 diffuseColor.rgb=c;glow+=c*street(vW.xz)*exp(-vW.y/7.)*.5+c*smoothstep(.2,.9,-N.y)*(uHor*.12+uZen*.08+uSunC*max(uSun.y,0.)*.13)*uDay;
 // the lights: warm lamps at the foot of the columns, and a gold wash on the crown
 if(uN>.01&&K<13.6){float z=vW.y,ns=.62+.38*abs(dot(N,vec3(.7,0.,.714))),f=.40*exp(-max(z-1.2,0.)/6.)*step(z,12.9)*ns*(.66+.34*sin(dot(vW.xz,vec2(1.32,.6))))+.06*step(12.9,z)*step(z,17.2);f=max(f,step(57.,z)*.66*exp(-max(z-57.4,0.)/8.)*smoothstep(57.,57.9,z)*ns);glow+=c*vec3(1.,.74,.40)*f*wash*uN*P*1.05*(1.-.5*max(N.y,0.));}`};

// ---------- putting it together ----------
let mayoDoor=null,mayoG=null;
// the red neon on the lift house
function mayoTop(scene,S){seat(60965486);const o=S(10,0x2c2b2a);for(const s of[-4.6,-1.6,1.6,4.6])prism([rect(...myW(10.7+s,13.4),.22,.22,GRID)],70,81.4,o);for(const z of[77.4,79.4,81.2])prism([rect(...myW(10.7,13.3),9.8,.14,GRID)],z,z+.14,o);sign(scene,'MAYO',...myW(10.7,12.85),79.3,11.6,4.0,GRID,[1,.10,.06],2.6);LIFT=null}
function mayoFront(scene){const K=bdKit(myW,MYU,MYV),{qd,fr,bx,lathe,G}=K,k=MO,H=heroTop[60965486][0].H;
  const wall=(F,s0,s1,z0,z1,d,m=k.stone,o=1)=>qd(F(s0,z0,d),F(s1,z0,d),F(s1,z1,d),F(s0,z1,d),m,o,[[s0,z0],[s1,z0],[s1,z1],[s0,z1]]);
  // a wall with a round-topped hole in it, and the sides of the hole
  const holed=(F,s0,s1,z0,z1,d,c,w,zb,zs,back,m=k.stone)=>{const N=14;wall(F,s0,c-w,z0,z1,d,m);wall(F,c+w,s1,z0,z1,d,m);if(zb>z0)wall(F,c-w,c+w,z0,zb,d,m);const P=i=>{const t=Math.PI*(1-i/N);return[c+Math.cos(t)*w,zs+Math.sin(t)*w]};
    for(let i=0;i<N;i++){const p=P(i),q=P(i+1);qd(F(...p,d),F(...q,d),F(q[0],z1,d),F(p[0],z1,d),m,1,[p,q,[q[0],z1],[p[0],z1]]);qd(F(...p,back),F(...q,back),F(...q,d),F(...p,d),m,.55,[[0,0],[.2,0],[.2,.3],[0,.3]]);
      const g=t=>{const r=t*w;return i=>{const e=Math.PI*(1-i/N);return[c+Math.cos(e)*r,zs+Math.sin(e)*r]}},A=g(1.10),B=g(1.24);qd(F(...A(i),d+.05),F(...A(i+1),d+.05),F(...B(i+1),d+.05),F(...B(i),d+.05),k.stone,1,[[0,0],[.2,0],[.2,.14],[0,.14]]);qd(F(...B(i),d+.05),F(...B(i+1),d+.05),F(...B(i+1),d),F(...B(i),d),k.stone,.9)}
    qd(F(c-w,zb,back),F(c-w,zb,d),F(c-w,zs,d),F(c-w,zs,back),m,.5);qd(F(c+w,zb,d),F(c+w,zb,back),F(c+w,zs,back),F(c+w,zs,d),m,.5);qd(F(c-w,zb,d),F(c+w,zb,d),F(c+w,zb,back),F(c-w,zb,back),m,.8)};
  const arched=(F,c,w,zb,zs,d,m)=>{qd(F(c-w,zb,d),F(c+w,zb,d),F(c+w,zs,d),F(c-w,zs,d),m,1,[[-w,zb-zs],[w,zb-zs],[w,0],[-w,0]]);for(let i=0;i<7;i++){const P=i=>{const t=Math.PI*(1-i/7);return[Math.cos(t)*w,Math.sin(t)*w]},p=P(i),q=P(i+1);qd(F(c,zs,d),F(c+q[0],zs+q[1],d),F(c+p[0],zs+p[1],d),F(c,zs,d),m,1,[[0,0],q,p,[0,0]])}};
  const D1=1.60,ZA=9.72;                                    // how far the band over the columns stands out, and where it starts
  const column=(F,s,d,half)=>{const c=F(s,0,d).slice(0,2),fl=20/(2*Math.PI);bx(F,s-.70,s+.70,0,1.32,d-.70,d+.70,k.gran,[.55,.55,1,1],'b');bx(F,s-.66,s+.66,1.32,1.48,d-.66,d+.66,k.stone,.9,'b');lathe(c,[[.66,1.48],[.68,1.56],[.63,1.66],[.58,1.70],[.60,1.78],[.55,1.86]],24,k.stone,{o:.9});
    lathe(c,[[.545,1.86],[.545,4.2],[.525,6.6],[.475,9.0]],28,k.flute,{uu:fl/.545,vv:[1.86,4.2,6.6,9.0],o:[.85,1,1,.9]});lathe(c,[[.475,9.0],[.53,9.03],[.53,9.10],[.485,9.13],[.485,9.30],[.56,9.36],[.68,9.50]],24,k.stone,{o:.9});bx(F,s-.70,s+.70,9.50,ZA,d-.70,d+.70,k.stone,.95)};
  // everything over the columns, out at d1, from s0 to s1: beam, frieze, brackets, cornice and railing
  const over=(F,s0,s1,d1,{e0=0,e1=0}={})=>{const A=s0-e0*d1,B=s1+e1*d1,b=(z0,z1,p,m=k.stone,o=1)=>bx(F,A-e0*p,B+e1*p,z0,z1,-.2,d1+p,m,o);b(ZA,10.05,0);b(10.05,10.42,.05);b(10.42,10.50,.13);
    b(10.50,11.18,0,k.frieze);qd(F(A,10.5,d1+.005),F(B,10.5,d1+.005),F(B,11.18,d1+.005),F(A,11.18,d1+.005),k.frieze,1,[[A,0],[B,0],[B,.68],[A,.68]]);b(11.18,11.26,.12);b(11.26,11.42,.22,k.dent,.85);b(11.42,11.50,.32);
    const n=Math.round((B-A)/.62);for(let i=0;i<=n;i++){const s=lerp(A+.1,B-.1,i/n);bx(F,s-.10,s+.10,11.50,11.72,d1+.1,d1+.68,k.stone,.72)}b(11.50,11.72,.14,k.stone,.55);b(11.72,11.86,.78);b(11.86,11.98,.90);b(11.98,12.02,.70,k.stone,.9)};
  const rail=(F,s0,s1,d,z=12.02)=>{const L=s1-s0,n=Math.max(1,Math.round(L/3.4));qd(F(s0,z,d),F(s1,z,d),F(s1,z+.78,d),F(s0,z+.78,d),k.bal,1,[[s0,0],[s1,0],[s1,.78],[s0,.78]]);qd(F(s1,z,d-.22),F(s0,z,d-.22),F(s0,z+.78,d-.22),F(s1,z+.78,d-.22),k.bal,.8,[[s1,0],[s0,0],[s0,.78],[s1,.78]]);bx(F,s0,s1,z+.76,z+.92,d-.28,d+.06,k.stone);for(let i=0;i<=n;i++){const s=lerp(s0,s1,i/n);bx(F,s-.26,s+.26,z,z+.98,d-.30,d+.08,k.stone,.95,'b')}};
  const awning=(F,c,w)=>{const z=4.42,z1=3.62,d=.30,d1=1.28;qd(F(c-w,z1,d1),F(c+w,z1,d1),F(c+w,z,d),F(c-w,z,d),k.navy);wall(F,c-w,c+w,z1-.34,z1,d1,k.navy,.9);for(const e of[-1,1]){const q=[F(c+e*w,z1-.34,d),F(c+e*w,z1-.34,d1),F(c+e*w,z1,d1),F(c+e*w,z,d)];e<0?qd(...q,k.navy,.8):qd(q[1],q[0],q[3],q[2],k.navy,.8)}qd(F(c-w,z1-.34,d),F(c+w,z1-.34,d),F(c+w,z1-.34,d1),F(c-w,z1-.34,d1),k.navy,.4)};
  // one bay between two columns
  const bay=(F,s0,s1,shop)=>{const c=(s0+s1)/2,w=.92,d=.28;holed(F,s0,s1,4.5,ZA,d,c,w,6.05,7.85,.04);arched(F,c,w,6.05,7.85,.05,k.arch);wall(F,c-1.0,c+1.0,4.92,5.66,d+.02,k.panel);qd(F(c-1,4.92,d+.03),F(c+1,4.92,d+.03),F(c+1,5.66,d+.03),F(c-1,5.66,d+.03),k.panel,1,[[-1,-.37],[1,-.37],[1,.37],[-1,.37]]);bx(F,c-1.08,c+1.08,5.88,6.05,d,d+.16,k.stone);bx(F,c-.9,c+.9,6.05,6.72,d+.02,d+.05,k.iron,1,'b');
    const g=1.12;wall(F,s0,c-g,0,4.5,d);wall(F,c+g,s1,0,4.5,d);wall(F,c-g,c+g,3.9,4.5,d);bx(F,c-g,c+g,0,.62,-.1,d-.05,k.gran,.7,'b');qd(F(c-g,.62,.05),F(c+g,.62,.05),F(c+g,3.9,.05),F(c-g,3.9,.05),k.shop,1,[[-g,0],[g,0],[g,3.28],[-g,3.28]]);
    qd(F(c-g,.62,.05),F(c-g,.62,d),F(c-g,3.9,d),F(c-g,3.9,.05),k.stone,.6);qd(F(c+g,.62,d),F(c+g,.62,.05),F(c+g,3.9,.05),F(c+g,3.9,d),k.stone,.6);if(shop)awning(F,c,1.18)};
  const corner=(F,s0,s1)=>{bx(F,s0,s1,1.35,9.3,0,D1-.28,k.stone,1,'b');bx(F,s0-.05,s1+.05,0,1.35,0,D1-.2,k.gran,.8,'b');bx(F,s0-.06,s1+.06,9.3,ZA,0,D1-.1,k.stone)};
  // ----- the 5th Street front: five bays, the entrance, five bays -----
  const S=fr(-90,0,[0,0]),Wd=fr(180,0,[-21.9,24.4]),E=fr(0,0,[21.9,14.35]),E0=4.72,HS=21.9,p5=(HS-.55-E0)/5;
  for(const e of[-1,1])for(let i=0;i<5;i++){const a=E0+i*p5,b=a+p5;bay(S,e>0?a:-b,e>0?b:-a,true);if(i)column(S,e*a,D1-.66)}
  for(const e of[-1,1])corner(S,e>0?HS-.62:-HS-D1+.28,e>0?HS+.02:-HS+.62);
  over(S,-HS,-E0,D1,{e0:1});over(S,E0,HS,D1);rail(S,-HS-D1-.3,-E0,D1+.32);rail(S,E0,HS,D1+.32);
  // the entrance stands further out, on pairs of columns
  const D2=2.82;over(S,-E0,E0,D2);for(const e of[-1,1]){const F=fr(e>0?0:180,0,[e*E0,0]);for(const[z0,z1,p,m]of[[ZA,10.42,0,k.stone],[10.42,11.18,0,k.stone],[11.18,11.5,.22,k.dent],[11.5,11.98,.75,k.stone]])bx(F,e>0?-D2:D1,e>0?-D1:D2,z0,z1,-.4,p,m)}
  rail(S,-E0-.5,E0+.5,D2+.32);for(const e of[-1,1]){column(S,e*2.62,D2-.70);column(S,e*4.04,D2-.70);column(S,e*4.04,D1-.62);bx(S,e*3.33-1.42,e*3.33+1.42,0,1.33,.2,D2+.02,k.gran,.7,'b')}
  {const d=.34,w=1.55,zs=3.86;holed(S,-E0-.1,E0+.1,0,ZA,d,0,w,0,zs,-.12,k.stone);arched(S,0,w,zs-.001,zs,.04,k.warm);bx(S,-w,w,zs-.16,zs+.05,-.12,.20,k.stone);
    // the frame, and the name over the doors
    bx(S,-w,-1.12,0,zs-.16,-.10,.10,k.dark,1,'b');bx(S,1.12,w,0,zs-.16,-.10,.10,k.dark,1,'b');bx(S,-1.12,1.12,2.60,2.76,-.10,.10,k.dark);bx(S,-1.12,1.12,3.50,3.70,-.10,.10,k.dark);wall(S,-1.12,1.12,2.76,3.50,.0,k.dark);
    qd(S(-E0,ZA-.02,D1),S(E0,ZA-.02,D1),S(E0,ZA-.02,.2),S(-E0,ZA-.02,.2),k.stone,.6);bx(S,-1.6,1.6,0,.018,-.2,D2+2.2,k.stone,.85,'b')}
  // ----- the canopy: black iron and glass, an arch between two flat shoulders, hung with small glass shades -----
  {const cz=s=>{const x=Math.abs(s)/2.35;return 4.10+(x<1?1.10*Math.pow(Math.cos(x*Math.PI/2),.9):0)},W_=3.32,d0=1.0,d1=5.35,N=34,q=i=>lerp(-W_,W_,i/N);
    for(let i=0;i<N;i++){const a=q(i),b=q(i+1),A=cz(a),B=cz(b),s=(a+b)/2,z=(A+B)/2,c=S(s,0,d1-.02).slice(0,2);
      qd(S(a,A,d1),S(b,B,d1),S(b,B+.46,d1),S(a,A+.46,d1),k.iron);qd(S(b,B,d1-.12),S(a,A,d1-.12),S(a,A+.46,d1-.12),S(b,B+.46,d1-.12),k.iron,.7);for(const[y0,y1,p]of[[0,.07,.05],[.40,.56,.12]]){qd(S(a,A+y0,d1+p),S(b,B+y0,d1+p),S(b,B+y1,d1+p),S(a,A+y1,d1+p),k.iron);qd(S(a,A+y1,d1+p),S(b,B+y1,d1+p),S(b,B+y1,d1-.1),S(a,A+y1,d1-.1),k.iron,.9);qd(S(a,A+y0,d1-.1),S(b,B+y0,d1-.1),S(b,B+y0,d1+p),S(a,A+y0,d1+p),k.iron,.6)}
      qd(S(a,A+.34,d1),S(b,B+.34,d1),S(b,B+.34,d0),S(a,A+.34,d0),k.glass,1,[[a,d1],[b,d1],[b,d0],[a,d0]]);
      lathe(c,[[.012,z-.30],[.062,z-.24],[.072,z-.14],[.045,z]],7,k.lamp,{vv:[0,.2,.5,1]})}
    for(const e of[-1,1]){const F=fr(e>0?0:180,0,[e*W_,0]),z=4.10,m0=e>0?-d1:d0,m1=e>0?-d0:d1;bx(F,m0,m1,z,z+.46,-.1,0,k.iron);bx(F,m0,m1,z+.40,z+.56,-.1,.12,k.iron);bx(F,m0,m1,z,z+.07,-.1,.05,k.iron);for(let i=0;i<18;i++){const c=F(lerp(m0+.15,m1-.15,i/17),0,-.02).slice(0,2);lathe(c,[[.012,z-.30],[.062,z-.24],[.072,z-.14],[.045,z]],7,k.lamp,{vv:[0,.2,.5,1]})}
      // the rods that hold it up, and a bracket under each side
      const rod=(p,q,r=.028)=>{const v=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],h=Math.hypot(v[0],v[1])||1,n=[-v[1]/h*r,v[0]/h*r,0],o=(p,s,t)=>[p[0]+n[0]*s,p[1]+n[1]*s,p[2]+t*r];qd(o(p,-1,0),o(q,-1,0),o(q,0,1),o(p,0,1),k.iron);qd(o(p,0,1),o(q,0,1),o(q,1,0),o(p,1,0),k.iron);qd(o(p,1,0),o(q,1,0),o(q,0,-1),o(p,0,-1),k.iron);qd(o(p,0,-1),o(q,0,-1),o(q,-1,0),o(p,-1,0),k.iron)};
      rod(S(e*3.2,4.6,d1-.6),S(e*3.33,8.6,D2-.1));rod(S(e*3.2,4.1,d1-1.3),S(e*3.33,2.5,D2-.02),.04);rod(S(e*3.33,4.3,D2),S(e*3.33,2.2,D2),.05)}
    for(let i=0;i<5;i++)flood(...myW(lerp(-2.6,2.6,i/4),-4.4),[1,.74,.42],7,.34);for(const s of[-2.6,0,2.6])light(...myW(s,-d1+.4),4.2,[1,.76,.44],.9,0,.3)}
  // potted evergreens: two spirals by the doors, balls down the front
  const tub=(a,b,r=.44)=>lathe([a,b],[[r*.80,0],[r,.62],[r*1.04,.64],[r*1.04,.70],[r*.9,.70],[r*.9,.62],[.01,.62]],18,k.tub,{sm:false,o:[.6,1,1,1,.8,.6,.6]});
  for(const e of[-1,1]){const a=e*2.05,b=-D2-.55;tub(a,b,.52);lathe([a,b],[[.50,.66],[.01,.72]],14,k.soil);const R_=[];for(let i=0;i<=26;i++){const t=i/26;R_.push([(.40-.31*t)*(.70+.30*Math.cos(t*Math.PI*9)),.70+t*2.0])}R_.push([.01,2.78]);lathe([a,b],R_,14,k.leaf,{o:R_.map((q,i)=>.7+.3*Math.cos(i/26*Math.PI*9))})}
  for(const s of[-18.9,-12.2,8.9,15.6]){tub(s,-D1-.75,.40);for(const[z,r]of[[1.0,.34],[1.55,.27],[2.0,.20]])lathe([s,-D1-.75],Array.from({length:7},(_,i)=>{const t=-1.45+i/6*2.95;return[Math.max(.01,Math.cos(t)*r),z+Math.sin(t)*r]}),12,k.leaf)}
  // ----- the Cheyenne side: the same columns, thirteen bays -----
  {const n=12,L=24.4,q=(2*L-1.2)/n;for(let i=0;i<n;i++){const a=-L+.6+i*q;bay(Wd,a,a+q,i>3);if(i)column(Wd,a,D1-.66)}corner(Wd,-L,-L+.62);corner(Wd,L-.62,L+D1-.3);over(Wd,-L,L,D1,{e1:1});rail(Wd,-L,L+D1+.3,D1+.32);
    // the smaller canopy over the side door
    const c=-L+.6+q*3.5;bx(Wd,c-1.5,c+1.5,3.55,3.85,.3,3.0,k.navy);qd(Wd(c-1.5,3.85,3.0),Wd(c+1.5,3.85,3.0),Wd(c+1.5,4.7,.3),Wd(c-1.5,4.7,.3),k.navy);for(const e of[-1,1])bx(Wd,c+e*1.42-.03,c+e*1.42+.03,0,3.6,2.9,2.96,k.iron);light(...myW(...Wd(c,0,2.2)),3.2,[1,.76,.44],.9,0,.3)}
  // the flat roof behind each railing
  bx(S,-HS-D1,HS,11.9,12.0,-.3,D1+.6,k.roof,.9);bx(Wd,-24.4,24.4+D1,11.9,12.0,-.3,D1+.6,k.roof,.9);bx(S,-E0,E0,11.9,12.0,0,D2+.6,k.roof,.9);
  // ----- up the building, all the way around -----
  const X=[[0,0,-90,21.9],[-21.9,24.4,180,24.4],[-13.15,48.8,90,8.75],[-4.4,38.75,0,10.05],[.55,28.7,90,4.95],[13.7,28.7,90,8.2],[21.9,14.35,0,14.35]],n_=h=>Math.max(1,Math.round(h*2/3.65)),Z1=17,Z2=Z1+11*3.35,Z3=Z2+3.35;
  X.forEach(([a,b,t,h],j)=>{const F=fr(t,0,[a,b]),n=n_(h),u=(z0,z1,d,m)=>qd(F(-h-d,z0,d),F(h+d,z0,d),F(h+d,z1,d),F(-h-d,z1,d),m,1,[[-d*2/h,0],[n+d*2/h,0],[n+d*2/h,z1-z0],[-d*2/h,z1-z0]]),b_=(z0,z1,p,m=k.stone,o=1)=>bx(F,-h-p,h+p,z0,z1,-.1,p,m,o),street=j<2||j===6;
    if(j!==4){u(12.6,16.15,.07,k.cream);b_(16.15,16.42,.14);b_(16.42,16.75,.30);b_(16.75,17.0,.42)}
    b_(Z2-.42,Z2-.1,.16);b_(Z2-.1,Z2+.16,.34);u(Z2+.16,Z3-.3,.06,k.small);b_(Z3-.3,Z3,.22);b_(Z3,Z3+.24,.36);
    const zt=H-1.55;u(Z3+.24,zt,.08,k.crown);for(let i=0;i<=n;i++){const s=lerp(-h,h,i/n);bx(F,s-.42,s-.08,Z3+.24,zt,.05,.24,k.stone,1,'tb');bx(F,s+.08,s+.42,Z3+.24,zt,.05,.24,k.stone,1,'tb');bx(F,s-.50,s+.50,zt-.5,zt-.2,.05,.32,k.stone,.95)}
    b_(zt-.2,zt+.1,.30);b_(zt+.1,zt+.32,.44,k.dent,.85);b_(zt+.32,zt+.44,.60);if(street){const m=Math.round(h*2/.9);for(let i=0;i<=m;i++){const s=lerp(-h,h,i/m);bx(F,s-.12,s+.12,zt+.02,zt+.36,.4,1.0,k.stone,.7,'b')}}b_(zt+.44,zt+.64,1.05);b_(zt+.64,zt+.74,1.18);
    const z=zt+.74,d=.62;rail(F,-h-d,h+d,d,z);
    // pairs of stone balconies on every other floor, and pediments over the first brick floor
    if(street){const g=j===0?[0,1,5,6,10,11]:j===1?[0,1,4,5,8,11,12].filter(i=>i<n):[0,1,6,7];for(const i of g){const c=-h+(i+.5)*2*h/n;for(let f=2;f<11;f+=2){const y=Z1+f*3.35+.72;bx(F,c-.95,c+.95,y-.14,y,0,.72,k.stone);bx(F,c-.9,c+.9,y+.62,y+.74,.52,.70,k.stone);qd(F(c-.9,y,.66),F(c+.9,y,.66),F(c+.9,y+.68,.66),F(c-.9,y+.68,.66),k.bal,1,[[c-.9,0],[c+.9,0],[c+.9,.68],[c-.9,.68]]);for(const e of[-1,1]){bx(F,c+e*.86-.09,c+e*.86+.09,y,y+.74,.0,.70,k.stone,.9,'b');bx(F,c+e*.62-.09,c+e*.62+.09,y-.62,y-.14,0,.42,k.stone,.75)}}
        const y=Z1+.66;for(const e of[-1,1])bx(F,c+e*.82-.16,c+e*.82+.16,y-.1,y+2.05,0,.20,k.stone,.95);bx(F,c-1.12,c+1.12,y+2.05,y+2.25,0,.34,k.stone);bx(F,c-1.05,c+1.05,y-.26,y-.06,0,.30,k.stone);const P=[[c-1.15,y+2.25],[c+1.15,y+2.25],[c,y+2.80]];qd(F(...P[0],.22),F(...P[1],.22),F(...P[2],.22),F(...P[0],.22),k.stone,1,[...P,P[0]]);for(const e of[0,1]){const p=P[e],q=P[2];qd(F(...p,.36),F(...q,.36),F(q[0],q[1]+.12,.36),F(p[0],p[1]+.12,.36),k.stone,1);qd(F(p[0],p[1]+.12,.36),F(q[0],q[1]+.12,.36),F(q[0],q[1]+.12,0),F(p[0],p[1]+.12,0),k.stone,.9)}}}});
  const m=K.mesh(mat({...MAYOM,side:THREE.DoubleSide}));m.castShadow=m.receiveShadow=true;scene.add(m);
  // ----- lettering: the name over the doors and on the awnings, in plain type -----
  {const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='700 78px Georgia,serif';try{g.letterSpacing='16px'}catch{}g.fillText('MAYO',262,34,480);g.font='600 44px Georgia,serif';try{g.letterSpacing='6px'}catch{}g.fillText('THE MAYO',258,98,480);const t=new THREE.CanvasTexture(c);t.anisotropy=4;t.generateMipmaps=true;const Q={p:[],n:[],u:[],i:[]};let n=0;
    const put=(F,s,w,z0,z1,d,v0,v1)=>{for(const[x,z,u_,v_]of[[s-w,z0,0,v0],[s+w,z0,1,v0],[s+w,z1,1,v1],[s-w,z1,0,v1]]){const q=F(x,z,d),r=myW(q[0],q[1]);Q.p.push(r[0],q[2],-r[1]);Q.n.push(0,0,1);Q.u.push(u_,v_)}Q.i.push(n,n+1,n+2,n,n+2,n+3);n+=4};
    put(S,0,.86,2.92,3.35,.02,.5,1);for(const e of[-1,1])for(let i=0;i<5;i++)put(S,e*(E0+(i+.5)*p5),.88,3.29,3.61,1.295,0,.47);
    const b=new THREE.BufferGeometry();for(const[k_,a,s]of[['position',Q.p,3],['normal',Q.n,3],['uv',Q.u,2]])b.setAttribute(k_,new THREE.BufferAttribute(new Float32Array(a),s));b.setIndex(Q.i);
    scene.add(new THREE.Mesh(b,new THREE.ShaderMaterial({uniforms:{...U,t:{value:t}},transparent:true,depthWrite:false,vertexShader:GLAND+'varying vec2 u;varying vec3 w;void main(){u=uv;vec4 q=vec4(position,1.);w=position;q.y+=land(q.xz)-uLc;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:'uniform sampler2D t;uniform float uN,uDay;varying vec2 u;varying vec3 w;void main(){float a=texture2D(t,u).a;vec3 c=u.y>.5?vec3(1.,.74,.38)*(.30+.9*uN):vec3(.80)*(.10+.62*uDay+.34*uN);gl_FragColor=vec4(c,a);}'})))}
  // the doors, shut, for whenever the lobby itself is not being drawn
  {const D=bdKit(myW,MYU,MYV),F=D.fr(-90,0,[0,0]);for(const e of[-1,1])D.qd(F(e*.56-.55,0,.03),F(e*.56+.55,0,.03),F(e*.56+.55,2.6,.03),F(e*.56-.55,2.6,.03),k.bronze,1,[[-.55,0],[.55,0],[.55,2.6],[-.55,2.6]]);mayoDoor=D.mesh(mat({...MAYOM,side:THREE.DoubleSide}));scene.add(mayoDoor)}
  // ----- for the height map, the reflections and the night -----
  const R2=(a0,a1,b0,b1)=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(q=>myW(...q));mark(R2(-HS-D1,HS,-D1,.4),12.2,'Mayo Hotel',[196,184,160]);mark(R2(-HS-D1,-HS+.4,0,48.8),12.2,'Mayo Hotel',[196,184,160]);mark(R2(-E0,E0,-D2,0),12.2,'Mayo Hotel',[196,184,160]);
  for(let i=0;i<9;i++)if(i!==4)flood(...myW(-20+i*5,-D1-1.2),[1,.74,.42],7,.34);for(let i=0;i<8;i++)flood(...myW(-HS-D1-1.2,2+i*6),[1,.74,.42],7,.30)}
// every frame: is it near, and is anyone in it
function mayoStep(dt){const p=camera.position,[a,b]=myL(p.x,-p.z);mayo.near=Math.hypot(a,b);mayo.inside=mode==='street'&&eye.in==='mayo';const on=ROOMS.mayo.ok&&(mayo.inside||b<1.5&&b>-42&&Math.abs(a)<26);mayoDoor.visible=!on;if(mayoG)mayoG.visible=on;if(on)mayoRoomStep(a,p.y,b)}
// at the Mayo, one sign over the stair takes you up to the mezzanine, and back down
function mayoSigns(){const M=(a,b,z)=>[...myW(a,b),z],T=[M(0,37.6,MYF),M(0,42.8,MYLD),M(-5.9,42.8,MYZ),M(-5.9,44.6,MYZ),M(-2.7,44.5,MYZ)];for(const up of[0,1]){const b=document.createElement('button');b.className='lab sign';b.textContent=up?'Downstairs':'Mezzanine';b.setAttribute('aria-label',(up?'Downstairs':'Up to the mezzanine')+', Mayo Hotel');b.onclick=()=>{seq=null;user();hint('');const l=myW(...(up?[0,20]:[1.5,14]));follow(0,(up?[...T].reverse():T).map(p=>[...p]),()=>{eg.a=near2(eg.a,Math.atan2(l[0]-eg.x,l[1]-eg.y));eg.p=up?.08:-.13})};$('labs').append(b);const q=up?M(-5.4,42.9,MYZ+1.5):M(0,42.6,MYLD+2.1);labs.push({b,sg:'ex',v:'mayo',when:()=>eye.z>MYZ-.3===!!up,x:q[0],y:q[1],z:q[2],w:0})}}

// ---------- what it hands the city ----------  see src/cards.js for what each line means
card('mayo',{
 rooms:{mayo:{up:()=>[()=>mayoInside(scene)],what:()=>[mayoG]}},
 door:()=>({n:'Mayo Hotel',k:'mhall',p:myW(-.55,-7),a:MYE+Math.PI,far:myW(-1,-12.5),way:[[...myW(-.55,-1.6),0],[...myW(-.5,2.3),.02]],tag:[...myW(0,-3.2),3.0],ex:[...myW(-.5,.7),2.35]}),
 dir:{s:'Hotel and residences, 115 West 5th Street',x:'The rose bronze doors are on 5th Street, under the arched iron canopy.',at:'Front doors, 5th Street',inn:'Up four steps to the hall. The lobby is straight ahead, and the stair at the far end goes up to the mezzanine.',out:'Outside the front doors, on 5th Street.'},
 face:()=>[MYE,.16],spots:MYSPOTS,flat:()=>[padBox(myL,-23,22,-3,48),myW(0,-5),12,16],hole:MHOLE,signs:mayoSigns,
 stand:(x,y)=>{const f=mayoFoot(x,y,eg.z);if(f!==undefined)return f!==null&&[f,myL(x,y)[1]>.35&&'mayo']},foot:mayoFoot,
 zone:()=>{const b=myL(eye.x,eye.y)[1];return eye.z>MYZ-.3?'Mezzanine':eye.z>MYF+.4?'The stair':b<3.9?'5th Street doors':b<15.3?'Entrance hall':'Lobby'},
 step:mayoStep,ride:()=>[mayoG],closed:()=>mayo.inside&&[mayoG],
 afoot:{'Mayo Hotel':()=>[...myW(-6,-22),0,...myW(0,0),.20]},});
