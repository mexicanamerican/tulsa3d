// ---------- shared looks: sky, haze, street glow ----------
const {Vector3:V3,Color}=THREE, $=id=>document.getElementById(id), clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, ease=t=>{t=clamp(t,0,1);return t*t*t*(t*(t*6-15)+10)};
const touch=matchMedia('(pointer:coarse)').matches;
let seed=74103;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
// people and cars roll fresh dice on every visit; the city itself stays put. Tests get the same people each time
const luck=()=>window.__test===1?rnd():Math.random();
const LMS=3400;                       // metres covered by the street-glow map
const HR=2560,HRN=2048;                 // the slice of city that glass can reflect: metres, texels
const U={uGd:{value:null},uLc:{value:0},uLs:{value:0},uT:{value:0},uN:{value:0},uLit:{value:0},uSun:{value:new V3(0,1,0)},uSunC:{value:new Color()},uZen:{value:new Color()},uHor:{value:new Color()},uGlow:{value:new Color()},uFog:{value:.00016},uLM:{value:null},uPx:{value:1},uDay:{value:1},
 uHT:{value:null},uHC:{value:null},uAO:{value:null},uTX:{value:null},uRC:{value:null},uSky:{value:null},uRQ:{value:1},uIn:{value:0},uSt:{value:0},uFr:{value:1e4},uWet:{value:0},uPw:{value:1},uRain:{value:0},uWind:{value:new THREE.Vector2()},uWd:{value:new THREE.Vector2()},uFlA:{value:new Color(0)},uAnti:{value:new Color()},uStC:{value:new Color(0)},uSet:{value:0},uRed:{value:0},uPk:{value:new THREE.Vector4()},uPh:{value:new THREE.Vector4()},uPc:{value:new V3()},uBo:{value:[0,1,2].map(()=>new THREE.Vector4(0,0,0,0))},uHL:{value:0},uCl:{value:0},uTwr:{value:1},uSnG:{value:0}};
const COMMON=`
uniform float uT,uN,uLit,uFog,uDay,uRQ,uIn,uSt,uFr,uWet,uPw,uRain,uSet,uRed,uHL,uCl,uTwr,uSnG;uniform vec2 uWind,uWd;uniform vec4 uBo[3],uPk,uPh;uniform vec3 uPc;uniform vec3 uSun,uSunC,uZen,uHor,uGlow,uFlA,uAnti,uStC;uniform sampler2D uLM,uSky,uHT,uHC,uAO;uniform sampler2D uRC;uniform mediump sampler2DArray uTX;varying vec3 vW;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
// which city blocks still have power: blocks drop one at a time
float pw(vec2 p){if(uPw>.995)return 1.;vec2 g=floor(vec2(p.x*.9191-p.y*.3940,p.x*.3940+p.y*.9191)/118.);return step(h1(g+3.7),uPw)+.012;}
float pwS(float k){if(uPw>.995)return 1.;return step(h1(vec2(k*1.7,k*.31+2.)),uPw);}
// a July sunset, matched to photos from Tulsa: red at the ground, gold over it, then peach, mauve and slate blue
vec3 dusk(float y){vec3 a=mix(mix(vec3(.78,.25,.055),vec3(.70,.085,.035),uRed),mix(vec3(.98,.40,.085),vec3(.86,.25,.045),uRed),smoothstep(0.,.05,y));a=mix(a,mix(vec3(.72,.34,.20),vec3(.60,.19,.145),uRed),smoothstep(.04,.125,y));a=mix(a,mix(vec3(.34,.29,.35),vec3(.27,.135,.235),uRed),smoothstep(.10,.24,y));return mix(a,uZen*mix(1.25,1.0,uRed)+vec3(.012,.0,.02)*uRed,smoothstep(.19,.46,y));}
vec3 skyc(vec3 d){float y=max(d.y,0.);float az=dot(normalize(d.xz+1e-5),normalize(uSun.xz+1e-5))*.5+.5;vec3 c=mix(mix(uAnti,uHor,smoothstep(.12,.92,az)),uZen,1.-exp(-y*3.4));float s=max(dot(d,uSun),0.);
 if(uSet>.002)c=mix(c,dusk(y)*(1.-.45*uRed*uN),uSet*(.10+.90*smoothstep(.30,1.,az)));
 c+=uSunC*(pow(s,5.)*.10+pow(s,40.)*.22)*(1.-uN);c+=uGlow*exp(-y*11.)*(.25+.75*uPw);
 if(uSt>.002)c=mix(c,uStC*(.72+.5*exp(-y*4.)),uSt)+uFlA*(.35+.65*exp(-y*3.))*uSt;return c;}
vec3 haze(vec3 c){vec3 v=vW-cameraPosition;float d=length(v);v/=d;float f=1.-exp(-pow(d*uFog,1.35));c=mix(c,skyc(vec3(v.x,max(v.y,.015),v.z)),f);
 if(uPh.w>0.&&vW.y>.4&&vW.y<uPh.z+9.){vec2 q=vW.xz-uPk.xy;q=uPh.xy-abs(vec2(q.x*uPk.z-q.y*uPk.w,-q.y*uPk.z-q.x*uPk.w));float e=min(q.x,q.y);if(e>0.)c=mix(c,uPc,min(.6,uPh.w*.34))+uPc*uPh.w*(.10+.30*exp(-e*.35))*(.35+.65*max(uDay,.25));}   // the building you just touched
 return c;}
vec3 streetL(vec2 p,float l){vec2 u=p/${LMS}.+.5;vec2 e=smoothstep(vec2(0.),vec2(.04),u)*smoothstep(vec2(0.),vec2(.04),1.-u);return pow(textureLod(uLM,u,l).rgb,vec3(1.5))*e.x*e.y*uN*1.9*pw(p);}
vec3 street(vec2 p){vec2 u=p/${LMS}.+.5;vec2 e=smoothstep(vec2(0.),vec2(.04),u)*smoothstep(vec2(0.),vec2(.04),1.-u);return pow(texture2D(uLM,u).rgb,vec3(1.5))*e.x*e.y*uN*1.9*pw(p);}
vec3 skyR(vec3 d){return textureLod(uSky,vec2(atan(d.z,d.x)*.1591549+.5,sqrt(clamp(d.y,0.,1.))),0.).rgb;}      // painted sky with clouds, looked up
float hAt(vec2 p,float l){return textureLod(uHT,p/${HR}.+.5,l).a*255.;}
float gAO(vec2 p){vec2 u=p/${HR}.+.5;vec2 e=step(vec2(0.),u)*step(u,vec2(1.));return mix(1.,texture2D(uAO,u).r,e.x*e.y);}
float RB=0.;   // 1 for brushed surfaces, which blur what they mirror
// what a mirror at o looking along d would see: walk the ray over the height map of the real city
vec3 cityR(vec3 o,vec3 d){
 float hz=length(d.xz);vec3 sk=skyR(vec3(d.x,abs(d.y),d.z));if(uRQ<.5||hz<.06)return d.y<0.?mix(vec3(.05)*uDay,sk,.35):sk;
 float t=0.,pt=0.;bool hit=false;vec4 q=vec4(0.);vec3 P=o;
 for(int i=0;i<44;i++){P=o+d*t;if(P.y>207.||t>1100.)return sk;if(P.y<=0.)break;vec2 u=P.xz/${HR}.+.5;float c=textureLod(uHC,u,0.).r*255.;pt=t;
  if(P.y>c){t+=9./hz;continue;}
  q=textureLod(uHT,u,0.);if(P.y<q.a*255.&&t*hz>5.){hit=true;break;}t+=max(1.3,t*.035)/hz;}
 vec3 amb=uHor*.42+uZen*.42+uFlA*1.6;
 if(!hit){if(P.y>1.)return mix(sk,uHor,.5);t=-o.y/d.y;P=o+d*t;float r=vn(P.xz*.06);vec3 g=vec3(.10,.10,.105)*(.8+.5*r);
  return mix(g*(amb+uSunC*max(uSun.y,0.)*.30*uDay)+g*streetL(P.xz,1.)*2.2,skyc(vec3(d.x,.02,d.z)),1.-exp(-t*uFog*1.1));}
 float tp=q.a*255.;vec3 B=P-d*max(1.3,t*.035)/hz;bool rf=B.y>tp-.4&&d.y<0.;
 vec2 u=P.xz/${HR}.+.5;float e=2.5/${HR}.;vec2 gr=vec2(textureLod(uHT,u+vec2(e,0),1.).a-textureLod(uHT,u-vec2(e,0),1.).a,textureLod(uHT,u+vec2(0,e),1.).a-textureLod(uHT,u-vec2(0,e),1.).a);
 vec2 n=length(gr)>.004?-normalize(gr):-normalize(d.xz);vec3 al=q.rgb*q.rgb*1.05;vec3 c;
 if(rf){c=vec3(.26)*(amb+uSunC*max(uSun.y,0.)*.30);}
 else{float a=dot(P.xz,vec2(n.y,-n.x));vec2 w=vec2(a/3.1,P.y/3.8),f=fract(w);float lod=smoothstep(140.,520.,t);float m=mix(smoothstep(.12,.38,f.x)*smoothstep(.88,.62,f.x)*smoothstep(.14,.40,f.y)*smoothstep(.94,.68,f.y),.27,max(lod,RB))*step(P.y,tp-2.);
  float sun=max(dot(n,uSun.xz),0.);c=al*(amb*.8+uSunC*sun*.32);float on=mix(step(h1(floor(w)+tp),.36*uLit),.36*uLit,max(lod,.5))*pw(P.xz);
  c=mix(c,mix(sk*.28+.01,vec3(1.,.76,.48)*1.05,on),m);c+=al*streetL(P.xz+n*3.,2.)*exp(-P.y/8.)*.9+al*uN*.018;}
 return mix(c,skyc(vec3(d.x,.03,d.z)),1.-exp(-pow(t*uFog,1.35)));}
`;
// "angel hair" stainless: it never mirrors, it only carries the light around a curve. o: how much sky it can see
const SATIN=`vec3 satin(vec3 n,vec3 V,float o){vec3 R=reflect(-V,n);vec2 a=normalize(R.xz+1e-5);float y=clamp(R.y,-1.,1.),e=clamp(y*.55+.30,.10,.9);vec3 s=vec3(0.);for(int i=-1;i<2;i++){float t=float(i)*.62,c=cos(t),d=sin(t);vec2 q=vec2(a.x*c-a.y*d,a.x*d+a.y*c);s+=skyR(normalize(vec3(q.x,e*1.2,q.y)));}s/=3.;
 vec3 g=vec3(.185,.18,.17)*(uHor*.40+uZen*.42+uSunC*max(uSun.y,0.)*.42*uDay);vec3 c=mix(g,s*o,smoothstep(-.75,.22,y));c=mix(vec3(dot(c,vec3(.34,.5,.16))),c,.42);
 vec2 z=normalize(uSun.xz+1e-5);float k=max(dot(a,z),0.);return c+uSunC*(pow(k,4.)*.055+pow(k,22.)*.17)*(1.-.55*abs(y-.25))*uDay*(1.-uSt)*o;}
// the colour the glass wall is lit tonight; the real lamps drift through a thousand of them
vec3 tone(float d){return mix(vec3(.30,.16,1.),.5+.5*cos(6.2832*(uT/96.+d+vec3(.80,.40,-.04))),.58);}`;
// Lambert material with our colour, glow and haze spliced in. Shadows come free from three.js.
function mat({vd='',vm='',vp='',fd='',color='',emis='',post='',...p}){
  const m=new THREE.MeshLambertMaterial(p);
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=GLAND+'varying vec3 vW;varying vec3 vN;'+vd+'\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vec4 wp=vec4(transformed,1.);vec3 wn=objectNormal;
      #ifdef USE_INSTANCING
      wp=instanceMatrix*wp;wn=mat3(instanceMatrix)*wn;
      #endif
      vW=(modelMatrix*wp).xyz;vN=normalize(wn);${vm}
      wp=onLand(modelMatrix*wp);mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;${vp}/*placed*/`).replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
      #ifdef USE_SHADOWMAP
      worldPosition.y+=land(worldPosition.xz)-uLs;
      #endif`);
    s.fragmentShader=COMMON+'varying vec3 vN;'+fd+'\n'+s.fragmentShader
      .replace('#include <map_fragment>',`vec3 N=normalize(vN),V=normalize(cameraPosition-vW);float camD=length(cameraPosition-vW);vec3 glow=vec3(0.),NN=N;float AOv=1.,SHD=1.,SPC=0.;vec3 SPN=N;${color}
 if(uSnG>.01){float sq=smoothstep(.5,.92,N.y)*uSnG*smoothstep(.12,.62,vn(vW.xz*.21)*.6+vn(vW.xz*1.3)*.4+.12);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.78,.84),sq);}`)
      .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(NN,0.)).xyz);')
      .replace('#include <aomap_fragment>',`reflectedLight.indirectDiffuse*=AOv;reflectedLight.directDiffuse*=SHD;
      #if NUM_DIR_LIGHTS>0
      if(SPC>0.){vec3 HH=normalize(V+uSun);float nh=max(dot(SPN,HH),0.);totalEmissiveRadiance+=directLight.color*SPC*uDay*(pow(nh,1800.)*160.+pow(nh,90.)*.55)*step(0.,dot(N,uSun));}
      #endif`)
      .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=glow;${emis}`)
      .replace('#include <opaque_fragment>',`${post} outgoingLight=haze(outgoingLight);
      #include <opaque_fragment>`)
      .replace('#include <fog_fragment>','').replace('#include <tonemapping_fragment>','');
  };
  m.customProgramCacheKey=()=>vd+vm+vp+color+emis+post;return m;
}
// ---------- facades: one shader draws every wall downtown, each building from its own recipe (see recipes.js) ----------
const FACADE={vd:'attribute vec4 aF;attribute vec4 aC;attribute vec2 aG;varying vec4 vF;varying vec4 vC;varying vec2 vG;',vm:'vF=aF;vC=aC;vG=aG;',fd:SATIN+`varying vec4 vF;varying vec4 vC;varying vec2 vG;
float bx(float f,float lo,float hi,float w){return clamp((f-lo)/w+.5,0.,1.)*clamp((hi-f)/w+.5,0.,1.);}
vec3 TX(float l,vec2 u){return texture(uTX,vec3(u,l)).rgb/.4;}
// a room behind the glass: p is where the eye enters, dv the direction inward
vec3 room(vec2 p,vec3 dv,float rw,float fh,float on,vec3 lc,float id,vec3 amb,float dep){
 float tx=(dv.x>0.?rw-p.x:p.x)/max(abs(dv.x),1e-3),ty=(dv.y>0.?fh-p.y:p.y)/max(abs(dv.y),1e-3),tz=dep/max(dv.z,1e-3),t=min(tx,min(ty,tz));vec3 q=vec3(p,0.)+dv*t;vec3 c,e=vec3(0.);float r=h1(vec2(id,3.7));
 vec3 wc=mix(vec3(.62,.58,.50),mix(vec3(.44,.47,.50),vec3(.55,.42,.32),step(.8,r)),step(.5,r));
 if(t==ty){if(dv.y>0.){c=vec3(.66);vec2 g=abs(fract(vec2(q.x/1.9,(q.z-.5)/2.1))-.5);float pn=step(g.x,.34)*step(g.y,.15);e=pn*on*lc*2.6;c*=1.-.5*pn*(1.-on);}else c=vec3(.13,.12,.115)*(.7+.6*r);}
 else if(t==tz){c=wc;float a=fract(q.x/3.3+r);c=mix(c,vec3(.16,.10,.06),step(.36,a)*step(a,.62)*step(q.y,2.15)*step(.5,r));c=mix(c,vec3(h1(vec2(id,1.)),h1(vec2(id,2.)),h1(vec2(id,4.)))*.5,step(.70,a)*step(a,.92)*step(1.25,q.y)*step(q.y,2.05));}
 else c=wc*.82;
 float td=2.1/max(dv.z,1e-3);if(td<t){vec2 f=p+dv.xy*td;float k=h1(vec2(floor(f.x/1.35),id));if(f.y<.76&&k>.25){c=vec3(.10,.075,.05)*(.6+k);e=vec3(0.);q=vec3(f,2.1);}else if(k>.55&&f.y<1.25&&abs(fract(f.x/1.35)-.5)<.24){c=vec3(.03);e=vec3(.10,.16,.24)*on*step(.86,k);q=vec3(f,2.1);}}
 return c*(on*lc*(.62-.05*q.z)+amb*exp(-q.z*.42)*.9)+e;}`,
color:`
 int id=int(vF.w+.5);float u=vF.x,v=vF.y,H=vF.z,sd=floor(vC.a*255.+.5);vec3 base=vC.rgb;vec3 wall=base;float roof=step(.6,N.y),near=1.-smoothstep(60.,260.,camD);
 vec3 amb=uHor*.50+uZen*.55+uFlA*1.5;
 // how much sky this wall can see
 {vec2 p=vW.xz;float y=vW.y,o=0.;vec2 n=N.xz;if(roof<.5){for(int i=0;i<3;i++){float d=i==0?7.:i==1?19.:46.;float h=hAt(p+n*d,float(i)+1.);o=max(o,atan(max(h-y,0.)/d)*.6366);}AOv=(1.-.72*o)*(.62+.38*smoothstep(0.,5.,y));}
  else{float h=max(max(hAt(p+vec2(9.,0.),2.),hAt(p-vec2(9.,0.),2.)),max(hAt(p+vec2(0.,9.),2.),hAt(p-vec2(0.,9.),2.)));AOv=1.-.55*clamp((h-y)/26.,0.,1.);}}
 if(id<16){float st=float(id);
  if(st<10.5){vec3 tx=TX(2.,vec2(u,v)/3.2);wall=base*mix(vec3(1.),tx,near*.75)*(.94+.1*vn(vec2(u,v)*.4));glow+=base*street(vW.xz)*exp(-vW.y/9.)*.9+base*smoothstep(.3,.9,-N.y)*(uHor*.12+uZen*.08+uSunC*max(uSun.y,0.)*.13)*uDay*exp(-vW.y/14.);}
  else if(st<11.5){wall=base*.12;float k=vF.z>9.?vF.z-10.:vF.z;glow+=base*k*(uN*.98*pw(vW.xz)+(vF.z>9.?.34:.02));}
  else if(st<12.5){                                 // stainless shingles, 5 by 2 feet, each course lapping the one below. H: the height its floodlights shine up from
   vec2 g=vec2(u/1.524+.5*step(1.,mod(v/.61,2.)),v/.61);vec2 c=floor(g),f=fract(g),w=max(fwidth(g),vec2(.001));float r=h1(c+sd),fl=1.-smoothstep(.22,.75,max(w.x*.6,w.y));
   float lap=(1.-bx(f.y,.055,2.,w.y))*.24+(1.-bx(f.x,.010,.990,w.x))*.13,lit_=bx(f.y,.90,.97,w.y)*.05;float seam=1.-lap*fl+lit_*fl-.05*(1.-fl);
   vec3 T=vec3(N.z,0.,-N.x);vec2 dn=(vec2(r,h1(c+sd+7.))-.5)*.022*fl+(vec2(vn(vec2(u*.9,v*1.1)+sd),vn(vec2(v*.9,u*1.3)-sd))-.5)*.030*(1.-smoothstep(40.,190.,camD));vec3 n=normalize(N+T*dn.x+vec3(0.,dn.y,0.));
   float o=AOv;vec3 rf=satin(n,V,.55+.45*o);float up=vW.y-vF.z;wall=base*.15*seam*(1.+(r-.5)*.06*fl);
   float hi=step(9.,vF.z),wash=step(0.,up)*exp(-up/mix(14.,7.5,hi))*(1.-mix(.14,.34,hi)*(1.-cos(u*mix(.62,1.4,hi)))*exp(-up*.16))*(1.-exp(-up*1.2))*mix(.62,1.,hi);
   glow+=base*seam*(1.+(r-.5)*.07*fl)*(rf*.60+street(vW.xz)*exp(-vW.y/16.)*.34+vec3(.42,.5,.66)*uN*.030)+base*seam*wash*uN*pw(vW.xz)*vec3(.92,.95,1.)*.62;SPC=.02;SPN=n;}
  else if(st<13.5){float z=fract((v+abs(fract(u/5.)-.5)*5.)/3.2);vec2 tl=fract(vec2(u/.42,v/.36));wall=z<.34?vec3(.42,.11,.07):z<.67?vec3(.12,.27,.17):vec3(.62,.50,.27);wall*=mix(1.,.75+.35*step(.12,tl.y)*step(.1,tl.x),near);glow+=wall*uN*vec3(1.,.86,.62)*.62;}
  else if(st<14.5){float r=abs(fract(u/.62)-.5);wall=base*(.78+.3*smoothstep(.0,.10,r))*(.82+.32*vn(vec2(u*.9,v*.22)));glow+=wall*uN*vec3(.95,1.,.80)*.42;}
  else{vec2 g=vec2(u/2.4,v/3.4);vec2 f=fract(g),w=max(fwidth(g),vec2(.001));float m=mix(bx(f.x,.05,.95,w.x)*bx(f.y,.05,.95,w.y),.8,smoothstep(.3,.9,w.x));
   vec3 R=reflect(-V,N);float fr=.10+.9*pow(1.-max(dot(V,N),0.),5.);wall=vec3(.05,.07,.08);glow+=m*(cityR(vW+N*2.4,R)*fr+base*uN*(1.05-.5*v/max(H,1.))*(.75+.5*h1(floor(g)+sd)));}
 }else{
 vec4 r0=texelFetch(uRC,ivec2(0,id),0),r1=texelFetch(uRC,ivec2(1,id),0),r2=texelFetch(uRC,ivec2(2,id),0),r3=texelFetch(uRC,ivec2(3,id),0),r4=texelFetch(uRC,ivec2(4,id),0),r5=texelFetch(uRC,ivec2(5,id),0),r6=texelFetch(uRC,ivec2(6,id),0),r7=texelFetch(uRC,ivec2(7,id),0),r8=texelFetch(uRC,ivec2(8,id),0),r9=texelFetch(uRC,ivec2(9,id),0);
 if(roof>.5){                                       // tar, gravel or white membrane, stained where water sits
  float k=fract(sd*.137+r9.y);wall=k<.34?vec3(.115,.11,.108):k<.62?vec3(.27,.255,.235):vec3(.56,.55,.53);float s=vn(vW.xz*.12+sd),s2=vn(vW.xz*.55+sd*3.);
  wall*=(.80+.28*s)*(.9+.2*s2)*mix(vec3(1.),TX(k<.34?3.:2.,vW.xz/4.),near*.8);vec2 sm=abs(fract(vec2(dot(vW.xz,vec2(.919,.394)),dot(vW.xz,vec2(-.394,.919)))/vec2(3.,9.))-.5);wall*=1.-.10*step(.485,sm.x)*near*step(.62,k);
  if(r9.y>.9)wall=mix(vec3(.17,.15,.14),vec3(.27,.23,.20),fract(sd*.31))*(.8+.3*step(.5,fract(v*2.2)));
  glow+=wall*uN*vec3(.030,.025,.028)+wall*street(vW.xz)*exp(-vW.y/9.)*.5;
 }else{
  float top=H-v,bh=v<r5.x?1.:0.,L=vG.y;float bw=vG.x,fh=r0.y,ww=r0.z,wh=r0.w,rec=r1.x,nw=r1.w,yc=.5+r8.w,gap=r3.w,mx=r1.y,my=r1.z;bool chan=r4.a>.5;vec3 sp=r4.rgb;
  float y0=r5.x,bodyH=max(H-r5.x-r5.z,fh);float arch=0.;float shop=0.,blank=0.;float tl=r7.z;vec3 fr=r3.rgb;float F0=r2.a;vec3 tint=r2.rgb;float cool=r7.y,lit=r7.x;
  if(bh>.5){base=r8.rgb;wall=base;tl=r9.w;float bs=r5.y;chan=false;y0=0.;
   if(bs<.5){fh=r5.x;blank=1.;}
   else if(bs<1.5){fh=r5.x;ww=.84;wh=.66;yc=.43;nw=1.;mx=3.;my=1.;rec=.35;shop=1.;}                                   // shopfronts
   else if(bs<2.5){fh=r5.x;ww=.66;wh=.80;yc=.44;nw=1.;mx=2.;my=2.;rec=.7;shop=1.;arch=1.;}                             // arches
   else if(bs<3.5){if(v<5.2){fh=5.2;ww=.80;wh=.66;yc=.44;nw=1.;mx=2.;my=1.;rec=.5;shop=1.;}else{y0=5.2;fh=(r5.x-5.2)/max(1.,floor((r5.x-5.2)/4.+.503));ww=min(.8,ww*1.15);}}   // stone base with windows
   else{fh=r5.x;ww=.90;wh=.90;yc=.47;nw=1.;mx=2.;my=2.;rec=1.4;shop=1.;}                                              // tall lobby glass
  }else{
   fh=bodyH/max(1.,floor(bodyH/fh+.503));
   if(top<r5.z){float cs=r5.w;base=r6.rgb;wall=base;
    if(cs<.5)blank=1.;
    else if(cs<1.5){y0=H-r5.z;fh=(r5.z-1.6)/max(1.,floor((r5.z-1.6)/r0.y+.503));if(top<1.6)blank=1.;}
    else if(cs<2.5){if(top<r5.z*.52)blank=1.;else{y0=H-r5.z;fh=r5.z*.48;wh=.94;chan=false;lit=0.;F0=.02;tint=vec3(.05);}}
    else{y0=H-r5.z;fh=r5.z-1.6;wh=.80;yc=.46;arch=1.;if(top<1.6)blank=1.;}}                                             // tall arched crown windows
  }
  float y=v-y0;vec2 c=vec2(floor(u/bw),floor(y/fh));vec2 f=vec2(fract(u/bw),fract(y/fh));vec2 fw=vec2(max(fwidth(u),.004),max(fwidth(v),.004));
  vec2 half_=vec2(ww*bw,wh*fh)*.5;vec2 X=vec2((f.x-.5)*bw,(f.y-yc)*fh);float cm=max(r6.a,0.);
  float side=min(u,L-u);if(side<cm*.5||v<0.)blank=1.;                                                                       // solid corner piers
  float lodw=smoothstep(.35,1.1,fw.x/max(bw*min(ww,1.-ww)*1.4,.2)),lodh=smoothstep(.35,1.1,fw.y/max(fh*.45,.2)),lod=max(lodw,lodh);
  // the opening, then the same opening seen at depth: what lies between is the reveal
  float hy=half_.y;if(arch>.5){float a=clamp(1.-X.x*X.x/(half_.x*half_.x),0.,1.);hy=half_.y-half_.x*(1.-sqrt(a))*.95;}
  bool rib=ww>.98;if(rib)lodw=0.,lod=lodh;                                                                                   // glass that runs on without a pier
  #define OPEN(q,hh) ((rib?1.:bx(q.x,-half_.x,half_.x,fw.x))*(chan?1.:bx(q.y,-half_.y,hh,fw.y)))
  float in0=OPEN(X,hy);vec3 T=vec3(N.z,0.,-N.x);float vn_=max(dot(V,N),.12);vec2 vt=vec2(dot(V,T),V.y);float dp=rec*(1.-smoothstep(120.,520.,camD));vec2 q=X-vt/vn_*dp;
  float hq=half_.y;if(arch>.5){float a=clamp(1.-q.x*q.x/(half_.x*half_.x),0.,1.);hq=half_.y-half_.x*(1.-sqrt(a))*.95;}
  float in1=OPEN(q,hq);in0*=1.-blank;in1*=in0;
  float wy=bx(q.y,-half_.y,hq,fw.y),cvh=mix(wh,1.,0.);if(chan){float yy=mod(y-vt.y/vn_*dp,fh)-yc*fh;wy=bx(yy,-half_.y,half_.y,fw.y);q.y=yy;}
  // sub windows and frames
  float sw=2.*half_.x/nw,sx=(q.x+half_.x)/sw,si=floor(sx),fx=(fract(sx)-.5)*sw;float pan=nw>1.?bx(fx,-sw*.5+gap*.5,sw*.5-gap*.5,fw.x):1.;
  float gl=in1*wy*pan;gl=mix(gl,blank>.5?0.:ww*wh*(nw>1.?1.-gap/sw:1.),lod);float ch_=mix(in1,blank>.5?0.:(chan?ww:ww*wh),lod);in0=mix(in0,ch_,lod);
  float pw=sw-(nw>1.?gap:0.);float fxm=1e3,fym=1e3;if(mx>1.){float a=fract((fx/pw+.5)*mx);fxm=min(a,1.-a)*pw/mx;}else fxm=pw*.5-abs(fx);if(my>1.){float a=fract((q.y/(2.*half_.y)+.5)*my);fym=min(a,1.-a)*2.*half_.y/my;}else fym=half_.y-abs(q.y);fxm=min(fxm,pw*.5-abs(fx));fym=min(fym,half_.y-abs(q.y));
  float ft=.045+.02*step(.5,shop);float frm=1.-smoothstep(ft,ft+fw.x*1.2,fxm)*smoothstep(ft,ft+fw.y*1.2,fym);frm=mix(frm,.16,smoothstep(.05,.30,max(fw.x,fw.y)));
  // sun reaching into the recess
  float sn=dot(uSun,N);vec2 sq=q+vec2(dot(uSun,T),uSun.y)/max(sn,.08)*dp;float ins=dp>.02?bx(sq.x,-half_.x,half_.x,.06)*(chan?1.:step(sq.y,hq)):1.;
  // wall surface
  float tk=tl<.5?.4167:tl<1.5?.208:.26;vec3 tx=TX(min(tl,2.),vec2(u,v)*tk);float lum=dot(tx,vec3(.333));float tn=1.-smoothstep(.02,.35,fw.x);wall*=tl>2.5?vec3(1.):mix(vec3(1.),tx,.95*max(tn,.25));
  if(tn>.02&&tl<2.5){vec3 dpx=dFdx(vW),dpy=dFdy(vW);float hx=dFdx(lum),hy2=dFdy(lum);vec3 r1_=cross(dpy,N),r2_=cross(N,dpx);float det=dot(dpx,r1_);vec3 g=sign(det)*(hx*r1_+hy2*r2_);NN=normalize(abs(det)*N-g*(tl<.5?.012:.006)*tn);}
  wall*=.90+.16*vn(vec2(u*.10+sd,v*.045))+.06*(vn(vec2(u*1.3,v*.12+sd))-.5);wall*=mix(.72,1.,smoothstep(0.,2.6,v));
  float led=bh>.5?r5.x-v:min(top,v-r5.x);wall*=1.-.28*exp(-abs(led)*3.)*step(.5,r5.x);if(!chan&&blank<.5)wall*=1.-.13*bx(X.x,-half_.x,half_.x,.3)*smoothstep(half_.y+1.1,half_.y,-X.y)*step(X.y,-half_.y)*(1.-lod);   // rain streaks under sills
  if(top<.55)wall*=1.10;
  vec3 rev=wall*mix(.80,.62,step(0.,q.y-half_.y));if(X.y-q.y>0.&&q.y<-half_.y)rev=wall*.95;
  vec3 spc=sp*(.92+.12*h1(c+sd))*(tl<2.5?mix(vec3(1.),TX(2.,vec2(u,v)*.3),.5*tn):vec3(1.));
  vec3 lay=mix(rev,chan?spc:base*.88,in1);
  vec3 so=mix(wall,lay,in0);so=mix(so,fr,gl*frm);float gm=gl*(1.-frm);
  SHD=mix(1.,ins,in0*(1.-lod));AOv*=mix(1.,.72,in0*min(1.,dp*1.6));
  vec3 gs=street(vW.xz+N.xz*3.)*(exp(-v/7.5)*1.15+.13*exp(-v/42.));glow+=so*(1.-gm)*gs;
  // polished stone skins mirror the street too
  if(tl>2.5&&gm<.98){vec3 R=reflect(-V,N);float fp=.05+.75*pow(1.-vn_,5.);glow+=cityR(vW+N*2.3,R)*fp*(1.-gm)*.9;SPC=.02;}
  if(gm>.004){
   vec2 cc=c+vec2(si*.37,0.);float r=h1(vec2(c.x*1.0+si*.31+sd*1.7,c.y+sd*.31)),fl=h1(vec2(c.y*3.1,sd+11.)),bl=.45+1.1*h1(vec2(sd,4.2));float p=lit*bl*uLit;p=mix(p,step(fl,.13*uLit*bl)*.92,.28)+step(fl,.08*uLit)*.6*step(.2,lit);if(shop>.5)p=.72*max(uLit,.25*uDay);p*=pwS(floor(sd/8.));
   float on=smoothstep(r-.015,r+.015,p);on=mix(on,clamp(p,0.,1.)*.85,lod);vec3 warm=vec3(1.,.64,.32),neu=vec3(1.,.85,.64),cl=vec3(.78,.91,1.);vec3 lc=mix(mix(warm,neu,h1(c.yx+sd)),cl,step(h1(c+sd*2.),cool)*.8);
   if(shop>.5&&r5.y<1.5){float z=h1(c+sd*3.);lc=mix(lc,z>.86?vec3(1.,.30,.36):z>.76?vec3(.3,.75,1.):lc,.6);}
   float k=(shop>.5?1.45:1.)*(.55+.75*h1(c*1.3+sd));on*=mix(1.,uN*1.0+uDay*.20,1.);
   vec3 inn;float rn=1.-smoothstep(110.,230.,camD);vec3 avg=vec3(.30)*lc*on*1.25+amb*.030+lc*on*.45;
   if(rn>.01){float rw=max(bw*max(1.,floor(5.5/bw+.5)),2.4);float rh=shop>.5?fh:fh/max(1.,floor(fh/3.9+.5));vec2 rp=vec2(mod(q.x+(c.x+.5)*bw,rw),clamp(mod(q.y+yc*fh,rh),.02,rh-.02));   // a tall window looks into rooms one above the other
    vec3 dv=normalize(vec3(-vt.x,-vt.y,vn_));float ri=h1(vec2(floor(((c.x+.5)*bw+q.x)/rw),c.y*7.+sd));
     inn=room(rp,dv,rw,rh,on,lc,ri*91.,amb*uDay,shop>.5?9.:6.5)*mix(1.,k,.6)*1.25;
     float b=h1(cc*1.7+sd+5.);if(shop<.5&&b<r9.x){float cv=half_.y-2.*half_.y*(.12+.80*fract(b*37.7));if(q.y>cv){float sl=.82+.18*step(.35,fract(q.y*14.));vec3 bc=vec3(.60,.57,.50)*sl;inn=mix(inn,bc*(amb*.42*uDay+uSunC*max(sn,0.)*.16*ins*uDay+lc*on*.42),1.);}}
     inn=mix(avg,inn,rn);}else inn=avg;
   vec3 n=normalize(N+(vec3(h1(cc+sd),h1(cc+sd+5.),h1(cc+sd+9.))-.5)*.022+vec3(vn(vec2(u,v)*.55+sd)-.5,vn(vec2(v,u)*.55-sd)-.5,0.)*.012);vec3 R=reflect(-V,n);float F=F0+(1.-F0)*pow(1.-max(dot(V,n),0.),5.);
   vec3 rf=cityR(vW+N*2.3,R);glow+=gm*(inn*tint*(1.-F)+rf*F*mix(vec3(1.),min(tint*1.5,vec3(1.1)),.55));SPC=max(SPC,gm*(.25+F));SPN=n;so*=1.-gm;}
  wall=so;
  if(r9.z>.5){float fd=exp(-max(top,0.)/(H*.09+3.));glow+=(so+base*.15)*(1.-gm)*fd*uN*pwS(floor(sd/8.))*vec3(1.,.82,.58)*r9.z*.55;}   // crown floodlights
 }}
 diffuseColor.rgb=wall;`};
// ---------- ground ----------
const ROT=`vec3 TX(float l,vec2 u){return texture(uTX,vec3(u,l)).rgb/.4;}vec2 rg(vec2 p){return mat2(.9165,.4,-.4,.9165)*p;}`;
const WET=`
float drop_(vec2 p,float k,float t){vec2 i=floor(p),f=fract(p)-.5;float r=h1(i+k),a=fract(t*1.6+r*7.);vec2 o=(vec2(h1(i+k+3.),h1(i+k+9.))-.5)*.5;float d=length(f-o)-a*.42;return sin(d*38.)*smoothstep(.10,.0,abs(d))*(1.-a)*step(r,.75);}
void wetG(inout vec3 c,inout vec3 gl,vec3 V,float D,float pud){if(uWet<.01)return;vec2 p=vW.xz;float lo=vn(p*.16)*.65+vn(p*.61+4.)*.35;float pd=smoothstep(.62-.30*uWet*pud,.70-.18*uWet*pud,lo)*uWet;float film=uWet*(.35+.65*pd);
 vec2 g=vec2(0.);if(uRain>1.&&D<34.){float R=min(uRain/60.,1.),nr=1.-smoothstep(14.,34.,D);g+=vec2(drop_(p*2.6,1.,uT)+drop_(p*3.7+.4,5.,uT*1.13),drop_(p*2.6+.31,1.,uT)+drop_(p*3.7+.7,5.,uT*1.13))*.10*R*nr;}
 g+=(vec2(vn(p*1.4+uT*1.3),vn(p*1.4-uT*1.1))-.5)*.055*(1.-.55*pd)*(1.+min(length(uWind)/30.,1.))/(1.+D*.022);RB=1.;vec3 n=normalize(vec3(g.x,1.,g.y));vec3 R=reflect(-V,n);R.y=abs(R.y);float F=.03+.90*pow(1.-max(dot(V,n),0.),4.2);
 c*=1.-.52*film;vec3 rf=cityR(vW+vec3(0.,.25,0.),normalize(R+vec3(0.,.012,0.)));vec2 aw=normalize(-V.xz);
 vec3 st=(streetL(p+aw*7.,1.)+streetL(p+aw*15.,2.)*.8+streetL(p+aw*28.,2.)*.55)*.34;gl+=(rf*F*mix(.34*smoothstep(.35,1.,uWet),1.,pd)*smoothstep(.02,.5,uWet)+st*(.10+.9*F)*mix(.5,1.,pd)*1.5+uFlA*F*1.2)*film;}`;
// an arena's floor can be below the street, so from inside it the ground over it is left out
const SUNK='if(uIn>.5&&dot(vW.xz-vec2(-531.,-19.),vW.xz-vec2(-531.,-19.))<4600.)discard;';
// for depth, the bare ground counts as a foot lower than it is drawn. Streets, lots and lawns are cut up differently from it, and this way it never shows through them
const GROUND={vp:'{vec4 q=projectionMatrix*vec4(mvPosition.xy,mvPosition.z*(1.+.3/max(1.2,cameraPosition.y-wp.y)),1.);gl_Position.z=q.z/q.w*gl_Position.w;}',fd:ROT+WET,color:SUNK+`float d=length(vW.xz);float a=vn(vW.xz*.021),b=vn(vW.xz*.35),e=vn(vW.xz*2.7);float t=smoothstep(900.,1900.,d+260.*vn(vW.xz*.004));
 vec3 c=mix(vec3(.30,.29,.275),mix(vec3(.115,.145,.07),vec3(.19,.20,.105),a),t)*(.82+.26*b+.10*e*(1.-smoothstep(60.,300.,camD)));float ct=1.-smoothstep(700.,1000.,d);if(ct>0.){vec3 tx=TX(2.,rg(vW.xz)/5.)*mix(vec3(1.),TX(2.,rg(vW.xz)/1.7),.4*(1.-smoothstep(20.,90.,camD)));c=mix(c,vec3(.27,.262,.25)*tx,ct*(1.-t));}AOv=gAO(vW.xz);diffuseColor.rgb=c;
 glow+=c*street(vW.xz)*1.3+c*uN*mix(vec3(.034,.034,.044),vec3(.035,.027,.026),smoothstep(1300.,1900.,d));if(d<1100.)wetG(diffuseColor.rgb,glow,V,camD,.8);`};
const layer=(col,ex='',w=.5)=>({fd:ROT+WET,color:SUNK+`vec3 c=${col};float b=vn(vW.xz*.3),e=vn(vW.xz*2.4),nr=1.-smoothstep(80.,330.,camD);c*=.84+.22*b+.12*e*nr;${ex}AOv=gAO(vW.xz);diffuseColor.rgb=c;glow+=c*street(vW.xz)*1.3+c*uN*vec3(.035,.035,.045);if(camD<700.)wetG(diffuseColor.rgb,glow,V,camD,${w.toFixed(2)});`});
const LAYERS={res:layer('vec3(.125,.160,.070)'),lot:layer('vec3(.125,.125,.13)*TX(3.,rg(vW.xz)/9.)','vec2 q=rg(vW.xz);float row=abs(fract(q.y/17.)-.5)*17.;float ln=step(3.1,row)*(1.-smoothstep(.07,.16,abs(fract(q.x/2.75)-.5)*2.75))*nr;c=mix(c,vec3(.6),ln*.55);',1),park:layer('mix(vec3(.070,.100,.035),vec3(.135,.155,.060),vn(vW.xz*.05))','float bl=vn(vW.xz*vec2(31.,37.))*.6+vn(vW.zx*vec2(83.,71.))*.4;c*=mix(1.,.55+.95*bl,1.-smoothstep(8.,60.,camD));c=mix(c,vec3(.17,.15,.07),.22*smoothstep(.55,.85,vn(vW.xz*.4)));'),pitch:layer('vec3(.09,.21,.055)','c*=.88+.24*step(.5,fract((vW.x+vW.z)*.11));'),sand:layer('vec3(.5,.42,.29)')};
const WATER={color:`vec2 p=vW.xz;float t=uT*.35;vec2 g=vec2(vn(p*.21+t)-vn(p*.21-vec2(t,3.)),vn(p*.27+vec2(9.,t))-vn(p*.24-t))*.16+vec2(vn(p*.9+t*2.)-.5,vn(p*.8-t*2.)-.5)*.05*(1.-smoothstep(200.,900.,camD));g/=1.+camD/260.;
 vec3 n=normalize(vec3(g.x,1.,g.y));vec3 R=reflect(-V,n);float fr=.06+.94*pow(1.-max(dot(V,n),0.),4.);diffuseColor.rgb=vec3(.035,.045,.04);glow+=skyc(vec3(R.x,abs(R.y),R.z))*fr+uGlow*.35*fr;`};
const ROAD={vd:'attribute vec4 aR;varying vec4 vR;',vm:'vR=aR;',fd:ROT+WET+'varying vec4 vR;',color:`
 float x=vR.x,s=vR.y,hw=vR.z,k=floor(vR.w+.5);float one=step(9.5,k);k=mod(k,10.);vec3 c=vec3(.082,.083,.088);float aw=max(fwidth(x),.02),nr=1.-smoothstep(260.,900.,camD);
 if(k==0.)c=vec3(.23,.225,.21);if(k==4.)c=vec3(.20,.197,.187);if(k==5.)c=vec3(.13,.13,.13);if(k==6.)c=vec3(.40,.30,.24);if(k==8.)c=vec3(.40,.385,.36);
 c*=.86+.2*vn(vec2(x*.7,s*.07));
 if(k==8.||k==6.){vec2 q=vec2(x,s)/1.52;vec2 f=abs(fract(q)-.5);float jw=max(fwidth(q.x),fwidth(q.y));float j=smoothstep(.5-.022-jw,.5-.004,max(f.x,f.y))*(1.-smoothstep(.15,.6,jw));c*=mix(vec3(1.),TX(2.,vec2(x,s)/3.1),.9)*(1.-.5*j)*(.93+.14*h1(floor(q)));
  float e=hw-3.;}
 else if(k<5.5){c*=TX(3.,(hw<.5?vW.xz:vec2(x,s))/7.);c*=1.-.22*exp(-pow((abs(fract(x/3.5)-.5)-.24)/.09,2.))*step(k,3.5);   // tyre wear
  if(k>.5&&k<4.5&&hw>.5){float g=smoothstep(hw-.62,hw-.55,abs(x));c=mix(c,vec3(.34,.33,.31)*TX(2.,vec2(x,s)/2.2),g*nr);c*=1.-.45*smoothstep(hw-.10,hw-.02,abs(x))*nr;}}
 else c*=.8+.3*vn(vW.xz*2.2);AOv=gAO(vW.xz);
 if(k<4.5){float e=hw-.7-(k==0.?1.6:0.);float m=(1.-smoothstep(.07,.07+aw,abs(abs(x)-e)))*(k<2.5||k==4.?1.:0.);
  float L=3.5,lx=one>.5?abs(fract((x+hw)/L)-.0):abs(x)/L;float q=(one>.5||k==0.)?fract((x+hw-.6)/L):fract(abs(x)/L);q=min(q,1.-q)*L;
  float dash=step(fract(s/11.),.3)*(1.-smoothstep(.07,.07+aw,q))*step(abs(x),e-1.4)*(k<2.5&&k>-.5?1.:0.)*(one>.5||k==0.?1.:step(1.5,abs(x)));
  c=mix(c,vec3(.72),max(m*.7,dash*.85)*nr);
  if(one<.5&&k>.5&&k<3.5){float y=1.-smoothstep(.06,.06+aw,abs(abs(x)-.16));c=mix(c,vec3(.72,.48,.08),y*nr*.9);}}
 if(k==7.){float tie=step(.5,fract(s/.65))*step(abs(x),1.3)*(1.-smoothstep(40.,160.,camD));float rl=1.-smoothstep(.05,.05+aw,abs(abs(x)-.72));c=mix(vec3(.17,.15,.135),vec3(.10,.075,.06),tie);c=mix(c,vec3(.42),rl);}
 if(k==9.){c=mix(c,vec3(.74),step(.5,fract(x/1.15))*nr*.8);}
 diffuseColor.rgb=c;glow+=c*(street(vW.xz)*exp(-vW.y/11.)*1.5+uN*vec3(1.,.72,.42)*(k==0.||k==4.?.10:.035)*(1.-street(vW.xz))*pw(vW.xz));wetG(diffuseColor.rgb,glow,V,camD,1.);`};
