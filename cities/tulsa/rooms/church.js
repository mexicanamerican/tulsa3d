// ---------- inside Boston Avenue Church: the tower foyer, the long hall, and the round sanctuary ----------
// The sanctuary follows the architects' auditorium plan and photographs: the circle, the balcony, the dome 40 feet up with its skylight, the folded
// windows, the organ on both sides, the wooden screen. The hall's arches and colored skylights follow photographs too. How the small lobbies between
// them connect is simplified. The mosaics and the leaded glass are patterns drawn for this model, not copies of the artists' work.
// Shader positions: x east, y up, z south, in metres from the middle of the sanctuary.
const CUM={uCam:{value:new V3()},uSunL:{value:new V3(0,1,0)},uDay:U.uDay,uN:U.uN,uT:U.uT,uSunC:U.uSunC,uZen:U.uZen,uHor:U.uHor,uSt:U.uSt,uFlA:U.uFlA};
// 100 more than the number means it's in the hall or the lobbies, which have their own light
const CI={rose:0,white:1,wood:2,panel:3,dome:4,cove:5,floor:6,terr:7,black:8,gold:9,pipe:10,glass:11,sky:12,altar:13,mural:14,seat:15,shell:16,iron:17,lamp:18,cloth:19,oak:20,grille:21,hsky:22,ceil:24,red:25,out:26,sconce:27,dglass:28,stone:29,step:30,fret:31,post:32};
const CSHR=`uniform vec3 uCam,uSunL,uSunC,uZen,uHor,uFlA;uniform float uDay,uN,uT,uSt;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
${CHGL}
float cR(float x,float w){return 1.-smoothstep(w*.4,w,abs(x));}
const vec3 WARM=vec3(1.,.73,.45);const float BAY=.261799;
vec3 sky(){vec3 s=uZen*.55+uHor*.55;return mix(s,vec3(dot(s,vec3(.3,.55,.15)))*vec3(1.02,1.,.98),.55)*(1.-.35*uSt)+uFlA*.8;}
// which window a point on the curved wall is in: metres across it, and up from its sill
vec3 bay(vec3 q){float t=atan(-q.z,-q.x),i=clamp(floor(t/BAY+.5),-5.,5.);return vec3((t-i*BAY)*17.9,q.y-3.65,i);}
// the straight line from p toward d, to the curved wall. The balcony is in the way of some of them
vec4 toWall(vec3 p,vec3 d){float a=dot(d.xz,d.xz),b=dot(p.xz,d.xz),c=dot(p.xz,p.xz)-320.4,t=(-b+sqrt(max(b*b-a*c,0.)))/max(a,1e-4);vec3 q=p+d*t;float ok=step(q.x,-1.9)*step(0.,t);if((p.y-5.9)*(q.y-5.9)<0.){vec3 m=p+d*((5.9-p.y)/d.y);if(length(m.xz)>11.9)ok=0.;}return vec4(q,ok);}
vec3 throughGlass(vec3 p,vec3 d,float e){vec4 w=toWall(p,d);if(w.w<.5)return vec3(0.);e+=length(w.xyz-p)*.0075;vec3 b=bay(w.xyz);float m=smoothstep(.93+e,.93-e,abs(b.x))*smoothstep(-e,e,b.y)*smoothstep(7.8+e,7.8-e,b.y);if(m<.01)return vec3(0.);float ld;vec3 c=chGl(b.xy,e,ld);return c*(1.-ld*.9)*m;}
// how much of the lit dome a point can see: the balcony hides it from the back rows
float openTo(vec3 p){if(p.y>5.7)return 1.;float r=length(p.xz);return smoothstep(13.6,9.8,r*(1.-(5.6-p.y)/(13.-p.y)));}
vec3 irr(vec3 p,vec3 n,bool hall){vec3 S=sky(),c;
 if(hall){c=WARM*(.080+.05*uN)*(1.+.15*n.y)+vec3(1.,.72,.60)*.075*max(-n.y,0.);
  if(p.x>20.7&&abs(p.z)<19.1){for(int i=0;i<5;i++){vec3 L=vec3(24.5,14.3,float(i-2)*6.333)-p;float d2=dot(L,L);L*=inversesqrt(d2);c+=(S*vec3(1.,.66,.88)*1.75+WARM*vec3(1.,.72,.72)*uN*.30)*max(dot(n,L)*.80+.20,0.)*max(L.y,0.)*8.6/(d2+9.);}
   float k=floor((-p.z+19.)/6.333);for(int i=0;i<2;i++){float b=-19.+(k+float(i))*6.333;vec3 L=vec3(24.5+(p.x>24.5?2.7:-2.7),5.0,-b)-p;float d2=dot(L,L);L*=inversesqrt(d2);c+=vec3(1.,.80,.56)*mix(.5,1.,uN)*max(dot(n,L)*.7+.3,0.)*.50/(d2+.45);}
   vec3 L=vec3(24.5,8.6,(clamp(floor(-p.z/6.333+.5),-2.,2.))*-6.333)-p;float d2=dot(L,L);c+=WARM*mix(.45,1.,uN)*max(dot(n,L*inversesqrt(d2))*.7+.3,0.)*2.6/(d2+1.5);}
  else if(p.z<-19.1&&p.x>19.){vec3 L=vec3(24.5,7.9,-23.)-p;float d2=dot(L,L);c+=WARM*mix(.6,1.,uN)*max(dot(n,L*inversesqrt(d2))*.72+.28,0.)*6.5/(d2+3.);L=vec3(24.5,7.0,-26.8)-p;d2=dot(L,L);c+=S*vec3(.8,.75,1.)*max(dot(n,L*inversesqrt(d2))*.8+.2,0.)*7./(d2+7.);}
  else{float x=floor(p.x/3.6+.5)*3.6;vec3 L=vec3(x,p.y>6.4?9.3:5.35,-15.6)-p;float d2=dot(L,L);c+=WARM*mix(.75,1.,uN)*max(dot(n,L*inversesqrt(d2))*.7+.3,0.)*2.5/(d2+1.8);}
  return c;}
 float r=length(p.xz),o=openTo(p);c=WARM*.036*(1.-.2*n.y);
 vec3 L=vec3(0.,12.8,0.)-p;float d2=dot(L,L);L*=inversesqrt(d2);c+=o*(vec3(1.,.83,.60)*mix(.86,1.,uN)*46.+S*vec3(.62,.92,.80)*uDay*10.)*max(dot(n,L)*.72+.28,0.)/(d2+52.);c+=vec3(1.,.70,.50)*(p.y<5.65&&r>11.6?.085:.105)*max(-n.y,0.);
 for(int i=0;i<11;i++){float t=(float(i)-5.)*BAY;vec3 w=vec3(-cos(t),0.,-sin(t));float y=p.y<5.7&&r>9.?4.6:9.0;vec3 K=w*17.7+vec3(0.,y,0.)-p;float e=dot(K,K);K*=inversesqrt(e);c+=S*vec3(.80,.80,1.12)*max(dot(n,K)*.85+.15,0.)*max(dot(K,w),0.)*(y<6.?2.6:5.2)/(e+4.);}
 if(p.y<5.65&&r>11.6){float a=atan(p.z,p.x)*12.,b=length(vec2((fract(a/6.2832+.5)-.5)*r*.5236,r-14.));c+=WARM*.42*max(n.y*.6+.5,.12)/(1.+b*b*.30);}
 if(p.x>2.){vec3 K=vec3(1.5,11.,p.z*.3)-p;c+=vec3(1.,.78,.50)*.42*max(dot(n,normalize(K)),0.)*smoothstep(3.,8.5,p.x);}
 return c;}
vec3 sunIn(vec3 p,vec3 n,bool hall){float k=dot(n,uSunL);if(k<=0.||uSunL.y<.015||uDay<.02)return vec3(0.);vec3 s=uSunC*k*smoothstep(.01,.07,uSunL.y)*uDay*(1.-uSt)*2.1;
 if(hall){if(p.x<20.7||abs(p.z)>19.)return vec3(0.);vec3 q=p+uSunL*((14.35-p.y)/uSunL.y);float z=(fract(q.z/6.333+.5)-.5)*6.333;return s*vec3(1.,.55,.72)*smoothstep(1.75,1.65,abs(q.x-24.5))*smoothstep(1.25,1.15,abs(z))*step(abs(q.z),16.);}
 return s*throughGlass(p+n*.02,uSunL,.04);}
// what a polished surface sees
vec3 gloss(vec3 p,vec3 n,vec3 V,float b,bool hall){vec3 R=reflect(-V,n);if(R.y<0.)return irr(p+R,-R,hall)*.12;
 if(hall){vec3 c=irr(p+R*3.,-R,true)*.30;if(p.x>20.7&&abs(p.z)<19.1){vec3 q=p+R*((14.3-p.y)/max(R.y,.02));float z=(fract(q.z/6.333+.5)-.5)*6.333;if(abs(q.x-24.5)<3.6)c+=(sky()*vec3(1.,.68,.88)*1.3+WARM*uN*.5)*smoothstep(1.7+b*3.,1.7-b*3.,abs(q.x-24.5))*smoothstep(1.2+b*3.,1.2-b*3.,abs(z))*step(abs(q.z),16.);}return c;}
 vec3 c=throughGlass(p+n*.02,R,b+.06)*(sky()*1.15);vec3 q=p+R*((13.2-p.y)/max(R.y,.02));float r=length(q.xz);c+=vec3(1.,.82,.56)*.52*smoothstep(9.2,7.8,r)*openTo(p);c+=sky()*vec3(.7,1.,.8)*smoothstep(2.4,1.8,r)*.6*openTo(p);return c+irr(p+R*2.,-R,false)*.20;}`;
const CVS=`attribute vec2 aB;attribute vec2 aU;varying vec2 vB,vU;varying vec3 vP,vN;void main(){vec4 w=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
w=instanceMatrix*w;n=mat3(instanceMatrix)*n;
#endif
vP=w.xyz-vec3(${CH0[0]},0.,${-CH0[1]});vN=n;vB=aB;vU=aU;gl_Position=projectionMatrix*modelViewMatrix*w;}`;
const CFS=CSHR+`varying vec2 vB,vU;varying vec3 vP,vN;
float grain(vec2 s){return vn(vec2(s.x*2.2,s.y*34.))*.6+vn(vec2(s.x*5.,s.y*90.))*.4;}
// the dome's plaster: rings of long flutes that end in points, each ring half a step around from the last. x: height, y: gold
vec2 domeH(float r,float t){float N=84.,h=0.,g=0.,a=t/6.28318*N;for(int j=0;j<5;j++){float o=mod(float(j),2.)*.5,x=abs(fract(a+o)-.5),R=j==0?8.62:j==1?7.55:j==2?6.25:j==3?5.05:4.05,z=R-x*(j==0?.62:.78);if(r<z){h=float(j)*.35+smoothstep(.46,.30,x)*.8-.25*smoothstep(.10,.04,x);g=smoothstep(.13,.05,z-r)*(1.-smoothstep(.5,.75,x*2.));}}return vec2(h,g);}
void main(){vec3 p=vP,n=normalize(vN),V=normalize(uCam-p);if(dot(n,V)<0.)n=-n;float k_=vB.x;bool hall=k_>99.;int K=int(k_+.5)-(hall?100:0);float ao=vB.y,r=length(p.xz);vec3 c=vec3(.5),T=normalize(vec3(n.z,0.,-n.x)+1e-5),e=vec3(0.);float F=pow(1.-max(dot(n,V),0.),5.),gl=0.,gb=.05;vec2 u=vU;
 if(K==0){c=vec3(.560,.420,.365)*(.96+.05*vn(u*2.)+.03*vn(u*40.));if(!hall)ao*=mix(.74,1.,smoothstep(11.6,10.4,p.y));else ao*=mix(.66,1.,smoothstep(2.25,3.4,p.y));}
 else if(K==1){c=vec3(.62,.56,.49)*(.96+.06*vn(u*7.));}
 else if(K==2){c=mix(vec3(.095,.038,.015),vec3(.265,.120,.048),grain(u));gl=.36;}
 else if(K==20){c=mix(vec3(.185,.085,.030),vec3(.390,.205,.082),grain(u));gl=.30;}
 else if(K==3){ // tall boards around the organ, each capped with a little point
  float w=.52,x=(fract(u.x/w)-.5)*w,i=floor(u.x/w),y=u.y+h1(vec2(i,3.))*.0+abs(x)*.55+mod(i,2.)*.72,f=mod(y,1.44);c=mix(vec3(.215,.125,.045),vec3(.300,.185,.075),grain(vec2(u.y,u.x))*.6+h1(vec2(i,floor(y/1.44)))*.5);float q=smoothstep(.035,.0,w*.5-abs(x)),s=smoothstep(.05,.0,abs(f-.03));c*=1.-.55*max(q,s);n=normalize(n+T*q*sign(x)*.5+vec3(0.,smoothstep(.10,.0,f)*.7,0.));gl=.10;gb=.12;}
 else if(K==4){float t=atan(p.z,p.x),d=.012;vec2 h=domeH(r,t);float hr=domeH(r+.02,t).x-h.x,ht=domeH(r,t+d/r).x-h.x,fl=1.-smoothstep(.05,.22,fwidth(r)+fwidth(t)*r*.0);vec2 o=p.xz/max(r,.01);n=normalize(n+(vec3(o.x,0.,o.y)*hr*.6+vec3(-o.y,0.,o.x)*ht*.55)*fl);
  float lip=exp(-(8.7-r)/1.25),mid=exp(-(r-3.2)/.9);c=mix(vec3(.44,.40,.34),vec3(.60,.54,.45),h.x*.45+.2);c*=.80+.25*h.x*.6;vec3 li=vec3(1.,.80,.52)*(.26+1.25*lip+.55*mid)*mix(.85,1.05,uN);e=c*li*(.62+.38*max(dot(n,normalize(vec3(o.x*.8,-.6,o.y*.8))),0.)*1.6);e=mix(e,vec3(1.,.66,.20)*(.34+.9*lip+.4*mid)*(.7+.5*max(dot(n,-V+vec3(0.,-1.,0.)),0.)),h.y*.75);ao=.55;}
 else if(K==5){c=mix(vec3(.335,.235,.215),vec3(.420,.310,.275),step(.5,abs(n.y)))*(.96+.05*vn(u*5.));float q=smoothstep(11.2,8.7,r);e=c*WARM*.10*q;ao*=.9;}
 else if(K==24){c=vec3(.52,.42,.365);float a=atan(p.z,p.x)*16./6.2832,b=length(vec2((fract(a+.5)-.5)*r*.3927,r-13.6));if(!hall){e=WARM*3.*smoothstep(.085,.065,b);e+=c*WARM*.55*exp(-(17.75-r)*1.5)*step(r,17.8);}}
 else if(K==6){ // pale stone tile, laid in arcs around the pulpit
  if(!hall){float s=(-2.4-3.4)*(-abs(p.z)*1.+0.);vec2 q=vec2(p.x,abs(p.z));float d=((-5.8)*(q.y-12.9)-(1.15)*(q.x-3.4))/5.913;if(d<-.02&&q.x>-2.4||r>17.95)discard;}
  vec2 g=vec2(length(p.xz-vec2(9.,0.)),atan(p.z,p.x-9.));float R=floor(g.x/.62),m=floor(6.2832*(R+.5)*.62/.62);vec2 f=vec2(fract(g.x/.62)*.62,fract(g.y/6.2832*m)*.62);float j=min(min(f.x,.62-f.x),min(f.y,.62-f.y)),w=fwidth(g.x),h=h1(vec2(R,floor(g.y/6.2832*m)));if(u.y>.5){f=mod(p.xz,.6);j=min(min(f.x,.6-f.x),min(f.y,.6-f.y));h=h1(floor(p.xz/.6));}c=mix(vec3(.42,.375,.30),vec3(.53,.485,.405),h*.6+.5*vn(p.xz*3.7))*(1.-.35*(1.-smoothstep(.002,.006+w,j))*(1.-smoothstep(.02,.12,w)));gl=.62;gb=.05;}
 else if(K==7){ // terrazzo: rose field, black border, and a band of flowers under each arch
  float b=-p.z,x=p.x-24.5;{float w=fwidth(p.x)+fwidth(p.z);c=mix(vec3(.285,.145,.115),vec3(.365,.205,.165),mix(.5,step(.55,vn(p.xz*70.))*.7+vn(p.xz*31.)*.4,1.-smoothstep(.004,.03,w)));}bool main=p.x>20.7&&abs(b)<19.1;if(main){float m=(fract((b+19.)/6.333+.5)-.5)*6.333,ax=abs(x);float bd=step(abs(ax-2.45),.09)+step(abs(ax-2.72),.03);if(abs(m)<.62){float X=(fract(x/.82)-.5)*.82,Y=m+.5;float fl=cR(X,.03)*step(Y,.55)+cR(Y-.62-abs(X)*.8,.07)*step(abs(X),.24)+cR(Y-.82-abs(X)*1.1,.06)*step(abs(X),.17);c=mix(vec3(.030,.026,.026),vec3(.55,.36,.14),clamp(fl,0.,1.));bd=step(.52,abs(m))*step(abs(m),.58);if(bd>.5)c=vec3(.55,.36,.14);}else if(bd>.5)c=vec3(.030,.026,.026);ao*=mix(.55,1.,smoothstep(3.45,2.5,ax));}
  gl=.85;gb=.035;}
 else if(K==8){c=vec3(.020,.018,.019)*(.7+.9*smoothstep(.62,.7,vn(u*vec2(5.,11.))));gl=.7;gb=.03;}
 else if(K==9){vec3 m=vec3(.80,.52,.20);c=m*.16;e=m*gloss(p,n,V,.12,hall)*1.9*ao+m*irr(p,n,hall)*.55*ao;}
 else if(K==10){ // organ pipes, with a mouth near the foot
  vec3 m=vec3(.66,.65,.63);float mo=step(abs(u.y-.62),.045);c=m*.08;e=m*(gloss(p,n,V,.10,hall)*1.4+irr(p+n*1.5,n,hall)*.52)*(1.-.85*mo)*ao;}
 else if(K==11||K==28){float ld,w=fwidth(u.y)*.7;vec3 g=chGl(u,w,ld);vec3 S=sky();float s=.55+.6*vn(u*vec2(1.2,.35)+3.);c=vec3(.01);e=g*(1.-ld)*(S*uDay*2.3*s+vec3(.05,.055,.075)*uN*(.5+s));vec3 W=normalize(vec3(p.x,0.,p.z));if(!hall)e+=g*(1.-ld)*uSunC*uDay*(1.-uSt)*max(dot(W,uSunL),0.)*.85*smoothstep(.0,.06,uSunL.y);gl=.25;gb=.02;}
 else if(K==12){float a=atan(p.z,p.x),R=r/2.08,s=floor(a/6.2832*48.),q=fract(a/6.2832*48.);float l=R*3.1+abs(q-.5)*1.6+h1(vec2(s,1.))*2.;float h=h1(vec2(s,floor(l)));vec3 g=h<.30?vec3(.40,.72,.14):h<.52?vec3(.86,1.,.80):h<.70?vec3(.06,.34,.70):h<.86?vec3(.30,.66,.62):vec3(.72,.86,.28);float w=fwidth(R)*1.2,ld=max(max(cR((fract(a/6.2832*16.+.5)-.5)*R*.39,.012+w),cR(fract(l+.5)-.5,.05)*.7),max(cR(R-.12,.02+w),cR(R-.62,.010+w)));e=g*(1.-ld)*(sky()*uDay*2.4+vec3(1.,.92,.72)*(.42+.35*uN));c=vec3(.01);}
 else if(K==13){ // the wall behind the cross: small tiles, light spreading out from the middle
  vec2 q=vec2(u.x,u.y-5.4),g=floor(u/.045),f=fract(u/.045);float d=length(q*vec2(1.15,.62)),a=atan(q.x,abs(q.y)+.8),ry=.5+.5*sin(a*26.+sin(d*2.)*.4),h=h1(g);vec3 A=mix(vec3(.74,.60,.36),vec3(.55,.47,.38),smoothstep(.2,2.2,d));A=mix(A,mix(vec3(.34,.33,.42),vec3(.50,.33,.33),ry),smoothstep(1.5,3.8,d+ry*.6));A*=.88+.24*h;float w=fwidth(u.x),j=step(.10,f.x)*step(.10,f.y);c=A*mix(1.,.62+.38*j,1.-smoothstep(.01,.03,w));n=normalize(n+vec3(0.,h-.5,h1(g+7.)-.5)*.16*(1.-smoothstep(.01,.05,w)));e=c*vec3(1.,.86,.62)*(.30*exp(-d*.55)+.05)*(.8+.5*h);gl=.12;gb=.14;}
 else if(K==14){ // the tall panels at the ends of the hall: a sun, falling rays, and torch lilies
  vec2 q=u,g=floor(u/.05);float h=h1(g);q=(g+.5)*.05;float top=8.6-abs(q.x)*.52,in_=step(abs(q.x),1.82)*step(q.y,top-.36);vec2 s=q-vec2(0.,6.9);float d=length(s),a=atan(s.x,-s.y),ry=step(.5,fract(a*4.2+.5));vec3 A=mix(vec3(.56,.13,.15),vec3(.72,.34,.27),ry*.7);A=mix(A,vec3(.88,.62,.26),smoothstep(1.05,.95,d));A=mix(A,vec3(.95,.86,.66),smoothstep(.62,.55,d));
  for(int i=0;i<5;i++){float x=(float(i)-2.)*.72,H=3.3+1.1*cos(float(i)*2.4),X=q.x-x-.10*sin(q.y*1.3+float(i));A=mix(A,vec3(.20,.30,.22),step(abs(X),.045)*step(q.y,H));float y=(q.y-H)/1.35;float b=step(0.,y)*step(y,1.)*step(abs(X),.24*sin(clamp(y,0.,1.)*2.6+.4));A=mix(A,mix(vec3(.93,.70,.26),vec3(.80,.26,.10),step(.5,fract(y*5.+abs(X)*2.6))),b);float lf=step(abs(q.y-1.2-abs(X)*2.2),.16)*step(abs(X),.42);A=mix(A,vec3(.26,.38,.27),lf);}
  float wv=q.y-.62-.14*sin(q.x*7.);A=mix(A,mix(vec3(.13,.22,.36),vec3(.42,.52,.60),step(.5,fract(q.y*4.+.25*sin(q.x*7.)))),step(wv,0.));if(in_<.5){float z=step(.5,fract((abs(q.x)+q.y)*2.4));A=mix(vec3(.50,.10,.13),vec3(.90,.70,.52),z);}c=A*(.78+.42*h)*.92;vec2 f=fract(u/.05);c*=mix(1.,.72+.28*step(.12,f.x)*step(.12,f.y),1.-smoothstep(.012,.035,fwidth(u.x)));gl=.16;gb=.12;}
 else if(K==15){float v=vn(u*26.);c=vec3(.330,.135,.135)*(.84+.24*v);n=normalize(n+vec3(vn(u*8.)-.5,0.,vn(u*8.+5.)-.5)*.16);c+=vec3(.10,.05,.05)*pow(1.-max(dot(n,V),0.),2.5);}
 else if(K==16){c=mix(vec3(.110,.052,.024),vec3(.240,.125,.058),grain(u));gl=.24;gb=.09;}
 else if(K==32){c=mix(vec3(.095,.038,.015),vec3(.265,.120,.048),grain(u.yx));gl=.36;}
 else if(K==17){c=vec3(.018);gl=.22;gb=.10;}
 else if(K==18){c=vec3(.6);e=WARM*vec3(1.,1.05,1.12)*mix(.75,1.5,uN)*(.70+.30*max(dot(n,V),0.));}
 else if(K==19){c=vec3(.72,.69,.62)*(.94+.08*vn(u*20.));}
 else if(K==21){ // open plasterwork, long six-sided holes
  vec2 q=vec2(u.x/.30,u.y/.86);float i=floor(q.x);q.y+=mod(i,2.)*.5;vec2 f=fract(vec2(q.x,q.y))-.5;float x=abs(f.x),y=abs(f.y)*.86+x*.10,b=step(x,.36)*step(y,.35),lo=6.9+(1.-abs(fract(u.x/2.9+.5)-.5)*2.)*.0+abs(u.x)*.9;b*=step(lo,u.y);float in_=step(x,.20)*step(y,.24)*step(lo,u.y);c=mix(vec3(.56,.43,.375),vec3(.10,.06,.045),b*(1.-.55*in_));ao*=1.-.25*b;}
 else if(K==22){vec2 q=u,g=vec2(abs(q.x)/.42,abs(q.y)/.60);vec2 i=floor(g),f=fract(g);float h=h1(i+7.);vec3 C=h<.34?vec3(1.,.90,.95):h<.60?vec3(1.,.52,.70):h<.84?vec3(.62,.42,.98):vec3(1.,.78,.42);float dg=abs(f.x-f.y),ld=max(max(step(f.x,.07),step(f.y,.05)),step(dg,.06)*step(.62,h));e=C*(1.-ld)*(sky()*uDay*2.6+WARM*vec3(1.,.8,.85)*uN*.85);c=vec3(.01);}
 else if(K==25){c=vec3(.30,.020,.028)*(.85+.25*vn(u*20.));}
 else if(K==26){float y=(p.y-2.25)/2.9;e=mix(mix(vec3(.34,.33,.31),vec3(.09),smoothstep(.17,.19,y)*smoothstep(.33,.31,y))*dot(sky(),vec3(.33)),mix(vec3(.16,.17,.15)*dot(sky(),vec3(.5)),sky()*1.15,smoothstep(.44,.50,y+.10*vn(p.xx*5.))),smoothstep(.36,.38,y))*uDay+vec3(.05,.045,.05)*uN+WARM*uN*.35*exp(-dot(p.xy-vec2(24.3,3.8),p.xy-vec2(24.3,3.8))*9.);c=vec3(0.);}
 else if(K==27){c=vec3(.10,.22,.20);e=vec3(.42,.86,.78)*mix(.40,1.05,uN)*(.75+.35*step(.12,abs(fract(u.y*3.)-.5)));}
 else if(K==29){vec2 q=u/vec2(1.05,.52);q.x+=mod(floor(q.y),2.)*.5;vec2 f=(.5-abs(fract(q)-.5))*vec2(1.05,.52);c=mix(vec3(.52,.455,.355),vec3(.60,.54,.44),h1(floor(q)))*(.94+.1*vn(u*5.));c*=1.-.25*(1.-smoothstep(.003,.012+fwidth(u.x),min(f.x,f.y)));}
 else if(K==30){c=vec3(.34,.20,.165)*(.85+.3*vn(p.xz*40.));gl=.3;gb=.08;}
 else if(K==31){ // carved band along the top of the screen
  float x=abs(fract(u.x/.42)-.5)*.42,y=u.y,b=step(.035,x)*step(.05,y)*step(y,.82-.0)*(1.-step(abs(y-.42-x*1.1),.05));c=mix(mix(vec3(.23,.10,.036),vec3(.40,.20,.080),grain(u.yx)),vec3(.035,.016,.008),b);gl=.18*(1.-b);}
 vec3 L=irr(p,n,hall)*ao;c*=L+sunIn(p,n,hall)*mix(.7,1.,ao);if(gl>0.)c+=gloss(p,n,V,gb,hall)*gl*(.045+.80*F)*ao;
 gl_FragColor=vec4(max(c+e,0.),1.);}`;

function churchInside(scene){const Kt=bdKit(chW,[1,0],[0,1]),{fr}=Kt,k=CI;let zn=0;const qd=(a,b,c,d,m,o=1,uv,ns)=>Kt.qd(a,b,c,d,m+zn,o,uv,ns),bx=(F,a,b,c,d,e,f,m,o=1,no='')=>Kt.bx(F,a,b,c,d,e,f,m+zn,o,no),lathe=(c,R,n,m,o)=>Kt.lathe(c,R,n,m+zn,o),tri=(a,b,c,m,o=1,uv)=>qd(a,b,c,a,m,o,uv&&[...uv,uv[0]]);
  const wall=(F,s0,s1,z0,z1,d,m,o=1)=>qd(F(s0,z0,d),F(s1,z0,d),F(s1,z1,d),F(s0,z1,d),m,o,[[s0,z0],[s1,z0],[s1,z1],[s0,z1]]);
  // a wall with a pointed opening. s: its middle, w: half its width, zs: where the point starts, zp: its tip. th: how thick the wall is
  const holed=(F,s0,s1,z0,z1,d,m,H,th=.35,rm=m)=>{let x=s0;for(const[s,w,h0,zs,zp]of H){wall(F,x,s-w,z0,z1,d,m);if(h0>z0+.01)wall(F,s-w,s+w,z0,h0,d,m);qd(F(s-w,zs,d),F(s,zp,d),F(s,z1,d),F(s-w,z1,d),m,1,[[s-w,zs],[s,zp],[s,z1],[s-w,z1]]);qd(F(s,zp,d),F(s+w,zs,d),F(s+w,z1,d),F(s,z1,d),m,1,[[s,zp],[s+w,zs],[s+w,z1],[s,z1]]);
      qd(F(s-w,h0,d-th),F(s-w,h0,d),F(s-w,zs,d),F(s-w,zs,d-th),rm,.75);qd(F(s+w,h0,d),F(s+w,h0,d-th),F(s+w,zs,d-th),F(s+w,zs,d),rm,.75);qd(F(s-w,zs,d-th),F(s-w,zs,d),F(s,zp,d),F(s,zp,d-th),rm,.6);qd(F(s,zp,d-th),F(s,zp,d),F(s+w,zs,d),F(s+w,zs,d-th),rm,.6);
      const f=.12;for(const e of[-1,1])bx(F,s+(e>0?w:-w-f),s+(e>0?w+f:-w),h0,zs,d-.02,d+.05,k.wood);qd(F(s-w-f,zs,d+.05),F(s,zp,d+.05),F(s,zp+f*1.3,d+.05),F(s-w-f,zs+f*1.3,d+.05),k.wood);qd(F(s,zp,d+.05),F(s+w+f,zs,d+.05),F(s+w+f,zs+f*1.3,d+.05),F(s,zp+f*1.3,d+.05),k.wood);x=s+w}wall(F,x,s1,z0,z1,d,m)};
  const cyl=(c,r,z0,z1,m,n=10,o=1)=>{lathe(c,[[r,z0],[r,z1]],n,m,{o});lathe(c,[[r,z1],[.003,z1+.0005]],n,m,{o,sm:false})};
  const line=(P,Q)=>{const L=Math.hypot(Q[0]-P[0],Q[1]-P[1]),dx=(Q[0]-P[0])/L,dy=(Q[1]-P[1])/L;return[fr(Math.atan2(dx,-dy)/DEG,0,[(P[0]+Q[0])/2,(P[1]+Q[1])/2]),L/2]};   // a wall from P to Q, seen from its left
  const poly=(P,z,m,o=1,v=0)=>{for(let i=1;i<P.length-1;i++)tri([...P[0],z],[...P[i],z],[...P[i+1],z],m,o,[[0,v],[1,v],[1,v]])};
  const door=(F,s,w,z0,zs,zp,d,m=k.oak)=>{qd(F(s-w,z0,d),F(s+w,z0,d),F(s+w,zs,d),F(s-w,zs,d),m,.9,[[z0,s-w],[z0,s+w],[zs,s+w],[zs,s-w]]);tri(F(s-w,zs,d),F(s+w,zs,d),F(s,zp,d),m,.9,[[zs,s-w],[zs,s+w],[zp,s]]);bx(F,s-.012,s+.012,z0,zp-.05,d,d+.012,k.black);for(const e of[-.12,.12])bx(F,s+e-.018,s+e+.018,z0+.95,z0+1.3,d,d+.05,k.gold)};

  // ----- the sanctuary: floor, curved wall and windows -----
  {const n=20,R_=[];for(let i=0;i<=n;i++){const r=lerp(5,28,i/n);R_.push([r,1.75+.8*clamp((r-6.5)/15.5,0,1)])}lathe([CP,0],R_,72,k.floor,{t0:88,t1:272})}
  const HA=.95/17.75/DEG,arc=(t0,t1,r,z0,z1,m,o=1)=>lathe([0,0],[[r,z0],[r,z1]],Math.max(2,Math.ceil((t1-t0)/2.5)),m,{t0,t1,o}),ZS=3.65,ZT=11.45;
  {let t=97.6;for(let i=0;i<=11;i++){const c=180+(i-5)*15,b=i<11?c-HA:262.4;arc(t,b,17.75,1.7,5.62,k.panel,.9);arc(t,b,17.75,5.9,11.62,k.rose);if(i<11){arc(b,c+HA,17.75,1.7,ZS,k.panel,.9);arc(b,c+HA,17.75,ZT,11.62,k.rose)}t=c+HA}}
  for(let i=0;i<11;i++){const t=180+(i-5)*15,F=fr(t+180,0,bdP(t,17.72)),H=.95,D=[-.30,-.12,-.30,-.12,-.30],X=[-H,-H/2,0,H/2,H];
    for(let j=0;j<4;j++)qd(F(X[j],ZS,D[j]),F(X[j+1],ZS,D[j+1]),F(X[j+1],ZT,D[j+1]),F(X[j],ZT,D[j]),k.glass,1,[[X[j],0],[X[j+1],0],[X[j+1],ZT-ZS],[X[j],ZT-ZS]]);
    for(let j=0;j<5;j++)bx(F,X[j]-.032,X[j]+.032,ZS,ZT,D[j]-.02,D[j]+.05,k.iron,1,'tb');for(let z=ZS+1.55;z<ZT;z+=1.55)for(let j=0;j<4;j++)qd(F(X[j],z-.028,D[j]+.02),F(X[j+1],z-.028,D[j+1]+.02),F(X[j+1],z+.028,D[j+1]+.02),F(X[j],z+.028,D[j]+.02),k.iron);
    qd(F(-H,ZS,-.32),F(-H,ZS,.03),F(-H,ZT,.03),F(-H,ZT,-.32),k.iron,.8);qd(F(H,ZS,.03),F(H,ZS,-.32),F(H,ZT,-.32),F(H,ZT,.03),k.iron,.8);qd(F(-H,ZS,.03),F(H,ZS,.03),F(H,ZS,-.32),F(-H,ZS,-.32),k.wood);qd(F(-H,ZT,-.32),F(H,ZT,-.32),F(H,ZT,.03),F(-H,ZT,.03),k.rose,.6)}
  // ceiling: a flat ring over the balcony, stepped coves, and the dome set up into them
  lathe([0,0],[[19,11.6],[10.95,11.6]],96,k.ceil,{sm:false});{const S=[];let r=10.95,z=11.6;for(let i=0;i<6;i++){S.push([r,z],[r,z+.235]);z+=.235;r-=.36;S.push([r,z])}for(let i=0;i<S.length-1;i++)lathe([0,0],[S[i],S[i+1]],96,k.cove,{sm:false,o:i%3===0?1:.8})}
  lathe([0,0],[[8.79,13.01],[8.79,13.16],[8.62,13.10]],96,k.cove,{sm:false});lathe([0,0],Array.from({length:12},(_,i)=>{const u=i/11;return[lerp(8.72,3.28,u),13.06+.86*Math.sin(u*1.5708)]}),120,k.dome);
  lathe([0,0],[[3.30,13.92],[3.22,13.74],[2.98,13.66],[2.90,13.74],[2.72,13.70],[2.62,13.58],[2.44,13.56],[2.34,13.66],[2.20,13.64],[2.12,13.72],[2.09,13.98]],72,k.cove,{o:[.6,1,1,.7,1,1,1,.7,1,1,.7]});lathe([0,0],[[2.10,13.95],[.01,14.10]],72,k.sky);
  // the flat walls beside it, with a door below and one from the balcony; and the plaster grilles
  for(const N of[1,-1]){const m=q=>[q[0],q[1]*N],[F,h]=N>0?line(m(CWL[0]),m(CWL[1])):line(m(CWL[1]),m(CWL[0])),s=-.2*N;holed(F,-h,h,1.7,5.62,0,k.panel,[[s,.62,2.25,4.55,5.1]],.7,k.wood);holed(F,-h,h,5.62,11.62,0,k.rose,[[s,.62,6.7,9.0,9.55]],.7,k.wood);{const[a,b]=N>0?[.95,2.85]:[-2.85,-.95];wall(F,a,b,6.6,11.3,.05,k.grille)}
      if(N<0){door(F,s,.62,2.25,4.55,5.1,-.12);door(F,s,.62,6.7,9.0,9.55,-.12)}
      qd([-2.4,14.05*N,1.7],[-2.4,17.75*N,1.7],[-2.4,17.75*N,11.62],[-2.4,14.05*N,11.62],k.rose,.9);
      // the organ walls
      const[G,g]=N>0?line(m(CSO[0]),m(CSO[1])):line(m(CSO[1]),m(CSO[0]));wall(G,-g,g,1.7,11.62,0,k.panel);qd([11.6,6.2*N,1.7],[12.1,6.2*N,1.7],[12.1,6.2*N,11.62],[11.6,6.2*N,11.62],k.panel,.7);
      // organ cases: three pointed towers of pipes with shorter ones between
      const Z=5.7;bx(G,-2.75,2.75,Z-.12,Z+.10,0,.80,k.oak);bx(G,-2.55,2.55,Z-.42,Z-.12,0,.55,k.oak);bx(G,-2.3,2.3,Z-.66,Z-.42,0,.30,k.oak);
      const pipe=(s,d,r,z0,z1)=>{const c=G(s,0,d).slice(0,2);lathe(c,[[r*.35,z0],[r,z0+.34],[r,z1],[r*.9,z1+.005]],10,k.pipe,{vv:[0,.34,z1-z0,z1-z0+.01]})};
      const tower=(c,w,hi,d,n)=>{for(let i=0;i<n;i++){const u=(i-(n-1)/2)/((n-1)/2||1),s=c+u*(w-.12);pipe(s,d+.14*(1-Math.abs(u)),w/n*.86,Z+.35+Math.abs(u)*.10,Z+hi-Math.abs(u)*.95)}for(const e of[-1,1]){bx(G,c+e*w-.045,c+e*w+.045,Z,Z+hi-.75,0,d+.22,k.oak);qd(G(c+e*w,Z+hi-.80,d+.2),G(c,Z+hi+.12,d+.3),G(c,Z+hi+.27,d+.3),G(c+e*w,Z+hi-.65,d+.2),k.oak);qd(G(c+e*w,Z+hi-.65,d+.2),G(c,Z+hi+.27,d+.3),G(c,Z+hi+.27,0),G(c+e*w,Z+hi-.65,0),k.oak)}bx(G,c-w,c+w,Z+.10,Z+.34,0,d+.05,k.fret)};
      tower(0,.72,5.05,.52,7);tower(-2.15,.50,4.35,.46,5);tower(2.15,.50,4.35,.46,5);tower(-1.18,.44,3.15,.26,6);tower(1.18,.44,3.15,.26,6)}

  // ----- the balcony -----
  const BT0=75.4,BT1=284.6,L_=(R,n,m,o={})=>lathe([0,0],R,n,m,{t0:BT0,t1:BT1,...o});
  L_([[17.8,5.62],[12.0,5.62]],96,k.white,{sm:false,o:.9});L_([[12.0,5.62],[11.82,5.60],[11.80,5.42],[11.92,5.36],[11.92,6.98]],96,k.oak,{sm:false,uu:.08});L_([[11.92,6.98],[11.86,7.0],[11.86,7.07],[12.12,7.07],[12.12,6.98]],96,k.wood,{sm:false});L_([[12.10,7.0],[12.10,5.95]],96,k.wood,{sm:false});
  for(let i=0;i<=5;i++){const r=12.1+i*.98,z=6+i*.32-.03;L_([[r,z],[i===5?17.8:r+.98,z]],96,k.oak,{sm:false,uu:.1});if(i)L_([[r,z-.32],[r,z]],96,k.wood,{sm:false})}
  for(const t of[BT0,BT1]){const s=t<180?1:-1,A=bdP(t,11.85),B=bdP(t,13.35),[F,h]=t<180?line(B,A):line(A,B);for(const f of[F]){bx(f,-h,h,5.36,7.0,-.10,.10,k.oak);bx(f,-h,h,7.0,7.07,-.14,.14,k.wood)}}
  for(const c of CCOL){lathe(c,[[.24,1.75],[.24,2.5],[.17,2.55],[.17,5.45],[.26,5.62]],16,k.post,{sm:false})}

  // ----- the chancel -----
  const edge=b=>4.6+Math.max(0,Math.abs(b)-3)*.55,EB=[-9.4,-3,3,9.4];
  for(let j=0;j<3;j++){const z=2.3-j*.183,o=j*.32;for(let i=0;i<3;i++){const a=EB[i],b=EB[i+1];qd([edge(a)-o,a,z],[12.1,a,z],[12.1,b,z],[edge(b)-o,b,z],k.floor,1,[[0,1],[1,1],[1,1],[0,1]]);qd([edge(b)-o,b,z-.19],[edge(a)-o,a,z-.19],[edge(a)-o,a,z],[edge(b)-o,b,z],k.floor,.8,[[0,1],[1,1],[1,1],[0,1]])}}
  const W=fr(180,0,[12.05,0]);wall(W,-3.7,3.7,2.3,11.6,0,k.altar);for(const e of[-1,1]){const a=e>0?3.7:-6.25,b=e>0?6.25:-3.7;wall(W,a,b,2.3,11.6,.02,k.wood,.7);for(let i=0;i<5;i++)bx(W,a+.28+i*.5,a+.40+i*.5,2.3,11.0,.02,.10,k.oak)}
  // the screen: slim posts joined by points, and a carved band above
  {const S=[-6.1,-5.3,-4.5,-3.7,-2.78,-1.86,-.94,.94,1.86,2.78,3.7,4.5,5.3,6.1],d=.55;for(const s of S)bx(W,s-.075,s+.075,2.3,10.75,d-.12,d+.12,k.oak);for(let i=0;i<S.length-1;i++){const a=S[i]+.075,b=S[i+1]-.075,m=(a+b)/2,z=b-a>1.2?9.95:10.05;for(const[x0,x1,y0,y1]of[[a,m,z,10.55],[m,b,10.55,z]]){qd(W(x0,y0,d+.05),W(x1,y1,d+.05),W(x1,10.8,d+.05),W(x0,10.8,d+.05),k.oak);qd(W(x0,y0,d-.05),W(x1,y1,d-.05),W(x1,y1,d+.05),W(x0,y0,d+.05),k.oak,.6)}}
    qd(W(-6.2,10.75,d+.08),W(6.2,10.75,d+.08),W(6.2,11.62,d+.08),W(-6.2,11.62,d+.08),k.fret,1,[[-6.2,0],[6.2,0],[6.2,.87],[-6.2,.87]]);bx(W,-6.2,6.2,10.68,10.78,d-.12,d+.16,k.oak);for(const s of[-.32,.32]){bx(W,s-.07,s+.07,9.15,10.7,d-.02,d+.12,k.oak);lathe(W(s,0,d+.05).slice(0,2),[[.01,8.85],[.10,8.98],[.12,9.12],[.06,9.2]],8,k.oak)}}
  bx(W,-.065,.065,5.1,9.06,.22,.34,k.gold);bx(W,-.98,.98,8.02,8.15,.22,.34,k.gold);
  // chairs with pointed carved backs, the altar and its candles
  for(const s of[-.62,.62]){bx(W,s-.42,s+.42,2.3,2.78,.75,1.35,k.oak);bx(W,s-.38,s+.38,2.78,2.90,.78,1.34,k.seat);bx(W,s-.42,s+.42,2.78,5.0,.70,.80,k.oak);tri(W(s-.42,5.0,.78),W(s+.42,5.0,.78),W(s,5.85,.78),k.oak);for(const e of[-1,1])bx(W,s+e*.40-.05,s+e*.40+.05,2.3,5.25,.70,.86,k.wood);qd(W(s-.24,4.55,.81),W(s,4.30,.81),W(s+.24,4.55,.81),W(s,5.35,.81),k.fret,1,[[0,0],[.3,0],[.3,.8],[0,.8]])}
  {const A=fr(180,0,[8.9,0]);bx(A,-1.15,1.15,2.3,3.28,-.36,.36,k.wood);bx(A,-1.22,1.22,3.28,3.34,-.42,.42,k.cloth);bx(A,-.38,.38,2.62,3.30,.36,.43,k.cloth);bx(A,-.02,.02,2.75,3.12,.43,.445,k.gold);bx(A,-.11,.11,2.98,3.02,.43,.445,k.gold);bx(A,-.03,.03,3.34,4.0,-.12,-.06,k.gold);bx(A,-.19,.19,3.74,3.80,-.12,-.06,k.gold);
    for(const e of[-1,1]){for(let i=0;i<7;i++){const c=[lerp(7.0,9.5,i/6),e*lerp(1.55,2.0,i/6)],z=lerp(3.05,4.35,i/6);cyl(c,.020,2.3,z,k.gold,6);cyl(c,.055,z,z+.03,k.gold,10);cyl(c,.026,z+.03,z+.42,k.cloth,8);lathe(c,[[.003,z+.43],[.012,z+.45],[.003,z+.50]],6,k.lamp)}bx(fr(180,0,[8.25,e*1.78]),-.10,.10,2.3,2.36,-1.35,1.35,k.gold)}}
  // the pulpit in the middle, where every line in the room leads
  {const c=[6.7,0],P=[];for(let i=0;i<6;i++)P.push(bdP(30+i*60,.58));for(let i=0;i<6;i++){const a=P[i],b=P[(i+1)%6];if(i===5)continue;qd([c[0]+a[0],a[1],2.3],[c[0]+b[0],b[1],2.3],[c[0]+b[0],b[1],3.42],[c[0]+a[0],a[1],3.42],k.wood,[.6,.6,1,1],[[2.3,0],[2.3,.6],[3.4,.6],[3.4,0]])}const D=fr(180,0,c);bx(D,-.56,.56,3.42,3.50,-.30,.60,k.oak);qd(D(-.34,3.50,.50),D(.34,3.50,.50),D(.34,3.64,.0),D(-.34,3.64,.0),k.wood);qd(D(-.27,3.53,.44),D(.27,3.53,.44),D(.27,3.655,.03),D(-.27,3.655,.03),k.cloth);bx(D,-.025,.025,2.62,3.26,.50,.545,k.gold);bx(D,-.17,.17,3.02,3.07,.50,.545,k.gold)}
  // the communion rail
  for(const[a,b]of[[-2.7,2.7]]){const Q=fr(180,0,[5.15,0]);bx(Q,a,b,2.98,3.06,-.09,.09,k.oak);bx(Q,a,b,2.30,2.36,-.06,.06,k.oak);for(let i=0;i<=18;i++){const s=lerp(a+.05,b-.05,i/18);bx(Q,s-.022,s+.022,2.36,2.98,-.022,.022,i%6?k.oak:k.wood)}bx(Q,a+.1,b-.1,2.30,2.44,.12,.36,k.seat)}
  // choir stalls, stepping up on each side
  for(const e of[-1,1])for(let j=0;j<5;j++){const P=[11.3,e*(2.75+1.02*j)],Q=[8.1,e*(5.0+1.02*j)],[F,h]=e>0?line(P,Q):line(Q,P),z=2.3+.23*j;bx(F,-h,h,2.3,z,-.95,.10,k.wood,.8);bx(F,-h,h,z,z+.98,-.02,.05,k.wood);bx(F,-h-.02,h+.02,z+.98,z+1.03,-.10,.10,k.oak);for(let i=0;i<=6;i++){const s=lerp(-h,h,i/6);bx(F,s-.03,s+.03,z,z+.98,.05,.075,k.oak)}bx(F,-h,h,z+.23,z+.46,-.78,-.34,k.oak);bx(F,-h+.05,h-.05,z+.46,z+.50,-.76,-.36,k.seat);for(const s of[-h,h])bx(F,s-.045,s+.045,z,z+1.12,-.92,.09,k.oak);bx(F,-h,h,z+.46,z+1.0,-.92,-.86,k.wood)}
  // a grand piano beside the steps
  {const O=[3.2,4.9],r=(x,y,z)=>{const q=rot(x,y,.45);return[O[0]+q[0],O[1]+q[1],z]},P=[[-.75,-.85],[.75,-.85],[.75,.1],[.55,.65],[.2,1.0],[-.25,1.1],[-.62,.9],[-.75,.5]],z=chMain(...O);for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];qd(r(...a,z+.68),r(...b,z+.68),r(...b,z+.98),r(...a,z+.98),k.wood)}for(let i=1;i<P.length-1;i++){tri(r(...P[0],z+.94),r(...P[i],z+.94),r(...P[i+1],z+.94),k.gold,.5);const u=q=>r(q[0]*.45-.42,q[1],z+.98+(q[0]+.75)*.72);tri(u(P[0]),u(P[i]),u(P[i+1]),k.wood)}
    qd(r(-.68,-1.05,z+.76),r(.68,-1.05,z+.76),r(.68,-.85,z+.76),r(-.68,-.85,z+.76),k.cloth);qd(r(-.75,-1.08,z+.68),r(.75,-1.08,z+.68),r(.75,-1.08,z+.76),r(-.75,-1.08,z+.76),k.wood);for(const[x,y]of[[-.6,-.7],[.6,-.7],[0,.85]])cyl(r(x,y,0).slice(0,2),.055,z,z+.70,k.wood,8);{const c=r(0,-1.55,0);bx(fr(25,0,c.slice(0,2)),-.38,.38,z+.42,z+.50,-.18,.18,k.black);for(const s of[-.3,.3])for(const d of[-.12,.12])cyl(fr(25,0,c.slice(0,2))(s,0,d).slice(0,2),.02,z,z+.42,k.wood,6)}}

  // ----- the foyer under the tower -----
  zn=100;const zf=CHG,foy=[20.25,28.75,19.35,26.9],zc=9.7;
  poly([[foy[0],19.0],[foy[1],19.0],[foy[1],27.0],[foy[0],27.0]],zf,k.terr);poly([[foy[0],19.35],[foy[1],19.35],[foy[1],27.0],[foy[0],27.0]],zc,k.ceil,.8);
  {const F=fr(-90,0,[CTA,26.9]),c=.51*CTX;holed(F,-4.25,4.25,zf,6.6,0,k.stone,[-c,0,c].map(s=>[s,.66,zf,zf+2.6,zf+3.02]),.4);holed(F,-4.25,4.25,6.6,zc,0,k.stone,[-c,0,c].map(s=>[s,.50,7.3,8.7,9.45]),.3);
    for(const s of[-c,0,c]){qd(F(s-.5,7.3,-.24),F(s+.5,7.3,-.24),F(s+.5,9.45,-.24),F(s-.5,9.45,-.24),k.dglass,1,[[-.5,.2],[.5,.2],[.5,2.35],[-.5,2.35]]);if(s){door(F,s,.66,zf,zf+2.6,zf+3.02,-.34);for(const e of[-.33,.33])qd(F(s+e-.17,zf+.5,-.32),F(s+e+.17,zf+.5,-.32),F(s+e+.17,zf+2.45,-.32),F(s+e-.17,zf+2.45,-.32),k.dglass,1,[[-.3,0],[.3,0],[.3,2.6],[-.3,2.6]])}else wall(F,-.7,.7,zf,zf+3.1,-.42,k.out)}
    for(const e of[-1,1]){const G=fr(e>0?180:0,0,[CTA+e*4.25,23.1]);holed(G,-3.9,3.9,zf,zc,0,k.stone,[[0,.72,zf,zf+2.4,zf+2.9]],.25);door(G,0,.72,zf,zf+2.4,zf+2.9,-.2);wall(G,-3.9,-.85,zf,zf+.42,.02,k.black);wall(G,.85,3.9,zf,zf+.42,.02,k.black)}
    const B=fr(90,0,[CTA,19.35]);holed(B,-4.25,4.25,zf,zc,0,k.stone,[[0,1.6,zf,zf+3.6,zf+4.9]],.35);for(let i=0;i<5;i++)bx(fr(90,0,[CTA,20.6+i*1.4]),-4.25,4.25,zc-.35,zc,-.12,.12,k.wood)}
  const pend=(c,zt,z,s=1)=>{cyl(c,.014,z,zt,k.gold,6);for(const[r,a,b]of[[.13,.55,.95],[.21,.18,.62],[.15,-.10,.24],[.07,-.32,-.05]]){lathe(c,[[r*s,z+(a-.6)*s],[r*s,z+(b-.6)*s]],8,k.lamp,{sm:false});for(let i=0;i<8;i++){const q=bdP(i*45,r*s*1.02);cyl([c[0]+q[0],c[1]+q[1]],.008,z+(a-.64)*s,z+(b-.52)*s,k.gold,4)}lathe(c,[[r*s*1.05,z+(b-.61)*s],[r*s*1.05,z+(b-.57)*s],[.02,z+(b-.55)*s]],8,k.gold,{sm:false})}};
  pend([CTA,23.1],zc,8.0,1.5);

  // ----- the long hall: six bays, arches coming to a point, a colored skylight in every other bay of ceiling -----
  const hz=14.4,HWD=3.55,P6=6.3333,wf=t=>fr(t,0,[t===0?CTA-HWD:CTA+HWD,0]);
  poly([[20.6,-19],[28.4,-19],[28.4,19.05],[20.6,19.05]],zf,k.terr);
  {const E=wf(180),Wf=wf(0);   // facing west (the east wall) and facing east (the west wall)
    const bays=[-15.83,-9.5,-3.17,3.17,9.5,15.83],H=(sgn,open)=>bays.map(b=>[b*sgn,b===15.83&&open?.75:.62,zf,zf+2.35,zf+2.85]).sort((p,q)=>p[0]-q[0]);
    // the way to the sanctuary is the last one on the west side
    const hw=H(1,true).map(q=>q[0]>15?[15.4,.75,zf,zf+2.35,zf+2.9]:q);holed(Wf,-19,19,zf,hz,0,k.rose,hw,.55,k.rose);holed(E,-19,19,zf,hz,0,k.rose,H(-1),.3,k.rose);
    for(const b of bays){if(b<15)door(Wf,b,.62,zf,zf+2.35,zf+2.85,-.25);door(E,-b,.62,zf,zf+2.35,zf+2.85,-.25);
      for(const[F,s]of[[Wf,b],[E,-b]])for(const e of[-1,1]){const x=s+e*1.62;if(F===Wf&&b>15&&e<0)continue;bx(F,x-.55,x+.55,zf,zf+.42,0,.48,k.wood);bx(F,x-.55,x+.55,zf+.42,zf+.52,0,.48,k.red)}}
    for(const F of[Wf,E]){let x=-19;for(const q of(F===Wf?hw:H(-1)).concat([[19,0]])){bx(F,x,q[0]-q[1]-.13,zf,zf+.36,-.02,.03,k.black);x=q[0]+q[1]+.13}}}
  for(let i=0;i<=6;i++){const b=-19+i*P6,F=fr(-90,0,[CTA,b]);for(const[x,zs,zp,t,o]of[[3.05,11.1,13.35,.72,1],[2.78,10.7,12.85,.40,1]]){const T0=i===0?0:-t,T1=i===6?0:t,Q=[[-x,zf],[-x,zs],[0,zp],[x,zs],[x,zf]];
      for(const[d,s]of[[-T0,1],[-T1,-1]]){for(const e of[-1,1])wall(F,e>0?x:-HWD,e>0?HWD:-x,zf,hz,d,k.rose,.95);qd(F(-x,zs,d),F(0,zp,d),F(0,hz,d),F(-x,hz,d),k.rose,.95);qd(F(0,zp,d),F(x,zs,d),F(x,hz,d),F(0,hz,d),k.rose,.95)}
      for(let j=0;j<4;j++){const[p,q]=[Q[j],Q[j+1]];qd(F(p[0],p[1],-T1),F(p[0],p[1],-T0),F(q[0],q[1],-T0),F(q[0],q[1],-T1),k.rose,j===1||j===2?.8:1,[[0,p[1]],[t,p[1]],[t,q[1]],[0,q[1]]])}for(const e of[-1,1])qd(F(e*(x-.012),zf,-T1),F(e*(x-.012),zf,-T0),F(e*(x-.012),zf+.42,-T0),F(e*(x-.012),zf+.42,-T1),k.black)}
    // a brass and green glass light on each side
    if(i>0&&i<6)for(const e of[-1,1]){const G=fr(e>0?180:0,0,[CTA+e*2.78,b]);for(const[w,z0,z1,d]of[[.125,4.45,5.25,.17],[.08,5.15,5.65,.13],[.035,5.55,6.0,.09]]){bx(G,-w,w,z0,z1,.03,d,k.sconce);for(const s of[-w,w])bx(G,s-.009,s+.009,z0-.10,z1+.06,.02,d+.02,k.gold)}bx(G,-.02,.02,3.85,4.4,.02,.10,k.gold);bx(G,-.15,.15,4.38,4.44,.02,.20,k.gold)}}
  poly([[20.9,-19],[28.1,-19],[28.1,19],[20.9,19]],hz,k.ceil,.9);for(let i=0;i<5;i++){const b=(i-2)*P6,x=1.72,y=1.22,z=hz-.02;qd([CTA-x,b-y,z],[CTA+x,b-y,z],[CTA+x,b+y,z],[CTA-x,b+y,z],k.hsky,1,[[-x,-y],[x,-y],[x,y],[-x,y]]);for(const[a0,a1,b0,b1]of[[-x-.16,x+.16,-y-.16,-y],[-x-.16,x+.16,y,y+.16],[-x-.16,-x,-y,y],[x,x+.16,-y,y]]){const G=fr(90,0,[CTA,b]);bx(G,-a1,-a0,z-.14,z+.02,b0,b1,k.black)}if(i%2===0)pend([CTA,b],hz-.1,8.9,1.55)}
  for(const e of[-1,1]){const F=fr(e>0?-90:90,0,[CTA,e*18.98]);if(e>0){holed(F,-HWD,HWD,zf,hz,.0,k.rose,[[0,1.6,zf,zf+3.6,zf+4.9]],.35);const y=7.9,s=.62;qd(F(-1.95*s,y,.05),F(1.95*s,y,.05),F(1.95*s,y+7.55*s,.05),F(-1.95*s,y+7.55*s,.05),k.mural,1,[[-1.95,0],[1.95,0],[1.95,7.55],[-1.95,7.55]]);tri(F(-1.95*s,y+7.55*s,.05),F(1.95*s,y+7.55*s,.05),F(0,y+8.6*s,.05),k.mural,1,[[-1.95,7.55],[1.95,7.55],[0,8.6]])}
    else{wall(F,-HWD,HWD,zf,hz,0,k.rose);const y=zf+1.0;bx(F,-2.05,2.05,y-.1,y+7.55,.0,.05,k.gold);qd(F(-1.95,y,.06),F(1.95,y,.06),F(1.95,y+7.55,.06),F(-1.95,y+7.55,.06),k.mural,1,[[-1.95,0],[1.95,0],[1.95,7.55],[-1.95,7.55]]);tri(F(-1.95,y+7.55,.06),F(1.95,y+7.55,.06),F(0,y+8.6,.06),k.mural,1,[[-1.95,7.55],[1.95,7.55],[0,8.6]]);wall(F,-HWD,HWD,zf,zf+.42,.04,k.black)}}

  // ----- the lobby between the hall and the sanctuary, and the stair to the balcony -----
  {const h=5.65,hu=9.7,S=fr(-90,0,[0,0]),y0=14.3,y1=16.9,yN=19.1,a0=-2.05;poly([[a0,12.6],[21.0,14.2],[21.0,16.6],[14.0,yN],[a0,yN]],zf+.002,k.terr);poly([[20.95,14.65],[21.0,14.65],[21.0,16.15],[20.95,16.15]],zf+.003,k.terr);
    const Nn=(b)=>fr(-90,0,[0,b]),So=(b)=>fr(90,0,[0,b]);                                  // facing south, facing north. s runs east on the first and west on the second
    // passage
    wall(Nn(16.45),14.0,21.0,zf,h,0,k.rose);wall(So(14.35),-21.0,-3.2,zf,h,0,k.rose);wall(Nn(16.45),14.0,21.0,zf,zf+.36,.02,k.black);wall(So(14.35),-21.0,-3.2,zf,zf+.36,.02,k.black);wall(fr(180,0,[14.0,17.8]),-1.35,1.35,zf,hu,0,k.rose);
    // the back of the sanctuary's flat wall, with its two doors
    {const[F]=line(CWL[0],CWL[1]),q=F(0,0,-.7),B_=fr(Math.atan2(5.8,1.15)/DEG,0,[q[0],q[1]]);holed(B_,-3.0,3.2,zf,h,0,k.rose,[[.2,.62,zf,4.55,5.1]],.02,k.wood);holed(B_,-3.0,3.2,CUPZ,hu,0,k.rose,[[.2,.62,CUPZ,9.0,9.55]],.02,k.wood);wall(B_,-3,-.55,zf,zf+.36,.02,k.black);wall(B_,.95,3.2,zf,zf+.36,.02,k.black);qd([3.2,14.36,zf],[3.2,13.4,zf],[3.2,13.4,hu],[3.2,14.36,hu],k.rose,.9);wall(So(14.35),-14.0,-3.2,h,hu,0,k.rose)}
    // north wall, west end, and under the stair
    wall(Nn(yN),a0,14.0,zf,hu,0,k.rose);wall(fr(0,0,[a0,16.6]),-2.6,2.6,zf,hu,0,k.rose);for(const f of[Nn(yN)])wall(f,a0,14.0,zf,zf+.36,.02,k.black);
    // ceilings: low over the lobby, high over the stair and the landing
    poly([[a0,13],[12.7,12.9],[14.0,12.9],[14.0,17.15],[CSTR[0],17.15],[CSTR[0],yN],[a0,yN]],h,k.ceil,.8);poly([[14.0,14.2],[21.0,14.2],[21.0,16.6],[14.0,16.6]],h,k.ceil,.8);poly([[a0,12.9],[14.0,12.9],[14.0,yN],[a0,yN]],hu,k.ceil,.85);
    // landing floor and the wall that holds it up
    poly([[a0,13],[CSTR[0],12.9],[CSTR[0],yN],[a0,yN]],CUPZ,k.floor,1,1);wall(fr(0,0,[CSTR[0],18.15]),-1,1,h,CUPZ,0,k.rose,.8);
    const st=26,run=(CSTR[1]-CSTR[0])/st,ri=(CUPZ-zf)/st,F=fr(0,0,[0,18.1]);for(let i=0;i<st;i++){const x1=CSTR[1]-i*run,x0=x1-run,z=zf+(i+1)*ri;qd([x1,17.2,z-ri],[x1,19.05,z-ri],[x1,19.05,z],[x1,17.2,z],k.step,.75);qd([x0,17.2,z],[x1,17.2,z],[x1,19.05,z],[x0,19.05,z],k.step)}
    // the wall beside the stair follows it up, with a brass rail
    const G=Nn(17.18),zz=x=>zf+(CUPZ-zf)*(CSTR[1]-x)/(CSTR[1]-CSTR[0]);qd(G(CSTR[0],zf,.12),G(CSTR[1],zf,.12),G(CSTR[1],zf+.95,.12),G(CSTR[0],CUPZ+.95,.12),k.rose,1,[[5,2],[12,2],[12,3],[5,7]]);qd(G(CSTR[1],zf,0),G(CSTR[0],zf,0),G(CSTR[0],CUPZ+.95,0),G(CSTR[1],zf+.95,0),k.rose,1,[[12,2],[5,2],[5,7],[12,3]]);qd(G(CSTR[0],CUPZ+.95,.16),G(CSTR[1],zf+.95,.16),G(CSTR[1],zf+.95,-.04),G(CSTR[0],CUPZ+.95,-.04),k.wood);qd(G(CSTR[1],zf,0),G(CSTR[1],zf,.12),G(CSTR[1],zf+.95,.12),G(CSTR[1],zf+.95,0),k.rose);
    wall(So(17.2),-14.0,-CSTR[0],h,hu,-.12,k.rose);qd(G(CSTR[0]-.0,CUPZ,0),G(CSTR[0],CUPZ,.0),G(CSTR[0],CUPZ,.0),G(CSTR[0],CUPZ,.0),k.rose);
    for(let i=0;i<8;i++)for(const y of i>3?[15.4]:[15.4]){const x=i*3.6-1.8+1.8-.0;if(x>20||x<a0+.8)continue;lathe([x,y+.2],[[.16,h],[.16,h-.12],[.02,h-.16]],12,k.lamp,{sm:false});if(x<5)lathe([x,y+.2],[[.16,hu],[.16,hu-.12],[.02,hu-.16]],12,k.lamp,{sm:false})}
    for(const[a,b]of[[2.6,16.6],[8.2,16.6]]){const B=Nn(16.95);bx(B,a-.8,a+.8,zf,zf+.42,.2,.62,k.wood);bx(B,a-.8,a+.8,zf+.42,zf+.5,.2,.62,k.red)}}

  const mt=new THREE.ShaderMaterial({uniforms:CUM,vertexShader:CVS,fragmentShader:CFS,side:THREE.DoubleSide}),m=Kt.mesh(mt);m.frustumCulled=false;churchG=new THREE.Group();churchG.add(m);
  // ----- the seats: a wooden shell, a rose cushion and back, an arm between neighbors -----
  {const S=bdKit((x,y)=>[x,y],[1,0],[0,1]),F=S.fr(90,0,[0,0]),A=k.seat,B=k.shell,q=(s0,s1,y0,y1,d0,d1,m,no)=>S.bx(F,s0,s1,y0,y1,d0,d1,m,1,no);q(-.23,.23,.36,.47,-.10,.36,A);q(-.24,.24,.33,.36,-.12,.35,B);
    // back leans a little
    const Q=(s,z,d)=>F(s,z,d-(z-.45)*.17),bk=(s,z0,z1,d0,d1,m)=>{S.qd(Q(-s,z0,d1),Q(s,z0,d1),Q(s,z1,d1),Q(-s,z1,d1),m,1,[[-s,z0],[s,z0],[s,z1],[-s,z1]]);S.qd(Q(s,z0,d0),Q(-s,z0,d0),Q(-s,z1,d0),Q(s,z1,d0),m,1,[[z0,-s],[z0,s],[z1,s],[z1,-s]]);S.qd(Q(-s,z1,d1),Q(s,z1,d1),Q(s,z1,d0),Q(-s,z1,d0),m);S.qd(Q(-s,z0,d0),Q(-s,z0,d1),Q(-s,z1,d1),Q(-s,z1,d0),m);S.qd(Q(s,z0,d1),Q(s,z0,d0),Q(s,z1,d0),Q(s,z1,d1),m)};bk(.23,.44,.90,-.12,-.05,A);bk(.25,.30,.93,-.16,-.12,B);q(.25,.30,.0,.62,-.20,.22,B,'b');q(.245,.305,.60,.64,-.22,.26,k.wood);
    const X=[];const put=(a,b,z,la,lb)=>X.push([a,b,z,Math.atan2(la-a,lb-b)]),clear=(a,b,w)=>chWall(a,b)>w;
    for(let i=0;i<19;i++){const r=6.95+i*.95,st=.56/r,n=Math.floor(1.35/st);for(let j=-n;j<=n;j++){const t=Math.PI+(j+(i%2?.5:0))*st,a=CP+Math.cos(t)*r,b=Math.sin(t)*r;if(Math.hypot(a,b)>14.4||!clear(a,b,1.5)||chAisle(a,b)||a>3.2||[-37,-12,12,37].some(k_=>Math.abs(Math.sin(Math.atan2(b,CP-a)-k_*DEG))*r<.86))continue;if(Math.hypot(a-3.2,b-4.9)<1.7||CCOL.some(c=>Math.hypot(a-c[0],b-c[1])<.5))continue;put(a,b,chMain(a,b)-.02,CP,0)}}
    for(let i=0;i<5;i++){const r=12.72+i*.98,st=.56/r;for(let t=80*DEG;t<280*DEG;t+=st){const a=Math.cos(t)*r,b=Math.sin(t)*r,tb=Math.abs(t/DEG-180);if(!clear(a,b,1.4)||a>3||[13,40,66].some(k_=>Math.abs(tb-k_)*DEG*r<.78))continue;put(a,b,6+i*.32-.03,4,0)}}
    const g=S.mesh(mt).geometry,im=new THREE.InstancedMesh(g,mt,X.length),M=new THREE.Matrix4();X.forEach(([a,b,z,h],i)=>{const w=chW(a,b);M.makeRotationY(Math.PI-h+Math.PI);M.setPosition(w[0],z,-w[1]);im.setMatrixAt(i,M)});im.frustumCulled=false;churchG.add(im);ch.seats=X.length}
  churchG.visible=false;scene.add(churchG)}
function churchRoomStep(a,y,b){CUM.uCam.value.set(a,y,-b);CUM.uSunL.value.copy(U.uSun.value)}
// ---------- the walk through it ----------  one stop at a time, in order
INNER.church=[{n:'The foyer',s:'Under the tower',eye:E_('cfoyer'),pan:.006,x:'You came in from 13th Street. There are 225 feet of tower over your head, and every line in the place points up. It is not a subtle building.'},
 {n:'The long hall',s:'Four stories tall',eye:E_('chall'),pan:.008,x:'It was built so people had somewhere to stand around and visit after church. That is a lot of ceiling for small talk. The real panels at the ends are Italian mosaics from 1993. These are our own pattern.'},
 {n:'The sanctuary',s:'A round room, opened in 1929',eye:E_('cpews'),pan:.02,x:'There is no center aisle, and that was on purpose. Nobody\u2019s walk to the front is supposed to look more important than anybody else\u2019s.'},
 {n:'Look up',s:'The dome',eye:E_('cdome'),pan:.03,x:'It tops out 40 feet above the floor. In 1991 it was repainted in twelve shades and got new gold leaf. Feel sorry for whoever had to tell shade seven from shade eight.'},
 {n:'The windows',s:'Eleven of them, leaded glass',eye:E_('cglass'),pan:.012,x:'The real designs come from two flowers: the torch lily, and the coreopsis, which will bloom in the driest dirt you\u2019ve got. Come by late in the day, when the sun is out west, and the color lands on the seats.'},
 {n:'From the pulpit',s:'Where every line leads',eye:E_('cpulpit'),pan:.012,x:'The whole room was drawn to point right here. So, no pressure.'},
 {n:'The balcony',s:'Best seat in the house',eye:E_('cbalc'),pan:.018,x:'The organ has 4,355 pipes. The ones you can see are just the front row.'}];
// ---------- signs inside ----------
// in the church the two best rooms aren't in sight from the door, so signs lead to them
function churchSigns(){const C=(a,b,z=CHG)=>[...chW(a,b),z],T=[C(20.9,15.4),C(8,15.4),C(.3,15.1)];
  for(const[t,q,when,pts,look_]of[['Sanctuary',C(21.1,15.4,5.35),()=>eye.x>chW(20.9,0)[0],[C(22.6,15.4),...T,C(.2,12.9),C(-2.4,12.75),C(-7.4,12.7,2.5),C(-4.2,9.9,2.3)],[7,0]],['Sanctuary',C(.3,13.7,5.35),()=>eye.x<chW(20.9,0)[0]&&eye.z<4.5&&chWall(...chL(eye.x,eye.y))<0,[C(.3,15.1),C(.2,12.9),C(-2.4,12.75),C(-7.4,12.7,2.5),C(-4.2,9.9,2.3)],[7,0]],['Balcony',C(11.6,18.1,4.9),()=>eye.x<chW(20.9,0)[0]&&eye.z<4.5&&chWall(...chL(eye.x,eye.y))<0,[C(13.4,15.8),C(13.3,18.1),C(5.0,18.1,CUPZ),C(.3,16,CUPZ),C(.2,13,6.4)],[4,-2]]]){const b=document.createElement('button');b.className='lab sign';b.textContent=t;b.setAttribute('aria-label',t+', Boston Avenue Church');b.onclick=()=>{seq=null;user();hint('');const l=chW(...look_);follow(0,pts.map(p=>[...p]),()=>{eg.a=near2(eg.a,Math.atan2(l[0]-eg.x,l[1]-eg.y));eg.p=.12})};$('labs').append(b);labs.push({b,sg:'ex',v:'church',when,x:q[0],y:q[1],z:q[2],w:0})}}
CARD.church.signs=churchSigns;
// ---------- what the spot you are on is called ----------
CARD.church.zone=()=>{const[a,b]=chL(eye.x,eye.y);return b>19.3?'Foyer':a>20.9?'Long hall':chWall(a,b)>-.1?eye.z>4.5?'Balcony':'Sanctuary':'Lobby'};
