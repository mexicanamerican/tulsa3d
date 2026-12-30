// ---------- inside the Mayo Hotel: up the steps, through the hall, and into the two-story lobby ----------
// Drawn from photographs of the lobby as it is today: white piers with green marble feet, plaid curtains two stories tall, four iron lanterns, a ceiling of
// plaster beams with leaded glass between them, and the double stair at the far end. The room was rebuilt for the 2009 reopening. Its size here is worked out
// from the light court above it and from the photographs. The glass and the plaster are patterns drawn for this model.
// Shader positions: x east, y up, z south (so -z runs into the building), in metres from the middle of the front doors.
const MYM={uCam:{value:new V3()},uDay:U.uDay,uN:U.uN,uT:U.uT,uZen:U.uZen,uHor:U.uHor,uSt:U.uSt,uFlA:U.uFlA};
const MI={wall:0,ceil:1,floor:2,green:3,cream:4,drape:5,brass:6,iron:7,sconce:8,shade:9,glass:10,cove:11,dent:12,berry:13,must:14,white:15,wood:16,rug:17,crys:18,step:19,day:20,door:21,shell:22,disc:23,amber:24,carp:25,out:26,bulb:27,clear:28,pil:29,street:31,rail:40,cage:41};
const MSHR=`uniform vec3 uCam,uZen,uHor,uFlA;uniform float uDay,uN,uT,uSt;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float mR(float x,float w){return 1.-smoothstep(w*.4,w,abs(x));}
const float F0=${MYF.toFixed(2)},MZ=${MYZ.toFixed(2)},MC=${MYC.toFixed(2)};
const vec3 WARM=vec3(1.,.80,.57);
vec3 sky(){vec3 s=uZen*.55+uHor*.55;return mix(s,vec3(dot(s,vec3(.3,.55,.15)))*vec3(1.02,1.,.98),.5)*(1.-.35*uSt)+uFlA*.8;}
float near4(float b){return 18.3+5.6*clamp(floor((b-15.5)/5.6),0.,3.);}
// light arriving at a point: the lanterns, the wall lamps, the glow of the coves, the daylight from the far doors
vec3 irr(vec3 p,vec3 n){float b=-p.z,A=abs(p.x);vec3 c,L;float d;
 if(b<15.1){c=WARM*(.21+.05*n.y);L=vec3(0.,F0+4.1,-7.4)-p;d=dot(L,L);c+=vec3(1.,.72,.42)*max(dot(n,L*inversesqrt(d))*.7+.3,0.)*7.5/(d+5.)*smoothstep(14.,9.,b);
  for(int i=0;i<3;i++){L=vec3((float(i)-1.)*3.6,F0+4.0,-12.6)-p;d=dot(L,L);c+=WARM*max(dot(n,L*inversesqrt(d))*.75+.25,0.)*2.3/(d+1.6)*smoothstep(8.6,10.4,b);}
  L=vec3(0.,2.4,-.2)-p;d=dot(L,L);c+=sky()*uDay*max(dot(n,L*inversesqrt(d)),0.)*2.2/(d+2.);return c;}
 bool up=p.y>MZ-.32,aisle=A>5.2,back=b>38.2;
 c=WARM*(aisle?.17:.13)*(1.+.16*n.y)+vec3(1.,.70,.42)*.10*max(-n.y,0.);
 for(int i=0;i<4;i++){L=vec3(0.,F0+5.3,-(18.3+5.6*float(i)))-p;d=dot(L,L);float s=max(dot(n,L*inversesqrt(d))*.72+.28,0.)*(aisle&&!up?.45:1.);c+=vec3(1.,.82,.58)*s*5.6/(d+7.);}
 {float k=15.5+5.6*floor((b-15.5)/5.6+.5);k=clamp(k,15.5,37.9);float X=sign(p.x)*(aisle?5.85:4.45);L=vec3(X,F0+2.95,-k)-p;d=dot(L,L);c+=vec3(1.,.70,.38)*max(dot(n,L*inversesqrt(d))*.7+.3,0.)*(up?0.:.62)/(d+.30);
  float m=near4(b);if(aisle){L=vec3(sign(p.x)*7.2,up?MZ+2.9:MZ-.5,-m)-p;d=dot(L,L);c+=WARM*max(dot(n,L*inversesqrt(d))*.7+.3,0.)*2.1/(d+1.3);}}
 if(!aisle||up)c+=vec3(1.,.75,.48)*.48*smoothstep(F0+6.6,F0+8.8,p.y)*(.55+.45*max(-n.y,0.));
 if(b>36.){for(int i=0;i<2;i++){L=vec3(i==0?-2.4:2.4,F0+2.7,-41.5)-p;d=dot(L,L);c+=vec3(1.,.72,.42)*max(dot(n,L*inversesqrt(d))*.7+.3,0.)*1.7/(d+1.);}
  for(int i=0;i<3;i++){L=vec3((float(i)-1.)*3.1,MZ+1.3,-47.3)-p;d=dot(L,L);c+=sky()*uDay*max(dot(n,L*inversesqrt(d)),0.)*2.6/(d+1.6);L=vec3((float(i)-1.)*3.1+1.55,MZ+2.5,-47.)-p;d=dot(L,L);c+=WARM*max(dot(n,L*inversesqrt(d))*.7+.3,0.)*(p.y>MZ-.2?1.1:.35)/(d+1.);}}
 c+=sky()*uDay*.05*max(n.y,0.)*(aisle?0.:1.);
 return c;}
// a quick look along a line through the room, for anything polished
vec3 look(vec3 p,vec3 d){float b=-p.z;vec3 q;float t;
 if(b<15.){float w=b<10.2?6.9:8.6,h=b<10.2?F0+5.:F0+4.15;t=min((w-p.x*sign(d.x))/max(abs(d.x),1e-3),(h-p.y)/max(d.y,1e-3));float zt=d.z<0.?(30.+p.z)/max(-d.z,1e-3):(-.2-p.z)/max(d.z,1e-3);t=min(t,zt);q=p+d*t;vec3 c=irr(q-d*.3,-d)*vec3(.62,.55,.45)*(q.y<F0+1.9&&t<zt?.35:1.);vec3 L=vec3(0.,F0+4.,-7.4)-p;float a=max(dot(normalize(L),d),0.);return c+vec3(1.,.75,.42)*pow(a,140.)*1.6;}
 float tw=(4.95-p.x*sign(d.x))/max(abs(d.x),1e-3),tc=(MC-p.y)/max(d.y,1e-3),te=(d.z<0.?43.+p.z:-15.5-p.z)/max(abs(d.z),1e-3);t=min(tw,min(tc,te));q=p+d*t;vec3 c;float Q=-q.z;
 if(t==tw&&Q>15.){float k=abs((fract((Q-15.5)/5.6+.5)-.5)*5.6);bool pier=k<.5;c=pier?(q.y<F0+2.?vec3(.03,.045,.035):vec3(.62,.57,.49)):k<1.4?vec3(.16,.12,.085):(q.y>MZ-.6&&q.y<MZ+.3?vec3(.6,.55,.47):vec3(.30,.24,.17));c*=irr(q-d*.4,-d);c+=vec3(1.,.72,.38)*1.5*step(k,.17)*step(abs(q.y-F0-2.85),.5);}
 else if(t==tc)c=vec3(.6,.54,.44)*irr(q-d*.4,-d)*.9;else c=vec3(.60,.50,.36)*irr(q-d*.5,-d);
 for(int i=0;i<4;i++){vec3 L=vec3(0.,F0+5.3,-(18.3+5.6*float(i)))-p;float l=length(L),a=max(dot(L/l,d),0.);c+=vec3(1.,.78,.46)*smoothstep(1.35/l,.35/l,acos(min(a,1.)))*1.1;}
 return c;}
vec3 marb(vec2 u,vec3 a,vec3 b,float s){float v=abs(vn(u*1.7*s+3.*vn(u*.9*s))-.5)*2.,w=abs(vn(u*4.1*s+2.*vn(u*2.3*s)+9.)-.5)*2.;return mix(b,a,smoothstep(0.,.07,v)*.45+.55*smoothstep(-.02,.06,w))*(.93+.14*vn(u*1.1*s));}
// the scrolls in the plaster: a vine that waves along, with a curl in every bend
float vine(vec2 u){float x=u.x*2.3,y=(u.y-.5)*1.9,s=sin(x*3.1416),h=mR(y-.36*s,.10);vec2 c=vec2(fract(x)-.5,y+(mod(floor(x),2.)<1.?-1.:1.)*-.22);float r=length(c*vec2(.75,1.)),a=atan(c.y,c.x);h=max(h,mR(r-.13-.045*a/3.1416,.055));h=max(h,mR(r-.35-.05*cos(a*7.),.05)*step(.12,abs(c.y)));return h;}`;
const MVS=`attribute vec2 aB;attribute vec2 aU;varying vec2 vB,vU;varying vec3 vP,vN;void main(){vP=position;vN=normal;vB=aB;vU=aU;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const MFS=MSHR+`varying vec2 vB,vU;varying vec3 vP,vN;
void main(){vec3 p=vP,n=normalize(vN),V=normalize(uCam-p);if(dot(n,V)<0.)n=-n;int K=int(vB.x+.5);float ao=vB.y,b=-p.z,al=1.,gl=0.,gb=0.;vec2 u=vU;vec3 c=vec3(.5),e=vec3(0.),T=normalize(vec3(n.z,0.,-n.x)+1e-5);float F=pow(1.-max(dot(n,V),0.),5.),fx=fwidth(u.x)+fwidth(u.y);
 if(K==0){c=vec3(.640,.585,.500)*(.97+.05*vn(u*2.));if(abs(p.x)>5.3&&p.y>MZ)c=vec3(.560,.430,.265)*(.96+.06*vn(u*3.));else if(abs(p.x)>8.||b<15.)c=vec3(.600,.500,.360)*(.96+.06*vn(u*3.));ao*=mix(.72,1.,smoothstep(F0,F0+1.1,p.y));}
 else if(K==1){c=vec3(.650,.590,.490);}
 else if(K==2){ // pale marble tile with a small black square at every corner, and black bands around the room
  vec2 g=p.xz/.46,f=fract(g)-.5,i=floor(g+.5),q=fract(g+.5)-.5;float w=(fwidth(p.x)+fwidth(p.z))/.46*.7,d=max(abs(q.x),abs(q.y)),k=smoothstep(.135+w,.135-w,d),j=max(mR(abs(f.x)-.5,.012+w),mR(abs(f.y)-.5,.012+w))*(1.-smoothstep(.05,.3,w));float r=h1(floor(g)+7.);
  c=marb(p.xz+r*5.,vec3(.640,.590,.495),vec3(.555,.500,.405),1.8)*(.90+.16*r)*(1.-.30*j);c=mix(c,vec3(.018,.020,.019),k*mix(1.,.75,smoothstep(.1,.5,w)));
  float A=abs(p.x),bd=0.;if(b>15.1){bd=max(step(abs(A-4.28),.10),step(abs(A-6.02),.10))*step(b,41.);bd=max(bd,step(abs(b-15.5),.55)*step(abs(abs(b-15.5)-.42),.09)*step(A,8.8));}else if(b>4.){bd=max(step(abs(A-4.9),.09)*step(b,10.),step(abs(b-10.2),.14));}if(bd>.5)c=marb(p.xz,vec3(.020,.034,.026),vec3(.10,.17,.12),2.5);
  ao*=mix(.55,1.,smoothstep(0.,.6,min(abs(8.9-A),b>38.?abs(42.-b)+step(A,1.7)*9.:9.)));gl=.62;gb=1.;}
 else if(K==3){c=marb(vec2(u.x+p.y*.3,u.y*.8+u.x*.7),vec3(.011,.022,.017),vec3(.075,.115,.085),2.3);gl=.42;}
 else if(K==4){c=marb(u*vec2(1.,.45)+p.y*.2,vec3(.640,.560,.440),vec3(.560,.465,.335),1.3);c*=1.-.22*mR((fract(u.x/1.22)-.5)*1.22-.0,.010+fx)*step(41.5,b);gl=.22;}
 else if(K==5){ // plaid curtains
  vec2 q=vec2(u.x,p.y);float x=fract(q.x/.62),y=fract(q.y/.70),a=.5*(smoothstep(.10,.13,x)-smoothstep(.52,.55,x)+smoothstep(.10,.13,y)-smoothstep(.52,.55,y)),l=max(mR(x-.76,.05),mR(y-.78,.05));vec3 lt=vec3(.420,.335,.225),dk=vec3(.080,.055,.040);c=mix(lt,dk,a*.92);c=mix(c,vec3(.52,.44,.33),l*.5);c*=.86+.2*vn(vec2(u.x*60.,p.y*60.))*(1.-smoothstep(.01,.05,fx));}
 else if(K==6){vec3 m=vec3(.78,.55,.25);c=m*.25;e=m*look(p,reflect(-V,n))*.75;}
 else if(K==7){c=vec3(.030,.027,.025);gl=.10;}
 else if(K==8){float s=mR(fract(u.x/.055)-.5,.35)*.25;c=vec3(.3);e=vec3(1.,.76,.42)*(1.05+.7*exp(-pow((u.y-.5)*2.4,2.)))*(1.-s);}
 else if(K==9){c=vec3(.5);e=vec3(1.,.80,.52)*(.72+.42*u.y);}
 else if(K==10){ // leaded glass in the ceiling: a dark border, then a flower in the middle. u: metres from the middle of each panel, vB.y its half height
  vec2 q=abs(u);float X=.64,Y=.92,d=min(X-q.x,Y-q.y),r=length(u),a=atan(u.y,u.x),w=.010+fx*.5,ld=max(max(mR(d-.15,w),mR(d-.02,w)),mR(d-.24,w));vec3 g=vec3(.70,.62,.42)*(.7+.35*h1(floor(u*6.)));if(d<.24)g=vec3(.03,.10,.06);if(d<.15)g=mix(vec3(.02,.05,.035),vec3(.42,.10,.04),step(.5,fract((q.x>X-.16?u.y:u.x)*2.6))*.8);
  float pe=.17+.08*cos(a*4.),le=.34+.09*cos(a*4.+3.1416);if(d>.24){if(r<le)g=vec3(.05,.15,.07);if(r<pe)g=vec3(.42,.08,.04);if(r<.06)g=vec3(1.,.66,.16);ld=max(ld,max(mR(r-le,w),max(mR(r-pe,w),mR(r-.06,w))));ld=max(ld,max(mR(u.x,w),mR(u.y,w))*step(le,r));}
  c=vec3(.012);e=g*(1.-ld)*(WARM*(.50+.30*uN)+sky()*uDay*.55);gl=.06;ao=1.;}
 else if(K==11||K==12){if(K==12){float x=abs(fract(u.x/.15)-.5),f=1.-smoothstep(.03,.12,fx);c=vec3(.62,.55,.44)*mix(.8,mix(.48,1.,smoothstep(.34,.28,x)),f);}
  else{float f=1.-smoothstep(.02,.10,fx),h=vine(u)*step(.04,u.y)*step(u.y,.96),hx=vine(u+vec2(.015,0.))-vine(u),hy=vine(u+vec2(0.,.015))-vine(u);n=normalize(n-(T*hx+vec3(0.,hy,0.))*1.7*f);c=mix(vec3(.590,.520,.410),vec3(.660,.560,.395),h*f+.4*(1.-f));c*=mix(1.,.86+.16*h,f);e=vec3(1.,.74,.44)*c*.13;}}
 else if(K==13){c=vec3(.215,.010,.042)*(.72+.5*vn(u*vec2(7.,3.))+1.1*F);}
 else if(K==14){c=vec3(.330,.200,.055)*(.85+.3*vn(u*9.));gl=.12;}
 else if(K==15){c=vec3(.66,.63,.57)*(.92+.12*vn(u*22.));}
 else if(K==16){c=mix(vec3(.050,.022,.011),vec3(.120,.055,.026),vn(vec2(u.x*3.,u.y*38.)));gl=.25;}
 else if(K==17){vec2 q=u;float d=min(q.x,q.y);c=mix(vec3(.330,.270,.195),vec3(.400,.335,.250),vn(p.xz*2.4)*.5+.5*vn(p.xz*41.));}
 else if(K==18){float s=h1(floor(vec2(u.x*40.,p.y*46.))),t=h1(floor(vec2(u.x*40.,p.y*46.))+floor(dot(V.xz,vec2(9.,7.))*3.));c=vec3(.25,.21,.16);e=vec3(1.,.80,.52)*(.20+1.1*pow(s,3.)+1.6*step(.93,t));}
 else if(K==19){c=marb(p.xz*1.3+p.y,vec3(.600,.548,.455),vec3(.525,.470,.380),1.6)*(1.-.4*mR(u.y-.02,.02)*step(.5,abs(n.y)));gl=.25;}
 else if(K==31){ // the street, through the open door
  float y=u.y;vec3 S=sky()*uDay;e=mix(S*vec3(.42,.38,.33),S*mix(vec3(.55,.50,.44),vec3(1.1),step(.62,vn(vec2(floor(u.x*3.),2.))+.0)),smoothstep(.75,.80,y))*(.8+.3*vn(u*4.))+vec3(1.,.72,.40)*uN*(.10+.16*vn(u*vec2(2.,1.))*smoothstep(.2,.8,y));c=vec3(.02);}
 else if(K==20||K==26){float m=max(mR(abs(u.x)-.0,.030),max(mR((fract(u.y/.52)-.5)*.52,.018),mR(abs(u.x)-.27,.014)));vec3 s=sky()*uDay*1.35*(.75+.35*smoothstep(0.,2.4,u.y))+vec3(.030,.034,.05)*uN+vec3(1.,.66,.34)*uN*.20*vn(u*3.+2.);if(K==26){m=0.;s*=.6;s+=vec3(1.,.75,.45)*.12*uN;}c=vec3(.02);e=s*(1.-m);gl=.12;}
 else if(K==21){c=vec3(.030,.026,.022);gl=.22;}
 else if(K==22){ // plaster fans over the doors and in the arches upstairs. u: metres from the middle of the arch, and up
  float r=length(u),a=atan(u.x,u.y),h=0.;h=max(mR(r-.96,.05),mR(r-.80,.03));float s=abs(fract(a*9./3.1416+.5)-.5);h=max(h,(1.-smoothstep(.18,.42,s))*smoothstep(.30,.42,r)*smoothstep(.76,.68,r)*.8);h=max(h,mR(r-.24,.05)+mR(r-.10,.06)*.8);h*=step(-.02,u.y);c=mix(vec3(.500,.390,.240),vec3(.660,.560,.400),h)*(.72+.34*h);}
 else if(K==23){float r=length(u);c=vec3(.5);e=vec3(1.,.82,.56)*(1.1+.7*smoothstep(.5,.0,r))*(.80+.25*sin(atan(u.y,u.x)*24.)*step(.28,r));}
 else if(K==24){vec2 q=vec2(u.x/.085,p.y/.085);q=vec2(q.x+q.y,q.x-q.y)*.5;float m=max(mR(fract(q.x)-.5,.16),mR(fract(q.y)-.5,.16));c=vec3(.03);e=vec3(1.,.60,.20)*(1.-m)*1.35;}
 else if(K==25){c=mix(vec3(.150,.085,.060),vec3(.215,.135,.095),.5*vn(p.xz*3.)+.5*vn(p.xz*47.));}
 else if(K==27){c=vec3(1.);e=vec3(1.,.80,.50)*3.4;}
 else if(K==28){al=.10+.5*F;c=vec3(.2);e=look(p,reflect(-V,n))*(.05+.6*F);}
 else if(K==29){c=marb(u*vec2(1.,.6)+7.,vec3(.690,.625,.520),vec3(.570,.490,.380),.9);gl=.16;ao*=mix(.75,1.,smoothstep(F0,F0+.8,p.y));}
 else if(K==40){ // iron rails: uprights with a scroll between every few. u: metres along, and up from the bottom of the panel
  float w=fwidth(u.x)*.7,x=(fract(u.x/.125)-.5)*.125,m=smoothstep(.011+w,.011-w,abs(x));float X=(fract(u.x/.75)-.5)*.75;vec2 q=vec2(X,u.y-.44);float r=length(q),a=atan(q.y,abs(q.x));if(abs(X)<.19){m=max(mR(r-.115-.02*a,.022+w),mR(r-.045,.018+w));m=max(m,mR(X,.012+w)*step(.17,abs(q.y)));m=max(m,mR(abs(X)-.185,.012+w));}m=max(m,max(mR(u.y-.07,.016+w),mR(u.y-.80,.014+w)));al=mix(m,.36,smoothstep(.02,.09,w));c=vec3(.022,.020,.019);}
 else if(K==41){vec2 q=vec2(u.x/.15,u.y/.15);float w=fwidth(q.x)+fwidth(q.y);float r=length(fract(q)-.5),m=max(mR(r-.30,.12+w),mR(r-.02,.10+w));al=mix(m,.5,smoothstep(.3,1.2,w));c=vec3(.028,.024,.020);}
 vec3 o=c*irr(p,n)*ao+e;if(gl>0.){vec3 R=reflect(-V,n);if(gb>.5){R=normalize(R+vec3(vn(p.xz*2.1)-.5,0.,vn(p.xz*2.1+9.)-.5)*.018);}o=mix(o,look(p+n*.02,R),gl*(.055+.945*F)*(gb>.5?1.:.8));}
 gl_FragColor=vec4(o,al);}`;

function mayoInside(scene){const id=(a,b)=>[a,b],K=bdKit(id,[1,0],[0,1]),K2=bdKit(id,[1,0],[0,1]),k=MI,{qd,fr,bx,lathe}=K,Z=MYF,S=fr(-90,0,[0,0]),PI=Math.PI;
  const B=(a0,a1,b0,b1,z0,z1,m,o=1,no='')=>{bx(S,a0,a1,z0,z1,-b1,-b0,m,o,no);qd([a1,b1,z0],[a0,b1,z0],[a0,b1,z1],[a1,b1,z1],m,o,[[a0,z0],[a1,z0],[a1,z1],[a0,z1]])};
  const wall=(F,s0,s1,z0,z1,d,m=k.wall,o=1)=>qd(F(s0,z0,d),F(s1,z0,d),F(s1,z1,d),F(s0,z1,d),m,o,[[s0,z0],[s1,z0],[s1,z1],[s0,z1]]);
  const flat=(a0,a1,b0,b1,z,m,o=1,up=true)=>{const q=[[a0,b0,z],[a1,b0,z],[a1,b1,z],[a0,b1,z]],v=q.map(p=>[p[0],p[1]]);up?qd(...q,m,o,v):qd(q[3],q[2],q[1],q[0],m,o,[v[3],v[2],v[1],v[0]])};
  // walls by which way they face into the room. at: where, from..to along it
  const W=(at,f,t,z0,z1,m,o)=>wall(fr(0,0,[at,0]),f,t,z0,z1,0,m,o),Ee=(at,f,t,z0,z1,m,o)=>wall(fr(180,0,[at,0]),-t,-f,z0,z1,0,m,o),No=(at,f,t,z0,z1,m,o)=>wall(fr(-90,0,[0,at]),f,t,z0,z1,0,m,o),So=(at,f,t,z0,z1,m,o)=>wall(fr(90,0,[0,at]),-t,-f,z0,z1,0,m,o);
  const side=e=>e<0?W:Ee;                                    // the wall on the west faces east, and the other way around
  const railing=(P,Q,h=.98,foot=.06)=>{const L=Math.hypot(Q[0]-P[0],Q[1]-P[1]),n=[-(Q[1]-P[1])/L,(Q[0]-P[0])/L],at=(p,z,d=0)=>[p[0]+n[0]*d,p[1]+n[1]*d,p[2]+z];K2.qd(at(P,foot),at(Q,foot),at(Q,h),at(P,h),k.rail,1,[[0,0],[L,0],[L,h-foot],[0,h-foot]]);const s=(z0,z1,r,m)=>{const c=[[-r,z0],[r,z0],[r,z1],[-r,z1]];for(let i=0;i<4;i++){const u=c[i],v=c[(i+1)%4];qd(at(P,u[1],u[0]),at(Q,u[1],u[0]),at(Q,v[1],v[0]),at(P,v[1],v[0]),m)}};s(h,h+.055,.035,k.iron);s(foot-.03,foot,.02,k.iron)};
  const newel=(a,b,z,h=1.35)=>{B(a-.075,a+.075,b-.075,b+.075,z,z+h*.80,k.iron);lathe([a,b],[[.10,z+h*.80],[.11,z+h*.83],[.05,z+h*.86],[.10,z+h*.91],[.085,z+h*.96],[.01,z+h]],10,k.iron)};

  // ----- the doors and the landing inside them -----
  flat(-3.6,3.6,-.3,3.6,.02,k.floor);So(0.02,-3.6,-1.12,.02,5.6,k.wall);So(0.02,1.12,3.6,.02,5.6,k.wall);So(0.02,-1.12,1.12,2.62,5.6,k.wall);for(const e of[-1,1]){side(e)(e*3.6,-.1,4.4,.02,5.6,k.wall);B(e<0?-3.6:3.42,e<0?-3.42:3.6,.0,4.2,.02,.24,k.green)}
  const leaf=(P,t)=>{const F=fr(t,0,P);for(const d of[.02,-.03])qd(F(-.52,.03,d),F(.52,.03,d),F(.52,2.58,d),F(-.52,2.58,d),k.door,1,[[-.52,0],[.52,0],[.52,2.55],[-.52,2.55]]);for(const d of[.025,-.035])qd(F(-.33,.6,d),F(.33,.6,d),F(.33,2.25,d),F(-.33,2.25,d),k.out,1,[[-.33,0],[.33,0],[.33,1.65],[-.33,1.65]]);bx(F,.40,.43,.95,1.35,-.10,.09,k.brass)};
  leaf([.56,.02],90);leaf([-1.10,.56],0);
  B(-1.3,-1.10,-.12,.10,0,2.75,k.door);B(1.10,1.3,-.12,.10,0,2.75,k.door);B(-1.3,1.3,-.12,.10,2.60,2.75,k.door);
  // four steps up, bowed toward the doors
  for(let i=0;i<4;i++){const z0=.02+i*.15,z=z0+.15,N=12;for(let j=0;j<N;j++){const a=lerp(-4.4,4.4,j/N),c=lerp(-4.4,4.4,(j+1)/N),p=myStep(a)+i*.32,q=myStep(c)+i*.32;qd([a,p,z0],[c,q,z0],[c,q,z],[a,p,z],k.step,[.6,.6,1,1],[[a,.3],[c,.3],[c,.2],[a,.2]]);qd([a,p,z],[c,q,z],[c,i===3?5.2:q+.34,z],[a,i===3?5.2:p+.34,z],i===3?k.step:k.step,1,[[a,0],[c,0],[c,.3],[a,.3]])}}
  {const P=[1.3,3.15,.02],Q=[1.3,4.75,Z];railing(P,Q,.92);newel(...P.slice(0,2),.02,1.12);newel(...Q.slice(0,2),Z,1.12)}

  // ----- the hall: round marble columns under a beamed ceiling -----
  flat(-7.2,7.2,5.1,10.2,Z,k.floor);for(const e of[-1,1]){flat(e<0?-7.2:4.4,e<0?-4.4:7.2,4.3,5.1,Z,k.floor);So(4.3,e<0?-7.2:3.6,e<0?-3.6:7.2,Z-.6,5.9,k.wall);side(e)(e*7.2,4.3,10.3,Z,5.9,k.wall);
    B(e<0?-7.2:7.05,e<0?-7.05:7.2,4.3,10.2,Z,Z+.22,k.green);
    // a framed mirror on each side wall
    const F=fr(e<0?0:180,0,[e*7.2,7.3]);bx(F,-1.0,1.0,Z+1.15,Z+3.5,0,.07,k.brass);wall(F,-.9,.9,Z+1.25,Z+3.4,.075,k.out);bx(F,-1.1,1.1,Z+.80,Z+.86,0,.45,k.green);for(const s of[-.95,.95])bx(F,s-.04,s+.04,Z,Z+.80,.05,.38,k.iron);
    for(const s of[-.7,.7]){const c=F(s,0,.22).slice(0,2);lathe(c,[[.09,Z+.86],[.03,Z+.90],[.025,Z+1.2]],8,k.brass);lathe(c,[[.17,Z+1.18],[.11,Z+1.45]],12,k.shade,{vv:[0,1]})}}
  const HC=5.86;flat(-7.2,7.2,3,10.4,HC,k.ceil,.85,false);for(const b of[4.6,5.35,9.7])if(b!==4.6)B(-7.2,7.2,b-.27,b+.27,HC-.46,HC,k.ceil,.92,'t');for(const a of[-4.9,-2.9,2.9,4.9])if(Math.abs(a)<4)B(a-.27,a+.27,0,10.3,HC-.46,HC,k.ceil,.92,'t');
  for(const[a0,a1]of[[-7.2,-3.17],[-2.63,2.63],[3.17,7.2]]){const b0=5.62,b1=9.43;for(const[p,q,z]of[[.0,.16,HC-.20],[.0,.08,HC-.32]]){B(a0,a1,b0,b0+q,z,z+.10,k.ceil,.95);B(a0,a1,b1-q,b1,z,z+.10,k.ceil,.95);B(a0,a0+q,b0,b1,z,z+.10,k.ceil,.95);B(a1-q,a1,b0,b1,z,z+.10,k.ceil,.95)}}
  const col=(a,b)=>{for(const[z0,z1,r]of[[Z,Z+.42,.60],[Z+.42,Z+.50,.55]])lathe([a,b],[[r*1.08,z0],[r*1.08,z1],[.2,z1]].map(q=>q),8,k.green,{sm:false,t0:22.5,t1:382.5});lathe([a,b],[[.50,Z+.50],[.52,Z+.57],[.47,Z+.64],[.43,Z+.70]],24,k.pil);lathe([a,b],[[.415,Z+.70],[.41,Z+2.2],[.355,HC-1.02]],24,k.pil,{uu:1});lathe([a,b],[[.355,HC-1.02],[.40,HC-.99],[.40,HC-.94],[.36,HC-.92],[.36,HC-.78],[.42,HC-.74],[.54,HC-.60]],24,k.ceil);B(a-.56,a+.56,b-.56,b+.56,HC-.60,HC-.46,k.ceil)};
  for(const[a,b]of MYCOL)for(const e of[-1,1])col(e*a,b);
  for(const e of[-1,1])for(const b of[5.35,9.7]){const F=fr(e<0?0:180,0,[e*7.2,b]);bx(F,-.42,.42,Z+.22,HC-1,0,.22,k.pil);bx(F,-.5,.5,Z,Z+.5,0,.3,k.green);bx(F,-.5,.5,HC-1,HC-.46,0,.32,k.ceil)}
  // the crystal chandelier
  {const c=[0,7.52],zb=HC-1.95;lathe(c,[[.02,zb+1.2],[.02,HC]],6,k.brass);lathe(c,[[.16,HC-.04],[.14,HC-.10],[.03,HC-.16]],12,k.brass);lathe(c,[[.01,zb-.42],[.10,zb-.34],[.16,zb-.18],[.09,zb-.05],[.30,zb+.02],[.36,zb+.12],[.12,zb+.22],[.07,zb+.55],[.17,zb+.72],[.22,zb+.84],[.05,zb+1.0],[.13,zb+1.15],[.03,zb+1.25]],16,k.crys);
    for(const[n,r,z,o]of[[12,.86,zb+.12,0],[8,.52,zb+.48,.4]])for(let i=0;i<n;i++){const t=(i+o)*2*PI/n,C=Math.cos(t),D=Math.sin(t),pt=(q,y)=>[c[0]+C*q,c[1]+D*q,y],R_=[[.08,z-.02],[r*.35,z-.17],[r*.7,z-.16],[r*.93,z-.05],[r,z+.05]];for(let j=0;j<4;j++){const p=R_[j],q=R_[j+1];for(const s of[-1,1]){const x=[-D*.012*s,C*.012*s];qd([...pt(...p)].map((v,i)=>i<2?v+x[i]:v),[...pt(...q)].map((v,i)=>i<2?v+x[i]:v),pt(q[0],q[1]+.03),pt(p[0],p[1]+.03),k.brass)}}
      const e=pt(r,0).slice(0,2);lathe(e,[[.012,z-.24],[.03,z-.16],[.012,z-.06],[.065,z+.03],[.075,z+.05],[.02,z+.06]],7,k.crys);lathe(e,[[.013,z+.05],[.013,z+.16]],6,k.shade,{vv:[0,0]});lathe(e,[[.004,z+.16],[.018,z+.19],[.004,z+.25]],6,k.bulb);const m=pt(r*.62,0).slice(0,2);lathe(m,[[.006,z-.40],[.022,z-.32],[.006,z-.16]],5,k.crys)}}

  // ----- the low part before the lobby -----
  const LC=Z+4.15;flat(-8.9,8.9,10.2,15.5,Z,k.floor);flat(-8.9,8.9,10.2,15.6,LC,k.ceil,.9,false);No(10.2,-7.2,7.2,LC,HC,k.wall);for(const e of[-1,1]){side(e)(e*8.9,10.2,15.5,Z,LC,k.wall);So(10.2,e<0?-8.9:7.2,e<0?-7.2:8.9,Z,LC,k.wall);B(e<0?-8.9:8.78,e<0?-8.78:8.9,10.2,15.1,Z,Z+1.95,k.green);B(e<0?-8.9:8.76,e<0?-8.76:8.9,10.2,15.1,Z+1.95,Z+2.02,k.green)}
  B(-8.9,8.9,14.75,15.12,LC-.32,LC,k.ceil,.95);B(-8.9,8.9,14.62,14.75,LC-.12,LC,k.dent,.9);B(-8.9,8.9,10.2,10.4,LC-.14,LC,k.dent,.9);
  for(const a of[-3.6,0,3.6]){const c=[a,12.6];lathe(c,[[.44,LC],[.44,LC-.13],[.40,LC-.16]],24,k.crys,{vv:[0,.13,.16]});const n=24;for(let i=0;i<n;i++){const p=i/n*2*PI,q=(i+1)/n*2*PI,P=t=>[a+Math.cos(t)*.41,c[1]+Math.sin(t)*.41,LC-.165];qd([a,c[1],LC-.18],P(q),P(p),[a,c[1],LC-.18],k.disc,1,[[0,0],[Math.cos(q)*.41,Math.sin(q)*.41],[Math.cos(p)*.41,Math.sin(p)*.41],[0,0]])}}

  // ----- seats, tables and lamps -----
  const cush=(F,s0,s1,z0,z1,d0,d1,m)=>{const r=.035;bx(F,s0+r,s1-r,z0,z1,d0+r,d1-r,m);bx(F,s0,s1,z0+r,z1-r,d0+r,d1-r,m,.95);bx(F,s0+r,s1-r,z0+r,z1-r,d0,d1,m,.97)};
  const sofa=(a,b,t,L,m,o={})=>{const F=fr(t,0,[a,b]);cush(F,-L,L,Z+.14,Z+.30,-.42,.40,m);const n=Math.max(1,Math.round(L*2/.8));for(let i=0;i<n;i++)cush(F,-L+.14+i*(2*L-.28)/n,-L+.14+(i+1)*(2*L-.28)/n,Z+.30,Z+.46,-.24,.40,m);cush(F,-L,L,Z+.30,Z+.84,-.46,-.22,m);for(const e of[-1,1])cush(F,e*L-(e>0?.16:0),e*L+(e>0?0:.16),Z+.28,Z+.64,-.42,.38,m);for(const s of[-L+.1,L-.1])for(const d of[-.36,.32])bx(F,s-.025,s+.025,Z,Z+.14,d-.025,d+.025,k.wood);
    for(const[s,c]of o.pil||[]){const p=(x,y,d)=>F(s+x,Z+.66+y,-.14+d);qd(p(-.2,-.2,.12),p(.2,-.2,.12),p(.2,.2,0),p(-.2,.2,0),c);qd(p(.2,-.2,.12),p(-.2,-.2,.12),p(-.2,-.2,.03),p(.2,-.2,.03),c,.6)}};
  const chair=(a,b,t,m)=>{const F=fr(t,0,[a,b]);cush(F,-.38,.38,Z+.16,Z+.42,-.36,.36,m);cush(F,-.40,.40,Z+.16,Z+.76,-.42,-.28,m);for(const e of[-1,1])cush(F,e*.40-(e>0?.11:0),e*.40+(e>0?0:.11),Z+.16,Z+.62,-.38,.36,m);for(const s of[-.32,.32])for(const d of[-.32,.28])bx(F,s-.02,s+.02,Z,Z+.16,d-.02,d+.02,k.wood)};
  const lamp=(a,b)=>{lathe([a,b],[[.27,Z+.56],[.27,Z+.59],[.01,Z+.59]],18,k.white,{sm:false});lathe([a,b],[[.17,Z],[.16,Z+.02],[.03,Z+.05],[.03,Z+.56]],12,k.brass);lathe([a,b],[[.09,Z+.59],[.10,Z+.63],[.13,Z+.76],[.08,Z+.90],[.02,Z+.95],[.015,Z+1.02]],12,k.white);lathe([a,b],[[.20,Z+1.0],[.15,Z+1.30]],16,k.shade,{vv:[0,1]})};
  const table=(a,b,r=.44)=>{const n=16;for(let i=0;i<n;i++){const p=i/n*2*PI,q=(i+1)/n*2*PI;K2.qd([a,b,Z+.44],[a+Math.cos(p)*r,b+Math.sin(p)*r,Z+.44],[a+Math.cos(q)*r,b+Math.sin(q)*r,Z+.44],[a,b,Z+.44],k.clear);if(i%2===0)lathe([a+Math.cos(p)*r*.94,b+Math.sin(p)*r*.94],[[.009,Z],[.009,Z+.44]],4,k.brass)}for(const z of[Z+.02,Z+.42])lathe([a,b],[[r-.02,z],[r,z],[r,z+.025],[r-.02,z+.025]],24,k.brass,{sm:false})};
  const pouf=(a,b)=>lathe([a,b],[[.17,Z],[.185,Z+.03],[.19,Z+.38],[.17,Z+.42],[.01,Z+.425]],14,k.white);
  for(const e of[-1,1]){// rugs, with the bare floor left open down the middle
    B(e<0?-4.12:1.62,e<0?-1.62:4.12,16.3,36.9,Z,Z+.018,k.rug,.95,'b');
    for(const[p,q,,f]of MYFUR.slice(0,4)){sofa(e*p,q,e<0?0:180,f-.05,k.berry,{pil:[[-f*.62,k.must],[-f*.35,k.white],[f*.6,k.white]]});for(const s of[-1,1]){if(q===35&&s>0)continue;lamp(e*3.68,q+s*(f+.42))}table(e*2.62,q,.40);pouf(e*2.05,q-.45);pouf(e*1.88,q);pouf(e*2.05,q+.45)}
    for(const[p,q]of MYFUR.slice(4,11))chair(e*p,q,e<0?0:180,k.must);
    sofa(e*8.2,12.9,e<0?0:180,1.35,k.must)}

  // ----- the lobby -----
  flat(-8.9,8.9,15.5,42.05,Z,k.floor);flat(-8.9,-5.4,42.05,43.7,Z,k.floor);flat(5.4,8.9,42.05,43.7,Z,k.floor);
  const TOP=Z+7.3,PW=.46;
  for(const e of[-1,1]){const F=fr(e<0?0:180,0,[e*MYP,0]),sg=e<0?1:-1;   // F faces the middle of the room; s runs along b
    const inn=e*(MYP-PW),out=e*(MYP+PW),lo=Math.min(inn,out),hi=Math.max(inn,out);
    for(const b of MYB){B(lo,hi,b-PW,b+PW,Z,TOP,k.wall,1,'tb');B(lo-.05,hi+.05,b-PW-.05,b+PW+.05,Z,Z+2.0,k.green,1,'b');B(lo-.08,hi+.08,b-PW-.08,b+PW+.08,Z+1.96,Z+2.05,k.green,1);B(lo-.09,hi+.09,b-PW-.09,b+PW+.09,Z,Z+.16,k.green,.8,'b');
      // a pair of tall glass lamps on the inner face
      for(const[t,at]of[[e<0?0:180,[inn,b]],[e<0?180:0,[out,b]]]){const G=fr(t,0,at);bx(G,-.19,.19,Z+2.40,Z+3.34,0,.03,k.brass);for(const s of[-.095,.095]){const c=G(s,0,.075).slice(0,2);lathe(c,[[.07,Z+2.45],[.07,Z+3.29]],9,k.sconce,{t0:t-95,t1:t+95,vv:[0,1]})}bx(G,-.18,.18,Z+3.28,Z+3.36,0,.15,k.brass);bx(G,-.18,.18,Z+2.38,Z+2.46,0,.15,k.brass)}}
    // the gallery edge and its rail between the piers
    for(let i=0;i<4;i++){const b0=MYB[i]+PW,b1=MYB[i+1]-PW;B(lo+.12,hi-.12,b0,b1,MYZ-.62,MYZ+.22,k.wall);B(lo+.06,hi-.06,b0,b1,MYZ+.16,MYZ+.24,k.ceil);B(lo+.08,hi-.08,b0,b1,MYZ-.66,MYZ-.56,k.ceil,.8);const a=e*MYP;railing([a,b0,MYZ+.22],[a,b1,MYZ+.22],.80,.04)}
    // side aisle, downstairs and up
    side(e)(e*MYA,15.5,43.7,Z,MYZ-.3,k.wall);B(e<0?-MYA:MYA-.1,e<0?-MYA+.1:MYA,15.5,43.7,Z,Z+.32,k.green);const x0=e<0?-MYA:MYP,x1=e<0?-MYP:MYA;flat(x0,x1,15.1,43.75,MYZ-.3,k.ceil,.8,false);flat(x0,x1,15.9,47.6,MYZ,k.carp);side(e)(e*MYA,15.9,47.6,MYZ,Z+8.3,k.wall);flat(x0,x1,15.9,47.6,Z+8.1,k.ceil,.8,false);So(15.9,x0,x1,MYZ,Z+8.1,k.wall);
    for(let i=0;i<4;i++){const m=MYB[i]+2.8,G=fr(e<0?0:180,0,[e*MYA,m]);
      // arched plaster shells upstairs, tall panels below
      for(let j=0;j<10;j++){const p=PI*(1-j/10),q=PI*(1-(j+1)/10),r=1.02;qd(G(0,MYZ+2.05,.03),G(Math.cos(q)*r,MYZ+2.05+Math.sin(q)*r,.03),G(Math.cos(p)*r,MYZ+2.05+Math.sin(p)*r,.03),G(0,MYZ+2.05,.03),k.shell,1,[[0,0],[Math.cos(q)*r,Math.sin(q)*r],[Math.cos(p)*r,Math.sin(p)*r],[0,0]])}wall(G,-.94,.94,MYZ+.3,MYZ+2.02,.02,k.wall,.93);for(const s of[-.98,.98])bx(G,s-.05,s+.05,MYZ+.1,MYZ+2.05,0,.06,k.ceil);bx(G,-1.05,1.05,MYZ+2.0,MYZ+2.08,0,.07,k.ceil);
      for(const s of[-1.35,1.35])for(const[p0,p1,z0,z1]of[[-1.0,1.0,Z+.65,Z+.71],[-1.0,1.0,Z+3.2,Z+3.26],[-1.0,-.94,Z+.65,Z+3.26],[.94,1.0,Z+.65,Z+3.26]])bx(G,s+p0*1.15,s+p1*1.15,z0,z1,0,.03,k.ceil,.95);
      const u=G(0,0,1.7).slice(0,2);for(const[z,h]of[[MYZ-.3,.18],[Z+8.1,1.0]]){lathe(u,[[.012,z-h],[.012,z]],5,k.iron);lathe(u,[[.03,z-h],[.17,z-h-.05],[.19,z-h-.16],[.12,z-h-.28],[.01,z-h-.32]],14,k.shade,{vv:[.2,.6,.8,1,1]})}}
    So(43.7,x0,x1,Z,MYZ-.3,k.wall);
    // a door at the end of each aisle
    {const G=fr(-90,0,[e*7.2,43.7]);bx(G,-.95,.95,Z,Z+2.75,0,.08,k.wood);wall(G,-.8,.8,Z+.05,Z+2.6,.09,k.door)}
    // over the piers: a plain band, then the cove with its scrolls, then the ceiling
    const f0=e*(MYP-PW+.02);side(e)(f0,15.5,38,TOP-.02,TOP+.42,k.wall);B(Math.min(f0,f0-e*.10),Math.max(f0,f0-e*.10),15.5,38,TOP+.30,TOP+.42,k.dent,.95);B(lo,hi,15.5,38.2,TOP-.02,TOP+.05,k.ceil,.8);
    const cv=[];for(let i=0;i<=8;i++){const t=i/8*PI/2;cv.push([f0-e*(.06+1.14*(1-Math.cos(t))),TOP+.42+1.22*Math.sin(t)])}for(let j=0;j<4;j++)for(let i=0;i<8;i++){const b0=MYB[j]+(j?0:0),b1=MYB[j+1],[p,z0]=cv[i],[q,z1]=cv[i+1],P=[[p,b0,z0],[p,b1,z0],[q,b1,z1],[q,b0,z1]],V=[[b0*.8,i/8],[b1*.8,i/8],[b1*.8,(i+1)/8],[b0*.8,(i+1)/8]];qd(...P,k.cove,1,V)}
    // a bracket over each pier
    for(const b of MYB){const G=fr(e<0?0:180,0,[f0,b]),R_=[[.10,TOP+.36],[.34,TOP+.52],[.40,TOP+.80],[.62,TOP+1.05],[1.15,TOP+1.40],[1.45,TOP+1.62]];for(let i=0;i<5;i++){const[d0,z0]=R_[i],[d1,z1]=R_[i+1];qd(G(-.2,z0,d0),G(.2,z0,d0),G(.2,z1,d1),G(-.2,z1,d1),k.ceil,.95);for(const s of[-.2,.2])qd(G(s,z0,-.1),G(s,z0,d0),G(s,z1,d1),G(s,z1+.05,-.1),k.ceil,.8)}}}
  // the ceiling: beams between the bays, and eight panels of leaded glass in each
  {const x=3.42,C=TOP+1.64,CT=C+.42;B(-x-.05,-x+.42,15.5,38,C-.10,CT,k.ceil,.95);B(x-.42,x+.05,15.5,38,C-.10,CT,k.ceil,.95);for(const e of[-1,1])B(e*(x-.42)-.05,e*(x-.42)+.05,15.5,38,C+.10,C+.24,k.dent,.9);
    for(const b of MYB)B(-x,x,b-.40,b+.40,C-.10,CT,k.ceil,.95);for(let i=0;i<4;i++){const m=MYB[i]+2.8;flat(-x,x,MYB[i],MYB[i+1],CT,k.ceil,.8,false);for(const e of[-1,1]){B(-3,3,m+e*2.30-.07,m+e*2.30+.07,C+.10,C+.24,k.dent,.9);}
      for(let u=0;u<4;u++)for(const e of[-1,1]){const a=(u-1.5)*1.40,b=m+e*1.02,z=CT-.03;qd([a-.64,b+.92,z],[a+.64,b+.92,z],[a+.64,b-.92,z],[a-.64,b-.92,z],k.glass,1,[[-.64,-.92],[.64,-.92],[.64,.92],[-.64,.92]])}
      for(let u=0;u<=4;u++)B((u-2)*1.40-.05,(u-2)*1.40+.05,m-2.0,m+2.0,CT-.10,CT-.01,k.iron,.9);for(const q of[-1.98,0,1.98])B(-2.85,2.85,m+q-.05,m+q+.05,CT-.10,CT-.01,k.iron,.9)}}
  // the two end walls of the lobby, over the openings
  So(15.52,-8.9,8.9,LC,TOP+2.1,k.wall);B(-8.9,8.9,15.1,15.52,LC-.02,LC+.02,k.ceil,.7);B(-MYP,MYP,15.52,15.62,TOP+.30,TOP+.42,k.dent,.95);No(37.96,-MYP,MYP,TOP,TOP+2.1,k.wall);B(-MYP,MYP,37.80,37.96,TOP+.28,TOP+.42,k.dent,.95);
  for(const m of[-2.6,0,2.6]){const G=fr(90,0,[m,15.52]);for(let j=0;j<10;j++){const p=PI*(1-j/10),q=PI*(1-(j+1)/10),r=1.02;qd(G(0,Z+5.6,.03),G(Math.cos(q)*r,Z+5.6+Math.sin(q)*r,.03),G(Math.cos(p)*r,Z+5.6+Math.sin(p)*r,.03),G(0,Z+5.6,.03),k.shell,1,[[0,0],[Math.cos(q)*r,Math.sin(q)*r],[Math.cos(p)*r,Math.sin(p)*r],[0,0]])}}

  // ----- the curtains: two stories of plaid, tied back at every pier -----
  const drape=(F,s0,dir,zt,tie,w0,w1,w2,d)=>{const nz=12,nf=26,row=j=>{const z=lerp(zt,Z+.02,j/nz),t=z>tie?smooth_((zt-z)/(zt-tie)):0,v=z>tie?lerp(w0,w1,t):lerp(w1,w2,smooth_((tie-z)/(tie-Z)));return[z,v]};
    const P=(i,j)=>{const[z,w]=row(j),u=i/nf,fold=Math.sin(u*PI*9),dp=.035+.075*(w0/w-.4)*.35;return F(s0+dir*u*w,z,d+fold*Math.min(.13,dp))};
    for(let j=0;j<nz;j++)for(let i=0;i<nf;i++){const c=(i+.5)/nf*PI*9,o=.55+.45*(Math.sin(c)*.5+.5),u0=i/nf*w0*1.5,u1=(i+1)/nf*w0*1.5,q=[P(i,j+1),P(i+1,j+1),P(i+1,j),P(i,j)],V=[[u0,0],[u1,0],[u1,1],[u0,1]];dir>0?qd(...q,k.drape,o,V):qd(q[1],q[0],q[3],q[2],k.drape,o,[V[1],V[0],V[3],V[2]])}
    bx(F,Math.min(s0,s0+dir*w1)-.02,Math.max(s0,s0+dir*w1)+.02,tie-.05,tie+.05,d-.12,d+.15,k.must,.9)};
  const smooth_=t=>t*t*(3-2*t);
  for(const e of[-1,1]){const F=fr(e<0?0:180,0,[e*(MYP-PW+.08),0]),sg=e<0?1:-1;for(let i=0;i<4;i++){drape(F,sg*(MYB[i]+PW+.03),sg,TOP-.02,Z+2.6,1.15,.42,.66,.0);drape(F,sg*(MYB[i+1]-PW-.03),-sg,TOP-.02,Z+2.6,1.15,.42,.66,.0)}}
  {const F=fr(-90,0,[0,15.25]);for(const e of[-1,1])drape(F,e*(MYP-PW-.02),-e,LC-.3,Z+1.7,1.35,.45,.75,.0);const G=fr(-90,0,[0,37.75]);for(const e of[-1,1])drape(G,e*(MYP-PW-.02),-e,TOP-.02,Z+3.0,1.05,.40,.6,.0)}

  // ----- the four lanterns -----
  for(let i=0;i<4;i++){const c=[0,MYB[i]+2.8],z=Z+4.55,Q=(t,r)=>[c[0]+Math.cos(t)*r,c[1]+Math.sin(t)*r];lathe(c,[[.012,z+2.95],[.012,TOP+1.9]],5,k.iron);
    lathe(c,[[.30,z+.55],[.30,z+1.62]],16,k.amber,{vv:[0,1]});lathe(c,[[.33,z+.50],[.36,z+.55],[.33,z+.60]],16,k.iron);lathe(c,[[.33,z+1.58],[.40,z+1.63],[.33,z+1.68]],16,k.iron);K2.lathe(c,[[.40,z+1.66],[.40,z+2.05]],20,k.cage,{vv:[0,.39]});lathe(c,[[.41,z+2.03],[.43,z+2.06],[.41,z+2.09]],16,k.iron);
    for(let j=0;j<8;j++){const t=j*PI/4,R_=[[.40,z+2.05],[.42,z+2.35],[.36,z+2.62],[.20,z+2.84],[.03,z+2.95]];for(let q=0;q<4;q++){const[p0,y0]=R_[q],[p1,y1]=R_[q+1],n=[-Math.sin(t)*.014,Math.cos(t)*.014],a=Q(t,p0),b=Q(t,p1);qd([a[0]-n[0],a[1]-n[1],y0],[a[0]+n[0],a[1]+n[1],y0],[b[0]+n[0],b[1]+n[1],y1],[b[0]-n[0],b[1]-n[1],y1],k.iron)}const a=Q(t,.325);lathe(a,[[.012,z+.55],[.012,z+1.62]],4,k.iron)}
    lathe(c,[[.01,z-.72],[.05,z-.64],[.03,z-.52],[.12,z-.40],[.16,z-.26],[.09,z-.14],[.26,z+.05],[.31,z+.28],[.33,z+.50]],14,k.iron);K2.lathe(c,[[.36,z+.02],[.42,z+.30]],20,k.cage,{vv:[0,.28]});
    lathe(c,[[.93,z+.42],[.96,z+.45],[.93,z+.48],[.90,z+.45],[.93,z+.42]],32,k.iron);K2.lathe(c,[[.93,z+.26],[.93,z+.43]],32,k.cage,{vv:[0,.17]});
    for(let j=0;j<14;j++){const t=j/14*2*PI,a=Q(t,.93);if(j%2===0){const p=Q(t,.32),n=[-Math.sin(t)*.014,Math.cos(t)*.014],m=Q(t,.62);for(const[A,Y,D,E]of[[p,z+.05,m,z+.12],[m,z+.12,a,z+.43]])qd([A[0]-n[0],A[1]-n[1],Y],[A[0]+n[0],A[1]+n[1],Y],[D[0]+n[0],D[1]+n[1],E],[D[0]-n[0],D[1]-n[1],E],k.iron)}lathe(a,[[.05,z+.48],[.02,z+.50],[.016,z+.60]],6,k.iron);lathe(a,[[.105,z+.60],[.062,z+.80]],9,k.shade,{vv:[0,1]})}}

  // ----- the stair: up the middle, then left and right along a wall of cream marble -----
  const y0=38.4,y1=42.05,yb=43.7,nS=14,rs=2.24/nS,tr=(y1-y0)/nS,SW=1.5;
  for(let i=0;i<nS;i++)B(-SW,SW,y0+i*tr,y1+.1,Z+i*rs,Z+(i+1)*rs,k.step,1,'b');B(-SW,SW,y1,yb,Z,MYLD,k.step,1,'b');flat(-SW+.12,SW-.12,y1+.15,yb-.12,MYLD+.004,k.floor);
  for(const e of[-1,1]){const a=e*(SW+.10);B(Math.min(e*SW,e*(SW+.2)),Math.max(e*SW,e*(SW+.2)),y0-.1,y1,Z,Z+.10,k.green,.9,'b');for(let i=0;i<nS;i++)B(Math.min(e*SW,e*(SW+.2)),Math.max(e*SW,e*(SW+.2)),y0+i*tr,y0+(i+1)*tr+.01,Z,Z+(i+1)*rs+.10,k.cream,.95,'b');railing([a,y0+.02,Z+.14],[a,y1,MYLD+.10],.92,.05);newel(a,y0-.10,Z,1.55);newel(a,y1+.02,MYLD,1.5);
    // the marble wall under each side flight, and the flight itself
    const n2=12,L0=SW,L1=5.4,r2=(MYZ-MYLD)/n2,t2=(L1-L0-.1)/n2;for(let i=0;i<n2;i++){const p=L0+i*t2,q=i===n2-1?L1:p+t2,z=MYLD+(i+1)*r2;B(Math.min(e*p,e*q),Math.max(e*p,e*q),y1,yb,z-r2-.02,z,k.step,1,'b');No(y1-.02,Math.min(e*p,e*q),Math.max(e*p,e*q),Z,z+.06,k.cream);So(y1+.02,Math.min(e*p,e*q),Math.max(e*p,e*q),z-.2,z+.06,k.cream,.8)}
    B(Math.min(e*(SW+.2),e*L1),Math.max(e*(SW+.2),e*L1),y1-.07,y1,Z,Z+.34,k.green);railing([e*(L0+.05),y1,MYLD+.16],[e*L1,y1,MYZ+.06],.92,.05);newel(e*L1,y1,MYZ,1.35);
    side(-e)(e*L1+0,y1,yb,Z,MYZ-.02,k.cream);
    // lamps on the marble
    const G=fr(-90,0,[e*2.6,y1-.02]);bx(G,-.13,.13,Z+2.15,Z+2.95,0,.03,k.brass);lathe(G(0,0,.05).slice(0,2),[[.08,Z+2.2],[.08,Z+2.9]],9,k.sconce,{t0:-190,t1:10,vv:[0,1]})}
  No(yb,-5.4,5.4,MYLD-.1,MYZ-.02,k.cream);B(-5.4,5.4,yb-.02,yb+.18,MYZ-.12,MYZ+.06,k.ceil,.9);railing([-5.4,yb+.08,MYZ+.06],[5.4,yb+.08,MYZ+.06],.92,.05);for(const a of[-5.4,-1.8,1.8,5.4])newel(a,yb+.08,MYZ,1.25);
  for(const e of[-1,1])So(yb,e<0?-8.9:5.4,e<0?-5.4:8.9,MYZ-.3,MYZ,k.wall);
  // upstairs at the back: three pairs of glass doors under arches
  flat(-5.4,5.4,yb,47.6,MYZ,k.carp);flat(-MYA,MYA,37.9,47.6,TOP,k.ceil,.85,false);No(47.6,-MYA,MYA,MYZ,TOP,k.wall);B(-MYA,MYA,47.44,47.6,TOP-.22,TOP,k.dent,.95);B(-MYA,MYA,47.5,47.6,MYZ,MYZ+.25,k.green);
  for(const a of[-3.1,0,3.1]){const G=fr(-90,0,[a,47.6]);bx(G,-.86,.86,MYZ,MYZ+2.35,0,.07,k.door);for(const s of[-.40,.40])qd(G(s-.32,MYZ+.18,.08),G(s+.32,MYZ+.18,.08),G(s+.32,MYZ+2.24,.08),G(s-.32,MYZ+2.24,.08),k.day,1,[[-.32,0],[.32,0],[.32,2.06],[-.32,2.06]]);for(let j=0;j<10;j++){const p=PI*(1-j/10),q=PI*(1-(j+1)/10),r=.98,z=MYZ+2.40;qd(G(0,z,.04),G(Math.cos(q)*r,z+Math.sin(q)*r*.62,.04),G(Math.cos(p)*r,z+Math.sin(p)*r*.62,.04),G(0,z,.04),k.shell,1,[[0,0],[Math.cos(q)*r,Math.sin(q)*r],[Math.cos(p)*r,Math.sin(p)*r],[0,0]])}}
  for(const a of[-4.65,-1.55,1.55,4.65]){const G=fr(-90,0,[a,47.6]);bx(G,-.07,.07,MYZ+1.75,MYZ+2.0,0,.12,k.brass);lathe(G(0,0,.13).slice(0,2),[[.09,MYZ+2.0],[.055,MYZ+2.25]],10,k.shade,{vv:[0,1]})}
  for(const e of[-1,1]){sofa(e*7.6,46.6,-90,.8,k.must);chair(e*8.1,24,e<0?0:180,k.berry);chair(e*8.1,30,e<0?0:180,k.berry)}

  const M=o=>new THREE.ShaderMaterial({uniforms:MYM,vertexShader:MVS,fragmentShader:MFS,side:THREE.DoubleSide,...o});
  mayoG=new THREE.Group();const m=K.mesh(M({})),t=K2.mesh(M({transparent:true,depthWrite:false}));t.renderOrder=4;{const Q=bdKit(id,[1,0],[0,1]);Q.qd([-2.6,-1.3,0],[1.4,-1.3,0],[1.4,-1.3,3.4],[-2.6,-1.3,3.4],k.street,1,[[0,0],[4,0],[4,3.4],[0,3.4]]);mayoStreet=Q.mesh(M({}));mayoStreet.frustumCulled=false}mayoG.add(m,t,mayoStreet);mayoG.position.set(MY0[0],0,-MY0[1]);mayoG.rotation.y=GRID;for(const o of[m,t])o.frustumCulled=false;scene.add(mayoG)}
let mayoStreet;
function mayoRoomStep(a,z,b){mayoStreet.visible=mayo.inside;MYM.uCam.value.set(a,z+U.uLc.value-PADS.mayo.z,-b)}
// ---------- the walk through it ----------  one stop at a time, in order
INNER.mayo=[{n:'The hall',s:'Up four steps',eye:E_('mhall'),pan:.008,x:'You came in under the canopy, same as everybody. Cass and John Mayo built the place and opened it in 1925 with 600 rooms. They started taking guests when only nine floors were finished.'},
 {n:'The lobby',s:'Two stories tall',eye:E_('mlobby'),pan:.006,x:'In 1955 somebody looked at a two-story lobby and decided what it needed was a floor through the middle. It took more than fifty years to talk the building out of it.'},
 {n:'Look up',s:'Plaster and leaded glass',eye:E_('mceil'),pan:.03,x:'All that plaster and glass, and most people never look past the front desk. You\u2019re already ahead of them. The pattern in the glass is one we drew ourselves.'},
 {n:'The stair',s:'Made for an entrance',eye:E_('mstair'),pan:.010,x:'It was rebuilt to match the original. You can go left or you can go right, and you end up in the same place, so don\u2019t overthink it. Go ahead and climb it.'},
 {n:'The landing',s:'Halfway up',eye:E_('mland'),pan:.010,x:'Babe Ruth, Mae West, Charlie Chaplin and President Kennedy all stayed at this hotel. Take a second. Everybody looks good from up here.'},
 {n:'The mezzanine',s:'Top of the stair',eye:E_('mmezz'),pan:.018,x:'The hotel closed in 1981 and sat empty for most of thirty years. The Snyder family paid $250,000 for it in 2001, then spent $42 million finding out what they\u2019d bought. It reopened in 2009.'}];
// ---------- signs inside ----------
// at the Mayo, one sign over the stair takes you up to the mezzanine, and back down
function mayoSigns(){const M=(a,b,z)=>[...myW(a,b),z],T=[M(0,37.6,MYF),M(0,42.8,MYLD),M(-5.9,42.8,MYZ),M(-5.9,44.6,MYZ),M(-2.7,44.5,MYZ)];for(const up of[0,1]){const b=document.createElement('button');b.className='lab sign';b.textContent=up?'Downstairs':'Mezzanine';b.setAttribute('aria-label',(up?'Downstairs':'Up to the mezzanine')+', Mayo Hotel');b.onclick=()=>{seq=null;user();hint('');const l=myW(...(up?[0,20]:[1.5,14]));follow(0,(up?[...T].reverse():T).map(p=>[...p]),()=>{eg.a=near2(eg.a,Math.atan2(l[0]-eg.x,l[1]-eg.y));eg.p=up?.08:-.13})};$('labs').append(b);const q=up?M(-5.4,42.9,MYZ+1.5):M(0,42.6,MYLD+2.1);labs.push({b,sg:'ex',v:'mayo',when:()=>eye.z>MYZ-.3===!!up,x:q[0],y:q[1],z:q[2],w:0})}}
CARD.mayo.signs=mayoSigns;
// ---------- what the spot you are on is called ----------
CARD.mayo.zone=()=>{const b=myL(eye.x,eye.y)[1];return eye.z>MYZ-.3?'Mezzanine':eye.z>MYF+.4?'The stair':b<3.9?'5th Street doors':b<15.3?'Entrance hall':'Lobby'};
