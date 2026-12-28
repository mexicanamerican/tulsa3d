// ---------- names on the buildings ----------
// A recipe can carry the real signs, read from a photo:
//   sg:[{t:['INHERITANCE',['JUICERY',.45]],side:'e',u:.5,z:5.6,w:6.6,h:2.1,c:0x1b1c1e,bg:0xf2f1ec,edge:0x1b1c1e,f:'condensed'}]
// t text, one line or several ([words, size next to the first line]); side e n w s, square to downtown's grid; u where on the wall, 0 left to 1 right as you face it;
// z height of its middle; w h its size; all in metres. c letters, bg board (leave it out for loose letters), edge a frame, f condensed, wide or serif, lit 0 to 1 how brightly it glows at night.
// Every other named building gets a plain nameplate on its street side. Those are ours, not the real sign, and a photo replaces them.
const SIGNS=[],named=[],SG={uSG:{value:null}},SIDE={e:0,n:1,w:2,s:3};
const PLATE=[[0x1d2124,0xf1e9d6],[0xefe8d8,0x23272a],[0x23382f,0xf0e6cf],[0x5a2320,0xf3e6cf],[0x1f3046,0xf1ead9]];
const LETTER={condensed:'800 condensed 100px Archivo',wide:'800 expanded 100px Archivo',serif:'700 100px Georgia,"Times New Roman",serif',plain:'750 100px Archivo'};
// the walls of a footprint: ends, length and the way each one faces
const walls=r=>{r=ccw(r);return r.map((a,i)=>{const c=r[(i+1)%r.length],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1e-6;return{a,c,l,n:[(c[1]-a[1])/l,-(c[0]-a[0])/l]}})};
const onWall=(w,t,o)=>[lerp(w.a[0],w.c[0],t)+w.n[0]*o,lerp(w.a[1],w.c[1],t)+w.n[1]*o];
function streetWall(ring,streets){let best=null;for(const w of walls(ring)){if(w.l<4.5)continue;for(const u of[.5,.3,.7]){const m=onWall(w,u,2.4);if(heightAt(...m)>1)continue;let d=60;for(const[a,b,hw]of streets){const x=b[0]-a[0],y=b[1]-a[1],t=clamp(((m[0]-a[0])*x+(m[1]-a[1])*y)/(x*x+y*y||1),0,1),dx=a[0]+x*t-m[0],dy=a[1]+y*t-m[1],e=Math.hypot(dx,dy);if(dx*w.n[0]+dy*w.n[1]>e*.5)d=Math.min(d,e-hw)}if(d>=60)continue;const s=d-Math.min(w.l,24)*.35+(u===.5?0:3);if(!best||s<best.s)best={s,w,u}}}return best}
const heroTopAt=s=>s.top??6;
// of two walls about as long, facing the same way, the one nearer the street
const outermost=(p,q)=>q.n[0]*q.a[0]+q.n[1]*q.a[1]-p.n[0]*p.a[0]-p.n[1]*p.a[1];
function signsUp(scene){
  const g=document.createElement('canvas').getContext('2d'),streets=[];for(const r of roads)if(!r.z&&r.c>0&&r.c<4)for(let i=1;i<r.p.length;i++)if(Math.hypot(...r.p[i])<1400)streets.push([r.p[i-1],r.p[i],r.w/2]);
  const box=(t,f)=>{g.font=LETTER[f]||LETTER.plain;const m=g.measureText(t);return[m.actualBoundingBoxLeft+m.actualBoundingBoxRight,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent]};
  for(const id in HERO)for(const s of HERO[id].sg||[]){const ring=heroRing[id],t0=heroTop[id]?.[0];if(!ring)continue;const d=GRID+SIDE[s.side]*Math.PI/2,w=walls(ring).filter(q=>q.l>s.w*.8).sort((p,q)=>(q.n[0]*Math.cos(d)+q.n[1]*Math.sin(d))*Math.min(q.l,30)-(p.n[0]*Math.cos(d)+p.n[1]*Math.sin(d))*Math.min(p.l,30)).filter((q,i,A)=>q.n[0]*A[0].n[0]+q.n[1]*A[0].n[1]>.95&&q.l>A[0].l*.92).sort(outermost)[0];if(w)SIGNS.push({u:.5,lit:.5,...s,top:t0?t0.H+t0.sh:6,L:t0?t0.L-t0.sh:null,n:info.find(i=>i&&i.name&&Math.hypot(i.c[0]-mid(ring)[0],i.c[1]-mid(ring)[1])<.1)?.name,wall:w,real:1})}
  {const w=walls(bdWing()).sort((p,q)=>q.n[1]*Math.min(q.l,6)-p.n[1]*Math.min(p.l,6))[0];SIGNS.push({t:['COLD','BEER',['ARNIE\u2019S',.6]],n:"Arnie's Bar",wall:w,u:.94,z:4.35,w:1.7,h:1.55,c:0xffe6cf,bg:0xb1302a,edge:0xe9e2d2,lit:1,blade:1,real:1,L:null})}
  // one plate a name, on its biggest building; none on churches or on places that already wear their own sign
  const has=new Set(["Arnie's Bar",...named.filter(b=>b.signed).map(b=>b.n)]);named.sort((a,b)=>Math.abs(area(b.r))-Math.abs(area(a.r)));
  for(const b of named){if(has.has(b.n)||/adult|church|cathedral|chapel|synagogue|mosque/i.test(b.n))continue;has.add(b.n);const q=streetWall(b.r,streets);if(!q)continue;const big=b.H>25,f=b.n.length>18?'condensed':'plain',[bw,bh]=box(b.n,f);let lh=big?.8:.6,w=bw/bh*lh+.8;const max=Math.min(q.w.l*(q.u===.5?.86:.5),12);if(w>max){lh*=(max-.8)/(w-.8);w=max}if(lh<.17||w<.9)continue;
    const h=lh*1.75,floor=b.d.b[0]>2.5?b.d.b[0]:b.d.fh||4,z=clamp(Math.min(floor+.1,b.H-h/2-.35),2.75,9),[bg,c]=PLATE[b.sd%PLATE.length];const s={t:b.n,n:b.n,L:b.L,f,wall:q.w,u:q.u,z,w,h,c,bg,lit:.4,out:b.lip?.16:0};
    // two places on one wall: the second plate goes beside the first, or they share the wall, a side each. If it's too narrow for that, one goes above
    const hit=()=>{const p=onWall(s.wall,s.u,0),m=s.wall.n;return SIGNS.find(o=>{const q=onWall(o.wall,o.u,0);return m[0]*o.wall.n[0]+m[1]*o.wall.n[1]>.9&&Math.abs((p[0]-q[0])*m[0]+(p[1]-q[1])*m[1])<3&&Math.hypot(p[0]-q[0],p[1]-q[1])<(w+o.w)/2+.4&&Math.abs(s.z-o.z)<(h+o.h)/2+.1})};
    const o=hit();if(o&&!(s.u=.25,!hit())&&!(s.u=.75,!hit())){s.u=q.u;if(!o.real&&Math.min(s.wall.l,o.wall.l)*.46>(w+o.w)/2+.4){o.u=.27;s.u=.73}else s.z=Math.min(z+h+.3,b.H-h/2-.2)}
    SIGNS.push(s)}
  if(!SIGNS.length)return;
  // everything written once into one shared picture, as small as it needs to be to fit
  const S=2048,pack=k=>{let x=2,y=2,row=0;for(const s of SIGNS){const w=Math.ceil(s.w*k)+6,h=Math.ceil(s.h*k)+6;if(x+w>S){x=2;y+=row;row=0}if(y+h>S||w>S)return false;s.at=[x,y,w-6,h-6];x+=w;row=Math.max(row,h)}return true};let k=90;while(!pack(k)&&k>8)k*=.92;
  const cv=g.canvas;cv.width=cv.height=S;g.fillStyle='#000';g.fillRect(0,0,S,S);g.fillStyle='#fff';g.textBaseline='alphabetic';g.textAlign='left';
  const P=[],NN_=[],T=[],K=[],X=[];
  for(const s of SIGNS){const[x,y,w,h]=s.at,L=(Array.isArray(s.t)?s.t:[s.t]).map(l=>Array.isArray(l)?l:[l,1]),pad=s.bg===undefined?0:Math.min(w,h)*(L.length>1?.13:.21),gap=.16,tot=L.reduce((a,l)=>a+l[1],0)+gap*(L.length-1),u=(h-pad*2)/tot;let at=y+pad;
    for(const[t,z]of L){const[bw,bh,bl,ba]=box(t,s.f),H=z*u,sy=H/bh,sx=Math.min((w-pad*2)/bw,sy*1.3);g.save();g.translate(x+w/2-bw*sx/2,at+(sx<sy*.72?(H-bh*sx/.72)/2:0));g.scale(sx,Math.min(sy,sx/.72));g.fillText(t,bl,ba);g.restore();at+=H+gap*u}
    const W=s.wall,t=clamp(s.u,Math.min(.5,(s.w/2+.15)/W.l),Math.max(.5,1-(s.w/2+.15)/W.l)),ang=Math.atan2(W.c[1]-W.a[1],W.c[0]-W.a[0]),c=onWall(W,t,.05+(s.out||0));LIFT=s.L??null;
    const bl=s.blade;if(s.post){const top=heroTopAt(s);for(const e of bl?[0]:[-.42,-.14,.14,.42]){const p=bl?onWall(W,t,.25+s.w/2):onWall(W,t+e*s.w/W.l,-.12);prism([rect(...p,.12,.12,ang)],top-.3,s.z+(bl?-s.h/2:s.h*.3),{s:10,c:rgb(0x2c2c2c)})}}
    if(bl){const f=onWall(W,t,.25+s.w/2),q=o=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[f[0]+W.n[0]*a*s.w/2*(o>0?-1:1)+(W.c[0]-W.a[0])/W.l*o,f[1]+W.n[1]*a*s.w/2*(o>0?-1:1)+(W.c[1]-W.a[1])/W.l*o,s.z+b*s.h/2]);if(s.edge!==undefined)prism([rect(...f,.2,s.w+.2,ang)],s.z-s.h/2-.1,s.z+s.h/2+.1,{s:10,c:rgb(s.edge)});prism([rect(...f,.28,s.w,ang)],s.z-s.h/2,s.z+s.h/2,{s:10,c:rgb(s.bg??0x222222)});if(!s.post)prism([rect(...onWall(W,t,.14),.07,.3,ang)],s.z,s.z+.08,{s:10,c:rgb(0x2c2c2c)});
      for(const o of[.155,-.155]){const i=P.length/3,k=q(o),m=o>0?1:-1,nx=(W.c[0]-W.a[0])/W.l*m,ny=(W.c[1]-W.a[1])/W.l*m;[[x,y+h],[x+w,y+h],[x+w,y],[x,y]].forEach(([U_,V_],j)=>{const p=k[j];P.push(p[0],LIFT===null?p[2]:p[2]+LIFT-land(p[0],p[1]),-p[1]);NN_.push(nx,0,-ny);T.push(U_/S,1-V_/S);K.push(...[s.c>>16&255,s.c>>8&255,s.c&255].map(v=>Math.pow(v/255,2.2)),s.lit)});X.push(i,i+1,i+2,i,i+2,i+3)}[s.x,s.y]=onWall(W,t,0);if(LIFT!==null)s.z+=LIFT-land(s.x,s.y);LIFT=null;continue}
    if(s.bg!==undefined){if(s.edge!==undefined)prism([rect(...c,s.w+.24,.2,ang)],s.z-s.h/2-.12,s.z+s.h/2+.12,{s:10,c:rgb(s.edge)});prism([rect(...c,s.w,.3,ang)],s.z-s.h/2,s.z+s.h/2,{s:10,c:rgb(s.bg)})}
    const o=(s.bg===undefined?.16:.23)+(s.out||0),e=s.w/2/W.l,a=onWall(W,t-e,o),b=onWall(W,t+e,o),i=P.length/3;for(const[q,z,U_,V_]of[[a,s.z-s.h/2,x,y+h],[b,s.z-s.h/2,x+w,y+h],[b,s.z+s.h/2,x+w,y],[a,s.z+s.h/2,x,y]]){P.push(q[0],LIFT===null?z:z+LIFT-land(...q),-q[1]);NN_.push(W.n[0],0,-W.n[1]);T.push(U_/S,1-V_/S);K.push(...[s.c>>16&255,s.c>>8&255,s.c&255].map(v=>Math.pow(v/255,2.2)),s.lit)}X.push(i,i+1,i+2,i,i+2,i+3);[s.x,s.y]=onWall(W,t,0);if(LIFT!==null)s.z+=LIFT-land(s.x,s.y);LIFT=null}
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.NoColorSpace;tx.anisotropy=8;SG.uSG.value=tx;
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));q.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(NN_),3));q.setAttribute('aT',new THREE.BufferAttribute(new Float32Array(T),2));q.setAttribute('aK',new THREE.BufferAttribute(new Float32Array(K),4));q.setIndex(X);
  const m=mat({transparent:true,depthWrite:false,vd:'attribute vec2 aT;attribute vec4 aK;varying vec2 vT;varying vec4 vK;',vm:'vT=aT;vK=aK;',fd:'uniform sampler2D uSG;varying vec2 vT;varying vec4 vK;',color:'float a=texture2D(uSG,vT).r;diffuseColor=vec4(vK.rgb,smoothstep(.12,.7,a));glow+=vK.rgb*uN*vK.a*pw(vW.xz);'}),o=m.onBeforeCompile;m.onBeforeCompile=s=>{o(s);Object.assign(s.uniforms,SG)};m.customProgramCacheKey=()=>'signs';
  const M=new THREE.Mesh(q,m);M.frustumCulled=false;M.receiveShadow=true;M.renderOrder=11;scene.add(M)}
