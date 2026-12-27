// ---------- the Philtower lobby, 427 South Boston ----------
// Measured from photographs and checked against the records: a T-shaped hall about 150 feet long and 20 wide, two stories high.
// Five fan-vaulted bays run east from the Boston Avenue doors. Elevators are on the north wall, shops on the south, and a side hall leads to 5th Street.
// In here x runs east from the Boston Avenue wall, y is up and z runs south, all in metres.
const PH0=[145.6,-37.5],PHU=[.9172,.3984],PHV=[-.3984,.9172],phW=(u,v)=>[PH0[0]+u*PHU[0]+v*PHV[0],PH0[1]+u*PHU[1]+v*PHV[1]],phL=(x,y)=>{x-=PH0[0];y-=PH0[1];return[x*PHU[0]+y*PHU[1],x*PHV[0]+y*PHV[1]]};
const PHE=Math.atan2(PHU[0],PHU[1]),PHX=2.4,PB0=5.4,PBW=6,PHH=3,PBC=[0,1,2,3,4].map(i=>PB0+PBW*(i+.5)),PHZ=.02;   // eye bearing to the far end; doors; first bay, bay width, half width; middles of the bays
const phil={inside:false,near:1e9,street:[]};
const PSOFA=[[PBC[1],0],[PBC[3],0]],PPOT=[[17.75,2.45],[23.05,2.45]],PBIN=[[16.35,-2.62],[22.3,-2.62]];
// where feet can be: a level, null for a wall, undefined for outdoors
function philFoot(x,y){const[u,v]=phL(x,y);if(u<-.2&&u>-3&&Math.abs(v)<2.25)return 0;   // under the arch: the coarse height map puts a sliver of wall across it
  if(u<-.2||u>43.4||Math.abs(v)>15.1)return;
  if(u<PHX+.15){if(Math.abs(v)>2.25)return null;return u>PHX-.35&&(v>-.32||v<-1.5)?null:0}
  if(v<-2.6)return Math.abs(u-PBC[2])<1.6&&v>-13.6?PHZ:null;if(v>2.6)return Math.abs(u-PBC[0])<1.75&&v<4.4?PHZ:null;
  if(u>35.9||u<PB0&&Math.abs(v)>2.2)return null;if(u<PHX+1.1&&v<-1.55)return null;
  for(const[a,b]of PSOFA)if(Math.hypot(u-a,v+b)<1.2)return null;for(const[a,b]of[...PPOT,...PBIN])if(Math.hypot(u-a,v+b)<.5)return null;return PHZ}
const PSPOT=(u,v,a,p)=>{const q=phW(u,v);return{x:q[0],y:q[1],z:PHZ,a:PHE+a,p,in:'phil'}};
const PSPOTS={phall:()=>PSPOT(4.6,0,0,.17),pvault:()=>PSPOT(12.2,-.9,.12,.62),pelev:()=>PSPOT(12.9,-1.9,-1.26,-.02),pstair:()=>PSPOT(9.9,-2.2,-1.92,.10),psouth:()=>PSPOT(20.2,1.9,1.5708,.12),pclock:()=>PSPOT(29.6,0,0,.18)};

// ---------- the front door on Boston Avenue ----------
const PHOLE=`{vec2 q=vW.xz-vec2(${PH0[0]},${-PH0[1]});float a=dot(q,vec2(${PHU[0]},${-PHU[1]})),b=dot(q,vec2(${PHV[0]},${-PHV[1]}));if(abs(a)<.06&&abs(b)<2.7&&vW.y<4.6+sqrt(max(7.29-b*b,0.)))discard;}`;
let philDoor;
function philFront(scene,S){const w=(u,v,z)=>[...phW(u,v),z],st=S(10,0xd9ccb1),dk=S(10,0x8d8068),gr=S(10,0x3b4148),n=20,arc=(r,z0=4.6)=>[[-r,0],...Array.from({length:n+1},(_,i)=>{const t=Math.PI-i/n*Math.PI;return[Math.cos(t)*r,z0+Math.sin(t)*r]}),[r,0]];
  const band=(A,ua,B,ub,o)=>{for(let i=0;i<A.length-1;i++)quad(w(ua,A[i+1][0],A[i+1][1]),w(ub,B[i+1][0],B[i+1][1]),w(ub,B[i][0],B[i][1]),w(ua,A[i][0],A[i][1]),o)};
  // stepped mouldings around the arch, then the tunnel vault back to the doors
  const P=[[3.62,-.02],[3.62,-.2],[3.36,-.26],[3.2,-.16],[2.98,-.2],[2.86,-.07],[2.69,.08],[2.66,PHX]];for(let i=0;i<P.length-1;i++)band(arc(P[i][0]),P[i][1],arc(P[i+1][0]),P[i+1][1],i===6?S(10,0xc9bb9d):st);
  for(let i=1;i<8;i++){const t=Math.PI*i/8,c=Math.cos(t)*3.03,z=4.6+Math.sin(t)*3.03;prism([rect(...phW(-.24,c),.16,.34,PHE)],z-.17,z+.17,st)}
  for(const e of[-1,1]){prism([rect(...phW(-.13,e*3.2),.34,1.1,Math.atan2(PHU[1],PHU[0]))],0,1.05,gr);}
  // a stand-in for the doors when the lobby itself is not drawn
  const g=new THREE.BufferGeometry(),q=[[-2.66,0],[2.66,0],[2.66,7.3],[-2.66,7.3]].map(([v,z])=>{const p=w(PHX+.05,v,z);return[p[0],p[2],-p[1]]});g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(q.flat()),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(q.flatMap(()=>[-PHU[0],0,PHU[1]])),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([-2.66,0,2.66,0,2.66,7.3,-2.66,7.3]),2));g.setIndex([0,1,2,0,2,3]);
  philDoor=new THREE.Mesh(g,mat({side:THREE.DoubleSide,vd:'varying vec2 vU;',vm:'vU=uv;',fd:'varying vec2 vU;',color:'float b=step(vU.y,2.55),x=abs(vU.x);vec3 c=mix(vec3(.45,.40,.32),mix(vec3(.02),vec3(.42,.27,.10),max(b*step(.32,abs(fract(x/.92)-.5)*2.),0.)),step(x,1.95)*step(vU.y,4.4));diffuseColor.rgb=c;AOv=.55;glow+=vec3(1.,.62,.28)*step(x,1.95)*step(vU.y,4.4)*(.10+.30*uN)*(1.-b*.4);'}));scene.add(philDoor);
  const d=phW(-1.2,0);light(d[0],d[1],4.4,[1,.76,.44],1.4);flood(...phW(-2.5,0),[1,.74,.42],7,.5)}

// ---------- light and stone ----------
const UP={uCam:{value:new V3()},uDay:U.uDay,uN:U.uN,uT:U.uT,uV:{value:null},uA:{value:null}};
const PGL=`uniform vec3 uCam;uniform float uDay,uN,uT;uniform sampler2D uA;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
const vec3 WARM=vec3(1.,.765,.525);
// chandelier light reaches the stair and the side hall only through their arches
float past(vec3 p,vec3 l){if(p.z>3.05){float t=(3.-l.z)/(p.z-l.z);return smoothstep(2.1,1.6,abs(mix(l.x,p.x,t)-20.4))*smoothstep(5.7,5.0,mix(l.y,p.y,t));}
 if(p.z<-3.75){float t=(-3.-l.z)/(p.z-l.z);return smoothstep(2.3,1.8,abs(mix(l.x,p.x,t)-8.4))*smoothstep(6.0,5.3,mix(l.y,p.y,t));}return 1.;}
vec3 irr(vec3 p,vec3 n){vec3 c=vec3(1.,.80,.60)*(.050-.028*n.y);
 for(int i=0;i<5;i++){vec3 l=vec3(8.4+6.*float(i),4.95,0.),L=l-p;float d2=dot(L,L),d=sqrt(d2);L/=d;c+=WARM*past(p,l)*max(dot(n,L)*.86+.14,0.)*mix(.50,1.,smoothstep(-.9,.5,L.y))*7.4/(d2+1.5);}
 {vec3 L=vec3(20.4,4.7,8.8)-p;float d2=dot(L,L);if(p.z>2.)c+=WARM*max(dot(n,L/sqrt(d2))*.8+.2,0.)*5./(d2+1.)*smoothstep(2.,4.,p.z);}
 {vec3 L=vec3(9.6,5.2,-5.1)-p;float d2=dot(L,L);if(p.z<-3.)c+=WARM*max(dot(n,L/sqrt(d2))*.8+.2,0.)*4.2/(d2+.8)*smoothstep(-3.,-3.8,p.z)*step(p.x,13.);}
 vec3 day=vec3(.74,.86,1.)*uDay;{vec3 L=vec3(2.5,2.6,0.)-p;float d2=dot(L,L);c+=day*max(dot(n,L/sqrt(d2))*.8+.2,0.)*8./(d2+6.);}
 {vec3 L=vec3(20.4,2.6,14.3)-p;float d2=dot(L,L);c+=day*max(dot(n,L/sqrt(d2))*.8+.2,0.)*8./(d2+6.)*(p.z>3.05?1.:smoothstep(3.6,1.6,abs(p.x-20.4)));}
 {vec3 L=vec3(35.7,4.6,0.)-p;float d2=dot(L,L);c+=vec3(1.,.84,.58)*max(dot(n,L/sqrt(d2))*.7+.3,0.)*2.2/(d2+.9);}
 return c;}
// what a polished surface picks up from the chandeliers
vec3 shine(vec3 p,vec3 r,float e){vec3 c=vec3(0.);for(int i=0;i<5;i++){vec3 l=vec3(8.4+6.*float(i),4.9,0.),L=l-p;float d=length(L);c+=WARM*past(p,l)*pow(max(dot(r,L/d),0.),e)*(6./(1.+d*.35));}vec3 L=normalize(vec3(2.5,2.6,0.)-p);c+=vec3(.74,.86,1.)*uDay*pow(max(dot(r,L),0.),e*.4)*1.2;return c;}
// travertine: long horizontal veins, pits, blocks laid in courses. s runs along the wall
vec3 trav(vec2 s,float sc){float v=vn(vec2(s.x*1.1,s.y*21.*sc))*.55+vn(vec2(s.x*3.7+9.,s.y*58.*sc))*.45,b=vn(s*vec2(.7,2.1)*sc+3.);float zone=smoothstep(.42,.72,vn(vec2(s.x*1.7+4.,s.y*11.*sc))),pit=smoothstep(.62,.80,vn(vec2(s.x*62.,s.y*310.*sc)))*zone+.5*smoothstep(.70,.84,vn(vec2(s.x*24.+5.,s.y*170.*sc)))*zone;
 vec3 c=mix(vec3(.56,.49,.40),vec3(.80,.745,.665),smoothstep(.15,.80,v*.62+b*.45));c*=.93+.14*vn(s*vec2(90.,240.));return c*(1.-min(pit,1.)*.30);}
vec4 ashlar(vec2 s){float H=.405,r=floor(s.y/H),k=h1(vec2(r,3.)),w=.92,o=k*w,i=floor((s.x+o)/w),f=(s.x+o)-i*w,j=.26*(h1(vec2(i,r))-.5),j2=.26*(h1(vec2(i+1.,r))-.5);if(f<j){i-=1.;}else if(f>w+j2){i+=1.;}
 float e=min(min(abs(f-j),abs(f-w-j2)),min(s.y-r*H,(r+1.)*H-s.y)),t=h1(vec2(i*1.7,r*3.1));vec3 c=trav(s+vec2(t*31.,t*7.),1.)*(.83+.27*t)*mix(vec3(1.03,.98,.92),vec3(.98,1.,1.03),h1(vec2(i,r*2.3)));return vec4(c*mix(.45,1.,smoothstep(.0015,.006,e)),smoothstep(.0,.012,e));}`;
const PVS=`attribute float aK,aO;varying float vK,vO;varying vec3 vP,vN;varying vec2 vU;void main(){vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
vP=p.xyz;vN=n;vK=aK;vO=aO;vU=uv;gl_Position=projectionMatrix*modelViewMatrix*p;}`;
// what each surface is made of, by number
const PK={ash:0,trim:1,black:2,wood:3,brass:4,shop:5,day:6,velvet:7,leaf:8,metal:9,niche:10,art:11,office:12,frieze:13,bronze:14,amber:15,fili:16,goth:17,lat:18,opal:19,bowl:20,steps:21,plaster:22,pane:23,out:24};
const PFS=PGL+`uniform float uMir;varying float vK,vO;varying vec3 vP,vN;varying vec2 vU;
float foil(vec2 p,float R){p=abs(p);if(p.y>p.x)p=p.yx;return length(p-vec2(R*.5,0.))-R*.46;}
// bars and tracery of the big windows. x across, y up
float bars(vec2 q,float hw,float sp){float x=q.x,y=q.y,b=1e3;float px=abs(fract(x/.42+.5)-.5)*.42,py=abs(fract((y-2.62)/.50+.5)-.5)*.50;b=min(px,py)-.012;b=min(b,abs(x)-.085);b=min(b,abs(y-2.62)-.06);b=min(b,abs(abs(x)-hw*.5)-.03);
 if(y>sp-.25){float r=length(vec2(x,y-sp));vec2 a=vec2(atan(x,y-sp),r);float k=.5236;float t=(fract(a.x/k+.5)-.5)*k*r;b=min(b,abs(length(vec2(t,r-hw*.72))-hw*.17)-.028);b=min(b,abs(r-hw*.48)-.03);b=min(b,abs(foil(vec2(x,y-sp-hw*.2),hw*.26))-.022);b=max(b,-1e3);}return b;}
void main(){vec3 p=vP,n=normalize(vN),V=normalize(uCam-(uMir>.5?vec3(p.x,-p.y,p.z):p));if(uMir>.5)V=normalize(vec3(uCam.x,-uCam.y,uCam.z)-p);if(dot(n,V)<0.)n=-n;int K=int(vK+.5);float ao=vO;vec3 c=vec3(0.),g=vec3(0.);vec2 s=abs(n.x)>.7?vec2(p.z,p.y):vec2(p.x,p.y);if(abs(n.y)>.8)s=p.xz;
 float F=pow(1.-max(dot(n,V),0.),5.);vec3 R=reflect(-V,n);bool porch=uCam.x<2.4&&p.x<3.2;if(porch&&K==23)discard;
 if(K==0||K==21){vec4 a=ashlar(s);if(K==21)a.rgb=trav(vec2(p.z+p.y*3.,p.x),1.);c=a.rgb;float bk=K==0?step(p.y,.30):0.;c=mix(c,vec3(.018,.019,.021)*(1.+1.5*smoothstep(.72,.8,vn(s*vec2(7.,3.)))),bk);ao*=mix(1.,.62,smoothstep(.55,.30,p.y)*(1.-bk));c*=irr(p,n)*ao;g=shine(p,R,mix(26.,120.,bk))*(.03+.5*F)*mix(.35,1.1,bk)*ao;}
 else if(K==1||K==10||K==22||K==13){c=K==22?vec3(.62,.47,.28):trav(vec2(s.x+p.y*.7,s.y),1.6)*1.04;if(K==13){vec2 q=vec2(fract(p.z/.36)-.5,(p.y-3.50)/.36);float d=foil(q,.40);float h=smoothstep(.04,-.04,d);n=normalize(n+vec3(0.,-dFdy(h),0.)*.0);ao*=mix(1.,.45,h)*(.75+.25*smoothstep(.02,.05,abs(length(q)-.45)));}c*=irr(p,n)*ao;if(K==10)c+=vec3(1.,.83,.55)*trav(s,1.)*.62*exp(-pow((p.y-4.35)*.55,2.));}
 else if(K==2){c=vec3(.018,.019,.021)*irr(p,n);g=shine(p,R,160.)*(.05+.9*F);}
 else if(K==3){float w=vn(vec2(s.x*42.,s.y*2.3))*.6+vn(vec2(s.x*120.,s.y*5.))*.4;c=mix(vec3(.105,.026,.014),vec3(.24,.075,.036),w)*irr(p,n)*ao;g=shine(p,R,46.)*(.035+.22*F)*ao;}
 else if(K==4){float w=vn(vec2(s.x*3.,s.y*60.));vec3 m=mix(vec3(.50,.29,.12),vec3(.62,.39,.18),w);float dk=smoothstep(3.02,3.3,-p.z)*step(11.4,p.x);m=mix(m,m*vec3(.62,.44,.34),dk);c=m*irr(p,n)*.16*ao;vec3 e=irr(p+R*1.4,-R);float bd=.55+.45*sin(R.y*9.+p.y*1.7+vn(s*3.)*1.3);g=m*(shine(p,R,30.)*mix(1.,.30,dk)+e*mix(.35,1.05,bd*bd)*mix(1.,.62,dk))*ao*.9;}
 else if(K==5){float sl=smoothstep(.15,.45,abs(fract(vU.y/.052)-.5)*2.)*step(vU.y,2.34);float lit=step(.45,h1(vec2(floor(p.x/6.),4.)));c=mix(vec3(.02,.018,.014),vec3(1.,.78,.48)*mix(.05,.24,lit)*(.55+.45*sl),vU.y>2.34?.35:1.)*(.8+.3*vn(vU*3.));g=shine(p,R,420.)*(.10+F)+irr(p+R*3.,-R)*vec3(.7,.58,.42)*(.035+.5*F);}
 else if(K==6){float hw=p.z>8.?1.62:2.12,b=bars(vU,hw,3.7);float a=smoothstep(-.006,.006,b);if(porch&&a>.5)discard;vec3 sky=mix(vec3(.030,.040,.070)+vec3(1.,.55,.22)*.22*exp(-pow((vU.y-2.4)*1.1,2.))*(.4+.6*vn(vU*2.3+4.)),mix(vec3(1.5,1.55,1.6),vec3(2.7,3.0,3.4),smoothstep(1.,5.,vU.y))*(.75+.5*vn(vU*.9)),uDay);vec3 br=vec3(.035,.030,.024)*irr(p,n)+vec3(.02);c=mix(br,sky,a);}
 else if(K==7){float t=vn(p.xz*70.)*.5+vn(vec2(p.y*70.,p.x*50.))*.5;vec3 b=vec3(.26,.036,.028)*(.75+.5*t);c=b*irr(p,n)*ao+vec3(.40,.085,.065)*pow(1.-max(dot(n,V),0.),2.6)*irr(p,V)*.38*ao;}
 else if(K==8){c=mix(vec3(.030,.075,.030),vec3(.14,.20,.07),smoothstep(.55,1.,abs(vU.x))+.35*vn(vec2(vU.x*2.,vU.y*34.)))*irr(p,n)*ao;g=shine(p,R,30.)*.05;}
 else if(K==9){c=vec3(.020,.021,.023)*irr(p,n)*ao;g=shine(p,R,60.)*(.05+.5*F)*ao;}
 else if(K==11){vec4 t=texture2D(uA,vU);vec3 k=pow(t.rgb,vec3(2.2));c=k*irr(p,n)*1.05*ao;g=k*shine(p,R,24.)*.35;if(vO>1.5){c=k*(irr(p,n)*.6+vec3(1.,.86,.66)*.52);g=vec3(0.);}if(t.a<.5)discard;}
 else if(K==12){vec2 q=vU;float b=min(abs(fract(q.x/.4+.5)-.5)*.4-.012,abs(fract(q.y/.52)-.5)*.52-.0);float r=abs(length(q-vec2(0.,1.75))-.30)-.012;vec3 sky=mix(vec3(.10,.19,.27),vec3(.26,.44,.60),smoothstep(.8,2.2,q.y))*(.45+.7*vn(q*vec2(3.,5.)+p.z*3.));c=sky*mix(.55,1.15,uDay);c=mix(c,vec3(.55,.62,.66)*.8,smoothstep(.008,.0,r)*.7);c*=mix(.35,1.,smoothstep(0.,.006,abs(q.x)-.018));c+=vec3(1.,.7,.35)*.6*exp(-dot(q-vec2(.25,.95),q-vec2(.25,.95))*22.);g=shine(p,R,300.)*(.06+F);}
 else if(K==14){c=vec3(.055,.036,.020)*irr(p,n)*ao*1.3;g=vec3(.75,.48,.22)*shine(p,R,18.)*.10*ao;}
 else if(K==24){vec2 q=vec2(p.z,p.y)*vec2(1.,1.);float bl=smoothstep(1.5,1.9,q.y+.2*vn(q*2.)),wn=smoothstep(.25,.4,abs(fract(q.x/.55)-.5))*smoothstep(.2,.35,abs(fract(q.y/.7)-.5));vec3 day=mix(mix(vec3(.55,.54,.52),vec3(.30,.31,.33),smoothstep(.9,.3,abs(q.y-1.2))),mix(vec3(.92,.80,.66),vec3(.35,.42,.50),wn*.7),bl)*1.5;vec3 nt=vec3(.035,.032,.034)+vec3(1.,.62,.28)*(.35*exp(-dot(q-vec2(1.6,2.6),q-vec2(1.6,2.6))*3.)+.10*exp(-q.y*1.2))+wn*bl*vec3(1.,.72,.40)*.12*step(.5,h1(floor(q/vec2(.55,.7))));c=mix(nt,day,uDay);}
 else if(K==23){c=mix(vec3(.05,.055,.075)+vec3(1.,.6,.28)*.16*(1.-abs(p.y-1.2)*.5),mix(vec3(1.1,1.12,1.15),vec3(1.9,2.0,2.1),smoothstep(.3,2.4,p.y))*(.7+.5*vn(vec2(p.z+p.x,p.y)*2.1)),uDay);g=shine(p,R,260.)*(.04+F);}
 else{ // the chandelier's glass and metalwork. vU.x runs once around in panels, vU.y goes up each part from 0 to 1
  vec2 q=vec2(fract(vU.x)-.5,vU.y);vec3 br=vec3(.050,.032,.017)*(irr(p,n)+.5);float fl=.97+.03*sin(uT*1.7+p.x);vec3 am=mix(vec3(1.,.50,.13),vec3(1.,.80,.50),smoothstep(.05,.75,vn(vU*vec2(2.7,3.1)+7.)));
  if(K==15){float b=min(abs(abs(q.x)-.17)-.022,abs(abs(q.x)-.5)-.05);b=min(b,abs(q.y-.42)-.016);b=min(b,.5-abs(q.y-.5)-.035);c=mix(br,am*2.5*fl*(1.15-.5*abs(q.y-.35)),smoothstep(-.01,.01,b));}
  else if(K==16){vec2 a=vec2(abs(q.x),q.y);float d=abs(length(a-vec2(.25,.40))-.17)-.045;d=min(d,abs(length(a-vec2(.0,.72))-.13)-.045);d=min(d,length(a-vec2(.25,.40))-.075);d=min(d,length(vec2(a.x-.5,(a.y-.55)))-.10);d=min(d,abs(q.y-.06)-.05);d=min(d,abs(a.x-.5)-.03);d=min(d,length((q-vec2(0.,.97))*vec2(1.,.8))-.07);if(q.y>.9&&d>0.)discard;if(d>0.)discard;c=br*1.2+vec3(.9,.55,.2)*shine(p,R,14.)*.10;}
  else if(K==17){vec2 a=vec2(abs(q.x),q.y);float ar=length(vec2(a.x+.16,max(a.y-.62,0.)*.55))-.44;float d=max(ar,.10-a.y);d=max(d,-(abs(a.x)-.035));d=max(d,-(abs(a.y-.42)-.018));c=mix(am*2.2*fl,br,smoothstep(-.012,.012,d));}
  else if(K==18){vec2 a=fract(vec2(q.x*4.+q.y*2.2,q.x*4.-q.y*2.2))-.5;float d=.30-max(abs(a.x),abs(a.y));d=max(d,abs(q.y-.5)-.42);float o=smoothstep(.0,.04,.34-max(abs(a.x),abs(a.y)))*step(abs(q.y-.5),.40)*step(abs(q.x),.44);c=mix(vec3(.55,.34,.12)*(irr(p,n)*.7+.55),vec3(1.,.70,.32)*2.0*fl,o);}
  else if(K==19){c=vec3(1.,.80,.47)*(2.4+1.3*q.y)*fl;}
  else{vec2 a=vec2(abs(q.x),q.y);float d=abs(foil(a-vec2(0.,.54),.36))-.032;d=min(d,abs(length(a-vec2(.5,.86))-.25)-.040);d=min(d,abs(a.x-.5+ (1.-q.y)*.10)-.035);d=min(d,min(q.y-.04,.975-q.y));c=mix(br,vec3(1.,.90,.70)*3.3*fl,smoothstep(-.008,.012,d));}}
 c+=g;if(porch&&p.x<2.5)c+=c*(uDay*vec3(2.1,1.85,1.5)+(1.-uDay)*vec3(1.5,1.0,.5));if(uMir>.5){float k=smoothstep(0.,6.5,p.y);c=mix(c,vec3(dot(c,vec3(.33)))*WARM,k*.35)*(1.-.42*k);}
 gl_FragColor=vec4(max(c,0.),1.);}`;

// ---------- the vault ----------
// Every bay is four quarters of the same carving, so one square is cut once, on the graphics chip, as slope, shade and height. q=0 is a corbel on the wall, q=3 the middle of the bay
const PCARVE=`precision highp float;varying vec2 u;uniform float px;
float rib(float d,float w,float h){d=abs(d)/w;return h*(1.-smoothstep(.30,.72,d))+h*.42*(1.-smoothstep(.10,.26,abs(d-.98)));}
float four(vec2 p,float R){p=abs(p);if(p.y>p.x)p=p.yx;return min(length(p-vec2(R*.54,0.))-R*.392,length(p)-R*.38);}
float disc(vec2 p,float R,float t){float l=length(p),h=0.;if(l<R*1.14){float f=four(t>.5?vec2(p.x+p.y,p.x-p.y)*.7071:p,R*.98);float w=.012+.05*R;h=-(.055+.20*R)*smoothstep(.002,-w,f)*(1.-.22*smoothstep(-w,-R*.36,f))+.016*(1.-smoothstep(.0,.012,abs(f-.013)));h=h*smoothstep(R,R-.012,l)+rib(l-R,.030,.044);}return h;}
// a long sunk panel with a cusped head: x across, y along from 0 to L
float panel(float x,float y,float w,float L,float dp){x=abs(x);float b=max(x-w,max(-y,y-L+w*1.25)),hd=min(length(vec2(x,y-L+w*.10))-w*.60,length(vec2(x-w*.50,y-L+w*.92))-w*.50);float d=min(min(b,hd),length(vec2(x,y-L+w*.95))-w*.45);return-dp*smoothstep(.003,-.022,d)*(1.-.18*smoothstep(-.02,-.10,d))+.014*(1.-smoothstep(0.,.012,abs(d-.011)));}
const float A=.3141593,RF=3.;
float lay(float h,float r){return r>.0005?max(h,r):h;}   // a rib sits on top without filling the hollows beside it
float H(vec2 q){float r=length(q),t=atan(q.y,q.x),h=0.;
 if(r<RF){float k=floor(t/A),c=(k+.5)*A,dm=abs(t-(floor(t/A+.5))*A)*r,dn=abs(t-c)*r;float s=(k+(t>c?.75:.25))*A,x=sin(t-s)*r;
  h=lay(h,rib(dm,.030+.016*r,.042+.022*min(r,2.))*mix(1.,.62,smoothstep(2.6,2.9,r)));
  if(r>1.44)h=lay(h,rib(dn,.052,.050)*smoothstep(1.44,1.52,r)*smoothstep(2.58,2.46,r));
  if(r>1.62&&r<2.6)h+=panel(x,r-1.64,r*A*.25-.054,.86,.078);
  if(r>.42&&r<1.5)h+=panel(sin(t-c)*r,r-.46,r*A*.5-.062,.95,.074);
  h=lay(h,rib(r-1.52,.050,.046)*smoothstep(.0,.03,dm));
  h+=disc(vec2(x,r-2.725),.160,0.);h=lay(h,rib(r-2.955,.060,.062));}
 else{vec2 p=3.-q;float l=length(p),e=min(l-.94,r-2.955);h=-.040*smoothstep(.055,.085,e);
  vec2 a=p.x>p.y?p:p.yx;h=lay(h,rib(p.x-p.y,.050,.050)*step(.94,l));float dc=length(a-vec2(1.385,0.));if(dc<.50)h=0.;if(l<.99)h=0.;
  h+=disc(a-vec2(1.385,0.),.400,1.);
  if(l<.99){float g=atan(p.y,p.x),k=.7853982,m=(floor(g/k)+.5)*k;vec2 z=vec2(cos(m),sin(m))*.655;h+=disc(p-z,.198,0.);float w=abs(g-floor(g/k+.5)*k)*l;h=lay(h,rib(w,.034,.030)*smoothstep(.36,.42,l)*smoothstep(.93,.90,l));
   float pe=.5+.5*cos(g*12.);h=lay(h,.10*smoothstep(.40,.24,l+.05*pe)+.07*smoothstep(.22,.10,l)-.03*pe*smoothstep(.40,.3,l)*smoothstep(.2,.26,l));}
  h=lay(h,rib(l-.94,.056,.056));}
 return h;}
void main(){vec2 q=u*3.;float e=px*3.;float h=H(q),hx=H(q+vec2(e,0.))-H(q-vec2(e,0.)),hy=H(q+vec2(0.,e))-H(q-vec2(0.,e));float o=0.;for(int i=0;i<12;i++){float a=float(i)*.5236;vec2 d=vec2(cos(a),sin(a));o+=max(H(q+d*.028)-h,0.)*1.5+max(H(q+d*.075)-h,0.)*.9;}
 gl_FragColor=vec4(vec2(hx,hy)/(2.*e),exp(-o*1.55),h);}`;
const PVAULT=`const float RF=3.,R0=.22,YS=4.5,YH=2.55;vec2 prof(float r){if(r>=RF)return vec2(YS+YH,0.);float t=clamp((RF-r)/(RF-R0),0.,.9992),s=sqrt(1.-t*t);return vec2(YS+YH*s,YH*t/(s*(RF-R0)));}`;
const PVVS=PVAULT+`uniform sampler2D uV;varying vec2 vQ,vS;varying vec3 vP;void main(){vec2 q=position.xz;float r=max(length(q),1e-3);vec2 c=q/r,f=prof(r);vec3 n=normalize(vec3(f.y*c.x,-1.,f.y*c.y));vec3 p=vec3(q.x,f.x,q.y)+n*textureLod(uV,q/3.,1.).a*smoothstep(.0,.5,r);vQ=q;vS=vec2(instanceMatrix[0].x,instanceMatrix[2].z);vec4 w=instanceMatrix*vec4(p,1.);vP=w.xyz;gl_Position=projectionMatrix*modelViewMatrix*w;}`;
const PVFS=PGL+PVAULT+`uniform sampler2D uV;uniform float uMir;varying vec2 vQ,vS;varying vec3 vP;void main(){vec4 t=texture2D(uV,vQ/3.);float r=max(length(vQ),.03);vec2 c=vQ/r,f=prof(r);float k=inversesqrt(1.+f.y*f.y);vec3 n=vec3(f.y*c.x,-1.,f.y*c.y)*k,Tr=vec3(c.x,f.y,c.y)*k,Tt=vec3(-c.y,0.,c.x);float gr=dot(t.xy,c)*k,gt=dot(t.xy,vec2(-c.y,c.x));n=normalize(n-Tr*gr-Tt*gt);n.xz*=vS;
 // stone: the webs are a shade browner than the ribs, with fine joints between the blocks
 float a=atan(vQ.y,vQ.x)*6.3662,arc=r<RF?f.x*1.3+r:r*2.;vec3 al=trav(vec2(arc*.9+a*.37,a*.55+r*.3),1.3);al=mix(al*vec3(.86,.79,.69),al*vec3(1.02,.99,.94),smoothstep(-.085,.012,t.a));float j=abs(fract(arc/.62+.25*step(.5,fract(a)))-.5)*.62;al*=mix(.70,1.,smoothstep(.0,.006,j));al*=.86+.20*vn(vP.xz*2.2);
 vec3 L=irr(vP,n);vec3 cc=al*vec3(1.08,1.12,1.20)*L*1.12*mix(.34,1.,t.b*(.5+.5*t.b))*mix(.92,1.,smoothstep(-.12,.0,t.a));if(uMir>.5){cc=mix(cc,vec3(dot(cc,vec3(.33)))*WARM,.3)*.62;}gl_FragColor=vec4(cc,1.);}`;

// ---------- the floor ----------  travertine in black borders, polished enough to see the hall in. The hall is drawn again upside down below it
const PFLOOR=PGL+`varying vec3 vP;void main(){vec2 p=vP.xz;vec3 V=normalize(uCam-vP);vec3 c;float blk=0.;
 vec2 q=p;vec2 b=vec2(2.86,2.46);float bay=clamp(floor((p.x-5.4)/6.),0.,4.);q.x=p.x-(8.4+6.*bay);if(p.x<5.4){q=vec2(p.x-3.9,p.y);b=vec2(1.36,2.0);}if(p.y>3.){q=vec2(p.x-20.4,p.y-8.8);b=vec2(1.62,5.4);}if(p.y<-3.05){q=vec2(p.x-9.,p.y+4.9);b=vec2(3.0,1.7);}
 vec2 d2=abs(q)-b;float d=max(max(d2.x,d2.y),(d2.x+d2.y+.62)*.7071);
 vec2 g=q;float cr=.305,id=0.;                                         // basketweave of two-by-one blocks
 vec2 z=floor(g/(cr*2.)),fz=g/(cr*2.)-z;float o=mod(z.x+z.y,2.);vec2 h=o<.5?vec2(fz.x*2.,fz.y):vec2(fz.y*2.,fz.x);id=h1(z*3.1+floor(h.x)*7.7);vec2 e=vec2(fract(h.x)*.5,h.y)*cr*2.;float j=min(min(e.x,cr-e.x),min(e.y,cr*2.-e.y));vec2 s=o<.5?g:g.yx;
 vec3 tile=trav(s.yx*1.2+id*17.,.62)*(.86+.24*id)*mix(.62,1.,smoothstep(.0008,.003,j));
 vec3 strip=trav(vec2(p.x*.8+p.y*.8,(p.x-p.y)*.5)+4.,.7);
 c=tile;if(d>-.30)c=strip*mix(.6,1.,smoothstep(.001,.003,abs(fract((p.x+p.y)/.9)-.5)*.9));if(d>-.30&&d<-.225){c=vec3(.016,.017,.019);blk=1.;}
 if(d>0.){c=vec3(.016,.017,.019)*(1.+2.*smoothstep(.74,.8,vn(p*vec2(6.,9.))));blk=1.;
  if(p.y<3.&&p.y>-3.&&p.x>5.4){float w=abs(p.y)-2.72;float x=mod(p.x-5.4,6.);if(p.y<0.&&abs(w)<.13&&p.x>11.4&&(abs(x-1.35)<.62||abs(x-3.45)<.62)){c=strip;blk=0.;}}
  if(p.y>-2.6&&p.y<2.6&&p.x>5.4&&d2.x>.07&&abs(p.y)<2.35&&false){c=strip;blk=0.;}}
 float ao=1.;if(p.y<3.05&&p.y>-3.05)ao=mix(.62,1.,smoothstep(0.,.55,3.-abs(p.y)+(abs(p.x-20.4)<2.&&p.y>0.?2.:0.)));
 for(int i=0;i<2;i++){float r=length(p-vec2(14.4+12.*float(i),0.));ao*=mix(.16,1.,smoothstep(.86,1.45,r));}
 ${PPOT.map(q=>`ao*=mix(.3,1.,smoothstep(.2,.6,length(p-vec2(${q[0].toFixed(2)},${q[1].toFixed(2)}))));`).join('')}
 float F=.045+.80*pow(1.-max(V.y,0.),4.2),w=.88+.24*vn(p*1.7)-.10*smoothstep(.6,.8,vn(p*31.));float m=clamp(F*w*(1.+blk*.55),0.,.86);m=max(m,blk*.10);
 vec3 col=c*vec3(.98,1.02,1.16)*irr(vP,vec3(0.,1.,0.))*ao*1.08;gl_FragColor=vec4(col/(1.-m*.35),1.-m);}`;

// ---------- building it ----------
let philG=null,philReady=false,phHands=[];
function philAtlas(){const c=document.createElement('canvas');c.width=1024;c.height=1024;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';
  // clock face, 0..512
  x.fillStyle='#8a6a3a';x.beginPath();x.arc(256,256,250,0,7);x.fill();x.fillStyle='#d8b878';x.beginPath();x.arc(256,256,232,0,7);x.fill();x.strokeStyle='#4a3418';x.lineWidth=5;x.beginPath();x.arc(256,256,214,0,7);x.stroke();x.fillStyle='#2c1c0c';x.font='800 52px Archivo';for(let i=1;i<=12;i++){const a=i*Math.PI/6;x.fillText(i,256+Math.sin(a)*178,258-Math.cos(a)*178)}for(let i=0;i<60;i++){const a=i*Math.PI/30;x.lineWidth=i%5?3:8;x.beginPath();x.moveTo(256+Math.sin(a)*206,256-Math.cos(a)*206);x.lineTo(256+Math.sin(a)*222,256-Math.cos(a)*222);x.stroke()}
  // door plate with the builder's initials, 512..768
  const wp=(X,Y,s,a,b)=>{x.fillStyle=a;x.fillRect(X,Y,s,s);x.strokeStyle=b;x.lineWidth=s*.02;x.strokeRect(X+s*.05,Y+s*.05,s*.9,s*.9);for(const[i,j]of[[0,0],[1,0],[0,1],[1,1]]){x.beginPath();x.arc(X+s*(.05+.9*i),Y+s*(.05+.9*j),s*.2,0,7);x.save();x.clip();x.stroke();x.restore()}x.fillStyle=b;x.font=`700 ${s*.52}px Georgia,serif`;x.fillText('W',X+s*.42,Y+s*.47);x.font=`700 ${s*.56}px Georgia,serif`;x.fillText('P',X+s*.63,Y+s*.60)};
  wp(512,0,256,'#1c130b','#d09a4e');wp(768,0,256,'#10151f','#c9c2ae');
  x.fillStyle='#15110c';x.fillRect(512,256,512,96);x.fillStyle='#d9a955';x.font='800 60px Archivo';x.fillText('427',620,306);x.font='800 34px Archivo';x.fillText('SOUTH',800,286);x.fillText('BOSTON',800,324);
  x.fillStyle='#17120d';x.fillRect(512,352,256,64);x.fillStyle='#c9a25e';x.font='700 36px Archivo';x.fillText('1928',640,386);
  x.fillStyle='#b98a43';x.fillRect(768,352,256,64);x.fillStyle='#1b1208';x.beginPath();x.moveTo(840,396);x.lineTo(868,396);x.lineTo(854,368);x.fill();x.beginPath();x.moveTo(924,370);x.lineTo(952,370);x.lineTo(938,398);x.fill();
  // tenant directory, no real names
  x.fillStyle='#14100c';x.fillRect(512,416,256,512);x.strokeStyle='#8d6630';x.lineWidth=14;x.strokeRect(519,423,242,498);x.fillStyle='#cdb27c';x.font='700 26px Archivo';x.fillText('PHILTOWER',640,462);x.fillStyle='rgba(222,206,170,.75)';for(let i=0;i<19;i++){x.fillRect(546,496+i*21,60+(i*37%50),6);x.fillRect(700,496+i*21,28,6)}
  x.fillStyle='#0c0b0a';x.fillRect(768,416,256,96);x.strokeStyle='#3b2a18';x.lineWidth=10;x.strokeRect(773,421,246,86);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;t.flipY=false;UP.uA.value=t}
function philUp(scene){if(philG)return;philAtlas();
  // carve the ceiling
  const N=touch?1024:2048,rt2=new THREE.WebGLRenderTarget(N,N,{type:THREE.HalfFloatType,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true,depthBuffer:false});rt2.texture.anisotropy=8;{const m=new THREE.ShaderMaterial({uniforms:{px:{value:1/N}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:PCARVE,depthTest:false,depthWrite:false});pass(m,rt2);R.setRenderTarget(null);m.dispose()}UP.uV.value=rt2.texture;
  const make=()=>({p:[],n:[],u:[],k:[],o:[],i:[]});let G=make();const K=PK;
  const vt=(p,n,u,v,k,o)=>{G.p.push(...p);G.n.push(...n);G.u.push(u,v);G.k.push(k);G.o.push(o);return G.p.length/3-1};
  const qd=(a,b,c,d,k,o=1,uv=null)=>{const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],g=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let n=[e[1]*g[2]-e[2]*g[1]+e[1]*f[2]-e[2]*f[1],e[2]*g[0]-e[0]*g[2]+e[2]*f[0]-e[0]*f[2],e[0]*g[1]-e[1]*g[0]+e[0]*f[1]-e[1]*f[0]];const l=Math.hypot(...n);if(l<1e-9)return;n=n.map(v=>v/l);const oo=Array.isArray(o)?o:[o,o,o,o],i=[a,b,c,d].map((p,j)=>vt(p,n,uv?uv[j][0]:0,uv?uv[j][1]:0,k,oo[j]));G.i.push(i[0],i[1],i[2],i[0],i[2],i[3])};
  const bx=(x0,x1,y0,y1,z0,z1,k,o=1)=>{const c=(i,j,l)=>[i?x1:x0,j?y1:y0,l?z1:z0];for(const[a,b,d,e]of[[c(0,0,0),c(1,0,0),c(1,1,0),c(0,1,0)],[c(0,0,1),c(1,0,1),c(1,1,1),c(0,1,1)],[c(0,0,0),c(0,0,1),c(0,1,1),c(0,1,0)],[c(1,0,0),c(1,0,1),c(1,1,1),c(1,1,0)],[c(0,1,0),c(1,1,0),c(1,1,1),c(0,1,1)],[c(0,0,0),c(1,0,0),c(1,0,1),c(0,0,1)]])qd(a,b,d,e,k,o)};
  // turned shapes: R is a list of [radius, height]. f bends the radius with the angle; uv.x runs once around in `rep` panels
  const lathe=(cx,cz,R_,n,k,{f=null,a0=0,a1=6.28319,rep=1,o=1,facet=false,vv=null}={})=>{for(let j=0;j<R_.length-1;j++){const[r0,y0]=R_[j],[r1,y1]=R_[j+1],dy=y1-y0,dr=r1-r0,l=Math.hypot(dy,dr)||1;let pv=null;for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,q=b=>{const m=f?f(b):1;return[Math.cos(b)*m,Math.sin(b)*m]},c=q(a);let nx=Math.cos(a),nz=Math.sin(a);if(f){const h=.02,p=q(a-h),s=q(a+h),tx=s[0]-p[0],tz=s[1]-p[1],m=Math.hypot(tx,tz);nx=tz/m;nz=-tx/m}
      const nn=[nx*dy/l,-dr/l,nz*dy/l];if(dy<0){nn[0]*=-1;nn[1]*=-1;nn[2]*=-1}const oo=Array.isArray(o)?[o[j],o[j+1]]:[o,o],V=vv?[vv[j],vv[j+1]]:[0,1],A=[cx+c[0]*r0,y0,cz+c[1]*r0],B=[cx+c[0]*r1,y1,cz+c[1]*r1];
      if(facet){if(pv){const w=(i-1)/n*rep;qd(pv[0],A,B,pv[1],k,[oo[0],oo[0],oo[1],oo[1]],[[w,V[0]],[w+rep/n-1e-4,V[0]],[w+rep/n-1e-4,V[1]],[w,V[1]]])}pv=[A,B]}else{const u=i/n*rep,s=vt(A,nn,u,V[0],k,oo[0]),t=vt(B,nn,u,V[1],k,oo[1]);if(pv)G.i.push(pv[0],s,t,pv[0],t,pv[1]);pv=[s,t]}}}};
  // a wall seen square on: x to the right, y up, d away from you into the wall
  const fr=(ox,oz,rx,rz,fx,fz)=>(x,y,d=0)=>[ox+rx*x+fx*d,y,oz+rz*x+fz*d],Nw=x=>fr(x,-PHH,1,0,0,-1),Sw=x=>fr(x,PHH,1,0,0,1),Ew=x=>fr(x,0,0,1,1,0),Ww=x=>fr(x,0,0,1,-1,0);
  // openings: a pointed arch, a flat Tudor arch, a round one, or a square head
  const shape=(w,s,kind,rise=1,n=12)=>{const c=[];for(let i=0;i<=n;i++){const x=-w+2*w*i/n,t=Math.abs(x)/w;let y=0;if(kind==='point'){const r=w*1.55;y=Math.sqrt(Math.max(0,r*r-(Math.abs(x)+r-w)**2))*rise}else if(kind==='tudor')y=rise*(Math.pow(Math.max(0,1-Math.pow(t,2.5)),.60)*.93+.07*(1-t));else if(kind==='round')y=Math.sqrt(Math.max(0,1-t*t))*rise;c.push([x,s+y])}return[[-w,0],...c,[w,0]]};
  const wall=(F,x0,x1,y1,H_,k=K.ash,d=0,o=1)=>{let x=x0;for(const[c,O]of H_){const a=c+O[0][0],b=c+O[O.length-1][0];qd(F(x,0,d),F(a,0,d),F(a,y1,d),F(x,y1,d),k,o);for(let i=1;i<O.length-2;i++){const p=O[i],q=O[i+1];qd(F(c+p[0],p[1],d),F(c+q[0],q[1],d),F(c+q[0],y1,d),F(c+p[0],y1,d),k,o)}x=b}qd(F(x,0,d),F(x1,0,d),F(x1,y1,d),F(x,y1,d),k,o)};
  const reveal=(F,c,L,k=K.ash)=>{for(let j=0;j<L.length-1;j++){const[A,a,oa=1]=L[j],[B,b,ob=1]=L[j+1];for(let i=0;i<A.length-1;i++)qd(F(c+A[i][0],A[i][1],a),F(c+A[i+1][0],A[i+1][1],a),F(c+B[i+1][0],B[i+1][1],b),F(c+B[i][0],B[i][1],b),i===0||i===A.length-2?k:K.trim,[oa,oa,ob,ob])}};
  const infill=(F,c,O,d,k,y0=0,o=1)=>{for(let i=1;i<O.length-2;i++){const p=O[i],q=O[i+1];if(p[1]<=y0&&q[1]<=y0)continue;qd(F(c+p[0],y0,d),F(c+q[0],y0,d),F(c+q[0],Math.max(y0,q[1]),d),F(c+p[0],Math.max(y0,p[1]),d),k,o,[[p[0],y0],[q[0],y0],[q[0],q[1]],[p[0],p[1]]])}};
  const pic=(F,x0,x1,y0,y1,d,r,o=1)=>qd(F(x0,y0,d),F(x1,y0,d),F(x1,y1,d),F(x0,y1,d),K.art,o,[[r[0]/1024,r[3]/1024],[r[2]/1024,r[3]/1024],[r[2]/1024,r[1]/1024],[r[0]/1024,r[1]/1024]]);
  const boxF=(F,x0,x1,y0,y1,d0,d1,k,o=1)=>{const a=F(x0,y0,d0),b=F(x1,y1,d1);bx(Math.min(a[0],b[0]),Math.max(a[0],b[0]),y0,y1,Math.min(a[2],b[2]),Math.max(a[2],b[2]),k,o)};
  const TOP=7.12,DOORX=[1.35,3.45];

  // north wall: the stair, then pairs of arched doors
  for(let b=0;b<5;b++){const x0=PB0+b*PBW,F=Nw(x0);
    if(b===0){const O=q=>shape(2.1+q,3.55,'tudor',2.15+q*.8,22);wall(F,0,6,TOP,[[3,O(.26)]]);reveal(F,3,[[O(.26),0],[O(.17),.05],[O(.15),.14],[O(.06),.20],[O(.0),.26],[O(0),.75,.8]]);continue}
    const O=(q,s=0)=>shape(.70+q,2.52,'point',1+q*.35,12);wall(F,0,6,TOP,DOORX.map(c=>[c,O(.16)]));
    DOORX.forEach((c,j)=>{reveal(F,c,[[O(.16),0],[O(.10),.04],[O(.08),.12],[O(.02),.17],[O(0),.26,.9],[O(0),.44,.72]]);const lift=b===1||b===2&&j===0,k=lift?K.brass:K.wood,niche=b===4&&j===1;
      if(niche){infill(F,c,O(0),.52,K.ash,0,.7);boxF(F,c-.6,c+.6,.95,1.03,.1,.5,K.trim);lathe(x0+c,-PHH-.3,[[.03,1.03],[.10,1.05],[.05,1.12],[.12,1.25],[.15,1.4],[.10,1.52],[.12,1.55]],16,K.brass);return}
      // tympanum: a little blind tracery over the lintel
      infill(F,c,O(0),.44,K.trim,2.40,.62);for(const e of[-.35,-.12,.12,.35])boxF(F,c+e-.025,c+e+.025,2.42,3.0-Math.abs(e)*.3,.39,.44,K.trim,.8);boxF(F,c-.70,c+.70,2.30,2.42,.31,.45,K.trim,.85);if(lift)pic(F,c-.20,c+.20,2.45,2.56,.375,[768,352,1024,416],1);
      // the door: two leaves of raised panels, the initials on top
      qd(F(c-.70,0,.43),F(c+.70,0,.43),F(c+.70,2.32,.43),F(c-.70,2.32,.43),k,[.55,.55,.8,.8]);for(const e of[-.33,.33])[[.12,.62],[.68,1.18],[1.24,1.74],[1.80,2.22]].forEach(([a,d],r)=>{const w=.25;if(r===3&&lift){pic(F,c+e-w+.03,c+e+w-.03,a,d,.40,[512,0,768,256],.9);return}boxF(F,c+e-w,c+e+w,a,d,.405,.44,k,.62);boxF(F,c+e-w+.07,c+e+w-.07,a+.07,d-.07,.385,.41,k,.95)});boxF(F,c-.012,c+.012,.02,2.3,.395,.43,K.metal,.5);
      if(!lift)lathe(x0+c+.08,-PHH-.36,[[.0,1.0],[.045,1.02],[.05,1.06],[.0,1.10]],12,K.brass)});
    if(b<3)boxF(F,2.36,2.46,1.05,1.42,-.02,0,K.brass)}
  // south wall: shops, and the way out to 5th Street
  for(let b=0;b<5;b++){const x0=PB0+b*PBW,F=Sw(x0);
    if(b===2){const O=q=>shape(2.0+q,3.45,'tudor',2.05+q*.8,22);wall(F,0,6,TOP,[[3,O(.26)]]);reveal(F,3,[[O(.26),0],[O(.17),.05],[O(.15),.14],[O(.06),.20],[O(0),.26],[O(0),.72,.8]]);pic(F,.62,.18,1.15,2.05,-.03,[512,416,768,928],1);boxF(F,.14,.66,1.1,2.1,-.025,.0,K.brass);continue}
    const a=.42,e=5.1,h=2.98,O=[[a,0],[a,h],[e,h],[e,0]];wall(F,0,6,TOP,[[0,O]]);const X=[a,a+1.06,a+1.06+.905,a+1.06+1.81,a+1.06+2.715,e];
    qd(F(a,0,.16),F(X[1],0,.16),F(X[1],h,.16),F(a,h,.16),K.wood,.6);for(let i=1;i<5;i++){qd(F(X[i],.46,.16),F(X[i+1],.46,.16),F(X[i+1],h,.16),F(X[i],h,.16),K.shop,1,[[X[i],.46],[X[i+1],.46],[X[i+1],h],[X[i],h]]);boxF(F,X[i]+(X[i+1]-X[i])/2-.012,X[i]+(X[i+1]-X[i])/2+.012,.5,h,.13,.16,K.wood);for(const y of[1.15,1.72])boxF(F,X[i],X[i+1],y,y+.022,.135,.16,K.wood)}
    qd(F(X[1],0,0),F(e,0,0),F(e,.40,0),F(X[1],.40,0),K.ash);boxF(F,X[1]-.02,e+.05,.40,.48,-.04,.16,K.wood);for(const x of X)boxF(F,x-.055,x+.055,x<X[1]+.01?0:.46,h,-.015,.16,K.wood);boxF(F,a-.055,e+.055,2.32,2.42,-.02,.16,K.wood);boxF(F,a-.07,e+.07,h-.06,h+.05,-.035,.16,K.wood);
    // the shop door: glass over a panel
    qd(F(a+.17,.95,.14),F(X[1]-.17,.95,.14),F(X[1]-.17,2.2,.14),F(a+.17,2.2,.14),K.shop,1,[[0,.95],[.7,.95],[.7,2.2],[0,2.2]]);boxF(F,a+.17,X[1]-.17,.22,.82,.125,.16,K.wood);for(const x of[.40,.64])boxF(F,a+x-.012,a+x+.012,.95,2.2,.12,.15,K.wood);for(const y of[1.36,1.78])boxF(F,a+.17,X[1]-.17,y,y+.022,.12,.15,K.wood);qd(F(a+.1,2.45,.13),F(X[1]-.1,2.45,.13),F(X[1]-.1,h-.1,.13),F(a+.1,h-.1,.13),K.shop,1,[[0,2.45],[.8,2.45],[.8,2.9],[0,2.9]]);lathe(...(q=>[q[0],q[2]])(F(X[1]-.1,0,.07)),[[0,1.02],[.032,1.03],[.038,1.06],[0,1.09]],10,K.brass);
    boxF(F,1.7,2.75,3.64,3.96,-.10,0,K.wood);boxF(F,1.66,2.79,3.96,4.0,-.13,0,K.wood);pic(F,1.73,2.72,3.66,3.94,-.105,[768,416,1024,512],.9)}
  // flat piers and carved brackets where the vaults land
  for(let j=0;j<=5;j++)for(const e of[-1,1]){const x=PB0+j*PBW,z=e*PHH;if(j>0&&j<5)bx(x-.42,x+.42,0,4.3,Math.min(z,z-e*.10),Math.max(z,z-e*.10),K.ash);
    const a0=e<0?0:Math.PI,zz=z-e*.06;lathe(x,zz,[[.06,3.66],[.12,3.70],[.15,3.78],[.13,3.84],[.19,3.96],[.27,4.10],[.36,4.22]],36,K.trim,{a0,a1:a0+Math.PI,f:a=>1+.16*Math.abs(Math.cos(a*6)),o:[.6,.7,.85,.6,.7,.8,.75]});lathe(x,zz,[[.36,4.22],[.40,4.24],[.42,4.29],[.38,4.32],[.40,4.36],[.45,4.40],[.46,4.46],[.42,4.5],[.2,4.52]],28,K.trim,{a0,a1:a0+Math.PI,o:[.6,.9,1,.7,.9,1,1,.8,.6]})}

  // west end: a plain tunnel vault, then the tall window over the brass doors
  {const B=shape(2.6,3.9,'round',2.45,24),D=shape(2.2,3.7,'round',2.05,24),F=Ww(PB0),E=Ww(PHX+.02);wall(F,-3,3,TOP,[[0,shape(2.72,3.9,'round',2.55,24)]]);reveal(F,0,[[shape(2.72,3.9,'round',2.55,24),0],[B,.10],[B,PB0-PHX-.02]]);wall(E,-2.72,2.72,7.4,[[0,D]]);reveal(E,0,[[D,0],[shape(2.14,3.7,'round',1.99,24),.10,.8]]);infill(E,0,shape(2.16,3.7,'round',2.0,24),.12,K.day,2.55);
    for(const e of[-1,1]){const q=fr(3.9,e*2.6,1,0,0,e),O=shape(.42,1.9,'tudor',.42,10);infill(q,0,O,-.004,K.metal,0,.5);reveal(q,0,[[shape(.54,1.92,'tudor',.5,10),-.07],[shape(.44,1.9,'tudor',.42,10),-.05],[O,.0]])}
    // four brass leaves in two pairs. The pair you came through stands open
    const leaf=(P)=>{const w=.98;P(0,w,0,2.5,0,.05,0);const r=5,m=2;for(let i=0;i<m;i++)for(let j=0;j<r;j++)P(.09+i*.41,.09+i*.41+.385,.42+j*.40,.42+j*.40+.375,-.004,.054,1);P(w-.16,w-.11,.9,1.5,-.05,.10,2)};
    for(const[c,open]of[[-2.02,0],[-1.02,0],[.06,1],[1.06,2]])leaf((a,b,y0,y1,d0,d1,t)=>{const k=t===1?K.pane:K.brass;if(!open){const m=c===-2.02?1:0;const l=m?a:.98-b,h=m?b:.98-a;bx(PHX+.02-d1,PHX+.02-d0,y0,y1,c+l,c+h,k)}else{const z=open===1?.09:2.05,s=open===1?1:-1;bx(PHX+a,PHX+b,y0,y1,Math.min(z+s*d0,z+s*d1),Math.max(z+s*d0,z+s*d1),k)}});
    bx(PHX-.10,PHX+.05,0,5.7,-.07,.07,K.bronze);bx(PHX-.10,PHX+.05,2.5,2.62,-2.16,2.16,K.bronze);pic(fr(PHX-.13,0,0,1,1,0),-1.0,1.0,2.66,3.04,0,[512,256,1024,352],1.0);
    pic((x,y,d)=>[4.0+y,.028,x],-1.15,1.15,-.75,.75,0,[768,0,1024,256],1)}
  // east end: a broad arch, a lit recess, three glazed openings and the clock
  {const X=PB0+30,F=Ew(X),D=1.05,A=shape(2.62,3.85,'tudor',2.2,26);wall(F,-3,3,TOP,[[0,shape(2.82,3.85,'tudor',2.36,26)]]);reveal(F,0,[[shape(2.82,3.85,'tudor',2.36,26),0],[shape(2.70,3.85,'tudor',2.27,26),.06],[A,.16],[A,D]],K.trim);const o=shape(.60,1.86,'tudor',.42,12),Q=[-1.62,0,1.62];
    wall(F,-2.64,2.64,3.34,Q.map(c=>[c,shape(.68,1.86,'tudor',.48,12)]),K.ash,D);qd(F(-2.64,3.34,D),F(2.64,3.34,D),F(2.64,6.2,D),F(-2.64,6.2,D),K.niche);for(const c of Q){reveal(F,c,[[shape(.68,1.86,'tudor',.48,12),D],[o,D+.10],[o,D+.2,.8]]);infill(F,c,o,D+.2,K.office,c?.78:.0);if(c){boxF(F,c-.62,c+.62,.70,.80,D-.03,D+.2,K.trim);qd(F(c-.62,0,D+.03),F(c+.62,0,D+.03),F(c+.62,.72,D+.03),F(c-.62,.72,D+.03),K.ash)}else{boxF(F,-.60,.60,0,.75,D+.12,D+.2,K.wood);for(const e of[-.56,.56,0])boxF(F,e-.05,e+.05,0,2.0,D+.12,D+.2,K.wood)}
      for(const e of[-.60,.60])boxF(F,c+e-.03,c+e+.03,c?.8:0,1.95,D+.14,D+.2,K.wood)}
    boxF(F,-2.64,2.64,3.30,3.36,D-.14,D,K.trim);qd(F(-2.64,3.36,D-.08),F(2.64,3.36,D-.08),F(2.64,3.66,D-.08),F(-2.64,3.66,D-.08),K.frieze);boxF(F,-2.64,2.64,3.66,3.74,D-.20,D,K.trim);boxF(F,-2.64,2.64,3.74,3.80,D-.26,D,K.trim);
    // the clock: carved bronze surround, the year on top, hands on real Tulsa time
    boxF(F,-.62,.62,4.02,4.12,D-.30,D,K.bronze);boxF(F,-.52,.52,4.12,5.30,D-.10,D,K.bronze);const O2=shape(.52,5.18,'tudor',.2,10);infill(F,0,O2,D-.10,K.bronze,5.1);pic(F,-.24,.24,5.14,5.27,D-.115,[512,352,768,416],1.2);const c=F(0,4.68,D-.13);pic(F,-.44,.44,4.24,5.12,D-.13,[0,0,512,512],1.8);
    {const g=[];for(let i=0;i<28;i++){const a=i/28*6.283;g.push([Math.sin(a)*.485,4.68+Math.cos(a)*.485])}g.forEach(([x,y])=>lathe(...(q=>[q[0],q[2]])(F(x,0,D-.12)),[[0,y-.045],[.045,y-.02],[.05,y],[.045,y+.02],[0,y+.045]],8,K.brass))}
    phHands=[[.24,.030],[.37,.020]].map(([l,w],i)=>{const g=new THREE.PlaneGeometry(w,l).translate(0,l*.42,0),m=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(.025,.016,.008,1.);}'}));m.position.set(c[0]-.01-i*.006,c[1],c[2]);m.rotation.y=-Math.PI/2;m.rotation.order='YXZ';return m})}

  // the stair, behind its arch
  {const x0=5.7,x1=12.9,zb=-6.7,w=fr(0,zb,1,0,0,-1);qd([x0,0,zb],[x1,0,zb],[x1,6,zb],[x0,6,zb],K.ash,[.8,.7,.7,.9]);qd([x0,0,-3.7],[x0,0,zb],[x0,6,zb],[x0,6,-3.7],K.ash,.8);qd([x1,0,-3.7],[x1,0,zb],[x1,6,zb],[x1,6,-3.7],K.ash,.45);qd([x0,5.9,-3.7],[x1,5.9,-3.7],[x1,5.9,zb],[x0,5.9,zb],K.plaster,.8);qd([10.6,0,-3.75],[x1,0,-3.75],[x1,6,-3.75],[10.6,6,-3.75],K.ash,.5);qd([x0,0,-3.75],[6.3,0,-3.75],[6.3,6,-3.75],[x0,6,-3.75],K.ash,.7);boxF(w,x0,x1,5.6,5.9,-.12,0,K.trim);
    const n=17,r=.165,t=.29,xs=7.55,zi=-4.95;for(let i=0;i<n;i++){const x=xs+i*t,y=i*r;qd([x,y,zi],[x,y,zb],[x,y+r,zb],[x,y+r,zi],K.steps,[.7,.7,1,1]);qd([x-.03,y+r,zi],[x+t,y+r,zi],[x+t,y+r,zb],[x-.03,y+r,zb],K.steps,[1,.75,.75,1]);qd([x,0,zi],[x+t,0,zi],[x+t,y+r,zi],[x,y+r,zi],K.ash,.8);const b=[[.05,0],[.07,.03],[.04,.08],[.065,.22],[.05,.36],[.032,.48],[.055,.56],[.06,.60]].map(([a,h])=>[a,y+r+h]);for(const q of[.07,.215])lathe(x+q,zi-.12,b.map(([a,h])=>[a,h+(q/t-.5)*r]),8,K.trim)}
    const sl=(y,h,a,b,k)=>{const Y=x=>(x-xs)/t*r+r+y,X=[xs-.05,xs+n*t],p=(x,e,z)=>[x,Y(x)+e,z];qd(p(X[0],h,a),p(X[1],h,a),p(X[1],h,b),p(X[0],h,b),k);qd(p(X[0],0,b),p(X[1],0,b),p(X[1],h,b),p(X[0],h,b),k);qd(p(X[0],0,a),p(X[1],0,a),p(X[1],h,a),p(X[0],h,a),k)};sl(.60,.13,zi-.24,zi+.0,K.trim);sl(-.04,.08,zi-.22,zi-.02,K.trim);{const Y=x=>(x-xs)/t*r+1.0;for(let i=0;i<12;i++){const a=xs+i*.41,b=a+.41;qd([a,Y(a),zb+.09],[b,Y(b),zb+.09],[b,Y(b)+.05,zb+.09],[a,Y(a)+.05,zb+.09],K.brass);qd([a,Y(a)+.05,zb+.05],[b,Y(b)+.05,zb+.05],[b,Y(b)+.05,zb+.10],[a,Y(a)+.05,zb+.10],K.brass)}}
    bx(xs-.36,xs-.04,0,.16,zi-.28,zi+.04,K.trim);bx(xs-.32,xs-.08,.16,1.02,zi-.24,zi,K.trim);bx(xs-.36,xs-.04,1.02,1.12,zi-.28,zi+.04,K.trim);lathe(xs-.2,zi-.12,[[.14,1.12],[.17,1.17],[.10,1.22],[0,1.25]],4,K.trim,{a0:.785,a1:7.069,facet:true})}
  // the hall to 5th Street: ribbed cross vaults, a lantern, more brass doors
  {const xc=PBC[2],w=2.0,z0=3.71,z1=14.4,ys=3.7,yr=1.85;for(const e of[-1,1]){qd([xc+e*w,0,z0],[xc+e*w,0,z1],[xc+e*w,ys+yr,z1],[xc+e*w,ys+yr,z0],K.ash);for(const z of[5.2,11.6])boxF(fr(xc+e*w,z,0,1,e,0),-.16,.16,3.3,3.72,-.015,0,K.bronze)}
    const m=14,bz=(z1-z0)/2;for(let b=0;b<2;b++){const zm=z0+bz*(b+.5),Y=(i,j)=>{const a=i/m*2-1,c=j/m*2-1;return ys+yr*Math.max(Math.sqrt(Math.max(0,1-a*a)),Math.sqrt(Math.max(0,1-c*c)))},P=(i,j)=>[xc+(i/m*2-1)*w,Y(i,j),zm+(j/m*2-1)*bz/2];for(let i=0;i<m;i++)for(let j=0;j<m;j++)qd(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),K.trim,.8);
      const rib=(f)=>{let q=null;for(let i=0;i<=20;i++){const[a,c]=f(i/20*2-1),y=ys+yr*Math.max(Math.sqrt(Math.max(0,1-a*a)),Math.sqrt(Math.max(0,1-c*c)))-.07,p=[xc+a*w,y,zm+c*bz/2];if(q){const dx=p[0]-q[0],dz=p[2]-q[2],l=Math.hypot(dx,dz)||1,ox=-dz/l*.07,oz=dx/l*.07,s=(p,e,h)=>[p[0]+ox*e,p[1]+h,p[2]+oz*e];qd(s(q,-1,.08),s(p,-1,.08),s(p,-.5,-.02),s(q,-.5,-.02),K.trim,.8);qd(s(q,-.5,-.02),s(p,-.5,-.02),s(p,.5,-.02),s(q,.5,-.02),K.trim);qd(s(q,.5,-.02),s(p,.5,-.02),s(p,1,.08),s(q,1,.08),K.trim,.8)}q=p}};rib(t=>[t,t]);rib(t=>[t,-t]);rib(t=>[t,0]);rib(t=>[0,t])}
    const E=fr(xc,z1,1,0,0,1),D=shape(1.7,3.7,'tudor',1.55,20);wall(E,-w,w,5.6,[[0,D]]);reveal(E,0,[[D,0],[shape(1.64,3.7,'tudor',1.5,20),.1,.8]]);infill(E,0,shape(1.66,3.7,'tudor',1.52,20),.12,K.day,2.55);boxF(E,-1.66,1.66,2.5,2.62,.04,.16,K.bronze);for(let i=0;i<4;i++){const a=-1.64+i*.82;boxF(E,a+.01,a+.81,0,2.5,.06,.12,K.brass);for(let c=0;c<2;c++)for(let j=0;j<5;j++)boxF(E,a+.09+c*.33,a+.09+c*.33+.30,.42+j*.4,.79+j*.4,.05,.13,K.pane)}}

  // furniture: the round red settees, planters, bins
  for(const[x,z]of PSOFA){const f=a=>1-.13*Math.pow(Math.abs(Math.cos(a*1.5+.5)),14),g=a=>1-.10*Math.pow(Math.abs(Math.cos(a*6)),5);lathe(x,z,[[.86,.03],[.90,.05],[.905,.33],[.90,.36]],64,K.velvet,{f,o:[.25,.35,.9,.9]});lathe(x,z,[[.885,.36],[.93,.385],[.945,.43],[.92,.475],[.84,.495],[.52,.50],[.40,.49]],64,K.velvet,{f,o:[.45,.8,1,1,1,.8,.55]});lathe(x,z,[[.60,.47],[.555,.56],[.44,.66],[.34,.78],[.285,.90],[.25,1.0],[.19,1.075],[.10,1.115],[0,1.125]],60,K.velvet,{f:g,o:[.45,.75,.9,.95,1,1,1,1,1]})}
  for(const[x,z]of PPOT){for(const[a,b,y0,y1]of[[.15,.215,0,.78]]){const c=(r,y)=>[[x-r,y,z-r],[x+r,y,z-r],[x+r,y,z+r],[x-r,y,z+r]],p=c(a,y0),q=c(b,y1);for(let i=0;i<4;i++){const j=(i+1)%4;qd(p[i],p[j],q[j],q[i],K.metal)}qd(...c(b-.02,.74),K.metal,.5)}for(let i=0;i<13;i++){const a=i*2.4,l=.42+(i*37%10)*.038,r=.03+(i%4)*.025,t=.05+(i%3)*.05,w=.030,dx=Math.cos(a),dz=Math.sin(a),n=6;let q=null;for(let j=0;j<=n;j++){const s=j/n,k=w*Math.sin(Math.min(1,s*1.25+.42)*2.2)*(1-Math.pow(s,6)),X=x+dx*(r+t*s*s*1.6),Z=z+dz*(r+t*s*s*1.6),Y=.72+l*s,p=[[X-dz*k,Y,Z+dx*k],[X+dz*k,Y,Z-dx*k]];if(q)qd(q[0],q[1],p[1],p[0],K.leaf,[.6+.4*s,.6+.4*s,1,1],[[-1,s],[1,s],[1,s+1/n],[-1,s+1/n]]);q=p}}}
  for(const[x,z]of PBIN){lathe(x,z,[[.19,0],[.19,.03],[.175,.04],[.175,.80],[.19,.81],[.19,.88],[.15,.90],[.13,.84]],24,K.metal)}

  // what you see of Boston Avenue through the open door, from inside only
  const hallG=G;G=make();qd([PHX-1.3,0,-3],[PHX-1.3,0,3],[PHX-1.3,2.7,3],[PHX-1.3,2.7,-3],K.out);qd([PHX-1.3,0,-3],[PHX-1.3,0,3],[PHX,0,3],[PHX,0,-3],K.metal);const street=G;G=hallG;
  // ---- one chandelier, hung from the boss of each bay. y=0 is the ceiling
  const hall=G;G=make();{const c=(R_,n,k,o)=>lathe(0,0,R_,n,k,o),hex={facet:true,rep:6,a0:.5236,a1:6.8068};
    c([[.30,.05],[.31,-.02],[.24,-.05],[.20,-.10],[.12,-.13],[.03,-.16]],24,K.trim,{f:a=>1+.12*Math.cos(a*12)});for(let i=0;i<7;i++)c([[.0,-.15-i*.075],[.022,-.17-i*.075],[.022,-.20-i*.075],[0,-.225-i*.075]],6,K.bronze);
    c([[.06,-.66],[.14,-.68],[.15,-.72],[.135,-.80],[.15,-.82],[.10,-.84]],18,K.bronze,{f:a=>1+.06*Math.cos(a*9)});for(let i=0;i<6;i++){const a=.5236+i*1.0472;for(let j=0;j<9;j++){const s=j/8,r=.12+.085*s,x=Math.cos(a)*r,z=Math.sin(a)*r,y=-.83-s*.42;lathe(x,z,[[0,y+.028],[.013,y+.014],[.013,y-.014],[0,y-.028]],5,K.bronze)}}
    // lantern, lattice, lit body
    c([[.02,-1.02],[.215,-1.17],[.225,-1.24]],6,K.bronze,hex);c([[.222,-1.64],[.222,-1.24]],6,K.goth,hex);c([[.24,-1.70],[.24,-1.64],[.222,-1.63]],6,K.bronze,hex);for(let i=0;i<6;i++){const a=.5236+i*1.0472,x=Math.cos(a),z=Math.sin(a);for(const[r,y0,y1,w]of[[.235,-1.68,-1.12,.016],[.335,-1.98,-1.58,.017]])lathe(x*r,z*r,[[w,y0],[w,y1-.10],[w*1.5,y1-.09],[.0,y1]],6,K.bronze)}
    c([[.32,-1.94],[.29,-1.72]],6,K.lat,hex);c([[.335,-1.98],[.335,-1.94],[.29,-1.93]],6,K.bronze,hex);c([[.295,-1.72],[.30,-1.69],[.23,-1.68]],6,K.bronze,hex);c([[.318,-2.36],[.318,-1.98]],6,K.amber,hex);for(let i=0;i<6;i++){const a=.5236+i*1.0472;lathe(Math.cos(a)*.322,Math.sin(a)*.322,[[.014,-2.38],[.014,-1.97]],6,K.brass)}
    // the drum: lit glass, a battlemented rim, a band of openwork, a bowl of tracery below
    c([[.33,-2.37],[.54,-2.39]],36,K.bronze);c([[.505,-2.66],[.505,-2.40]],36,K.amber,{rep:18});c([[.535,-2.42],[.535,-2.38],[.51,-2.37]],36,K.bronze);for(let i=0;i<24;i++){const a=i/24*6.283;lathe(Math.cos(a)*.535,Math.sin(a)*.535,[[.010,-2.62],[.010,-2.36],[.017,-2.35],[0,-2.31]],5,K.bronze)}
    c([[.555,-2.76],[.548,-2.54]],72,K.fili,{rep:22});c([[.560,-2.775],[.562,-2.75],[.545,-2.745]],48,K.bronze);c([[.330,-3.03],[.41,-2.96],[.485,-2.87],[.530,-2.77]],48,K.bowl,{rep:6,vv:[0,.36,.70,1]});for(let i=0;i<6;i++){const a=i*1.0472;lathe(Math.cos(a)*.545,Math.sin(a)*.545,[[0,-2.88],[.014,-2.85],[.018,-2.80],[.012,-2.76]],6,K.brass)}
    c([[.300,-3.10],[.312,-2.93]],6,K.lat,hex);c([[.36,-3.15],[.375,-3.12],[.33,-3.09],[.30,-3.09]],6,K.bronze,hex);c([[.24,-3.16],[.36,-3.15]],6,K.bronze,hex);c([[.10,-3.25],[.17,-3.235],[.205,-3.19],[.21,-3.12]],24,K.opal);
    c([[.10,-3.25],[.12,-3.27],[.07,-3.31],[.10,-3.35],[.085,-3.39],[.04,-3.41],[.055,-3.45],[.035,-3.49],[.03,-3.52],[0,-3.56]],14,K.bronze,{f:a=>1+.12*Math.cos(a*7)})}
  const lampG=G;G=make();{const hex={facet:true,rep:6};lathe(0,0,[[.0,-.0],[.05,-.02],[.03,-.06]],10,K.bronze);for(let i=0;i<9;i++)lathe(0,0,[[0,-.05-i*.075],[.018,-.07-i*.075],[.018,-.1-i*.075],[0,-.125-i*.075]],6,K.bronze);lathe(0,0,[[.02,-.72],[.13,-.84],[.145,-.90]],6,K.bronze,hex);lathe(0,0,[[.14,-1.42],[.14,-.90]],6,K.goth,hex);lathe(0,0,[[.12,-1.50],[.155,-1.45],[.155,-1.41],[.14,-1.40]],6,K.bronze,hex);lathe(0,0,[[0,-1.62],[.05,-1.56],[.12,-1.50]],6,K.bronze,hex)}
  const lamp2=G;

  // ---- put it all in the scene, and once more upside down for the floor to reflect
  const geo=g=>{const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.BufferAttribute(new Float32Array(g.p),3));b.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(g.n),3));b.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.u),2));b.setAttribute('aK',new THREE.BufferAttribute(new Float32Array(g.k),1));b.setAttribute('aO',new THREE.BufferAttribute(new Float32Array(g.o),1));b.setIndex(new THREE.BufferAttribute(new Uint32Array(g.i),1));return b};
  const mt=(vs,fs,mir,o={})=>new THREE.ShaderMaterial({uniforms:{...UP,uMir:{value:mir}},vertexShader:vs,fragmentShader:fs,side:THREE.DoubleSide,...o});
  const qg=(T,A,B)=>{const p=[],ix=[];for(let i=0;i<=T;i++){const t=i/T*Math.PI/2,c=Math.cos(t),s=Math.sin(t),m=3/Math.max(c,s);for(let j=0;j<=A+B;j++){let r;if(j<=A){const a=j/A*Math.PI/2;r=3-2.78*Math.cos(a)}else r=lerp(3,m,(j-A)/B);if(j===0)r=.2;p.push(c*r,0,s*r)}}const w=A+B+1;for(let i=0;i<T;i++)for(let j=0;j<A+B;j++){const a=i*w+j;ix.push(a,a+w,a+w+1,a,a+w+1,a+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));g.setIndex(ix);return g};
  philG=new THREE.Group();philG.position.set(PH0[0],0,-PH0[1]);philG.rotation.y=Math.atan2(PHU[1],PHU[0]);philG.visible=false;const up=new THREE.Group(),dn=new THREE.Group();dn.scale.y=-1;philG.add(dn,up);
  const hallB=geo(hall),streetB=geo(street),lampB=geo(lampG),lamp2B=geo(lamp2),M=new THREE.Matrix4();
  for(const[grp,mir]of[[dn,1],[up,0]]){const m=mt(PVS,PFS,mir),add=(o)=>{o.frustumCulled=false;grp.add(o);return o};add(new THREE.Mesh(hallB,m));phil.street.push(add(new THREE.Mesh(streetB,m)));const L=add(new THREE.InstancedMesh(lampB,m,5));PBC.forEach((x,i)=>L.setMatrixAt(i,M.makeTranslation(x,7.02,0)));const l2=add(new THREE.InstancedMesh(lamp2B,m,2));l2.setMatrixAt(0,M.makeTranslation(PBC[2],5.5,8.95));l2.setMatrixAt(1,M.makeTranslation(9.6,5.9,-5.1));
    const v=add(new THREE.InstancedMesh(mir?qg(24,12,4):qg(touch?50:80,touch?26:40,touch?12:20),mt(PVVS,PVFS,mir),20));let i=0;for(let b=0;b<5;b++)for(const sx of[1,-1])for(const sz of[1,-1]){M.set(sx,0,0,PB0+b*6+(sx<0?6:0),0,1,0,0,0,0,sz,-sz*PHH,0,0,0,1);v.setMatrixAt(i++,M)}}
  const fl=[];const F2=(a,b,c,d)=>fl.push(a,PHZ,c,b,PHZ,c,b,PHZ,d,a,PHZ,c,b,PHZ,d,a,PHZ,d);F2(PHX-.1,36.8,-3.0,3.0);F2(5.7,12.9,-6.7,-3.0);F2(11.4,35.4,-3.6,-3.0);F2(5.4,35.4,3.0,3.2);F2(18.38,22.42,3.0,14.6);
  const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(fl),3));const f=new THREE.Mesh(fg,mt('varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',PFLOOR,0,{transparent:true}));f.frustumCulled=false;up.add(f);phHands.forEach(h=>up.add(h));scene.add(philG)}
// every frame: is it near, is anyone in it, and what time is it
function philStep(dt){const p=camera.position,[u,v]=phL(p.x,-p.z),d=Math.hypot(Math.max(0,-u,u-43),Math.max(0,Math.abs(v)-15),p.y*.6);phil.near=d;phil.inside=mode==='street'&&eye.in==='phil';
  philG.visible=phil.inside||d<34&&u<3&&Math.abs(v)<24;philDoor.visible=!philG.visible;for(const m of phil.street)m.visible=phil.inside;if(!philG.visible)return;UP.uCam.value.set(u,p.y,-v);const h=hour%24;phHands[0].rotation.z=-h/12*6.28319;phHands[1].rotation.z=-(h%1)*6.28319}
