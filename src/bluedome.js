// ---------- the Blue Dome, 2nd and Elgin ----------
// Opened in January 1925 as the White Star gas station. Measured from photographs and the map: a round brick office about 26 feet across,
// six brick posts with carved stone caps, a flat front with the door facing the corner, and a concrete dome painted blue with a copper lantern on top.
// Positions in here: a runs toward Elgin, b toward 2nd Street, z up, in metres from the middle of the dome. Angles are degrees, 0 toward Elgin, 90 toward 2nd Street.
const BD0=[315.45,359.45],BDE=[.9215,.3884],BDN=[-.3884,.9215],bdW=(a,b)=>[BD0[0]+a*BDE[0]+b*BDN[0],BD0[1]+a*BDE[1]+b*BDN[1]],bdL=(x,y)=>{x-=BD0[0];y-=BD0[1];return[x*BDE[0]+y*BDE[1],x*BDN[0]+y*BDN[1]]};
const bdP=(t,r)=>[Math.cos(t*DEG)*r,Math.sin(t*DEG)*r],BDS=.7071,bdD=(d,s=0)=>[(d-s)*BDS,(d+s)*BDS],bdDW=(d,s=0)=>bdW(...bdD(d,s));   // d: metres out through the front door from the middle, s: metres to the side
const BDWING="Arnie's Bar",BDWR=[[-16.78,-12.4],[-10.87,-12.4],[-10.87,9.72],[-16.78,9.72]],bdWing=()=>BDWR.map(q=>bdW(...q));      // the old garage beside it, Arnie's Bar now. The map draws both as one shape
const BDR=3.7,BI=3.4,BF1=.16,BF2=3.12;                                                                                     // brick outside, brick inside, ground floor, upstairs floor
// every window: middle angle, half width, bottom, top, panes across and up. The front three are on the flat wall, so theirs is metres to the side
const BWIN=[...[87,105,123,-33,-15,3].flatMap(t=>[{t,w:.36,z0:.78,z1:2.12,nx:2,ny:4,f:0},{t,w:.36,z0:3.82,z1:5.08,nx:2,ny:4,f:1}]),{t:45,w:.47,z0:3.86,z1:5.34,nx:3,ny:5,f:1},{t:-75,w:.47,z0:3.86,z1:5.34,nx:3,ny:5,f:1},{t:-94,w:.36,z0:4.2,z1:5.02,nx:2,ny:2,f:1},{s:-1.18,w:.33,z0:.92,z1:2.10,nx:2,ny:4,f:0},{s:1.18,w:.33,z0:.92,z1:2.10,nx:2,ny:4,f:0}];
const BSTAR=[-12,108,228],BSZ=7.27,BSR=3.53,BSK=.72;                                                                              // the three star windows in the dome: angle, height, how far out, size
const dm={inside:false,near:1e9,up:null,bump:0};
// ---------- where feet can be ----------  a level, null for a wall, undefined for outdoors. There are two floors, so it needs to know how high you are
const BSTA=[-2.27,-.61],BSTR=.86;                                                                                         // the round iron stair: middle and radius
// furniture to walk around: [a,b,radius]
const BLOW=[...[-114,-100,-86,-72,-59].map(t=>[...bdP(t,2.42),.50]),[...bdP(148,2.62),.52],[...bdP(71,2.78),.50],[...bdD(3.25,.58),.17],[...bdD(3.0,.66),.17],...[-38,-26,-14,-2,7].map(t=>[...bdP(t,3.16),.40])];
const BUPP=[...[-52,-42,-33,-24,-14].map(t=>[...bdP(t,2.62),.62]),[...bdP(-76,2.92),.42],[...bdP(38,2.86),.50],[...bdP(52,2.86),.50],[...bdP(45,2.10),.34],[...bdP(74,2.92),.58],[...bdP(105,2.98),.50],[...bdP(149,2.92),.48]];
function bdFoot(x,y,z=0){const[a,b]=bdL(x,y),r=Math.hypot(a,b);if(r>8.2)return;const d=(a+b)*BDS,s=(b-a)*BDS,as=Math.abs(s);
  if(z<1.7||z>9){if(d>3.98&&as<2.3)return d<5.3?BF1:d<7.4?0:undefined;if(d>3.4&&as<2.75)return as<.34?BF1:null;if(r>4.3)return r<4.95||a<-3&&Math.abs(b)<2.6?null:r<6.3&&a>-2?0:undefined;
    if(!(r<3.12||d>1.5&&d<=3.4&&as<1.5))return null;if(Math.hypot(a-BSTA[0],b-BSTA[1])<BSTR+.14)return null;for(const[p,q,k]of BLOW)if(Math.hypot(a-p,b-q)<k)return null;return BF1}
  if(r>3.08)return null;if(Math.hypot(a-BSTA[0],b-BSTA[1])<BSTR+.14)return null;for(const[p,q,k]of BUPP)if(Math.hypot(a-p,b-q)<k)return null;return BF2}
const bdStair=(x,y,k=.2)=>{const[a,b]=bdL(x,y);return Math.hypot(a-BSTA[0],b-BSTA[1])<BSTR+k};
const bdIn=(x,y)=>{const[a,b]=bdL(x,y);return Math.hypot(a,b)<3.5||(a+b)*BDS<3.72&&Math.abs(b-a)*BDS<1.6};
const BSPOT=(q,up,t,p)=>{const w=bdW(...q);return{x:w[0],y:w[1],z:up?BF2:BF1,a:Math.PI/2-(t+22.853)*DEG,p,in:'dome'}};   // stand at q, look toward angle t
const BSPOTS={doffice:()=>BSPOT(bdD(2.75,0),0,-137,-.02),dpump:()=>BSPOT([.55,-.75],0,139,-.03),dmap:()=>BSPOT([.35,.45],0,-134,.02),dstair:()=>BSPOT([.35,.75],0,207,.05),droom:()=>BSPOT([-1.05,1.15],1,-34,-.04),ddesk:()=>BSPOT([-.35,-.95],1,50,-.03),dstars:()=>BSPOT([1.5,-.6],1,122,.50)};

// ---------- what it's made of ----------
const BK={brick:0,sold:1,stone:2,band:3,scroll:4,plaque:5,fan:6,paint:7,copper:8,star:9,white:10,pane:11,bulb:12,stucco:13,tan:14,leaf:15,mum:16,pot:17,roof:18,hood:19,iron:20};
// buff brick laid in courses; soldier courses stand on end. Shared with the room inside
const BRICK=`vec3 bdBrick(vec2 q,float so,out vec2 tilt){if(so>.5)q=vec2(q.y+.004,q.x);vec2 s=vec2(.213,.0677);float r=floor(q.y/s.y),x=q.x/s.x+.5*mod(r,2.)*(1.-so);vec2 c=vec2(floor(x),r),f=vec2(fract(x)*s.x,q.y-r*s.y),w=fwidth(q)+1e-4;float fl=1.-smoothstep(.022,.075,max(w.x*.5,w.y));
 float e=min(min(f.x,s.x-f.x),min(f.y,s.y-f.y)),m=smoothstep(.003,.008+w.y,e),k=h1(c*1.31+7.),k2=h1(c*2.7+1.);vec3 b=mix(vec3(.46,.325,.185),vec3(.595,.455,.285),k);b=mix(b,vec3(.40,.225,.110),step(.82,k2)*.7);b=mix(b,vec3(.66,.52,.345),step(k2,.13)*.8);
 b*=.86+.26*vn(q*vec2(26.,95.)+k*40.);b*=.90+.2*vn(q*.55+3.);tilt=(vec2(k,k2)-.5)*.10*fl;tilt+=vec2(smoothstep(.014,.004,f.x)-smoothstep(.014,.004,s.x-f.x),smoothstep(.012,.004,s.y-f.y)*-1.+smoothstep(.012,.004,f.y))*-.42*fl;
 return mix(vec3(.485,.352,.208),mix(vec3(.38,.345,.275),b,m),fl);}`;
// the night lights: one ring of 48 bulbs under the cornice. p: position from the middle of the dome, y up
const BRING=`vec3 bdRing(vec3 p,vec3 n){float r=length(p.xz);vec2 o=p.xz/max(r,.01);vec3 L=vec3(o.x*(4.0-r),5.80-p.y,o.y*(4.0-r));float d=length(L);L/=max(d,.01);float a=atan(p.z,p.x)*48.;float bead=1.+.42*cos(a)*exp(-d*3.2);return vec3(1.,.52,.17)*(max(dot(n,L),0.)*.92+.08)*bead*.66/(.20+d*.72+d*d*.62);}`;
const BSTARF=`float bdStar(vec2 p,float R){float r=length(p),a=atan(p.y,p.x),k=.785398,i=floor(a/k+.5),m=abs(a-i*k),T=R*(mod(i,2.)<.5?1.:.74);vec2 q=r*vec2(cos(m),sin(m)),t=vec2(T,0.),v=R*.34*vec2(cos(k*.5),sin(k*.5)),e=v-t;return -dot(q-t,normalize(vec2(-e.y,e.x)));}`;
const BDFS=BRICK+BRING+BSTARF+`
float bRib(float d,float w){return 1.-smoothstep(w*.35,w,abs(d));}
// carving, as height: k picks the pattern. u along, v up
float bCarve(float k,vec2 p){float h=0.;
 if(k<3.5){float P=.405;vec2 q=vec2((fract(p.x/P)-.5)*P,p.y-.20);float r=length(q),a=atan(q.y,q.x);h=bRib(r-.150,.018)+bRib(r-.045,.022)*.8+(1.-smoothstep(.0,.03,r))*.9;h+=.75*(1.-smoothstep(.01,.034,abs(r-.095-.018*cos(a*8.))))*step(r,.14)*(.5+.5*cos(a*8.));vec2 c=vec2(abs(q.x)-P*.5,abs(q.y)-.10);h+=.8*(1.-smoothstep(.02,.045,abs(c.x)+abs(c.y)));h+=bRib(p.y-.018,.018)+bRib(p.y-.382,.018);}
 else if(k<4.5){float P=.36,i=floor(p.x/P),sg=mod(i,2.)<.5?1.:-1.;vec2 q=vec2((fract(p.x/P)-.5)*P,(p.y-.225)*sg);float r=length(q-vec2(0.,-.02)),a=atan(q.y+.02,q.x);h=bRib(fract(r/.074-a/6.2832+.5)-.5,.30)*(1.-smoothstep(.125,.15,r))+(1.-smoothstep(.01,.03,r))*.6;float st=q.y-.115+.35*q.x*q.x*8.;h+=bRib(st,.02)*step(.12,r);float lf=q.x*3.2;h+=.9*(1.-smoothstep(.015,.045,abs(abs(fract(lf*1.6)-.5)*.13-(q.y-.12))))*step(.11,q.y);h+=bRib(p.y-.03,.022)+bRib(p.y-.42,.022);}
 else if(k<5.5){vec2 q=p-.5;float r=length(q),a=atan(q.y,q.x);h=(1.-smoothstep(.02,.05,abs(r-.20-.07*cos(a*8.))))+(1.-smoothstep(.03,.07,r))+bRib(r-.115,.03)*.7;vec2 c=abs(q)-.33;float b=length(c);h+=bRib(fract(b/.11-atan(c.y,c.x)/6.2832)-.5,.28)*(1.-smoothstep(.12,.16,b));vec2 e=abs(q);h+=bRib(max(e.x,e.y)-.455,.03);}
 else{vec2 q=p;float r=length(q),a=atan(q.y,q.x);h=bRib(r-.80,.07)+.95*(1.-smoothstep(.02,.09,abs(r-.42-.17*abs(cos(a*3.5)))))+(1.-smoothstep(.08,.2,r))+.5*bRib(r-.27,.05);}
 return h;}
`;
const BLUED={vd:'attribute vec2 aB;attribute vec2 aU;varying vec2 vB;varying vec2 vU;',vm:'vB=aB;vU=aU;',fd:BDFS+'varying vec2 vB;varying vec2 vU;',color:`
 float K=floor(vB.x+.5);vec3 C=vec3(${BD0[0]},0.,${-BD0[1]}),p=vW-C;vec3 c=vec3(.5),T=vec3(N.z,0.,-N.x);float gl=0.,ring=1.;AOv=vB.y;
 if(K<1.5){vec2 t;c=bdBrick(vU,K,t);NN=normalize(N+T*t.x+vec3(0.,t.y,0.));float wear=smoothstep(.62,.80,vn(vU*vec2(1.3,2.1)+11.));c=mix(c,vec3(.58,.50,.38)*(.85+.3*vn(vU*30.)),wear*.30);}
 else if(K<6.5&&K>2.5){float e=.006;vec2 q=vU;if(K>4.5)e=.012;float h=bCarve(K,q),hx=bCarve(K,q+vec2(e,0.))-h,hy=bCarve(K,q+vec2(0.,e))-h,w=1.-smoothstep(.02,.09,fwidth(q.y));c=vec3(.45,.425,.38)*(.80+.30*vn(vU*9.))*mix(.86,.70+.30*clamp(h,0.,1.),w);NN=normalize(N-(T*hx+vec3(0.,hy,0.))*w*1.05);if(K<4.5)c*=1.-.45*(1.-smoothstep(.004,.012,abs(fract(q.x/1.62)-.5)*1.62))*w;}
 else if(K<2.5){c=vec3(.41,.385,.345)*(.78+.34*vn(vU*5.))*(.92+.14*vn(vU*41.));c*=1.-.28*smoothstep(.55,.8,vn(vU*vec2(3.,.7)+5.));}
 else if(K<7.5){float n1=vn(vU*vec2(1.6,.8)),n2=vn(vU*vec2(7.,3.));c=mix(vec3(.165,.445,.74),vec3(.225,.525,.82),n1*.6+n2*.4)*(.94+.1*vn(vU*37.));c*=1.-.13*smoothstep(.62,.9,vn(vec2(vU.x*4.3,vU.y*.55)))*smoothstep(1.5,.1,vU.y);NN=normalize(N+(vec3(n2,vn(vU*3.1+7.),vn(vU*2.3+3.))-.5)*.10);SPC=.035;SPN=NN;gl=.050;ring=.12;}
 else if(K<8.5||K>18.5&&K<19.5){float v=vn(vU*vec2(16.,5.));c=mix(vec3(.060,.040,.026),vec3(.115,.085,.058),v);c=mix(c,vec3(.10,.20,.165),smoothstep(.60,.85,vn(vU*vec2(5.,2.2)+3.))*.55);SPC=.05;
  if(K>18.5){vec2 q=vU;float r=length(q),a=atan(q.y,q.x),h=bRib(r-.44,.05)+.8*(1.-smoothstep(.01,.04,abs(r-.36-.03*cos(a*16.))));c*=.75+.7*h;float s=bdStar(q,.36),w=fwidth(r)+.003,k=smoothstep(w,-w,s);vec3 sky=cityR(vW+N*2.,reflect(-V,N))*.35;c=mix(c,vec3(.012,.018,.03),k);glow+=k*(sky*(1.-uN*.7)+vec3(1.,.90,.72)*uN*pw(vW.xz)*(1.8+1.6*smoothstep(.2,.0,r)));glow+=(1.-k)*vec3(1.,.82,.55)*uN*pw(vW.xz)*.30*exp(-max(s,0.)*13.);}}
 else if(K<10.5){c=vec3(.80,.79,.76)*(.93+.1*vn(vU*21.));}
 else if(K<11.5){vec3 R=reflect(-V,N);float F=.06+.94*pow(1.-max(dot(V,N),0.),5.);c=vec3(.01);vec2 q=vU-V.xz*.3;float r=vn(q*2.1+floor(vW.xz*.7));glow+=cityR(vW+N*2.,R)*F+mix(vec3(.035,.026,.018)*uDay,vec3(1.,.62,.30)*(.34+.4*r),uN*pw(vW.xz));}
 else if(K<12.5){c=vec3(.75,.70,.6);glow+=vec3(1.,.74,.40)*uN*pw(vW.xz)*5.2;}
 else if(K<13.5){c=vec3(.66,.52,.255)*(.80+.3*vn(vU*4.))*(.95+.1*vn(vU*50.));}
 else if(K<14.5){c=vec3(.47,.385,.265)*(.9+.14*vn(vU*3.));float g=abs(fract(vU.x/.61)-.5)*.61;c*=mix(.62,1.,smoothstep(.0,.012,.305-g));}
 else if(K<15.5){float l=vn(vU*vec2(34.,34.))*.55+vn(vU*11.)*.45;c=mix(vec3(.018,.036,.010),vec3(.115,.175,.045),l);NN=normalize(N+(vec3(vn(vU*29.),vn(vU*31.+4.),vn(vU*27.+9.))-.5)*1.5);AOv*=.5+.6*l;}
 else if(K<16.5){vec2 g=vU*vec2(17.,21.),b=floor(g);float md=9.;vec2 id=b;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 o=b+vec2(i,j),q=o+.2+.6*vec2(h1(o),h1(o+5.))-g;float d=dot(q,q)+h1(o+9.)*.12;if(d<md){md=d;id=o;}}float l=h1(id+2.),pe=.75+.25*cos(atan(g.y-id.y-.5,g.x-id.x-.5)*9.);c=mix(vec3(.15,.012,.030),vec3(.33,.035,.060),l)*(1.25-1.15*sqrt(md))*pe;c=mix(c,vec3(.03,.06,.015),smoothstep(.42,.6,sqrt(md)));NN=normalize(N+(vec3(l,h1(id+3.),h1(id+5.))-.5)*.6);}
 else if(K<17.5){c=vec3(.33,.315,.29)*(.85+.3*vn(vU*14.));}
 else if(K<18.5){c=vec3(.16,.15,.14)*(.8+.4*vn(vU*2.));}
 else c=vec3(.022,.022,.024);
 diffuseColor.rgb=c;vec3 s=street(vW.xz);glow+=c*s*exp(-vW.y/9.)*(K==7.?.10:.30)+c*smoothstep(.2,.9,-N.y)*(uHor*.12+uZen*.08+uSunC*max(uSun.y,0.)*.13)*uDay;
 if(uN>.01&&K!=12.){glow+=c*bdRing(p,NN)*ring*uN*pw(vW.xz)*(p.y>5.9?.35:1.);glow+=c*gl*uN*pw(vW.xz)*vec3(.75,.9,1.25)*(1.+.8*smoothstep(8.8,6.4,p.y));}`};

// ---------- putting it together ----------
let domeG=null,domePane,domeGlass;
// at: turns a building's own metres into the city's. E, N_: which way its two axes point
function bdKit(at_=bdW,E_=BDE,N_=BDN){const G={p:[],n:[],b:[],u:[],i:[]};let n0=0;
  const vt=(q,m,u,v,k,o)=>{const w=at_(q[0],q[1]);G.p.push(w[0],q[2],-w[1]);const e=m[0]*E_[0]+m[1]*N_[0],f=m[0]*E_[1]+m[1]*N_[1];G.n.push(e,m[2],-f);G.b.push(k,o);G.u.push(u,v);return n0++};
  // four corners counterclockwise as you look at it. uv: their pattern coordinates, else metres along and up from the first
  const qd=(a,b,c,d,k,o=1,uv,ns)=>{const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],g=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],X=(e,f)=>[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];let m=X(e,f),h=X(f,g);m=m.map((v,i)=>v+h[i]);const l=Math.hypot(...m);if(l<1e-9)return;m=m.map(v=>v/l);
    const w=Math.hypot(...e),t=Math.hypot(...g),U_=uv||[[0,a[2]],[w,a[2]],[w,a[2]+t],[0,a[2]+t]],O=Array.isArray(o)?o:[o,o,o,o],i=[a,b,c,d].map((p,j)=>vt(p,ns?ns[j]:m,U_[j][0],U_[j][1],k,O[j]));G.i.push(i[0],i[1],i[2],i[0],i[2],i[3])};
  // a wall seen from outside: s to the right, z up, d toward you. t: which way it faces, r: how far from the middle, or an origin
  const fr=(t,r,at)=>{const m=[Math.cos(t*DEG),Math.sin(t*DEG)],o=at||[m[0]*r,m[1]*r];return(s,z,d=0)=>[o[0]-m[1]*s+m[0]*d,o[1]+m[0]*s+m[1]*d,z]};
  const bx=(F,s0,s1,z0,z1,d0,d1,k,o=1,no='')=>{const q=(a,b,c,d)=>qd(a,b,c,d,k,o,null);qd(F(s0,z0,d1),F(s1,z0,d1),F(s1,z1,d1),F(s0,z1,d1),k,o,[[s0,z0],[s1,z0],[s1,z1],[s0,z1]]);const e=[[d0,z0],[d1,z0],[d1,z1],[d0,z1]];qd(F(s1,z0,d1),F(s1,z0,d0),F(s1,z1,d0),F(s1,z1,d1),k,o,[[s1-d1+3,z0],[s1-d0+3,z0],[s1-d0+3,z1],[s1-d1+3,z1]]);qd(F(s0,z0,d0),F(s0,z0,d1),F(s0,z1,d1),F(s0,z1,d0),k,o,e);if(!no.includes('t'))q(F(s0,z1,d1),F(s1,z1,d1),F(s1,z1,d0),F(s0,z1,d0));if(!no.includes('b'))q(F(s0,z0,d0),F(s1,z0,d0),F(s1,z0,d1),F(s0,z0,d1))};
  // round walls and mouldings. R: [radius, height] from bottom to top. f bends the radius with the angle; vv: pattern heights
  const lathe=(c,R_,n,k,{t0=0,t1=360,f,o=1,vv,uu=1,sm=true}={})=>{let run=0;const S=R_.map((q,i)=>{if(i)run+=Math.hypot(q[0]-R_[i-1][0],q[1]-R_[i-1][1]);return run});for(let j=0;j<R_.length-1;j++){const[r0,y0]=R_[j],[r1,y1]=R_[j+1],nn=i=>{const a=R_[Math.max(0,sm?i-1:j)],b=R_[Math.min(R_.length-1,sm?i+1:j+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[1]-a[1])/l,-(b[0]-a[0])/l]},A=nn(j),B=nn(j+1);let pv;for(let i=0;i<=n;i++){const t=(t0+(t1-t0)*i/n)*DEG,g=f?f(t):1,C=Math.cos(t),D=Math.sin(t);let tx=0;if(f)tx=(f(t+.02)-f(t-.02))/.04/g;const M=q=>{let x=C*q[0]+D*tx*q[0],y=D*q[0]-C*tx*q[0];const l=Math.hypot(x,y,q[1])||1;return[x/l,y/l,q[1]/l]},u=t*Math.max(r0,r1)*uu,O=Array.isArray(o)?[o[j],o[j+1]]:[o,o],s=vt([c[0]+C*r0*g,c[1]+D*r0*g,y0],M(A),u,vv?vv[j]:S[j],k,O[0]),e=vt([c[0]+C*r1*g,c[1]+D*r1*g,y1],M(B),u,vv?vv[j+1]:S[j+1],k,O[1]);if(pv)G.i.push(pv[0],s,e,pv[0],e,pv[1]);pv=[s,e]}}};
  const mesh=m=>{const g=new THREE.BufferGeometry();for(const[k,a,n]of[['position',G.p,3],['normal',G.n,3],['aB',G.b,2],['aU',G.u,2]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(a),n));g.setIndex(G.i);const o=new THREE.Mesh(g,m);return o};
  return{G,vt,qd,fr,bx,lathe,mesh}}
// the building kit, with flat pieces, walls by the way they face, holes, bars and skins
function vbKit(at=vbW,E0=[1,0],N0=[0,1]){const K=bdKit(at,E0,N0),{qd,fr,bx,vt,G}=K,S=fr(-90,0,[0,0]);
  const B=(a0,a1,b0,b1,z0,z1,m,o=1,no='')=>{bx(S,a0,a1,z0,z1,-b1,-b0,m,o,no);qd([a1,b1,z0],[a0,b1,z0],[a0,b1,z1],[a1,b1,z1],m,o,[[a0,z0],[a1,z0],[a1,z1],[a0,z1]])};
  const flat=(a0,a1,b0,b1,z,m,o=1,up=true,uv)=>{const q=[[a0,b0,z],[a1,b0,z],[a1,b1,z],[a0,b1,z]],v=uv||q.map(p=>[p[0],p[1]]);up?qd(...q,m,o,v):qd(q[3],q[2],q[1],q[0],m,o,[v[3],v[2],v[1],v[0]])};
  const W_=a=>fr(180,0,[a,0]),E_=a=>fr(0,0,[a,0]),N_=b=>fr(90,0,[0,b]),S_=b=>fr(-90,0,[0,b]);       // along W: s is -b, E: b, N: -a, S: a
  const wall=(F,s0,s1,z0,z1,d,m,o=1,uv)=>{if(s1-s0>.004&&z1-z0>.004)qd(F(s0,z0,d),F(s1,z0,d),F(s1,z1,d),F(s0,z1,d),m,o,uv||[[s0,z0],[s1,z0],[s1,z1],[s0,z1]])};
  // a wall with openings. H: [middle, half width, bottom, top, arched?]; back: how deep the opening is; m2: what its sides are made of
  const cut=(F,s0,s1,z0,z1,d,H,m,back=.25,m2=m)=>{const n=12,E=[s0,s1];for(const[c,w]of H)for(const e of[c-w,c+w])if(e>s0&&e<s1)E.push(e);E.sort((p,q)=>p-q);
    for(let i=0;i<E.length-1;i++){const p=E[i],q=E[i+1],g=(p+q)/2;if(q-p<.004)continue;let z=z0;for(const h of H.filter(([c,w])=>g>c-w&&g<c+w).sort((x,y)=>x[2]-y[2])){wall(F,p,q,z,h[2],d,m);z=Math.max(z,h[3])}wall(F,p,q,z,z1,d,m)}
    for(const[c,w,zb,zt,ar]of H){const sp=ar?zt-w*ar:zt,X=(p,q,o)=>qd(F(...p,d-back),F(...q,d-back),F(...q,d),F(...p,d),m2,o,[[0,0],[1,0],[1,back],[0,back]]);
      qd(F(c-w,zb,d-back),F(c-w,zb,d),F(c-w,sp,d),F(c-w,sp,d-back),m2,.75);qd(F(c+w,zb,d),F(c+w,zb,d-back),F(c+w,sp,d-back),F(c+w,sp,d),m2,.75);if(zb>z0+.02)qd(F(c-w,zb,d),F(c+w,zb,d),F(c+w,zb,d-back),F(c-w,zb,d-back),m2,.9);
      if(ar){let p=[c+w,sp];for(let i=1;i<=n;i++){const t=i/n*Math.PI,q=[c+Math.cos(t)*w,sp+Math.sin(t)*w*ar];qd(F(p[0],p[1],d),F(p[0],zt,d),F(q[0],zt,d),F(q[0],q[1],d),m,1,[p,[p[0],zt],[q[0],zt],q]);X(q,p,.62);p=q}}else X([c-w,zt],[c+w,zt],.6)}};
  // a stone band around an arch, and a filled half circle
  const arch=(F,c,r,sp,w,d,m,{k=1,th=.12,n=14,o=1}={})=>{for(let i=0;i<n;i++){const P=(t,R)=>[c+Math.cos(t)*R,sp+Math.sin(t)*R*k],a=i/n*Math.PI,b=(i+1)/n*Math.PI,A=P(a,r),B_=P(b,r),C=P(b,r+w),D=P(a,r+w);qd(F(...A,d),F(...D,d),F(...C,d),F(...B_,d),m,o,[[a*r,0],[a*r,w],[b*r,w],[b*r,0]]);qd(F(...D,d),F(...D,d-th),F(...C,d-th),F(...C,d),m,o*.9);qd(F(...A,d-th),F(...A,d),F(...B_,d),F(...B_,d-th),m,o*.7)}};
  const fan=(F,c,r,sp,d,m,k=1,n=14)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI,b=(i+1)/n*Math.PI,A=[c+Math.cos(a)*r,sp+Math.sin(a)*r*k],B_=[c+Math.cos(b)*r,sp+Math.sin(b)*r*k];qd(F(c,sp,d),F(...A,d),F(...B_,d),F(c,sp,d),m,1,[[c,sp],A,B_,[c,sp]])}};
  const tube=(P,r,m,n=8,o=1)=>{const V=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],U_=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};let pv=null,ref=null;P.forEach((p,i)=>{const t=U_(V(P[Math.min(P.length-1,i+1)],P[Math.max(0,i-1)]));let x=ref?U_(V(ref,t.map(v=>v*(ref[0]*t[0]+ref[1]*t[1]+ref[2]*t[2])))):U_(X(t,Math.abs(t[2])<.9?[0,0,1]:[1,0,0]));ref=x;const y=X(t,x),R_=Array.isArray(r)?r[i]:r,Q=[];for(let k=0;k<n;k++){const a=k/n*6.28318,c=Math.cos(a),s=Math.sin(a);Q.push([p.map((v,j)=>v+(x[j]*c+y[j]*s)*R_),x.map((v,j)=>v*c+y[j]*s)])}if(pv)for(let k=0;k<n;k++){const j=(k+1)%n;qd(pv[k][0],pv[j][0],Q[j][0],Q[k][0],m,o,[[k/n,i-1],[(k+1)/n,i-1],[(k+1)/n,i],[k/n,i]].map(q=>[q[0]*R_*6.28,q[1]*.12]),[pv[k][1],pv[j][1],Q[j][1],Q[k][1]])}pv=Q})};
  const skin=(P,k,{ring=false,o=1,uv,flip=1}={})=>{const R=P.length,N=P[0].length,at=(j,i)=>P[Math.min(R-1,Math.max(0,j))][ring?(i+N)%N:Math.min(N-1,Math.max(0,i))],nm=(j,i)=>{const a=at(j,i+1),b=at(j,i-1),c=at(j+1,i),d=at(j-1,i),x=a.map((v,n)=>v-b[n]),y=c.map((v,n)=>v-d[n]),q=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=Math.hypot(...q)||1;return q.map(v=>v/l*flip)},O=typeof o==='function'?o:()=>o,ids=[];
    for(let j=0;j<R;j++){const r=[];for(let i=0;i<=(ring?N:N-1);i++){const p=at(j,i),t=uv?uv(j,i,p):[i*.05,p[2]];r.push(vt(p,nm(j,i),t[0],t[1],k,O(j,i)))}ids.push(r)}
    for(let j=0;j<R-1;j++)for(let i=0;i<ids[0].length-1;i++){const a=ids[j][i],b=ids[j][i+1],c=ids[j+1][i+1],d=ids[j+1][i];flip>0?G.i.push(a,b,c,a,c,d):G.i.push(a,c,b,a,d,c)}};
  // steps. dir: 'a' or 'b', from the first height at the low end of that axis to the second at the high end
  const steps=(a0,a1,b0,b1,z0,z1,n,dir,m,base)=>{for(let i=0;i<n;i++){const t=i/n,e=(i+1)/n,z=z0<z1?lerp(z0,z1,e):lerp(z0,z1,t),lo=base??Math.min(z0,z1)-.2;dir==='a'?B(lerp(a0,a1,t),lerp(a0,a1,e),b0,b1,lo,z,m,1,'b'):B(a0,a1,lerp(b0,b1,t),lerp(b0,b1,e),lo,z,m,1,'b')}};
  // a square pier with a cap, and an urn, a ball or nothing on it
  const pier=(a,b,z0,z1,w,top,m=VK.ashlar)=>{B(a-w,a+w,b-w,b+w,z0,z1,m);B(a-w-.07,a+w+.07,b-w-.07,b+w+.07,z1,z1+.12,VK.stone);const z=z1+.12;if(top==='ball')K.lathe([a,b],[[.10,z],[.08,z+.06],[.19,z+.17],[.215,z+.29],[.17,z+.43],[.01,z+.50]],14,VK.stone);else if(top==='urn')K.lathe([a,b],[[.17,z],[.16,z+.05],[.06,z+.10],[.07,z+.17],[.20,z+.30],[.23,z+.48],[.20,z+.58],[.29,z+.68],[.27,z+.70],[.20,z+.62]],16,VK.stone)};
  // a column wound like rope
  const twist=(a,b,z0,z1,r,m,{turns=2.5,n=20,cap=VK.stone,rows=40,o=1}={})=>{const P=[];for(let j=0;j<=rows;j++){const t=j/rows,w=t*turns*2*Math.PI;P.push(Array.from({length:n},(_,i)=>{const e=i/n*2*Math.PI,g=r*(1-.10*t)*(1+(.30*Math.abs(Math.cos(e-w))-.17)*Math.min(1,t*9,(1-t)*9));return[a+Math.cos(e)*g,b+Math.sin(e)*g,lerp(z0,z1,t)]}))}skin(P,m,{ring:true,o,uv:(j,i)=>[i/n*r*6.28,j*.11]})};
  return{...K,B,flat,W_,E_,N_,S_,wall,cut,arch,fan,tube,skin,steps,pier,twist}}
// a round brick wall with holes in it. inn: seen from the inside
function bdDrum(K,r,z0,z1,holes,k,{skip=()=>false,inn=false,o=()=>1}={}){const T=new Set();for(let t=0;t<=360;t+=3)T.add(t-105);const H=holes.map(h=>{const w=Math.asin(h.w/r)/DEG;let a=h.t-w,b=h.t+w;T.add(a);T.add(b);return{a,b,z0:h.z0,z1:h.z1}}),L=[...T].filter(t=>t>=-105&&t<=255).sort((a,b)=>a-b);
  for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],m=(a+b)/2;if(b-a<.001||skip(m))continue;const cut=H.filter(h=>m>h.a&&m<h.b||m>h.a+360&&m<h.b+360||m>h.a-360&&m<h.b-360).sort((p,q)=>p.z0-q.z0);let z=z0;const seg=(p,q)=>{if(q-p<.002)return;const A=bdP(a,r),B=bdP(b,r),n=inn?-1:1,na=[Math.cos(a*DEG)*n,Math.sin(a*DEG)*n,0],nb=[Math.cos(b*DEG)*n,Math.sin(b*DEG)*n,0],ua=a*DEG*r,ub=b*DEG*r;if(inn)K.qd([...B,p],[...A,p],[...A,q],[...B,q],k,[o(p),o(p),o(q),o(q)],[[-ub,p],[-ua,p],[-ua,q],[-ub,q]],[nb,na,na,nb]);else K.qd([...A,p],[...B,p],[...B,q],[...A,q],k,[o(p),o(p),o(q),o(q)],[[ua,p],[ub,p],[ub,q],[ua,q]],[na,nb,nb,na])};for(const h of cut){seg(z,Math.max(z0,Math.min(h.z0,z1)));z=Math.max(z,Math.min(h.z1,z1))}seg(z,z1)}}
const bdWF=(K,w)=>w.t!==undefined?[K.fr(w.t,Math.sqrt(BDR*BDR-w.w*w.w)),0]:[K.fr(45,3.9),w.s];
function domeOut(scene){const K=bdKit(),{G,qd,fr,bx,lathe}=K,k=BK;
  // ----- the drum -----
  const low=BWIN.filter(w=>w.f===0&&w.t!==undefined),upp=BWIN.filter(w=>w.f===1);
  bdDrum(K,BDR,0,3.72,low,k.brick,{skip:t=>Math.abs(t-45)<30,o:z=>.62+.38*Math.min(1,z/.9)});bdDrum(K,BDR,3.72,5.46,upp,k.brick,{o:z=>1-.28*clamp((z-4.9)/.55,0,1)});
  lathe([0,0],[[BDR+.07,0],[BDR+.07,.16],[BDR,.20]],96,k.stone,{o:.7,t0:76,t1:374,sm:false});
  // carved band, soffit, cornice, gutter
  lathe([0,0],[[BDR+.03,5.44],[BDR+.03,5.84]],120,k.band,{o:.9,vv:[0,.40]});lathe([0,0],[[BDR+.03,5.84],[4.02,5.90]],120,k.stone,{o:.62,sm:false});lathe([0,0],[[4.02,5.90],[4.075,5.92],[4.075,5.965],[4.045,5.98]],120,k.stone,{o:.9,sm:false});lathe([0,0],[[4.045,5.98],[4.09,6.40]],120,k.scroll,{vv:[.015,.435]});lathe([0,0],[[4.09,6.40],[4.125,6.41],[4.125,6.46],[3.55,6.50]],120,k.stone,{sm:false});
  for(let i=0;i<48;i++){const q=bdP(i*7.5+3.75,3.90);lathe(q,[[.032,5.885],[.034,5.86],[.026,5.855]],7,k.copper,{o:.8});lathe(q,[[.004,5.745],[.030,5.76],[.046,5.79],[.040,5.83],[.024,5.858]],9,k.bulb);if(i%2===0)light(...bdW(...q),5.80,[1,.60,.24],.50,0,.3)}
  // ----- the dome -----
  {const R_=[];for(let i=0;i<=22;i++){const a=i/22*1.5708;R_.push([Math.max(.02,3.57*Math.cos(a)),6.48+2.66*Math.sin(a)])}lathe([0,0],R_,96,k.paint,{o:R_.map((q,i)=>i<2?.82+.09*i:1)})}
  // star windows: a bell-shaped copper face standing out of the dome, with a hood running back into it
  for(const t of BSTAR){const F=fr(t,BSR+.03),O=[[-.76,-.60],[-.76,-.53],[-.66,-.49],[-.565,-.36],[-.51,-.16],[-.50,0]];for(let i=1;i<=14;i++){const a=Math.PI-i/14*Math.PI;O.push([Math.cos(a)*.50,Math.sin(a)*.50])}O.push([.51,-.16],[.565,-.36],[.66,-.49],[.76,-.53],[.76,-.60]);
    const z=BSZ,g=BSK,N_=O.length,f=(q,d=0)=>F(q[0]*g,z+q[1]*g,d);for(let i=0;i<N_;i++){const p=O[i],q=O[(i+1)%N_];qd(f([0,-.1]),f(q),f(p),f([0,-.1]),k.hood,1,[[0,-.1],q,p,[0,-.1]]);if(i===N_-1)break;const m=v=>[v[0]*1.07,v[1]+.07*Math.max(0,v[1]+.1)],P=m(p),Q=m(q);qd(f(p),f(q),f(Q,.045),f(P,.045),k.copper,.8);qd(f(P,.045),f(Q,.045),f(Q,-.5),f(P,-.5),k.copper)}
    bx(F,-.82*g,.82*g,z-.67*g,z-.58*g,-.3,.075,k.copper);}
  // the copper lantern: ten posts, a ribbed onion and a spike
  {const z=9.08;lathe([0,0],[[.66,z-.02],[.66,z+.05],[.56,z+.07],[.56,z+.13],[.50,z+.14]],40,k.copper,{sm:false});lathe([0,0],[[.30,z+.1],[.28,z+.7]],20,k.copper,{o:.35});for(let i=0;i<10;i++){const q=bdP(i*36,.47);lathe(q,[[.045,z+.13],[.03,z+.18],[.027,z+.34],[.042,z+.38],[.027,z+.42],[.027,z+.54],[.05,z+.60]],8,k.copper)}
    const rib=t=>1+.055*Math.pow(Math.abs(Math.cos(t*5)),.5)-.03;lathe([0,0],[[.44,z+.60],[.55,z+.56],[.585,z+.60],[.600,z+.72],[.585,z+.86],[.525,z+1.02],[.42,z+1.16],[.28,z+1.28],[.16,z+1.36],[.085,z+1.44]],80,k.copper,{f:rib});lathe([0,0],[[.10,z+1.42],[.115,z+1.46],[.06,z+1.50],[.05,z+1.55],[.105,z+1.62],[.115,z+1.69],[.075,z+1.79],[.05,z+1.90],[.022,z+2.02],[.004,z+2.14]],16,k.copper)}
  // ----- the flat front -----
  {const F=fr(45,3.9),H=3.74,B=(a,b,z0,z1,kk=k.brick)=>qd(F(a,z0),F(b,z0),F(b,z1),F(a,z1),kk,[z0<.3?.7:1,z0<.3?.7:1,1,1],[[a,z0],[b,z0],[b,z1],[a,z1]]),E=1.95,X=[[-1.51,-.85],[-.46,.46],[.85,1.51]];
    let x=-E;for(const[a,b]of X){B(x,a,0,2.10);x=b}B(x,E,0,2.10);for(const[a,b]of[X[0],X[2]])B(a,b,0,.92);B(-E,X[1][0],2.10,2.22);B(X[1][1],E,2.10,2.22);B(-E,E,2.22,2.43,k.sold);B(-E,E,2.43,3.28);B(-E,E,3.28,3.49,k.sold);bx(F,-E,E,3.49,H,-.5,.05,k.stone);
    // the ledge behind the parapet, up to the round wall
    for(let i=0;i<8;i++){const a=-1.86+i*.465,b=a+.465,q=s=>{const d=Math.sqrt(BDR*BDR-s*s)-3.9;return F(s,3.70,d-.02)};qd(F(a,3.70,-.4),F(b,3.70,-.4),q(b),q(a),k.roof,.7)}
    bx(F,-2.3,2.3,0,BF1,.0,1.38,k.stone,.95,'b');for(const e of[-1,1]){const s=e*1.95,o=[...F(s,0,.78).slice(0,2)],P=fr(45,0,o);for(const[a,b,w0,w1]of[[BF1,BF1+.07,.29,.29],[BF1+.07,BF1+.44,.25,.29],[BF1+.44,BF1+.52,.33,.33]]){const c=(w,z)=>[P(-w,z,w),P(w,z,w),P(w,z,-w),P(-w,z,-w)],A=c(w0,a),Z=c(w1,b);for(let i=0;i<4;i++){const j=(i+1)%4;qd(A[i],A[j],Z[j],Z[i],k.pot)}qd(...Z,k.pot,.6)}
      lathe(o,[[.20,BF1+.50],[.31,BF1+.60],[.36,BF1+.72],[.34,BF1+.84],[.25,BF1+.95],[.12,BF1+1.02],[.01,BF1+1.04]],22,k.mum,{f:t=>1+.06*Math.sin(t*5+e)+.04*Math.sin(t*9)})}
    // mailbox beside the door, and the porch light over it
    bx(F,.60,.80,1.28,1.62,0,.12,k.iron);bx(F,-.07,.07,2.66,2.80,0,.10,k.iron);lathe(F(0,0,.13).slice(0,2),[[.02,2.56],[.055,2.58],[.075,2.64],[.05,2.70]],12,k.bulb);light(...bdDW(4.06),2.63,[1,.76,.46],.8,0,.1)}
  // ----- windows and the door: white frames, thin bars, stone sills -----
  const glass=[];for(const w of BWIN){const[F,c]=bdWF(K,w),W=w.w,{z0,z1}=w,D=-.20,a=c-W,b=c+W;   // the brick turns the corner first
    qd(F(a,z0,0),F(a,z0,D),F(a,z1,D),F(a,z1,0),k.brick,.62,[[0,z0],[.2,z0],[.2,z1],[0,z1]]);qd(F(b,z0,D),F(b,z0,0),F(b,z1,0),F(b,z1,D),k.brick,.62,[[0,z0],[.2,z0],[.2,z1],[0,z1]]);qd(F(a,z1,D),F(b,z1,D),F(b,z1,0),F(a,z1,0),k.stone,.45);bx(F,a-.05,b+.05,z0-.10,z0,D,.07,k.stone,.95);
    const f=.055,q=-.05;bx(F,a,a+f,z0,z1,-.15,q,k.white,.95);bx(F,b-f,b,z0,z1,-.15,q,k.white,.95);bx(F,a+f,b-f,z1-f,z1,-.15,q,k.white,.95);bx(F,a+f,b-f,z0,z0+f*1.2,-.15,q,k.white,.95);
    const A=a+f,B=b-f,Z0=z0+f*1.2,Z1=z1-f;for(let i=1;i<w.nx;i++){const s=lerp(A,B,i/w.nx);bx(F,s-.011,s+.011,Z0,Z1,-.125,-.085,k.white,.9)}for(let i=1;i<w.ny;i++){const z=lerp(Z0,Z1,i/w.ny),h=w.ny===4&&i===2?.022:.011;bx(F,A,B,z-h,z+h,-.125,-.085+(h>.02?.012:0),k.white,.9)}glass.push([F(A,Z0,-.105),F(B,Z0,-.105),F(B,Z1,-.105),F(A,Z1,-.105)])}
  {const F=fr(45,3.9),D=-.24;for(const e of[-1,1]){const s=e*.46;e<0?qd(F(s,BF1,0),F(s,BF1,D),F(s,2.22,D),F(s,2.22,0),k.brick,.6):qd(F(s,BF1,D),F(s,BF1,0),F(s,2.22,0),F(s,2.22,D),k.brick,.6);bx(F,e<0?-.46:.40,e<0?-.40:.46,BF1,2.22,-.17,.015,k.white)}bx(F,-.46,.46,2.16,2.25,-.17,.02,k.white);bx(F,-.44,.44,BF1,BF1+.02,-.24,.03,k.stone)}
  // ----- the posts: brick, then a stone cap with four carved half-rounds and a small dome -----
  const post=(F,w,d0,d1,H,o=1)=>{bx(F,-w,w,0,H,d0,d1,k.brick,o,'tb');bx(F,-w-.05,w+.05,0,.18,d0,d1+.05,k.stone,.8,'b');const c=d1-w-.02,W=w+.035,R=W*.98,z=H+.30;bx(F,-W,W,H,z,c-W,c+W,k.stone,.95,'t');if(c-W>d0)bx(F,-w,w,H-.02,H+.10,d0,c-W+.02,k.stone,.8);
    const n=14,A=i=>{const a=Math.PI*i/n;return[Math.cos(a)*R,Math.sin(a)*R*.92]};for(let i=0;i<n;i++){const[p0,y0]=A(i),[p1,y1]=A(i+1);qd(F(p0,z+y0,c+W),F(p1,z+y1,c+W),F(p1,z+y1,c-W),F(p0,z+y0,c-W),k.stone);qd(F(W,z+y0,c-p0),F(W,z+y1,c-p1),F(-W,z+y1,c-p1),F(-W,z+y0,c-p0),k.stone);
      for(const[g,x]of[[(s,y)=>F(s,z+y,c+W+.004),1],[(s,y)=>F(W+.004,z+y,c-s),1],[(s,y)=>F(-W-.004,z+y,c+s),1],[(s,y)=>F(-s,z+y,c-W-.004),1]])qd(g(0,-.02),g(p0,y0),g(p1,y1),g(0,-.02),k.fan,x,[[0,0],[p0/R,y0/R],[p1/R,y1/R],[0,0]])}
    const o2=F(0,0,c).slice(0,2);lathe(o2,Array.from({length:9},(_,i)=>{const a=i/8*1.5708;return[Math.max(.01,Math.cos(a)*W*.93),z+.16+Math.sin(a)*(W*.80+.09)]}),24,k.stone);return[o2,z]};
  for(const t of[135,-45,-105])post(fr(t,0),.40,3.62,4.72,4.60);for(const s of[-2.2,2.2])post(fr(45,0,bdD(0,s)),.385,2.9,4.14,4.60);
  // carved squares over the ground floor windows
  for(const w of low){const F=fr(w.t,Math.sqrt(BDR*BDR-.16)),h=.40;bx(F,-h,h,2.22,3.02,-.05,.035,k.stone,1);qd(F(-h+.03,2.25,.037),F(h-.03,2.25,.037),F(h-.03,2.99,.037),F(-h+.03,2.99,.037),k.plaque,1,[[0,0],[1,0],[1,1],[0,1]])}
  // ----- the way through to the old garage -----
  {const S=fr(-90,0),Nn=fr(90,0);bx(Nn,3.02,10.95,0,3.5,1.78,2.0,k.brick,1,'b');bx(S,-10.95,-2.92,0,3.5,1.98,2.2,k.brick,1,'b');for(let i=0;i<8;i++){const A=bdP(145+i*8.75,3.5),B=bdP(145+(i+1)*8.75,3.5);qd([-10.95,B[1],3.44],[...B,3.44],[...A,3.44],[-10.95,A[1],3.44],k.roof,.8)}for(const[F,d,e]of[[Nn,2.0,1],[S,2.2,-1]]){bx(F,e>0?3.04:-10.95,e>0?10.95:-2.94,3.5,3.60,d-.30,d+.05,k.stone);for(const s of[5.1,7.1,9.1]){const x=e*s;bx(F,x-.42,x+.42,2.35,3.02,d-.05,d+.02,k.white);qd(F(x-.36,2.41,d+.025),F(x+.36,2.41,d+.025),F(x+.36,2.96,d+.025),F(x-.36,2.96,d+.025),k.pane);bx(F,x-.012,x+.012,2.41,2.96,d,d+.035,k.white);bx(F,x-.50,x+.50,2.24,2.35,d,d+.05,k.stone)}}}
  // the garage itself: brick posts with the same caps, three old car bays facing the lot, the bar's wood front on 2nd Street
  {const[A,B,Cc,Dd]=BDWR,H=4.35,rect_=(z)=>BDWR.map(q=>[...q,z]);qd(...rect_(4.12),k.roof,.85);
    const E=fr(0,0,[-10.87,0]),Wd=fr(180,0,[-16.78,0]),So=fr(-90,0,[0,-12.4]),No=fr(90,0,[0,9.72]);bx(Wd,-9.72,12.4,0,H,-.3,0,k.brick,1,'b');bx(So,-16.78,-10.87,0,H,-.3,0,k.brick,1,'b');bx(E,-12.4,9.72,3.35,H,-.3,0,k.brick);bx(E,1.95,9.72,0,3.35,-.3,0,k.brick,1,'b');
    for(const[F,a,b]of[[E,-12.45,9.77],[Wd,-9.77,12.45],[So,-16.83,-10.82],[No,10.82,16.83]])bx(F,a,b,H,H+.12,-.36,.06,k.stone);
    for(let i=0;i<3;i++){const s=-12.0+i*3.3;bx(E,s,s+2.9,3.02,3.36,-.3,.03,k.stone);qd(E(s,0,-.14),E(s+2.9,0,-.14),E(s+2.9,3.02,-.14),E(s,3.02,-.14),k.tan,[.6,.6,.8,.8]);for(const z of[1.05,2.05])bx(E,s,s+2.9,z,z+.07,-.14,-.10,k.tan,.9);bx(E,s-.4,s,0,3.36,-.3,0,k.brick,1,'b')}
    bx(E,-2.5,-2.2,0,3.36,-.3,0,k.brick,1,'b');for(const s of[-12.2,-8.9,-5.6,-2.35])post(fr(0,0,[-10.87,s]),.33,-.2,.30,4.15);for(const s of[2.4,9.4])post(fr(0,0,[-10.87,s]),.33,-.2,.30,4.15);
    // north end: a dark wood storefront under brick
    bx(No,10.87,16.78,2.95,H,-.3,0,k.brick);bx(No,10.87,11.25,0,2.95,-.3,0,k.brick,1,'b');bx(No,16.40,16.78,0,2.95,-.3,0,k.brick,1,'b');bx(No,11.25,16.40,0,.62,-.3,-.08,k.iron);bx(No,11.25,16.40,2.62,2.95,-.3,-.04,k.iron);for(const s of[11.25,12.7,13.3,14.35,14.95,16.28])bx(No,s,s+.12,.62,2.62,-.3,-.08,k.iron);for(const[a,b]of[[11.37,12.7],[13.42,14.35],[15.07,16.28]])qd(No(a,.62,-.16),No(b,.62,-.16),No(b,2.62,-.16),No(a,2.62,-.16),k.pane);
    // patio on the 2nd Street side: a yellow wall, a gate, and vines that have won
    bx(No,4.6,10.87,0,1.95,-1.35,-1.1,k.stucco,1,'b');bx(No,4.55,10.87,1.95,2.05,-1.4,-1.05,k.stone);const Ea=fr(0,0,[-4.6,0]);bx(Ea,2.0,8.6,0,1.95,-.25,0,k.stucco,1,'b');bx(Ea,2.0,8.65,1.95,2.05,-.3,.05,k.stone);bx(Ea,4.4,5.6,.05,1.98,-.02,.03,k.tan,.8);
    let n=0;const bush=(a,b,z,r,h)=>{n++;const j=n*7.3;lathe([a,b],Array.from({length:8},(_,i)=>{const t=-1.3+i/7*2.87;return[Math.max(.02,Math.cos(t)*r*(1+.16*Math.sin(i*2.3+j))),z+h*.5+Math.sin(t)*h*.5]}),16,k.leaf,{f:t=>1+.16*Math.sin(t*3+j)+.13*Math.sin(t*7+j*2)+.09*Math.sin(t*11+j),o:[.4,.5,.65,.8,.9,1,1,1]})};
    for(let i=0;i<13;i++){const u=h01(i+901),v=h01(i+951);bush(-4.75-i*.47,8.42+u*.22,1.55+v*.35-u*.3,.30+v*.22,.55+u*.7)}for(const[a,b,z,r,h]of[[-4.5,7.5,1.3,.42,1],[-4.48,6.5,1.6,.34,.7],[-4.35,3.2,0,.42,.8],[-4.3,2.5,1.5,.32,.8]])bush(a,b,z,r,h);treeList.push([...bdW(-7.3,5.7),.58,1.3,.35],[...bdW(-9.3,4.3),.5,4.1,.7]);
    for(let i=0;i<9;i++)light(...bdW(-10.4+i*.72,6.9+Math.sin(i*1.7)*.5),2.75+.2*Math.sin(i*2.1),[.30,1,.45],.32,0,.4);flood(...bdW(-7.4,5.6),[.25,1,.42],5,.09)}
  const body=K.mesh(mat({...BLUED,side:THREE.FrontSide}));body.castShadow=body.receiveShadow=true;scene.add(body);
  // glass: real panes you can see through once the room is up, a lit stand-in before that and from far away
  const gm=m=>{const g=new THREE.BufferGeometry(),p=[],n=[],b=[],u=[],ix=[];let i=0;const F=bdKit().fr(45,3.9);for(const q of m){const e=[q[1][0]-q[0][0],q[1][1]-q[0][1]],l=Math.hypot(...e),nn=[e[1]/l,-e[0]/l];q.forEach((c,j)=>{const w=bdW(c[0],c[1]);p.push(w[0],c[2],-w[1]);n.push(nn[0]*BDE[0]+nn[1]*BDN[0],0,-(nn[0]*BDE[1]+nn[1]*BDN[1]));b.push(BK.pane,1);u.push(j===1||j===2?l:0,c[2])});ix.push(i,i+1,i+2,i,i+2,i+3);i+=4}for(const[k_,a,s]of[['position',p,3],['normal',n,3],['aB',b,2],['aU',u,2]])g.setAttribute(k_,new THREE.BufferAttribute(new Float32Array(a),s));g.setIndex(ix);return g};
  const F=fr(45,3.9),shut=[F(-.40,BF1,-.12),F(.40,BF1,-.12),F(.40,2.16,-.12),F(-.40,2.16,-.12)];
  domePane=new THREE.Mesh(gm([...glass,shut]),mat({...BLUED,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}));domeGlass=new THREE.Mesh(gm(glass),mat({transparent:true,depthWrite:false,side:THREE.DoubleSide,color:'vec3 n=N;float back=dot(V,n)<0.?1.:0.;if(back>.5)n=-n;float F=.045+.955*pow(1.-max(dot(V,n),0.),5.);vec3 r=back>.5?vec3(0.):cityR(vW+n*2.4,reflect(-V,n));float a=back>.5?.02+.10*F:clamp(F+.02,0.,1.);diffuseColor=vec4(vec3(0.),a);glow=r*F/max(a,.02);'}));domeGlass.visible=false;domeGlass.renderOrder=3;scene.add(domePane,domeGlass);
  // the plain neon in the bar window, warm light on the ground, and how the map knows it
  mark(circ(...BD0,4.05),9.1,'The Blue Dome',[92,160,205]);flood(...bdDW(6.2),[1,.60,.27],11,.42);flood(...bdW(5,-4),[1,.58,.25],9,.22);flood(...bdW(-1,6.5),[1,.58,.25],8,.18)}
// every frame: how close you are, whether the room shows, and the ride up and down the stair
function domeStep(dt){const p=camera.position,[a,b]=bdL(p.x,-p.z),d=Math.hypot(a,b,p.y*.7);dm.near=d;dm.inside=mode==='street'&&eye.in==='dome';const on=ROOMS.dome.ok&&(dm.inside||d<36);domePane.visible=!on;domeGlass.visible=on;if(domeG)domeG.visible=on;if(on)domeRoomStep(a,p.y,b);
  {const w=W/Hh<.8,big=dm.inside||ch.inside,f=(w?56:42)+(dm.inside?13:ch.inside?14:0);if((big||dm.wide)&&Math.abs(camera.fov-f)>.02){camera.fov+=(f-camera.fov)*Math.min(1,dt*(big?4:9));dm.wide=big||Math.abs(camera.fov-f)>.05;if(!dm.wide)camera.fov=f;camera.updateProjectionMatrix()}}   // a small room, or a very tall one, needs a wider look
  dm.bump=Math.max(0,dm.bump-1);if(dm.inside&&!dm.up&&dm.bump>14&&!go&&!glide)bdClimb();if(dm.up&&!dm.inside)dm.up=null;const c=dm.up;if(!c)return;c.t=Math.min(1,c.t+dt/(calm?.01:c.s));let k=c.t*c.P[c.P.length-1][4],i=1;while(i<c.P.length-1&&c.P[i][4]<k)i++;const A=c.P[i-1],B=c.P[i],f=clamp((k-A[4])/(B[4]-A[4]||1),0,1),w=bdW(lerp(A[0],B[0],f),lerp(A[1],B[1],f));eg.x=w[0];eg.y=w[1];eg.z=lerp(A[2],B[2],f);
  if(!dragT){const t=near2(eg.a,lerp(A[3],near2(A[3],B[3]),f));eg.a+=(t-eg.a)*Math.min(1,dt*3.2);eg.p+=((c.up?.10:-.16)*(1-c.t)-eg.p)*Math.min(1,dt*2)}if(c.t>=1){dm.up=null;dm.bump=0;eg.z=c.up?BF2:BF1}}
// walk around the stair, one step after another. The bottom and top steps both open toward the middle of the room
const BST0=16,BSTN=15,BSTW=322/14;
function bdClimb(){const up=eg.z<1.7,[a,b]=bdL(eg.x,eg.y),R_=.56,at=(t,z)=>[BSTA[0]+Math.cos(t*DEG)*R_,BSTA[1]+Math.sin(t*DEG)*R_,z],Q=[];for(let i=0;i<=28;i++){const u=i/28;Q.push(at(BST0+8+u*318,lerp(BF1+.1,BF2,u)))}const top=[BSTA[0]+Math.cos((BST0-12)*DEG)*1.32,BSTA[1]+Math.sin((BST0-12)*DEG)*1.32,BF2],low=[BSTA[0]+Math.cos((BST0+14)*DEG)*1.32,BSTA[1]+Math.sin((BST0+14)*DEG)*1.32,BF1];
  let P=up?[[a,b,BF1],low,...Q,top]:[[a,b,BF2],top,...Q.reverse(),low];if(Math.hypot(P[0][0]-P[1][0],P[0][1]-P[1][1])<.12)P.shift();let L=0;P=P.map((q,i)=>{if(i)L+=Math.hypot(q[0]-P[i-1][0],q[1]-P[i-1][1],q[2]-P[i-1][2]);const n=P[i+1]||q,m=P[i+1]?q:P[i-1],h=Math.atan2(n[0]-m[0],n[1]-m[1]);return[...q,h-22.853*DEG,L]});go=glide=null;dm.up={t:0,s:up?5.2:4.6,P,up}}
