// ---------- inside Union Depot: the waiting room and the concourse ----------
// The hall as it was built in 1931, drawn from photographs taken while it was in use and while it stood empty: buff brick walls over gray marble, a band of small
// teal blocks under a blue and gold ceiling, stepped glass chandeliers, oak benches facing the ticket windows, a clock over them. The size comes from the outside walls
// and the windows. No photograph we could use shows the concourse the way it was, so its windows are where the outside has them and the rest is plain and in keeping.
// Shader positions: x east, y up, z south (so -z runs toward the tracks), in metres from the middle of the building.
const DRM={uCam:{value:new V3()},uSl:{value:new V3()},uDay:U.uDay,uN:U.uN,uZen:U.uZen,uHor:U.uHor,uSunC:U.uSunC,uSt:U.uSt,uFlA:U.uFlA,tB:{value:null}};
const DI={wall:0,ceil:1,cove:2,floor:3,wain:4,pan:5,wood:6,oak:7,brass:8,frieze:9,day:10,fan:11,dglass:12,ticket:13,shade:14,clock:15,grille:16,gold:17,iron:18,globe:19,board:20,out:21,med:22,seat:23,plain:24};
const DRSH=`uniform vec3 uCam,uSl,uZen,uHor,uSunC,uFlA;uniform float uDay,uN,uSt;uniform sampler2D tB;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float mR(float x,float w){return 1.-smoothstep(w*.4,w,abs(x));}
const float F0=${DPF.toFixed(2)},C0=${DPC.toFixed(2)},Q0=${DPQ.toFixed(2)},BM=${DPM.toFixed(2)};
const vec3 WARM=vec3(1.,.80,.56);
vec3 sky(){vec3 s=uZen*.55+uHor*.55;return mix(s,vec3(dot(s,vec3(.3,.55,.15)))*vec3(1.02,1.,.98),.45)*(1.-.35*uSt)+uFlA*.8;}
// is there glass at this spot of an outside wall? The west doors and arches, and the high windows on both long sides
float westW(vec2 q){float s=abs(q.x-BM);s=abs(s-4.13*floor(s/4.13+.5));float r=length(vec2(s,max(q.y-F0-3.48,0.)));return step(r,1.32)*step(F0+.35,q.y)*step(.09,abs(s))*step(.18,abs(q.y-F0-2.95))*step(abs(q.x-BM),6.);}
float highW(vec2 q){float m=abs(q.x+11.9),a=step(abs(m-3.*floor(m/3.+.5)),.78)*step(m,3.9)*step(.05,abs(abs(m-3.*floor(m/3.+.5)))),b=step(abs(abs(m-8.55)-.65),.42)*step(F0+6.9,q.y);return max(a,b)*step(F0+6.35,q.y)*step(q.y,F0+9.25)*step(.05,abs(q.y-F0-7.8));}
// the sun itself, through whichever window it is looking in
vec3 sun(vec3 p,vec3 n){float k=dot(n,uSl);if(k<=0.||uSl.y<=.01||p.z<-2.2)return vec3(0.);float g=0.;if(uSl.x<0.){float t=(-22.5-p.x)/uSl.x;vec3 q=p+uSl*t;g=westW(vec2(-q.z,q.y))*step(0.,t);}
 if(uSl.z>0.){float t=(14.2-p.z)/uSl.z;vec3 q=p+uSl*t;g=max(g,highW(q.xy)*step(0.,t)*step(-22.5,q.x)*step(q.x,-1.4));}return uSunC*k*g*uDay*(1.-uSt)*.85;}
vec3 lampAt(int i){return vec3(i<2?-17.2:-6.6,F0+6.3,-(BM+(i==0||i==2?-4.1:4.1)));}
vec3 irr(vec3 p,vec3 n){vec3 c,L;float d;
 if(p.z<-2.55){ // the concourse
  c=WARM*(.25+.04*n.y);for(int i=0;i<6;i++){L=vec3(-17.+7.2*float(i/2),Q0-.55,i%2==0?-7.2:-16.4)-p;d=dot(L,L);c+=WARM*max(dot(n,L*inversesqrt(d))*.7+.3,0.)*3.0/(d+2.2);}
  L=vec3(clamp(p.x,-15.,0.),F0+2.9,-20.4)-p;d=dot(L,L);c+=sky()*uDay*max(dot(n,L*inversesqrt(d))*.8+.2,0.)*3.4/(d+4.);L=vec3(-11.9,F0+3.,-2.4)-p;d=dot(L,L);c+=WARM*max(dot(n,L*inversesqrt(d)),0.)*2./(d+4.);return c;}
 c=WARM*(.115+.03*n.y)+vec3(1.,.72,.42)*.05*max(-n.y,0.);
 for(int i=0;i<4;i++){L=lampAt(i)-p;d=dot(L,L);c+=WARM*max(dot(n,L*inversesqrt(d))*.72+.28,0.)*(8.5+1.5*uN)/(d+7.);}
 for(int i=0;i<3;i++){L=vec3(-22.3,F0+2.7,-(BM+4.13*float(i-1)))-p;d=dot(L,L);c+=sky()*uDay*max(dot(n,L*inversesqrt(d))*.85+.15,0.)*4.6/(d+4.);}
 for(int i=0;i<4;i++){L=vec3(i<2?-14.:-9.5,F0+7.8,i%2==0?14.:-2.)-p;d=dot(L,L);c+=sky()*uDay*max(dot(n,L*inversesqrt(d))*.8+.2,0.)*7.5/(d+14.);}
 // the ticket windows spill a little light
 L=vec3(-1.6,F0+1.7,-clamp(-p.z,BM-3.6,BM+3.6))-p;d=dot(L,L);c+=vec3(1.,.72,.40)*max(dot(n,L*inversesqrt(d))*.7+.3,0.)*1.1/(d+1.);
 return c+sun(p,n)+sky()*uDay*.03;}
// a quick look along a line through the room, for anything polished
vec3 look(vec3 p,vec3 d){vec3 q;if(p.z<-2.55){float t=min((Q0-p.y)/max(d.y,1e-3),d.z<0.?(-20.6-p.z)/min(d.z,-1e-3):(-2.9-p.z)/max(d.z,1e-3));t=min(t,(d.x<0.?-20.6-p.x:1.9-p.x)/(abs(d.x)<1e-3?1e-3:d.x));q=p+d*t;float w=step(q.z,-20.5)*step(abs(q.y-F0-3.2),.75)*step(.3,abs(fract(q.x/5.8+.3)-.5));return irr(q-d*.4,-d)*vec3(.5,.45,.37)+w*sky()*uDay*.9;}
 float tx=(d.x<0.?-22.5-p.x:-1.4-p.x)/(abs(d.x)<1e-3?1e-3:d.x),tz=(d.z<0.?-2.2-p.z:14.2-p.z)/(abs(d.z)<1e-3?1e-3:d.z),tc=(C0-p.y)/max(d.y,1e-3),t=min(tx,min(tz,tc));q=p+d*t;
 vec3 c=irr(q-d*.4,-d)*(t==tc?vec3(.46,.42,.33):q.y<F0+2.6?vec3(.26,.26,.25):vec3(.50,.44,.33));if(t==tx&&d.x<0.)c=mix(c,sky()*uDay*1.25+vec3(.02),westW(vec2(-q.z,q.y)));if(t==tz)c=mix(c,sky()*uDay*1.1+vec3(.02),highW(q.xy));if(t==tx&&d.x>0.)c+=vec3(1.,.75,.42)*step(abs(q.y-F0-1.65),.5)*step(abs(q.z+BM),4.4)*step(.2,abs(fract((q.z+BM)/1.45)-.5))*.5;
 for(int i=0;i<4;i++){vec3 L=lampAt(i)-p;float l=length(L),a=max(dot(L/l,d),0.);c+=vec3(1.,.82,.54)*smoothstep(1.1/l,.4/l,acos(min(a,1.)))*1.5;}return c;}
vec3 marb(vec2 u,vec3 a,vec3 b,float s){float v=abs(vn(u*1.7*s+3.*vn(u*.9*s))-.5)*2.,w=abs(vn(u*4.1*s+2.*vn(u*2.3*s)+9.)-.5)*2.;return mix(b,a,smoothstep(0.,.10,v)*.45+.55*smoothstep(-.02,.08,w))*(.93+.14*vn(u*1.1*s));}`;
const DRFS=DRSH+`varying vec2 vB,vU;varying vec3 vP,vN;
void main(){vec3 p=vP,n=normalize(vN),V=normalize(uCam-p);if(dot(n,V)<0.)n=-n;int K=int(vB.x+.5);float ao=vB.y,al=1.,gl=0.,gb=0.;vec2 u=vU;vec3 c=vec3(.5),e=vec3(0.),T=normalize(vec3(n.z,0.,-n.x)+1e-5);float F=pow(1.-max(dot(n,V),0.),5.),fx=fwidth(u.x)+fwidth(u.y);
 if(K==0){ // buff brick, long and thin
  float r=floor(u.y/.115),x=u.x/.40+mod(r,2.)*.5;vec2 f=vec2((.5-abs(fract(x)-.5))*.40,(.5-abs(fract(u.y/.115)-.5))*.115);float w=fwidth(u.x)+fwidth(u.y),j=(1.-smoothstep(.003,.010+w*.7,min(f.x,f.y)))*(1.-smoothstep(.01,.07,w)),k=mix(h1(vec2(floor(x),r)),.5,smoothstep(.02,.12,w));c=mix(vec3(.500,.425,.300),vec3(.590,.510,.375),k)*(1.-.28*j)*(.94+.1*vn(u*.8));ao*=mix(.80,1.,smoothstep(F0+2.6,F0+3.4,p.y))*mix(.82,1.,smoothstep(C0-.1,C0-1.6,p.y));}
 else if(K==1){c=vec3(.600,.530,.400)*(.97+.05*vn(u*3.));}
 else if(K==2){c=vec3(.225,.275,.265)*(.95+.08*vn(u*4.));}
 else if(K==3){ // terrazzo in big diamonds, darker strips between, a border along the walls
  vec2 g=vec2(p.x+p.z,p.x-p.z)/1.72,f=abs(fract(g)-.5),i=floor(g);float w=(fwidth(g.x)+fwidth(g.y))*.7,m=smoothstep(.455-w,.455+w,max(f.x,f.y)),b=-p.z,ed=p.z>-2.2?min(min(p.x+22.5,-1.4-p.x),min(b+14.2,2.2-b)):min(min(p.x+20.6,1.9-p.x),min(b-2.9,20.7-b)),chip=vn(p.xz*70.)*.5+.5*vn(p.xz*33.);chip=mix(chip,.5,smoothstep(.002,.02,fwidth(p.x)));
  c=mix(vec3(.420,.365,.275),vec3(.340,.292,.220),mod(i.x+i.y,2.))*(.80+.42*chip);c=mix(c,vec3(.120,.155,.150)*(.8+.4*chip),m);if(ed<.62){c=vec3(.115,.150,.145)*(.8+.4*chip);if(ed>.40&&ed<.50)c=vec3(.50,.43,.31);}ao*=mix(.6,1.,smoothstep(0.,.7,ed));gl=.55;gb=1.;}
 else if(K==4){c=marb(u*vec2(1.,.6)+p.y*.2,vec3(.225,.243,.240),vec3(.285,.302,.295),1.6);c*=1.-.3*mR((fract(u.x/1.3)-.5)*1.3,.010+fx);gl=.34;}
 else if(K==5){c=marb(u+3.,vec3(.420,.405,.360),vec3(.300,.300,.285),1.9);gl=.30;}
 else if(K==6){c=mix(vec3(.045,.024,.013),vec3(.095,.050,.027),vn(vec2(u.x*3.,u.y*30.)));gl=.22;}
 else if(K==7||K==23){float s=K==23?mR((fract(u.y/.085)-.5),.10+fx*4.)*(1.-smoothstep(.02,.09,fx)):0.;c=mix(vec3(.210,.112,.048),vec3(.330,.190,.085),vn(vec2(u.x*2.5,u.y*34.))*.7+.3*h1(vec2(floor(u.y/.085),3.)))*(1.-.7*s);gl=.24;}
 else if(K==8){vec3 m=vec3(.62,.46,.23);c=m*.25;e=m*look(p,reflect(-V,n))*.7;}
 else if(K==9){ // small teal and cream blocks
  float x=fract(u.x/.44),y=u.y,f=1.-smoothstep(.05,.3,fx/.44),b=step(.14,x)*step(x,.86)*step(.16,y)*step(y,.84),t=step(.36,x)*step(x,.64)*step(.34,y)*step(y,.84);vec3 g=mix(vec3(.050,.110,.110),vec3(.55,.46,.30),t);c=mix(vec3(.25,.25,.20),mix(vec3(.55,.46,.30),g,b),f);}
 else if(K==10||K==21){ // a window: bright sky behind old glass. 21 has the yard and the north side of town at the bottom
  vec3 s=sky()*uDay*1.45*(.80+.30*vn(u*vec2(.8,1.6)+p.xz*.3))+vec3(.012,.016,.030)*uN;if(K==21){float y=u.y;vec3 S=sky()*uDay;s=mix(S*vec3(.40,.35,.29)*(.7+.5*vn(u*vec2(1.,9.))),S*mix(vec3(.62,.38,.30),vec3(.55,.52,.47),step(.5,h1(vec2(floor(u.x*1.1),2.)))),smoothstep(.30,.33,y));s=mix(s,S*1.45,smoothstep(.0,.03,y-.62-.18*h1(vec2(floor(u.x*1.1),5.))));s+=vec3(1.,.70,.38)*uN*(.05+.5*step(.93,h1(floor(u*vec2(7.,9.)))))*step(y,.62);}c=vec3(.015);e=s;gl=.10;}
 else if(K==11){ // iron scrollwork in the round tops over the doors. u: metres from the middle, up from where the curve starts
  float r=length(u),a=atan(u.x,u.y),w=.018+fx*.7,m=max(mR(r-1.02,w),mR(r-1.26,w));m=max(m,mR(sin(a*8.)*r/8.,w)*step(.12,r)*step(r,1.02));float t=fract(a*7./3.1416);m=max(m,mR(length(vec2((t-.5)*.44,r-1.14))-.07,w));c=vec3(.030,.020,.012);vec3 s=sky()*uDay*1.35*vec3(1.05,.98,.82)+vec3(1.,.70,.38)*uN*.16;e=s*(1.-m);}
 else if(K==12){vec2 g=vec2((fract(u.x/.31)-.5)*.31,(fract(u.y/.46)-.5)*.46);float m=max(mR(abs(g.x)-.155,.016+fx*.4),mR(abs(g.y)-.23,.016+fx*.4));vec3 s=sky()*uDay*(1.05+.25*vn(u*2.))*mix(vec3(.62,.50,.42),vec3(1.),smoothstep(.5,1.5,u.y))+vec3(1.,.70,.38)*uN*(.10+.12*vn(u*3.));c=vec3(.05,.027,.015);e=s*(1.-m);gl=.12;}
 else if(K==13){ // a lit ticket window with brass bars
  float m=max(mR((fract(u.x/.11)-.5)*.11,.010+fx*.3)*step(.24,u.y),mR(u.y-.24,.02));vec3 s=vec3(1.,.74,.42)*(.42+.25*uN)*(.55+.45*smoothstep(0.,.9,u.y))*(1.-.45*smoothstep(.18,.12,length((u-vec2(0.,.55))*vec2(1.,.8)))*step(.5,h1(vec2(floor(p.z*.7),1.))));c=vec3(.30,.21,.10)*m;e=s*(1.-m*.85);}
 else if(K==14){float y=u.y;e=vec3(1.,.86,.62)*(.72+.38*uN)*(.85+.3*sin(y*3.14))*(.92+.12*vn(u*9.));c=vec3(.35);}
 else if(K==15){float r=length(u),a=atan(u.x,u.y);c=mix(vec3(.62,.58,.48),vec3(.02),step(1.,r));float tk=mR(fract(a*12./6.28318+.5)-.5,.07)*step(.72,r)*step(r,.90);c=mix(c,vec3(.02),tk);e=c*vec3(1.,.85,.6)*.55;}
 else if(K==16){vec2 g=fract(u/.075)-.5;c=mix(vec3(.12,.085,.04),vec3(.008),step(abs(g.x)+abs(g.y),.36));}
 else if(K==17){c=vec3(.560,.420,.180)*(.9+.15*vn(u*7.));gl=.12;}
 else if(K==18){c=vec3(.026,.024,.022);gl=.10;}
 else if(K==19){c=vec3(.4);e=vec3(1.,.84,.60)*(.95+.3*max(-n.y,0.));}
 else if(K==20){vec3 t=texture2D(tB,u).rgb;c=vec3(.012);e=t*(.75+.2*uN);gl=.05;}
 else if(K==22){ // plaster medallions in the ceiling, with a leaf border
  float r=length(u),a=atan(u.y,u.x),h=max(mR(r-.95,.05),mR(r-.42-.07*cos(a*8.),.09));h=max(h,mR(sin(a*8.)*.2,.10)*step(.45,r)*step(r,.85));c=mix(vec3(.225,.275,.265),mix(vec3(.45,.33,.15),vec3(.62,.50,.27),h),step(r,1.));}
 else if(K==24){c=vec3(.560,.480,.350)*(.95+.07*vn(u*2.));ao*=mix(.75,1.,smoothstep(F0,F0+.8,p.y));}
 vec3 o=c*irr(p+n*.01,n)*ao+e;if(gl>0.){vec3 R=reflect(-V,n);if(gb>.5)R=normalize(R+vec3(vn(p.xz*2.3)-.5,0.,vn(p.xz*2.3+9.)-.5)*.025);o=mix(o,look(p+n*.02,R),gl*(.05+.95*F)*(gb>.5?1.:.8));}
 gl_FragColor=vec4(o,al);}`;
let dpStreet,dpHands=[];
// the board: what left this station in 1942, from the published timetable
function depotBoard(){const c=document.createElement('canvas');c.width=1024;c.height=640;const g=c.getContext('2d');g.fillStyle='#0d110f';g.fillRect(0,0,1024,640);g.textBaseline='middle';const w=(t,x,y,f,k='#efe6cf',al='left')=>{g.font=f;g.fillStyle=k;g.textAlign=al;g.fillText(t,x,y)};
  w('DEPARTURES',512,48,'800 54px Archivo,sans-serif','#f0b63a','center');g.fillStyle='#f0b63a';g.fillRect(40,86,944,4);const B='600 24px Archivo,sans-serif';for(const[t,x]of[['TRAIN',44],['NAME',150],['FOR',470],['ROAD',750],['TIME',980]])w(t,x,112,B,'#9aa79c',t==='TIME'?'right':'left');
  [['9','Meteor','Oklahoma City','Frisco','6:00'],['212','Tulsan','Kansas City','Santa Fe','8:40'],['3','Will Rogers','Oklahoma City','Frisco','10:45'],['117','Firefly','Oklahoma City','Frisco','1:50'],['118','Firefly','Kansas City','Frisco','2:20'],['4','Will Rogers','St. Louis','Frisco','2:25'],['50','Oil Flyer','Kansas City','Santa Fe','3:30'],['57','Mixed','Muskogee','Katy','4:45'],['10','Meteor','St. Louis','Frisco','8:25'],['507','Black Gold','Denison','Frisco','10:25'],['112','Oklahoman','Kansas City','Frisco','11:30']].forEach((r,i)=>{const y=152+i*42;if(i%2){g.fillStyle='#151b18';g.fillRect(36,y-21,952,42)}const f='600 31px Archivo,sans-serif';w(r[0],44,y,f);w(r[1],150,y,f,'#fff8e6');w(r[2],470,y,f);w(r[3],750,y,f,'#b9c6ba');w(r[4],980,y,f,'#ffd873','right')});
  w('As it was in 1942',512,618,'500 22px Archivo,sans-serif','#7f8b82','center');const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
function depotInside(scene){const id=(a,b)=>[a,b],K=bdKit(id,[1,0],[0,1]),k=DI,{qd,fr,bx,lathe}=K,Z=DPF,C=DPC,Q=DPQ,PI=Math.PI,M=DPM,S=fr(-90,0,[0,0]),A0=-22.5,A1=-1.4,B0=-14.2,B1=2.2,AC=-11.9;
  const B=(a0,a1,b0,b1,z0,z1,m,o=1,no='')=>{bx(S,a0,a1,z0,z1,-b1,-b0,m,o,no);qd([a1,b1,z0],[a0,b1,z0],[a0,b1,z1],[a1,b1,z1],m,o,[[a0,z0],[a1,z0],[a1,z1],[a0,z1]])};
  const wall=(F,s0,s1,z0,z1,d,m=k.wall,o=1)=>{if(s1-s0>.005&&z1-z0>.005)qd(F(s0,z0,d),F(s1,z0,d),F(s1,z1,d),F(s0,z1,d),m,o,[[s0,z0],[s1,z0],[s1,z1],[s0,z1]])};
  const flat=(a0,a1,b0,b1,z,m,o=1,up=true)=>{const q=[[a0,b0,z],[a1,b0,z],[a1,b1,z],[a0,b1,z]],v=q.map(p=>[p[0],p[1]]);up?qd(...q,m,o,v):qd(q[3],q[2],q[1],q[0],m,o,[v[3],v[2],v[1],v[0]])};
  const pic=(F,s0,s1,z0,z1,d,m,u0,u1,v0,v1)=>qd(F(s0,z0,d),F(s1,z0,d),F(s1,z1,d),F(s0,z1,d),m,1,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]);
  // a wall with holes. H: [middle, half width, bottom, top, rise]
  const cut=(F,s0,s1,z0,z1,d,H,m=k.wall,back=.4)=>{let s=s0;for(const[c,w,zb,zt,r=0]of [...H].sort((p,q)=>p[0]-q[0])){wall(F,s,c-w,z0,z1,d,m);wall(F,c-w,c+w,z0,zb,d,m);const n=r?16:1,P=i=>r?[c-Math.cos(PI*i/n)*w,zt+Math.sin(PI*i/n)*r]:[c-w+2*w*i/n,zt];for(let i=0;i<n;i++){const p=P(i),q=P(i+1);qd(F(...p,d),F(...q,d),F(q[0],z1,d),F(p[0],z1,d),m,1,[p,q,[q[0],z1],[p[0],z1]]);qd(F(...p,d-back),F(...q,d-back),F(...q,d),F(...p,d),k.plain,.7)}
      qd(F(c-w,zb,d-back),F(c-w,zb,d),F(c-w,zt,d),F(c-w,zt,d-back),k.plain,.8);qd(F(c+w,zb,d),F(c+w,zb,d-back),F(c+w,zt,d-back),F(c+w,zt,d),k.plain,.8);if(zb>Z+.1)qd(F(c-w,zb,d),F(c+w,zb,d),F(c+w,zb,d-back),F(c-w,zb,d-back),k.plain);s=c+w}wall(F,s,s1,z0,z1,d,m)};
  const trim=(F,[c,w,zb,zt],d,e=.16)=>{for(const[a,b,p,q]of[[c-w-e,c-w,zb-e,zt+e],[c+w,c+w+e,zb-e,zt+e],[c-w,c+w,zt,zt+e],[c-w-.06,c+w+.06,zb-e*1.4,zb]])bx(F,a,b,p,q,d,d+.07,k.plain)};
  const sash=(F,[c,w,zb,zt],d,n=2)=>{pic(F,c-w,c+w,zb,zt,d,k.day,0,2*w,0,zt-zb);for(let i=0;i<=n;i++){const x=c-w+2*w*i/n;bx(F,x-.035,x+.035,zb,zt,d,d+.06,k.wood)}const m=Math.round((zt-zb)/.72);for(let i=0;i<=m;i++){const z=lerp(zb,zt,i/m);bx(F,c-w,c+w,z-.025,z+.025,d,d+.05,k.wood)}};
  const We=fr(0,0,[A0,0]),Ea=fr(180,0,[A1,0]),No=fr(-90,0,[0,B1]),So=fr(90,0,[0,B0]);   // the four walls, by the side of the room they are on. We: s runs north, Ea: south, No: east, So: west

  // ----- the floor, the ceiling and what holds it up -----
  flat(A0-1.2,A1,B0,B1+.75,Z,k.floor);
  const WH=2.62,FR=C-1.02,beam=[-18.3,-5.5];
  flat(A0,A1,B0,B1,C,k.ceil,.95,false);
  for(const a of beam){B(a-.62,a+.62,B0,B1,C-.72,C,k.ceil,.95,'t');for(const e of[-1,1]){B(a+e*.62-.05,a+e*.62+.05,B0,B1,C-.30,C-.18,k.gold,1);B(a+e*.62-.03,a+e*.62+.03,B0,B1,C-.70,C-.62,k.gold,.9)}B(a-.40,a+.40,B0+.6,B1-.6,C-.745,C-.72,k.cove,1,'t')}
  // each part of the ceiling: a blue-gray border inside gold mouldings, and panels with medallions
  for(const[a0,a1]of[[A0,beam[0]-.62],[beam[0]+.62,beam[1]-.62],[beam[1]+.62,A1]]){const w=.85,z=C-.10,r=(i,m,z0,z1,t=.09)=>{B(a0+i,a1-i,B0+i,B0+i+t,z0,z1,m);B(a0+i,a1-i,B1-i-t,B1-i,z0,z1,m);B(a0+i,a0+i+t,B0+i,B1-i,z0,z1,m);B(a1-i-t,a1-i,B0+i,B1-i,z0,z1,m)};
    for(const[p,q,s,t]of[[a0,a1,B0,B0+w],[a0,a1,B1-w,B1],[a0,a0+w,B0+w,B1-w],[a1-w,a1,B0+w,B1-w]])flat(p,q,s,t,C-.03,k.cove,1,false);r(0,k.ceil,C-.34,C,.26);r(.26,k.gold,C-.14,C-.03,.07);r(w,k.gold,C-.13,C);
    const L=a1-a0,nb=3,na=L>6?3:1;for(let i=0;i<na;i++)for(let j=0;j<nb;j++){const ca=lerp(a0+w,a1-w,(i+.5)/na),cb=lerp(B0+w,B1-w,(j+.5)/nb),ha=(L-2*w)/na/2-.22,hb=(B1-B0-2*w)/nb/2-.22;for(const[p,q,s,t]of[[ca-ha,ca+ha,cb-hb,cb-hb+.07],[ca-ha,ca+ha,cb+hb-.07,cb+hb],[ca-ha,ca-ha+.07,cb-hb,cb+hb],[ca+ha-.07,ca+ha,cb-hb,cb+hb]])B(p,q,s,t,C-.08,C,k.gold,1,'t');const R_=Math.min(.95,ha*.8);if((i+j)%2===0||na===1){const y=C-.035;qd([ca-R_,cb+R_,y],[ca+R_,cb+R_,y],[ca+R_,cb-R_,y],[ca-R_,cb-R_,y],k.med,1,[[-1.02,1.02],[1.02,1.02],[1.02,-1.02],[-1.02,-1.02]])}}}
  // around the top of every wall: the band of teal blocks, a gold line and a cornice
  for(const[F,s0,s1]of[[We,B0,B1],[Ea,-B1,-B0],[No,A0,A1],[So,-A1,-A0]]){pic(F,s0,s1,FR,FR+.48,.03,k.frieze,s0,s1,0,1);bx(F,s0,s1,FR-.09,FR,0,.08,k.gold);bx(F,s0,s1,FR+.48,FR+.60,0,.12,k.ceil);bx(F,s0,s1,FR+.60,FR+.68,0,.20,k.gold);bx(F,s0,s1,FR+.68,C-.30,0,.12,k.ceil,.95)}
  // marble to shoulder height, with pale panels set in it. skip: [from,to] where there is an opening
  const wains=(F,s0,s1,skip=[])=>{const E=[s0,...skip.flat(),s1];for(let i=0;i<E.length;i+=2){const a=E[i],b=E[i+1];if(b-a<.05)continue;bx(F,a,b,Z,Z+WH,0,.09,k.wain,1,'b');bx(F,a,b,Z,Z+.26,.09,.13,k.wain,.7,'b');bx(F,a,b,Z+WH,Z+WH+.13,0,.15,k.wain);const n=Math.round((b-a)/1.75);if(b-a>.9)for(let j=0;j<Math.max(1,n);j++){const c=lerp(a,b,(j+.5)/Math.max(1,n)),w=Math.min(.46,(b-a)/2-.2);wall(F,c-w,c+w,Z+.55,Z+WH-.35,.095,k.pan)}}};
  const pil=(F,s)=>{bx(F,s-.42,s+.42,Z,Z+WH+.25,0,.30,k.wain,1,'b');bx(F,s-.36,s+.36,Z+WH+.25,FR-.1,0,.22,k.plain,1,'b');bx(F,s-.20,s+.20,Z+WH+.5,FR-.6,.22,.26,k.cove);bx(F,s-.44,s+.44,FR-.45,FR-.09,0,.28,k.plain)};

  // ----- the west wall: three pairs of doors under round tops, three small windows over them -----
  const AR=[-4.13,0,4.13].map(c=>[M+c,1.40,Z,Z+3.48,1.40]),W3=[-4.13,0,4.13].map(c=>[M+c*.61,.72,Z+7.0,Z+8.45]);cut(We,B0,B1,Z,C,0,[...AR],k.wall,.9);
  for(const h of W3){pic(We,h[0]-h[1],h[0]+h[1],h[2],h[3],.012,k.day,0,1.4,0,1.4);trim(We,h,0);for(const x of[-.72,0,.72])bx(We,h[0]+x-.03,h[0]+x+.03,h[2],h[3],.01,.05,k.wood);for(const z of[.48,.97])bx(We,h[0]-.72,h[0]+.72,h[2]+z-.02,h[2]+z+.02,.01,.045,k.wood)}
  wains(We,B0,B1,AR.map(h=>[h[0]-1.52,h[0]+1.52]));
  AR.forEach((h,i)=>{const c=h[0],d=-.55,open=i===1;for(const e of[-1,1])bx(We,c+e*1.31-.11,c+e*1.31+.11,Z,Z+3.5,d-.08,d+.12,k.wood);bx(We,c-1.42,c+1.42,Z+2.72,Z+3.5,d-.08,d+.12,k.wood);bx(We,c-1.2,c+1.2,Z+2.90,Z+3.30,d+.12,d+.15,k.plain);if(!open)bx(We,c-.05,c+.05,Z,Z+2.72,d-.05,d+.09,k.wood);
    const N=16,P=(j,r)=>[c-Math.cos(PI*j/N)*r,Z+3.5+Math.sin(PI*j/N)*r];for(let j=0;j<N;j++){const p=P(j,1.4),q=P(j+1,1.4);qd(We(c,Z+3.5,d),We(...q,d),We(...p,d),We(c,Z+3.5,d),k.fan,1,[[0,0],[q[0]-c,q[1]-Z-3.5],[p[0]-c,p[1]-Z-3.5],[0,0]]);const s=P(j,1.40),t=P(j+1,1.40),x=P(j,1.58),y=P(j+1,1.58);qd(We(...x,.09),We(...y,.09),We(...t,.09),We(...s,.09),k.wood,1);qd(We(...x,0),We(...y,0),We(...y,.09),We(...x,.09),k.wood,.8)}
    for(const e of[-1,1]){bx(We,c+e*1.49-.09,c+e*1.49+.09,Z,Z+3.5,0,.09,k.wood);
      const leaf=(F,m)=>{bx(F,-.56,.56,Z+.02,Z+2.70,-.03,.03,k.wood);for(const q of[1,-1]){const x=q*.04;pic(F,-.40,.40,Z+.62,Z+2.45,x,k.dglass,-.465,.465,0,1.83)}for(const q of[-1,1])bx(F,m*.44-.02,m*.44+.02,Z+1.0,Z+1.35,q>0?.05:-.09,q>0?.09:-.05,k.brass)};
      if(open)leaf(fr(90*e,0,We(c+e*1.12,0,d-.58).slice(0,2)),0);else leaf((s,z,q)=>We(c+e*.62+s,z,d+q),-e)}});
  // ----- the south wall: high windows, two plain doors -----
  const HI=[...[-3,0,3].map(c=>[AC+c,.85,Z+6.3,Z+9.0]),...[-9.2,-7.9,7.9,9.2].map(c=>[AC+c,.48,Z+6.9,Z+9.0])],flip=H=>H.map(([c,...r])=>[-c,...r]);
  cut(So,-A1,-A0,Z,C,0,flip(HI),k.wall,.35);for(const h of flip(HI)){sash(So,h,-.22);trim(So,h,0)}
  const door=(F,c,w=.62)=>{bx(F,c-w-.14,c+w+.14,Z,Z+2.42,.05,.17,k.wood);bx(F,c-w,c+w,Z+.05,Z+2.28,.17,.20,k.wood,.8);bx(F,c-w+.16,c+w-.16,Z+1.15,Z+2.1,.20,.215,k.dglass);bx(F,c+w-.14,c+w-.08,Z+.95,Z+1.25,.2,.25,k.brass)};
  wains(So,-A1,-A0,[]);for(const c of[-AC-8.2,-AC+8.2])door(So,c);
  // ----- the north wall: the wide arch to the concourse, the same windows above it -----
  const BIG=[AC,4.25,Z,Z+3.25,1.36];cut(No,A0,A1,Z,C,0,[BIG,...HI].filter(h=>h===BIG||Math.abs(h[0]-AC)>4.4),k.wall,.72);
  // the three windows right over the arch, set in front of the wall they share with it
  for(const h of HI.slice(0,3)){pic(No,h[0]-h[1],h[0]+h[1],h[2],h[3],.012,k.day,0,1.7,0,2.7);trim(No,h,0);for(const x of[-.85,0,.85])bx(No,h[0]+x-.035,h[0]+x+.035,h[2],h[3],.01,.055,k.wood);for(let i=1;i<4;i++)bx(No,h[0]-.85,h[0]+.85,h[2]+i*.675-.022,h[2]+i*.675+.022,.01,.05,k.wood)}
  for(const h of HI.slice(3)){sash(No,h,-.05);trim(No,h,0)}
  wains(No,A0,A1,[[AC-4.35,AC+4.35]]);for(let i=0;i<20;i++){const P=(j,e)=>[AC-Math.cos(PI*j/20)*(4.25+e),Z+3.25+Math.sin(PI*j/20)*(1.36+e)],F=No;qd(F(...P(i,0),.10),F(...P(i+1,0),.10),F(...P(i+1,.26),.10),F(...P(i,.26),.10),k.plain);qd(F(...P(i,.26),.10),F(...P(i+1,.26),.10),F(...P(i+1,.26),0),F(...P(i,.26),0),k.plain,.8);qd(F(...P(i,.03),.13),F(...P(i+1,.03),.13),F(...P(i+1,.10),.13),F(...P(i,.10),.13),k.gold)}
  for(const e of[-1,1])bx(No,AC+e*4.36-.12,AC+e*4.36+.12,Z,Z+3.25,-.74,.12,k.wain,1,'b');
  for(const[F,g]of[[No,1],[So,-1]])for(const a of beam)pil(F,a*g);
  // ----- the east wall: the ticket windows, with the clock over them -----
  cut(Ea,-B1,-B0,Z,C,0,[],k.wall);for(const c of[-3.4,0,3.4]){const h=[-M+c,.72,Z+7.0,Z+8.6];pic(Ea,h[0]-.72,h[0]+.72,h[2],h[3],.012,k.day,0,1.4,0,1.6);trim(Ea,h,0);for(const x of[-.72,0,.72])bx(Ea,h[0]+x-.03,h[0]+x+.03,h[2],h[3],.01,.05,k.wood);bx(Ea,h[0]-.72,h[0]+.72,h[2]+.78,h[2]+.82,.01,.045,k.wood)}
  wains(Ea,-B1,-B0,[]);for(let i=0;i<6;i++){const c=-M+(i-2.5)*1.45;bx(Ea,c-.50,c+.50,Z+1.08,Z+2.30,.10,.16,k.brass);pic(Ea,c-.42,c+.42,Z+1.16,Z+2.22,.165,k.ticket,-.42,.42,0,1.06);bx(Ea,c-.55,c+.55,Z+1.02,Z+1.09,.08,.46,k.pan);bx(Ea,c-.5,c+.5,Z+2.36,Z+2.52,.09,.14,k.wood)}bx(Ea,-M-4.5,-M+4.5,Z+2.75,Z+2.92,0,.24,k.wain);for(const e of[-1,1])door(Ea,-M+e*5.9);
  {const c=-M,z=Z+5.15;bx(Ea,c-1.0,c+1.0,z-.62,z+.62,0,.10,k.wood);bx(Ea,c-1.07,c+1.07,z+.62,z+.70,0,.14,k.brass);bx(Ea,c-1.07,c+1.07,z-.70,z-.62,0,.14,k.brass);pic(Ea,c-.46,c+.46,z-.46,z+.46,.105,k.clock,-1.02,1.02,-1.02,1.02);for(const e of[-1,1]){bx(Ea,c+e*3.7-.62,c+e*3.7+.62,z-.18,z+.18,0,.04,k.wood);pic(Ea,c+e*3.7-.56,c+e*3.7+.56,z-.13,z+.13,.045,k.grille,0,1.12,0,.26)}}

  // ----- oak benches, back to back, on both sides of the aisle -----
  const bench=(a,b,h,F=fr(0,0,[a,b]))=>{for(const e of[-1,1]){const G=(s,z,d)=>F(s*e,z,d*e);bx(G,-h,h,Z+.38,Z+.44,.05,.54,k.oak);const p=[G(-h,Z+.44,.13),G(h,Z+.44,.13),G(h,Z+1.12,.035),G(-h,Z+1.12,.035)];qd(...p,k.seat,1,[[0,0],[2*h,0],[2*h,.7],[0,.7]]);bx(G,-h,h,Z+.10,Z+.38,.10,.14,k.oak,.6)}
    bx(F,-h,h,Z+1.10,Z+1.17,-.06,.06,k.oak);const m=Math.max(1,Math.round(h*2/2.4));for(let i=0;i<=m;i++){const s=lerp(-h,h,i/m),R_=[[-.60,Z],[-.60,Z+.62],[-.34,Z+.70],[-.16,Z+1.10],[0,Z+1.26],[.16,Z+1.10],[.34,Z+.70],[.60,Z+.62],[.60,Z]];for(const q of[-.045,.045])for(let j=0;j<8;j++)qd(F(s+q,Z,0),F(s+q,R_[j][1],R_[j][0]),F(s+q,R_[j+1][1],R_[j+1][0]),F(s+q,Z,0),k.oak,.95,[[0,0],[R_[j][0],R_[j][1]],[R_[j+1][0],R_[j+1][1]],[0,0]]);for(let j=0;j<8;j++)qd(F(s-.045,R_[j][1],R_[j][0]),F(s+.045,R_[j][1],R_[j][0]),F(s+.045,R_[j+1][1],R_[j+1][0]),F(s-.045,R_[j+1][1],R_[j+1][0]),k.oak)}};
  for(const a of DPBEN)for(const e of[-1,1])bench(a,M+e*3.9,2.3);

  // ----- the chandeliers: eight sides of frosted glass in bronze, stepping down to a point -----
  for(const a of[-17.2,-6.6])for(const e of[-1,1]){const c=[a,M+e*4.1],z=Z+5.7,g=(R_,vv)=>lathe(c,R_,8,k.shade,{sm:false,t0:22.5,t1:382.5,vv}),br=R_=>lathe(c,R_,8,k.brass,{sm:false,t0:22.5,t1:382.5});lathe(c,[[.025,z+1.9],[.025,C-.05]],6,k.iron);lathe(c,[[.22,C-.03],[.18,C-.12],[.05,C-.18]],8,k.brass);
    g([[.80,z+.62],[.80,z+1.16]],[0,1]);g([[.52,z+.10],[.56,z+.62]],[0,1]);g([[.36,z-.30],[.38,z+.10]],[0,1]);g([[.05,z-.72],[.22,z-.30]],[0,1]);for(const[r,y]of[[.82,z+1.18],[.82,z+.60],[.57,z+.58],[.54,z+.08],[.38,z-.31],[.23,z-.32]])br([[r-.10,y-.03],[r+.02,y-.03],[r+.02,y+.03],[r-.10,y+.03]]);br([[.80,z+1.18],[.45,z+1.34],[.30,z+1.36],[.28,z+1.62],[.10,z+1.70],[.03,z+1.95]]);
    for(let i=0;i<8;i++){const t=(22.5+i*45)*DEG,C_=Math.cos(t),D=Math.sin(t),bar=(r0,y0,r1,y1)=>{const n=[-D*.018,C_*.018],p=[c[0]+C_*r0,c[1]+D*r0],q=[c[0]+C_*r1,c[1]+D*r1];qd([p[0]-n[0],p[1]-n[1],y0],[p[0]+n[0],p[1]+n[1],y0],[q[0]+n[0],q[1]+n[1],y1],[q[0]-n[0],q[1]-n[1],y1],k.brass)};bar(.812,z+.6,.812,z+1.18);bar(.53,z+.1,.57,z+.6);bar(.37,z-.3,.39,z+.1);bar(.06,z-.72,.23,z-.3);const s=[c[0]+C_*.22,c[1]+D*.22];if(i%2)lathe(s,[[.012,z+1.4],[.012,z+1.9]],4,k.brass)}}

  // ----- through the arch: the concourse, where the stairs to the platforms were -----
  const D0=-20.6,D1=1.9,G0=2.92,G1=20.7,Cw=fr(0,0,[D0,0]),Ce=fr(180,0,[D1,0]),Cs=fr(90,0,[0,G0]),Cn=fr(-90,0,[0,G1]);
  flat(D0,D1,G0-.05,G1,Z,k.floor);flat(D0,D1,G0,G1,Q,k.ceil,.95,false);flat(AC-4.25,AC+4.25,B1,G0,Z,k.floor);
  const low=(F,s0,s1,skip=[])=>{const E=[s0,...skip.flat(),s1];for(let i=0;i<E.length;i+=2)if(E[i+1]-E[i]>.05){bx(F,E[i],E[i+1],Z,Z+1.25,0,.07,k.wain,1,'b');bx(F,E[i],E[i+1],Z+1.25,Z+1.34,0,.12,k.wain)}bx(F,s0,s1,Q-.28,Q-.16,0,.10,k.plain);bx(F,s0,s1,Q-.16,Q,0,.20,k.gold,.8)};
  cut(Cs,-D1,-D0,Z,Q,0,[[-AC,4.25,Z,Z+3.25,1.36]],k.wall,.02);low(Cs,-D1,-D0,[[-AC-4.4,-AC+4.4]]);
  const N3=[-13.4,-7.6,-1.8].map(c=>[c,1.95,Z+2.28,Z+2.58,1.15]),N1=[-18.1,1.0,Z+.53,Z+3.08,1.0];cut(Cn,D0,D1,Z,Q,0,[N1,...N3],k.wall,.22);low(Cn,D0,D1,[]);
  for(const h of[N1,...N3]){const[c,w,zb,zt,r]=h,d=-.18;pic(Cn,c-w,c+w,zb,zt+r,d,k.out,c-w,c+w,h===N1?0:.42,1.15);const n=h===N1?2:4;for(let i=1;i<n;i++)bx(Cn,c-w+2*w*i/n-.035,c-w+2*w*i/n+.035,zb,zt+r*Math.sqrt(1-(2*i/n-1)**2),d,d+.07,k.wood);bx(Cn,c-w,c+w,zb,zb+.09,d,d+.08,k.wood);if(h===N1)bx(Cn,c-w,c+w,zt-.05,zt+.05,d,d+.08,k.wood);for(let i=0;i<14;i++){const P=(j,e)=>[c-Math.cos(PI*j/14)*(w+e),zt+Math.sin(PI*j/14)*(r+e)];qd(Cn(...P(i,0),.06),Cn(...P(i+1,0),.06),Cn(...P(i+1,.2),.06),Cn(...P(i,.2),.06),k.plain)}bx(Cn,c-w-.2,c+w+.2,zb-.13,zb,0,.14,k.plain)}
  cut(Cw,G0,G1,Z,Q,0,[[11.3,1.3,Z+.5,Z+2.8,1.3],[15.5,1.3,Z+.5,Z+2.8,1.3]],k.wall,.12);low(Cw,G0,G1,[]);for(const c of[11.3,15.5]){pic(Cw,c-1.3,c+1.3,Z+.5,Z+4.1,-.08,k.day,0,2.6,0,3.6);for(const x of[-.44,.44])bx(Cw,c+x-.035,c+x+.035,Z+.5,Z+4.05,-.08,-.01,k.wood);bx(Cw,c-1.3,c+1.3,Z+2.75,Z+2.85,-.08,0,k.wood)}
  cut(Ce,-G1,-G0,Z,Q,0,[],k.wall);low(Ce,-G1,-G0,[]);
  // the departures board, and a pair of doors on either side of it
  {const c=-8.2;bx(Ce,c-2.15,c+2.15,Z+1.45,Z+4.02,0,.12,k.wood);bx(Ce,c-2.22,c+2.22,Z+4.02,Z+4.14,0,.18,k.brass);pic(Ce,c-2.02,c+2.02,Z+1.53,Z+3.95,.125,k.board,0,1,0,1);for(const s of[-13.6,-17.4]){bx(Ce,s-1.2,s+1.2,Z,Z+2.7,0,.14,k.wood);for(const e of[-1,1]){bx(Ce,s+e*.55-.48,s+e*.55+.48,Z+.05,Z+2.5,.14,.17,k.wood,.8);pic(Ce,s+e*.55-.34,s+e*.55+.34,Z+1.0,Z+2.3,.175,k.dglass,-.31,.31,0,1.3);bx(Ce,s+e*.13-.02,s+e*.13+.02,Z+.95,Z+1.25,.17,.23,k.brass)}}}
  // two piers and the beams they carry
  for(const a of DPCOL){B(a-.46,a+.46,11.14,12.06,Z,Q,k.plain,1,'tb');B(a-.54,a+.54,11.06,12.14,Z,Z+1.25,k.wain,1,'b');B(a-.57,a+.57,11.03,12.17,Z+1.25,Z+1.34,k.wain);B(a-.60,a+.60,11.0,12.2,Q-.62,Q-.42,k.plain);B(a-.35,a+.35,G0,G1,Q-.40,Q,k.ceil,.95,'t')}B(D0,D1,11.25,11.95,Q-.42,Q,k.ceil,.95,'t');for(const b of[11.25,11.95])B(D0,D1,b-.03,b+.03,Q-.12,Q-.05,k.gold);
  for(const a of[-17,-9.8,-2.6])for(const b of[7.2,16.4]){lathe([a,b],[[.16,Q],[.14,Q-.08],[.03,Q-.12],[.03,Q-.34]],12,k.brass);lathe([a,b],[[.10,Q-.34],[.25,Q-.42],[.28,Q-.54],[.20,Q-.66],[.20,Q-.70],[.12,Q-.80],[.01,Q-.84]],16,k.globe)}
  for(const a of[-15.4,-6.6])bench(a,17.2,1.8,fr(90,0,[a,17.2]));
  // baggage waiting under the windows: a wood and iron cart with trunks on it
  {const a=-18.6,b=6.2;B(a-.55,a+.55,b-1.1,b+1.1,Z+.52,Z+.60,k.oak);for(const y of[-.75,.75])for(const e of[-1,1]){const c=[a+e*.60,b+y],W=t=>[c[0],c[1]+Math.cos(t)*.27,Z+.28+Math.sin(t)*.27];for(let i=0;i<14;i++){const p=i/14*2*PI,q=(i+1)/14*2*PI,P=W(p),R_=W(q),sh=(v,s,x)=>[v[0]+x,c[1]+(v[1]-c[1])*s,Z+.28+(v[2]-Z-.28)*s];for(const x of[-.025,.025])qd(sh(P,1,x),sh(R_,1,x),sh(R_,.80,x),sh(P,.80,x),k.iron);qd(sh(P,1,-.025),sh(R_,1,-.025),sh(R_,1,.025),sh(P,1,.025),k.iron);if(i%2===0)qd(sh(P,.9,0),sh(W(p+.12),.9,0),[c[0],c[1]+.01,Z+.28],[c[0],c[1]-.01,Z+.28],k.iron)}}
    for(const e of[-1,1])for(const x of[-.5,.5])B(a+x-.02,a+x+.02,b+e*1.06-.02,b+e*1.06+.02,Z+.6,Z+1.35,k.iron);const tr=(x,y,w,d,h,z,m)=>{B(a+x-w,a+x+w,b+y-d,b+y+d,z,z+h,m);for(const q of[-.6,.6])B(a+x-w-.012,a+x+w+.012,b+y+q*d-.03,b+y+q*d+.03,z-.004,z+h+.012,k.wood);B(a+x-w-.015,a+x+w+.015,b+y-d-.015,b+y+d+.015,z+h*.66,z+h*.70,k.brass)};tr(0,-.55,.42,.40,.52,Z+.60,k.oak);tr(-.02,.42,.40,.52,.44,Z+.60,k.cove);tr(.02,.35,.30,.36,.26,Z+1.04,k.wood);tr(0,-.52,.26,.34,.20,Z+1.12,k.gold)}

  DRM.tB.value=depotBoard();const mk=(K_,o={})=>{const m=K_.mesh(new THREE.ShaderMaterial({uniforms:DRM,vertexShader:'attribute vec2 aB;attribute vec2 aU;varying vec2 vB,vU;varying vec3 vP,vN;void main(){vP=position;vN=normal;vB=aB;vU=aU;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:DRFS,side:THREE.DoubleSide,...o}));m.frustumCulled=false;return m};
  depotG=new THREE.Group();depotG.add(mk(K));
  // the deck outside, seen through the open door
  {const Q_=bdKit(id,[1,0],[0,1]);Q_.qd([-25.2,M-3,DPD-.3],[-25.2,M+3,DPD-.3],[-25.2,M+3,DPD+4],[-25.2,M-3,DPD+4],k.out,1,[[0,0],[6,0],[6,1.6],[0,1.6]]);dpStreet=mk(Q_);depotG.add(dpStreet)}
  // clock hands that keep Tulsa's time
  {const c=[A1-.12,M,Z+5.15];for(const[l,w]of[[.24,.030],[.36,.020]]){const g=new THREE.PlaneGeometry(w,l+.05);g.translate(0,l/2-.02,0);const h=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(.012,.011,.010,1.);}'})),p=new THREE.Group();p.position.set(c[0],c[2],-c[1]);p.rotation.y=-Math.PI/2;p.add(h);dpHands.push(h);depotG.add(p)}}
  depotG.position.set(DP0[0],0,-DP0[1]);depotG.rotation.y=GRID;scene.add(depotG)}
const dpV=new V3();
function depotRoomStep(a,z,b){dpStreet.visible=depot.inside;DRM.uCam.value.set(a,z+U.uLc.value-PADS.depot.z,-b);DRM.uSl.value.copy(dpV.copy(U.uSun.value).applyAxisAngle(dpV.clone().set(0,1,0),-GRID)).normalize();const t=hour%12;dpHands[0].rotation.z=-t*Math.PI/6;dpHands[1].rotation.z=-(t%1)*2*Math.PI}
// ---------- the walk through it ----------  one stop at a time, in order
INNER.depot=[{n:'The waiting room',s:'The way it was built, in 1931',eye:E_('dhall'),pan:.006,x:'You came in off the Boston Avenue bridge. More than 60,000 people turned up to see this place open in May 1931, so finding a seat was probably tricky.'},
 {n:'The ticket windows',s:'East wall',eye:E_('dtick'),pan:.004,x:'At its busiest, 36 trains a day stopped here. The clock up there is on real Tulsa time, so if you\u2019re late, you\u2019re late.'},
 {n:'Look up',s:'Blue, gold and glass',eye:E_('dlamp'),pan:.02,x:'The last train left in 1967 and the building sat empty for years. People carried off the marble, the etched glass and the chandeliers. They had to leave the ceiling.'},
 {n:'Two waiting rooms',w:20,s:'The part that\u2019s easy to leave out',eye:()=>DPSPOT(-5.9,-12.9,-1.4,-11.4,.19),pan:.006,x:'This hall was for white passengers. State law fined anyone who sat in the wrong room. Black travelers had theirs at the east end, with its own entrance and restrooms. In 1955 the NAACP beat the Frisco and other railroads in a federal case that ordered an end to this for interstate trips. We won\u2019t guess at that room. If your family has a picture of it, please send it.'},
 {n:'The concourse',s:'Through the wide arch',eye:E_('dconc'),pan:.014,x:'Stairs led from this side down to the trains. We never found a picture we could use of how this room looked, so the windows are right and the rest is a guess. If your family has one, please send it.'},
 {n:'Departures',s:'From the 1942 timetable',eye:E_('dboard'),pan:.003,x:'These are real trains and real times from 1942. The Meteor, the Firefly, the Will Rogers, the Black Gold. The Firefly for Oklahoma City left at 1:50. You missed it.'}];
// ---------- signs inside ----------
// at the depot, one sign over the arch leads to the concourse, and another leads back. Both keep to the aisles between the benches
function depotSigns(){const P=(a,b)=>[...dpW(a,b),DPF];for(const back of[0,1]){const b=document.createElement('button');b.className='lab sign';b.textContent=back?'Waiting room':'Concourse';b.setAttribute('aria-label',b.textContent+', Union Depot');b.onclick=()=>{seq=null;user();hint('');const[a,c]=dpL(eye.x,eye.y),x=a<-12?-19.3:-4.2,l=dpW(...(back?[0,DPM]:[-9,18]));follow(0,back?[P(-11.9,4.8),P(-11.9,1),P(-19.3,1),P(-19.3,DPM)]:[...(c>.35?[]:[P(a,DPM),P(x,DPM),P(x,1)]),P(-11.9,1),P(-11.9,4.6),P(-10.2,6)],()=>{eg.a=near2(eg.a,Math.atan2(l[0]-eg.x,l[1]-eg.y));eg.p=.2})};$('labs').append(b);const q=P(-11.9,back?3.1:2.0);labs.push({b,sg:'ex',v:'depot',when:()=>dpL(eye.x,eye.y)[1]>2.5===!!back,x:q[0],y:q[1],z:DPF+(back?4.3:5.3),w:0})}}
CARD.depot.signs=depotSigns;
// ---------- what the spot you are on is called ----------
CARD.depot.zone=()=>{const[a,b]=dpL(eye.x,eye.y);return b>2.5?'Concourse':a<-21.6?'Boston Avenue doors':a>-5?'Ticket windows':'Waiting room'};
