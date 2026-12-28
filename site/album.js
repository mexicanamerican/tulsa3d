// The photo album: every picture stands on posts over the building it was taken at, on a paper model of downtown. Moving to the next one flies the camera across
// the city to it. The page never gets longer: a new picture is one more place on the map and one more thumbnail (site/album.json).
import {Group,Mesh,PlaneGeometry,MeshBasicMaterial,ShaderMaterial,CylinderGeometry,TextureLoader,Vector3,Vector2,Raycaster,SRGBColorSpace,LinearMipmapLinearFilter,Color} from 'three';
import {city} from './city3d.js';
import list from './album.json';
const $=i=>document.getElementById(i),clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*t*(t*(t*6-15)+10);
const PAPER={bg:0xf8f1e0,solid:0xfffaf0,wire:0x8c9bb3,st:0x9aa6b8,so:.5,fog:[900,2900],fov:32},TALL=66;
export function album(){const sec=$('inside'),cv=$('ac'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let i=0,to=0,t=1,want=1,drag=null,G=null,said=-1;const n=list.length,at=k=>(k%n+n)%n;
  sec.classList.add('on');
  // a browser drops the first tap's click right after a fast swipe, so by touch the arrows go when the finger lifts
  const press=(b,f)=>{let T=0;b.addEventListener('pointerup',e=>{if(e.pointerType==='mouse')return;const r=b.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;T=performance.now();f()});b.addEventListener('click',()=>{if(performance.now()-T>700)f()})};
  const thumbs=list.map((p,k)=>{const b=document.createElement('button'),m=new Image();b.setAttribute('aria-label',p.title);m.alt='';m.loading='lazy';m.src=`/${p.img}-s.jpg`;b.append(m);b.onclick=()=>go(k);$('as').append(b);return b});
  // the words, which change halfway across
  function say(k,now){if(k===said)return;said=k;const p=list[k],put=()=>{$('at').textContent=p.title;$('ax').textContent=p.text;const a=$('aa');a.hidden=!p.link;a.textContent=p.go||'';if(p.link)a.href=p.link;$('ap').classList.remove('off')};if(now||calm)put();else{$('ap').classList.add('off');setTimeout(()=>said===k&&put(),200)}
    thumbs.forEach((b,j)=>b.setAttribute('aria-current',j===k));const s=$('as'),b=thumbs[k];s.scrollTo({left:b.offsetLeft-(s.clientWidth-b.offsetWidth)/2,behavior:now||calm?'auto':'smooth'})}
  say(0,true);
  // from wherever the camera is now to picture k
  function go(k){k=at(k);if(!G){i=to=k;say(k,true);return}if(k===to&&want===1)return;G.from=G.now();i=to;to=k;t=0;want=1;G.load(k);G.load(at(k+1));if(calm)t=1}
  press($('ab'),()=>go(to-1));press($('ad'),()=>go(to+1));sec.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();go(to+d)}});
  function build(){const C=city(cv,{look:PAPER,test:!!window.__test,camera:fly}),cam=C.C,ray=new Raycaster(),L=new TextureLoader(),big=C.R.capabilities.getMaxAnisotropy(),mid=[70,-60];
    C.U.rise.value=calm||window.__test?1:0;C.banner.scale.setScalar(1.1);
    const flat=(c,o={})=>new MeshBasicMaterial({color:c,...o});
    const B=list.map((p,k)=>{const id=typeof p.at==='string'?C.info.findIndex(q=>q.name===p.at&&q.done):-1,q=id<0?null:C.info[id],b=q&&C.box[id];if(typeof p.at==='string'&&!q)throw Error('No building called '+p.at);
      const x=q?(b[0]+b[1])/2:p.at[0],z=q?(b[2]+b[3])/2:-p.at[1],roof=q?b[4]:p.at[2],h=TALL,w=h*p.size[0]/p.size[1],g=new Group();
      // which way it faces, and how tall its posts are: just tall enough that no roof between you and it gets in the way. It would rather look in at the skyline than out
      let best=null;const D=450;for(let k=0;k<72;k++){const a=k/72*Math.PI*2,sx=Math.sin(a),sz=-Math.cos(a);let up=16;for(const e of C.box){if(!e||e[4]<roof-60)continue;const X=(e[0]+e[1])/2-x,Z=(e[2]+e[3])/2-z,l=X*sx+Z*sz,q=(e[1]-e[0])/2*Math.abs(sx)+(e[3]-e[2])/2*Math.abs(sz),r=Math.max(0,l-q);if(l+q<-3||r>D)continue;
          if(Math.abs(X*sz-Z*sx)-(e[1]-e[0])/2*Math.abs(sz)-(e[3]-e[2])/2*Math.abs(sx)<w*.56*(1-r/D)+3)up=Math.max(up,e[4]+3-roof-r*.125)}
        const out=Math.atan2(x-mid[0],-(z+mid[1])),cost=Math.abs(Math.atan2(Math.sin(a-out),Math.cos(a-out)))+up*.03;if(!best||cost<best[0])best=[cost,a,up]}const a=p.face??best[1],up=best[2],c=new Vector3(x,roof+up+h/2,z);
      g.position.copy(c);g.rotation.y=Math.PI-a;const m=2.1,add=(o,zz)=>{o.position.z=zz;g.add(o);return o};
      add(new Mesh(new PlaneGeometry(w+70,h+70),new ShaderMaterial({transparent:true,depthWrite:false,uniforms:{s:{value:new Vector2(w/2,h/2)}},vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec2 s;varying vec2 q;void main(){vec2 d=abs(q+vec2(-2.,5.))-s;float r=length(max(d,0.))/20.;gl_FragColor=vec4(.05,.10,.19,.34*pow(max(0.,1.-r),2.2));}'})),-1.6).renderOrder=1;
      const back=add(new Mesh(new PlaneGeometry(w+m*2,h+m*2),flat(0xefe5cd)),-1);back.rotation.y=Math.PI;add(new Mesh(new PlaneGeometry(w+m*2,h+m*2),flat(0xffffff)),-.6).renderOrder=2;
      const pic=add(new Mesh(new PlaneGeometry(w,h),flat(0xffffff,{transparent:true,opacity:0})),0);pic.renderOrder=3;pic.userData.k=k;
      for(const e of[-1,1]){const l=up+6,o=new Mesh(new CylinderGeometry(.75,.75,l,8),flat(0x162b49));o.position.set(e*w*.34,-h/2-l/2+1,-1.8);g.add(o)}
      C.S.add(g);return{p,g,c,a,s:k===to?1:0,w:w+m*2,h:h+m*2,pic,id,state:0}});
    // a small copy first, the real one when you're on your way there
    const load=(k,small)=>{const b=B[k],lvl=small?1:2;if(b.state>=lvl)return;b.state=lvl;L.load(`/${b.p.img}${small?'-s':''}.jpg`,x=>{if(small&&b.state>1&&b.pic.material.map)return x.dispose();x.colorSpace=SRGBColorSpace;x.anisotropy=big;x.minFilter=LinearMipmapLinearFilter;if(small){const r=b.p.size[0]/b.p.size[1]/(336/222);x.repeat.set(Math.min(1,r),Math.min(1,1/r));x.offset.set((1-x.repeat.x)/2,(1-x.repeat.y)/2)}const o=b.pic.material.map;b.pic.material.map=x;b.pic.material.needsUpdate=true;o&&o.dispose()},undefined,()=>b.state=0)};
    load(to);load(at(to+1));B.forEach((b,k)=>load(k,true));
    const tgt=new Vector3(),off=[0,0],frame=$('af');let sway=0;
    // where you stand to look at a picture: straight in front of it, just far enough back that it fills its part of the page
    const pose=(b,W,H)=>{const r=frame.getBoundingClientRect(),s=cv.getBoundingClientRect(),q=2*Math.tan(cam.fov*Math.PI/360);off[0]=W/2-(r.left-s.left+r.width/2);off[1]=H/2-(r.top-s.top+r.height/2);return{x:b.c.x,y:b.c.y,z:b.c.z,a:b.a,d:Math.max(b.h*H/(q*r.height),b.w*H/(q*r.width)),e:.055}};
    let cur=null;function fly(dt,c,W,H){sway+=dt;if(!drag){const v=dt/(calm?.001:G.long);t=want?Math.min(1,t+v):Math.max(0,t-v*1.6);if(!want&&t===0){const k=i;i=to;to=k;t=want=1;C.select(B[to].id)}}
      const b=pose(B[to],W,H),a=G.from||b,k=ease(t),s=Math.hypot(b.x-a.x,b.z-a.z),hop=Math.sin(Math.PI*k),turn=Math.atan2(Math.sin(b.a-a.a),Math.cos(b.a-a.a));
      cur={x:mix(a.x,b.x,k),y:mix(a.y,b.y,k),z:mix(a.z,b.z,k),a:a.a+turn*k,d:mix(a.d,b.d,k)+hop*(150+s*.42),e:mix(a.e,b.e,k)+hop*.36};
      const A=cur.a+(calm?0:Math.sin(sway*.35)*.022*(1-hop)),e=cur.e+(calm?0:Math.sin(sway*.27)*.008);tgt.set(cur.x,cur.y,cur.z);c.position.set(tgt.x+Math.sin(A)*Math.cos(e)*cur.d,tgt.y+Math.sin(e)*cur.d,tgt.z-Math.cos(A)*Math.cos(e)*cur.d);c.lookAt(tgt);c.setViewOffset(W,H,off[0],off[1],W,H);c.near=8;c.updateProjectionMatrix();c.updateMatrixWorld();C.banner.rotation.y=Math.PI-A-.22;{const f=1.1*ease(clamp(hop*2-.2,0,1));C.banner.visible=f>.03;C.banner.scale.setScalar(Math.max(.03,f))}
      // the others stay down while you look at one, and stand up along the way as you fly
      B.forEach((q,j)=>{const on=t<1||drag&&drag.on?(j===i||j===to?1:ease(clamp(hop*1.6,0,1))):j===to?1:0;q.s+=(on-q.s)*(calm?1:Math.min(1,dt*9));q.g.visible=q.s>.02;q.g.scale.setScalar(Math.max(.02,q.s));if(j!==to&&j!==i)q.g.rotation.y=Math.atan2(c.position.x-q.c.x,c.position.z-q.c.z);else q.g.rotation.y=Math.PI-q.a});
      for(const q of B)if(q.pic.material.map&&q.pic.material.opacity<1)q.pic.material.opacity=Math.min(1,q.pic.material.opacity+dt*4);
      const over=t>.5?to:i;if(over!==said){say(over);C.select(B[over].id)}}
    G={C,B,load,from:null,long:1.7,now:()=>cur&&{...cur}};C.select(B[to].id);window.site.A={C,B,go,ray,get at(){return to},get t(){return t}};
    // drag to pull the next one in, or tap a picture you can see
    const V=new Vector2(),hit=e=>{const r=cv.getBoundingClientRect();V.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(V,cam);const h=ray.intersectObjects(B.filter(b=>b.g.visible).map(b=>(b.pic.updateWorldMatrix(true,false),b.pic)),false)[0];return h?h.object.userData.k:-1};
    cv.addEventListener('pointerdown',e=>{if(e.button)return;drag={x:e.clientX,y:e.clientY,on:false,w:cv.clientWidth,at:performance.now()}});
    addEventListener('pointermove',e=>{if(!drag){if(e.target===cv&&e.pointerType==='mouse')cv.style.cursor=hit(e)>=0?'pointer':'grab';return}const dx=e.clientX-drag.x;if(!drag.on){if(Math.abs(dx)<9)return;drag.on=true;drag.x=e.clientX;if(t<1){drag=null;return}return}
      const k=at(drag.from??(drag.from=to));const dirn=dx<0?1:-1,next=at(k+dirn);if(to!==next||t===1){G.from=null;i=k;G.from=pose(B[k],cv.clientWidth,cv.clientHeight);to=next;load(to)}t=clamp(Math.abs(dx)/(drag.w*.9),0,.98)});
    const end=(e,no)=>{if(!drag)return;const d=drag;drag=null;if(!d.on){if(!no&&e.target===cv){const k=hit(e);if(k>=0&&k===to&&list[k].link)location.href=list[k].link;else if(k>=0)go(k)}return}if(d.from===undefined)return;const dx=e.clientX-d.x,fast=Math.abs(dx)/(performance.now()-d.at)>.35;want=t>.2||fast&&Math.abs(dx)>24?1:0};
    addEventListener('pointerup',e=>end(e));addEventListener('pointercancel',e=>end(e,true));
    let rest=0;sec.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)<=Math.abs(e.deltaY)*1.2)return;e.preventDefault();const T=performance.now();if(T<rest||Math.abs(e.deltaX)<12)return;rest=T+900;go(to+(e.deltaX>0?1:-1))},{passive:false})}
  // built when you're nearly there, not before
  const start=()=>{if(G)return;try{build()}catch(e){console.warn('album',e);sec.classList.remove('on')}};const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){io.disconnect();start()}},{rootMargin:'60% 0px'});io.observe(sec);return{start,go}}
