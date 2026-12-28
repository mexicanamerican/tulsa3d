// The landing page's city, on real footprints (city.json, made by tools/landing.py). Buildings already matched to photos are solid, the rest are outlines.
import {WebGLRenderer,Scene,PerspectiveCamera,BufferGeometry,BufferAttribute,Mesh,LineSegments,ShaderMaterial,PlaneGeometry,Vector2,Vector3,Color,ShapeUtils,Raycaster,DoubleSide,CanvasTexture,CylinderGeometry,MeshBasicMaterial,LinearMipmapLinearFilter,Object3D,SRGBColorSpace,NoToneMapping} from 'three';
import data from './city.json';
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>v<a?a:v>b?b:v,ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const hash=n=>{const s=Math.sin(n*127.1)*43758.5;return s-Math.floor(s)};
const dec=a=>{const o=[];let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];o.push([x,y])}return o};
const area=p=>{let s=0;for(let i=0,j=p.length-1;i<p.length;j=i++)s+=p[j][0]*p[i][1]-p[i][0]*p[j][1];return s/2};
const mid=p=>{let x=0,y=0;for(const q of p){x+=q[0];y+=q[1]}return[x/p.length,y/p.length]};
const G=.405,rot=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
const rect=(x,y,w,d,a=G)=>[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(p=>{const q=rot(...p,a);return[x+q[0],y+q[1]]});
const oval=(x,y,r,s=r,n=28,a=0)=>Array.from({length:n},(_,i)=>{const t=i/n*6.28318,q=rot(Math.cos(t)*r,Math.sin(t)*s,a);return[x+q[0],y+q[1]]});
export const info=[];
export function city(cv,opt={}){
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches;
  const R=new WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});R.outputColorSpace=SRGBColorSpace;R.toneMapping=NoToneMapping;
  const S=new Scene(),C=new PerspectiveCamera(30,1,10,9000),P=[],N=[],A=[],K=[],I=[],LP=[],LA=[];
  // one prism per building part: z0 to z1, footprint p, optional top footprint q
  function prism(p,z0,z1,id,done,col,dl,q){if(area(p)<0){p=p.slice().reverse();q=q&&q.slice().reverse()}q=q||p;const n=p.length,v=(x,y,z,nx,ny,nz)=>{P.push(x,z,-y);N.push(nx,nz,-ny);A.push(id,done,dl);K.push(...col);return P.length/3-1};
    for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],c=q[(i+1)%n],d=q[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/l,ny=-(b[0]-a[0])/l,k=v(...a,z0,nx,ny,0);v(...b,z0,nx,ny,0);v(...c,z1,nx,ny,0);v(...d,z1,nx,ny,0);I.push(k,k+1,k+2,k,k+2,k+3);
      const L=(s,t)=>{LP.push(s[0],s[2],-s[1],t[0],t[2],-t[1]);LA.push(id,done,dl,id,done,dl)};L([...a,z0],[...d,z1]);L([...d,z1],[...c,z1]);if(!done&&z0<1)L([...a,z0+.2],[...b,z0+.2])}
    const b0=P.length/3;for(const a of q)v(...a,z1,0,0,1);for(const t of ShapeUtils.triangulateShape(q.map(a=>new Vector2(...a)),[]))I.push(b0+t[0],b0+t[1],b0+t[2])}
  const rgb=h=>{const c=new Color(h);return[c.r,c.g,c.b]},delay=c=>clamp(Math.hypot(c[0]-40,c[1]-40)/1500,0,1);
  const add=(name,h,done,c,extra)=>{info.push({name,h,done,x:c[0],y:c[1],...extra});return info.length-1};
  for(const[h,done,col,name,f,osm]of data.b){const p=dec(f).map(q=>[q[0]/2,q[1]/2]),c=mid(p),id=add(name,h,!!done,c,{osm});prism(p,0,h,id,done,rgb(col||0xb9a893),delay(c));if(done&&h>45)prism(p.map(q=>[c[0]+(q[0]-c[0])*.6,c[1]+(q[1]-c[1])*.6]),h,h+4,id,1,rgb(col||0xb9a893),delay(c))}
  // landmarks modelled by hand in the simulator, simplified here
  const mark=(name,h,x,y,parts)=>{const c=[x,y],id=add(name,h,true,c),d=delay(c);for(const[p,a,b,k,q]of parts)prism(p,a,b,id,1,rgb(k),d,q)};
  mark('Mid-Continent Tower',157,142,24,[[[[115,32],[130,-2],[170,16],[155,50]],0,136,0xe8e0cd],[rect(142,24,40,34),136,153,0x4f8f78,rect(142,24,20,12)]]);
  mark('320 South Boston',122,56,84,[[rect(56,84,46,56),0,44,0xd9ccb1],[rect(56,84,24,24),44,88,0xd9ccb1],[rect(56,84,15,15),88,102,0xd9ccb1],[rect(56,84,11,11),102,122,0x4f8f78,rect(56,84,1,1)]]);
  mark('Boston Avenue Church',69,540,-936,[[rect(582,-958,46,50),0,12,0xd8ceb8],[oval(515,-958,18.6,18.6,28),0,16,0xd8ceb8],[rect(540,-958,16,56),0,16,0xd8ceb8],[rect(538,-936,24,8),0,21,0xd8ceb8],[rect(539.6,-936,10.6,10.4),0,54,0xd8ceb8],[rect(539.6,-936,8.4,8.4),54,63,0x6ba38f,rect(539.6,-936,3,3)],[rect(539.6,-936,3,3),62,69,0x8a7a5a,rect(539.6,-936,.6,.6)]]);
  {const a=oval(-500,0,78,64,40,.4);mark('BOK Center',32,-500,0,[[a,0,9,0xc9ced2,oval(-500,0,84,69,40,.4)],[oval(-500,0,84,69,40,.4),9,30,0xbfd0d4,oval(-500,0,90,73,40,.4)],[oval(-500,0,86,70,40,.4),30,34,0xd6dadd,oval(-500,0,60,48,40,.4)]])}
  mark('The Blue Dome',14,314,359,[[oval(314,359,6.4),0,7,0xf4efe2],[oval(314,359,5.6),7,13,0x1f5fd0,oval(314,359,1.4)]]);
  mark('University Club Tower',119,-62,-1682,[[oval(-62,-1682,17,17,32),0,115,0xd2ccbf]]);
  const geo=new BufferGeometry();const at=(g,n,a,k)=>g.setAttribute(n,new BufferAttribute(new Float32Array(a),k));at(geo,'position',P,3);at(geo,'normal',N,3);at(geo,'a',A,3);at(geo,'color',K,3);geo.setIndex(I);
  const lg=new BufferGeometry();at(lg,'position',LP,3);at(lg,'a',LA,3);
  const U={pulse:{value:1},rise:{value:calm?1:0},hot:{value:-1},t:{value:0},bg:{value:new Color()},solid:{value:new Color()},wire:{value:new Color()},accent:{value:new Color()},sun:{value:new Vector3(.55,.62,.42)},fog:{value:new Vector2(1500,3600)}};
  const RISE='uniform float rise;float up(float y,float d){float k=clamp((rise*1.55-d)/.55,0.,1.);k=1.-pow(1.-k,3.);return y*k;}';
  const body=new Mesh(geo,new ShaderMaterial({polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1,uniforms:U,vertexShader:RISE+'attribute vec3 a;attribute vec3 color;varying vec3 vN,vP,vA,vC;void main(){vA=a;vN=normal;vC=color;vec3 p=position;p.y=up(p.y,a.z);vP=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader:`uniform float hot,pulse;uniform vec3 bg,solid,accent,sun;uniform vec2 fog;varying vec3 vN,vP,vA,vC;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
    void main(){vec3 n=normalize(vN);float l=max(dot(n,normalize(sun)),0.),d=distance(vP,cameraPosition),f=smoothstep(fog.x,fog.y,d);bool wall=n.y<.5;float s=dot(vP.xz,vec2(-n.z,n.x));vec2 g=vec2(s/3.6,vP.y/3.9),c=fract(g);float aa=smoothstep(2200.,500.,d);float w=step(.24,c.x)*step(c.x,.76)*step(.26,c.y)*step(c.y,.82);vec3 o;
     o=vA.y>.5?solid*(.60+.40*l+(wall?0.:.06)):mix(bg,solid,.055+.05*l);if(vA.y>.5&&wall)o=mix(o,mix(bg,solid,.12),w*.82*aa+.36*(1.-aa));o=mix(o,bg,f*.9);
     if(abs(vA.x-hot)<.5)o=accent*(.74+.25*l+.20*pulse);gl_FragColor=vec4(o,1.);
     #include <colorspace_fragment>
    }`}));S.add(body);
  const edges=new LineSegments(lg,new ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,vertexShader:RISE+'attribute vec3 a;varying float vD,vA,vI;void main(){vA=a.y;vI=a.x;vec3 p=position;p.y=up(p.y,a.z);vec4 q=modelViewMatrix*vec4(p,1.);vD=-q.z;gl_Position=projectionMatrix*q;}',fragmentShader:'uniform vec3 wire,accent;uniform vec2 fog;uniform float hot;varying float vD,vA,vI;void main(){if(vA>.5&&abs(vI-hot)>.5)discard;float k=1.-smoothstep(fog.x*.8,fog.y*.92,vD);gl_FragColor=vec4(abs(vI-hot)<.5?vec3(1.):wire,k*.92);\n#include <colorspace_fragment>\n}'}));S.add(edges);
  // a soft light around the chosen building: a card standing at its middle, facing you, bright at the edges of the building and gone a little way out
  const box=[];for(let i=0;i<P.length/3;i++){const k=A[i*3],b=box[k]||(box[k]=[1e9,-1e9,1e9,-1e9,0]);b[0]=Math.min(b[0],P[i*3]);b[1]=Math.max(b[1],P[i*3]);b[2]=Math.min(b[2],P[i*3+2]);b[3]=Math.max(b[3],P[i*3+2]);b[4]=Math.max(b[4],P[i*3+1])}
  const aura=new Mesh(new PlaneGeometry(2,2),new ShaderMaterial({transparent:true,depthWrite:false,uniforms:{accent:U.accent,pulse:U.pulse,s:{value:new Vector3()},k:{value:0}},vertexShader:'uniform vec3 s;varying vec2 q;void main(){q=position.xy*vec2(s.x+s.z,s.y+s.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,0.,1.);}',fragmentShader:'uniform vec3 s,accent;uniform float pulse,k;varying vec2 q;void main(){vec2 d=abs(q)-s.xy;float r=length(max(d,0.))/s.z,a=pow(max(0.,1.-r),2.6);gl_FragColor=vec4(accent,a*k*(.30+.45*pulse));\n#include <colorspace_fragment>\n}'}));aura.visible=false;aura.renderOrder=3;S.add(aura);
  let hot=-1,hotAt=0;const choose=i=>{hot=i;U.hot.value=i;hotAt=U.t.value;aura.visible=i>=0;if(i<0)return;const b=box[i],w=Math.hypot(b[1]-b[0],b[3]-b[2])/2;aura.position.set((b[0]+b[1])/2,b[4]/2,(b[2]+b[3])/2);aura.material.uniforms.s.value.set(w*.80,b[4]/2,clamp(26+b[4]*.35,30,90));roof.set(aura.position.x,b[4]+1,aura.position.z)},roof=new Vector3(),rv=new Vector3();
  // where the chosen roof is on the page, for the line that points at it
  const spot=()=>{if(hot<0)return null;rv.copy(roof).project(C);const o={x:(rv.x*.5+.5)*W,y:(.5-rv.y*.5)*H,W,H,on:rv.z<1};o.flag=flagBox();return o};
  // the part of the page the flag takes up, so nothing gets put on top of it
  const flagBox=()=>{const k=banner.scale.x,c=Math.cos(banner.rotation.y),n=Math.sin(banner.rotation.y),b=[1e9,1e9,-1e9,-1e9];for(const[x,y]of[[-2,92],[-2,34],[80,92],[80,34]]){rv.set(banner.position.x+x*k*c,banner.position.y+y*k,banner.position.z-x*k*n).project(C);const X=(rv.x*.5+.5)*W,Y=(.5-rv.y*.5)*H;b[0]=Math.min(b[0],X);b[1]=Math.min(b[1],Y);b[2]=Math.max(b[2],X);b[3]=Math.max(b[3],Y)}return b};
  // streets as single lines
  {const v=[];for(const r of data.r){const p=dec(r);for(let i=1;i<p.length;i++)v.push(p[i-1][0],.3,-p[i-1][1],p[i][0],.3,-p[i][1])}const g=new BufferGeometry();at(g,'position',v,3);var streets=new LineSegments(g,new ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,c:{value:new Color()},o:{value:.4}},vertexShader:'varying float vD;void main(){vec4 q=modelViewMatrix*vec4(position,1.);vD=-q.z;gl_Position=projectionMatrix*q;}',fragmentShader:'uniform vec3 c;uniform float o;uniform vec2 fog;varying float vD;void main(){gl_FragColor=vec4(c,o*(1.-smoothstep(fog.x*.7,fog.y*.9,vD)));\n#include <colorspace_fragment>\n}'}));S.add(streets)}
  // the Tulsa flag (CC0, designed by Jordan Winn), flying over the BOK Tower
  const banner=new Object3D();{const b=info.find(q=>q.name==='BOK Tower');banner.position.set(b.x,b.h+3,-b.y);const c=document.createElement('canvas');c.width=1200;c.height=800;const g=c.getContext('2d');g.scale(2,2);const f=(k,p)=>{g.fillStyle=k;g.fill(p)},P2=d=>new Path2D(d),O=r=>{const p=new Path2D();p.arc(200,200,r,0,7);return p},go='#ebad21',bo='#f8f1e0';
    f('#162b49',P2('M0 0h600v200H0z'));f(bo,P2('M0 200h600v200H0z'));f(go,P2('M0 185h600v30H0z'));f(go,O(105));f(go,P2('M125 200h30v120l-15 15-15-15zM185 200h30v150l-15 15-15-15zM245 200h30v120l-15 15-15-15z'));f('#c6202e',O(75));f(bo,P2('M243.3 200 219 211 221.65 237.5 200 222 178.35 237.5 181 211 156.7 200 181 189 178.35 162.5 200 178 221.65 162.5 219 189z'));
    const tx=new CanvasTexture(c);tx.colorSpace=SRGBColorSpace;tx.anisotropy=8;tx.minFilter=LinearMipmapLinearFilter;
    const cloth=new Mesh(new PlaneGeometry(1,1,48,10),new ShaderMaterial({side:DoubleSide,uniforms:{t:U.t,m:{value:tx}},vertexShader:'uniform float t;varying vec2 u;varying float s;void main(){u=uv;float x=uv.x,k=smoothstep(0.,.35,x)*(.35+.65*x),a=x*8.5-t*3.4+uv.y*.7,b=x*15.-t*5.1;vec3 p=vec3(x*78.,(uv.y-1.)*52.-x*x*3.,(sin(a)*5.2+sin(b)*1.1)*k);s=(cos(a)*5.2*8.5+cos(b)*16.5)*k/78.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'uniform sampler2D m;varying vec2 u;varying float s;void main(){gl_FragColor=vec4(texture2D(m,u).rgb*(1.02+.42*s/sqrt(1.+s*s))+vec3(.020,.026,.036)*(1.+.9*s/sqrt(1.+s*s)),1.);\n#include <colorspace_fragment>\n}'}));cloth.position.y=88;cloth.frustumCulled=false;
    const pole=new Mesh(new CylinderGeometry(.9,1.3,90,8),new MeshBasicMaterial({color:0xf8f1e0}));pole.position.y=45;banner.add(pole,cloth);S.add(banner)}
  const L={a:2.45,p:.40,d:1560,z:20,fov:28,bg:0x11223b,solid:0xf8f1e0,wire:0x9db0cc,accent:0xebad21,st:0x7f97b8,so:.34,fog:[1500,3300],up:.13,upw:-.045};
  let cam={...L,yaw:0,ty:0,tp:0,pp:0},W=1,H=1,on=true;
  U.bg.value.set(L.bg);U.solid.value.set(L.solid);U.wire.value.set(L.wire);U.accent.value.set(L.accent);U.fog.value.set(...L.fog);streets.material.uniforms.c.value.set(L.st);streets.material.uniforms.o.value=L.so;
  function size(){const r=cv.getBoundingClientRect();W=Math.max(2,r.width);H=Math.max(2,r.height);R.setPixelRatio(Math.min(devicePixelRatio||1,touch?1.75:2));R.setSize(W,H,false);const as=W/H;C.aspect=as;C.fov=L.fov*(as<.8?1.45:1);C.near=20;C.far=12000;C.updateProjectionMatrix();}
  const tgt=new Vector3(),rc=new Raycaster(),v2=new Vector2();let last=0;
  function place(){const as=W/H,k=as<.8?1.22:as<1.2?1.1:1,d=L.d*k,a=L.a+cam.yaw,p=clamp(L.p+cam.pp,.03,1.3);tgt.set(20,L.z,-40);C.position.set(tgt.x+Math.sin(a)*Math.cos(p)*d,Math.max(8,tgt.y*.35+Math.sin(p)*d),tgt.z-Math.cos(a)*Math.cos(p)*d);C.lookAt(tgt);const off=H*(as<.8?L.up:L.upw),ox=as>1.25?-W*.13:0;C.setViewOffset(W,H,ox,off,W,H);C.updateMatrixWorld();banner.scale.setScalar(as<.8?1.5:1.3);banner.rotation.y=Math.PI-a-.22}
  function step(dt){U.t.value+=dt;U.rise.value=Math.min(1,U.rise.value+dt/2.6);if(!calm&&!drag)cam.ty+=dt*.012;cam.yaw+=(cam.ty-cam.yaw)*Math.min(1,dt*6);cam.pp+=(cam.tp-cam.pp)*Math.min(1,dt*4);place();if(hot>=0){const t=U.t.value-hotAt;U.pulse.value=calm?.6:.5-.5*Math.cos(t*2.6);aura.material.uniforms.k.value=calm?1:Math.min(1,t*2.5);aura.rotation.y=Math.atan2(C.position.x-aura.position.x,C.position.z-aura.position.z)}opt.onFrame&&opt.onFrame(spot())}
  function draw(){R.render(S,C)}
  function loop(t){if(!on)return;requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||0);last=t;if(document.hidden)return;step(dt);draw()}
  let drag=null,moved=0;const pick=(x,y)=>{const r=cv.getBoundingClientRect();v2.set((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2);rc.setFromCamera(v2,C);const h=rc.intersectObject(body,false)[0];return h?A[h.face.a*3]:-1};
  cv.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY,cam.ty];moved=0});addEventListener('pointermove',e=>{if(drag){const dx=e.clientX-drag[0];moved=Math.max(moved,Math.hypot(dx,e.clientY-drag[1]));cam.ty=drag[2]+dx/W*2.2}else if(e.target===cv&&e.pointerType==='mouse'){cam.tp=((e.clientY/H)-.5)*.05;const i=pick(e.clientX,e.clientY);cv.style.cursor=i>=0?'pointer':'grab'}});
  addEventListener('pointerup',e=>{if(drag&&moved<7&&e.target===cv){const i=pick(e.clientX,e.clientY);choose(i);opt.onPick&&opt.onPick(i>=0?{...info[i],i}:null)}drag=null});addEventListener('pointercancel',()=>{drag=null});
  let seen=true;new IntersectionObserver(([e])=>{if(e.isIntersecting&&!on){on=true;last=performance.now();if(!opt.test)requestAnimationFrame(loop)}else if(!e.isIntersecting)on=false}).observe(cv);addEventListener('resize',size);size();if(!opt.test)requestAnimationFrame(loop);
  return{step,draw,clear(){choose(-1)},select:choose,spot,info,cam,U,done(){U.rise.value=1}}}
