// ---------- one building at a time ----------
// The whole city is one mesh, for speed. This takes a building's corners out of it and draws that building as a small mesh of its own, built by the same code from changed settings.
// It runs after the city's own code and shares its names, and needs WHO (src/city.js). Two things use it: the live city, for a landmark whose height was changed, because the parts of it that are
// drawn by hand have to move along (only then is this file fetched), and the designer, for everything.
const EDITS=new Map();   // by line in the map, from 1: {start, now, slot, mesh}
let ranges=null;
// the runs of corners each building has in the big mesh, found once
function rangesOf(i){if(!ranges){ranges=new Map();for(let v=0,n=WHO.length;v<n;){const w=WHO[v];let e=v+1;while(e<n&&WHO[e]===w)e++;if(w){let L=ranges.get(w);if(!L)ranges.set(w,L=[]);L.push([v,e])}v=e}}return ranges.get(i)||[]}
function takeOut(i){const a=WHO.geometry.attributes.position,A=a.array;for(const[v,e]of rangesOf(i)){for(let k=v+1;k<e;k++){A[k*3]=A[v*3];A[k*3+1]=A[v*3+1];A[k*3+2]=A[v*3+2]}a.addUpdateRange(v*3,(e-v)*3)}a.needsUpdate=true}
// which building stands at a spot
// Outlines can lie inside one another: the BOK Tower stands in the middle of the old Williams Center's. The smallest one is the building that is really there
let OUTL=null;
const outlines=()=>OUTL||=WHO.map.B.map((b,i)=>{const r=ring(b[3][0]),X=r.map(p=>p[0]),Y=r.map(p=>p[1]);return{i:i+1,r,a:r.length>2?Math.abs(area(r)):0,x0:Math.min(...X),x1:Math.max(...X),y0:Math.min(...Y),y1:Math.max(...Y)}}).filter(o=>o.a).sort((p,q)=>p.a-q.a);
const offEdge=(x,y,r)=>{let m=1e9;for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length],dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1);m=Math.min(m,Math.hypot(a[0]+dx*t-x,a[1]+dy*t-y))}return m};
// near: how far outside a wall still counts, for cornices and signs that hang over it. That goes for a building inside a bigger outline too
function buildingAt(x,y,near=0,L=outlines()){let best=0,m=near;for(const o of L)if(x>=o.x0&&x<=o.x1&&y>=o.y0&&y<=o.y1&&inPoly(x,y,o.r)){if(near)for(const q of L){if(q===o)break;if(q.a<o.a*.6&&x>q.x0-near&&x<q.x1+near&&y>q.y0-near&&y<q.y1+near&&inPoly(...mid(q.r),o.r)){const d=offEdge(x,y,q.r);if(d<m){m=d;best=q.i}}}return best||o.i}if(near)for(const o of L)if(x>o.x0-near&&x<o.x1+near&&y>o.y0-near&&y<o.y1+near){const d=offEdge(x,y,o.r);if(d<m){m=d;best=o.i}}return best}
// a building can be several pieces side by side, and the map's own height is not always the tallest one
const tallest=(b,he,sh,h)=>Math.max(h,...(he?.mass?he.mass().map(q=>q.z):(b[7]||[]).map(q=>q[0]/5-sh)));
// what a building is made of right now, as a recipe. Ordinary ones get theirs written out
function settingsOf(i){const e=EDITS.get(i);if(e)return e.now;const b=WHO.map.B[i-1],R=ring(b[3][0]),he=HERO[b[6]],sh=baseOf(R).sh,h=he?.mass?he.mass()[0].z:Math.max(2.3,b[0]/5-sh),top=tallest(b,he,sh,h);if(he)return{h:top,k:he.k,r:{...RC[wallOf(he).id].d}};const core=Math.hypot(...mid(R))<1150,[id,k]=recipeFor(b[1],b[4],h,Math.abs(area(R)),core),o={h:top,k:b[2]||k,r:{...RC[id].d}};
  // lower wings of an ordinary building have walls of their own, picked by their height. A recipe says that with `low`: [[under this height, recipe], ...]
  if(b[7]&&b[1]!==3&&b[1]!==5){const zs=[...new Set(b[7].filter(q=>q[0]&&!q[1]).map(q=>Math.max(2.3,q[0]/5-sh)))].filter(z=>z!==h&&z<=13).sort((p,q)=>p-q);if(zs.length)o.low=zs.map(z=>{const w=recipeFor(z<9.5&&b[1]!==2&&b[1]!==6?4:b[1],b[4],z,0,core)[0];return[z+.001,{r:{...RC[w].d},id:w}]})}
  return o}
function wallTable(){const old=U.uRC.value,t=new THREE.DataTexture(new Float32Array(RC.flat()),RW,RC.length,THREE.RGBAFormat,THREE.FloatType);t.magFilter=t.minFilter=THREE.NearestFilter;t.needsUpdate=true;U.uRC.value=t;old?.dispose()}
// Change a building: redo(i,{h,k,r}). h height in metres, k wall color, r anything a recipe can say (src/walls.js). Only what is given changes.
// Returns how many milliseconds it took. settle() afterwards catches up shadows and reflections, which don't have to follow every step of a drag
function redo(i,ch={}){const t0=performance.now();let e=EDITS.get(i);const fresh=!e;if(!e){const s=settingsOf(i),parts=partsOf(i);takeOut(i);EDITS.set(i,e={start:s,now:s,slot:0,mesh:null,parts})}
  const s=e.now={h:ch.h??e.now.h,k:ch.k??e.now.k,r:{...e.now.r,...ch.r},low:e.start.low,wall:ch.wall??e.now.wall,roof:ch.roof??e.now.roof},b=WHO.map.B[i-1].slice(),was=HERO[b[6]],key=was?b[6]:'line'+i,f=s.h/e.start.h,sh=baseOf(ring(b[3][0])).sh;
  // the same line of the map at the new height, with every roof level moved in step
  b[0]=(Math.max(2.3,b[0]/5-sh)*f+sh)*5;if(b[7])b[7]=b[7].map(([z,u,...r])=>[z&&((z/5-sh)*f+sh)*5,u&&((u/5-sh)*f+sh)*5,...r]);b[6]=key;const pitched=s.roof==='hip'||s.roof==='gable';if(pitched&&b[7])b[7]=b[7].filter(q=>!q[1]);
  const he={...was,k:s.k,r:s.r,id:undefined,faces:undefined};if(s.low)he.low=s.low.map(([z,q])=>[z*f,{...q,k:s.k}]);if(was?.mass)he.mass=()=>was.mass().map(q=>({...q,z:q.z*f,u:q.u*f}));
  const row=RX(s.r),other=!e.slot||RC[row].join()!==RC[e.slot].join();if(e.slot){RC[e.slot]=RC[row];RC.length=row}else e.slot=row;he.id=e.slot;he.plain=!was;if(was?.face&&!s.wall)he.faces=was.faces;else delete he.face;if(other)wallTable();
  const at=[P,N,F,C,Q,LF,WHO,I,info,named,deckCars].map(a=>a.length),mark0=mark,p0=P.length/3,top0=heroTop[key];delete heroTop[key];HERO[key]=he;
  // the map of heights that taps and walking use: this building's squares are set again, its name stays
  for(const p of[ring(b[3][0])])fill([p],HG,HO,HN,k=>{hmap[k]=0});
  mark=(p,h,name,col,holes)=>{const L=LIFT;fill([p],HG,HO,HN,(k,i,j)=>{const z=L===null?h:h+L-land((i+.5)*HG-HO,(j+.5)*HG-HO);if(z>=hmap[k])hmap[k]=z})};
  const kit=[];who=i;try{building(b,kit);if(pitched)for(const q of heroTop[key]||[]){LIFT=q.L;roofOn(q.r,q.H,s.roof,s.k)}else for(const[l,w,...k]of kit){LIFT=l;roofKit(...k)}LIFT=null;trims(key)}finally{mark=mark0;who=0;LIFT=null;if(was)HERO[key]=was;else delete HERO[key];if(top0)heroTop[key]=top0}
  const g=new THREE.BufferGeometry(),put=(n,a,k,T,z=0,norm=false)=>g.setAttribute(n,new THREE.BufferAttribute(T.from(z?a.slice(k).map(v=>clamp(Math.round(v),0,255)):a.slice(k)),{position:3,normal:3,aF:4,aG:2,aC:4}[n],norm));
  put('position',P,at[0],Float32Array);put('normal',N,at[1],Float32Array);put('aF',F,at[2],Float32Array);put('aG',Q,at[4],Float32Array);put('aC',C,at[3],Uint8Array,1,true);g.setIndex(I.slice(at[7]).map(v=>v-p0));
  [P,N,F,C,Q,LF,WHO,I,info,named,deckCars].forEach((a,j)=>a.length=at[j]);
  if(!e.mesh){e.mesh=new THREE.Mesh(g,WHO.mesh.material);e.mesh.castShadow=e.mesh.receiveShadow=true;e.mesh.frustumCulled=false;e.mesh.customDepthMaterial=landShadow();scene.add(e.mesh);EDITS_MESH.add(e.mesh)}else{e.mesh.geometry.dispose();e.mesh.geometry=g}
  carry(e.parts,f);
  e.ms=performance.now()-t0;return e.ms}
// ---------- what was added by hand ----------
// Roofs, crowns, signs, doors and trim on the landmarks are drawn on their own, piece by piece, at heights measured from the real building. When its height changes they ride along.
// A piece moves whole or not at all, so nothing is skewed: what is on a roof line goes with that roof, the street front stays put and keeps its size, and small things in between keep
// theirs and move in step. Only what runs most of the way up, like a pier, is stretched
function rideAlong(steps,f){const s0=steps[0],G=Math.min(14,Math.max(3.2,s0*.55),s0*f*.8),K=[[0,0],[G,G]];for(const z of steps)if(z>K.at(-1)[0]+.5)K.push([z,z*f]);const top=steps.at(-1);K.push([1e5,1e5+top*(f-1)]);
  return z=>{if(z<=G)return z;let k=1;while(K[k+1]&&K[k][0]<z)k++;const[a,b]=K[k-1],[c,d]=K[k];return b+(d-b)*(z-a)/(c-a)}}
const street=s0=>Math.min(14,Math.max(3.2,s0*.55));
// kind of move for a piece from z0 up to z1: {roof: goes with this roof}, {at: moves like a point at this height}, {grow:1} or nothing for the street front
function moveOf(z0,z1,x,y,P9){const over=P9.levels.filter(q=>!q.r||inPoly(x,y,q.r)||offEdge(x,y,q.r)<1.5).map(q=>q.z),L=over.length?over:P9.steps,s0=P9.steps[0],roof=L.filter(z=>z0>=z-Math.min(3,z*.25)).sort((a,b)=>b-a)[0];
  if(roof!==undefined)return{roof};if(z1-z0>8&&z1-z0>s0*.4)return{grow:1};if(z0<street(s0))return null;return{at:(z0+z1)/2}}
function partsOf(i){const b=WHO.map.B[i-1],he=HERO[b[6]],R=ring(b[3][0]),ft=baseOf(R),o=outlines().find(q=>q.i===i),h0=Math.max(2.3,b[0]/5-ft.sh),levels=he?.mass?he.mass().map(q=>({z:q.z,r:q.r?.[0]})):b[7]?b[7].filter(q=>q[0]).map(q=>({z:Math.max(2.3,q[0]/5-ft.sh),r:ring(q[2])})):[{z:h0}],
    steps=[...new Set(levels.map(q=>q.z))].sort((p,q)=>p-q).filter((z,k,L)=>!k||z-L[k-1]>1.5),P9={steps,levels:levels.map(q=>q.r?.length>2?q:{z:q.z}),out:[],tags:[]};if(!o)return P9;
  const L9=outlines().filter(q=>q.x0<o.x1+45&&q.x1>o.x0-45&&q.y0<o.y1+45&&q.y1>o.y0-45),close=(x,y,m)=>x>o.x0-m&&x<o.x1+m&&y>o.y0-m&&y<o.y1+m,mine=(x,y)=>close(x,y,3)&&buildingAt(x,y,3,L9)===i;
  // corners that touch belong to one piece. whole: an outside drawn entirely by hand, walls and glass and all, which has to stretch as one or the glass leaves its openings
  const gather=(T,X,skip,zOf,whole)=>{const A=T.array,up=new Map(),find=v=>{let r=v;while(up.get(r)!==r)r=up.get(r);while(up.get(v)!==r){const n=up.get(v);up.set(v,r);v=n}return r},spot=new Map(),add=v=>{if(up.has(v))return;up.set(v,v);const k=Math.round(A[v*3]*50)+','+Math.round(A[v*3+1]*50)+','+Math.round(A[v*3+2]*50),w=spot.get(k);if(w===undefined)spot.set(k,v);else up.set(find(v),find(w))},near=v=>!skip?.(v)&&close(A[v*3],-A[v*3+2],40);
    if(X)for(let k=0;k<X.length;k+=3){const a=X[k],b=X[k+1],c=X[k+2];if(!near(a)||!near(b)||!near(c))continue;add(a);add(b);add(c);up.set(find(a),find(b));up.set(find(b),find(c))}else for(let v=0;v<T.count;v++)if(near(v))up.set(v,v);
    const G_=new Map();for(const v of up.keys()){const r=find(v);let g=G_.get(r);if(!g)G_.set(r,g=[]);g.push(v)}const at=[],how=[],z=[],y=[];
    for(const g of G_.values()){let n=0,z0=1e9,z1=-1e9,sx=0,sy=0;const zz=g.map(v=>{const x=A[v*3],q=-A[v*3+2],h=zOf(v,A[v*3+1],x,q);if(mine(x,q))n++;z0=Math.min(z0,h);z1=Math.max(z1,h);sx+=x;sy+=q;return h});if(n*2<g.length)continue;const m=whole?{grow:1}:moveOf(z0,z1,sx/g.length,sy/g.length,P9);if(m)g.forEach((v,k)=>{at.push(v);how.push(m);z.push(zz[k]);y.push(A[v*3+1])})}
    if(at.length)P9.out.push({T,at,how,z,y})};
  const big=WHO.geometry.attributes.position;gather(big,WHO.geometry.index.array,v=>WHO[v],(v,y,px,py)=>LF[v]?y-ft.L+land(px,py):y);
  // signs, neon and fronts are meshes of their own. The rooms inside stay where they are. A room with a reach (r) brings its building's outside along, and that comes first in its list
  const inside=new Set();for(const k in ROOMS)if(ROOMS[k].built)ROOMS[k].what().forEach((g,n)=>g&&(n||!ROOMS[k].r)&&inside.add(g));const seen=new Set([big]),walk=q=>{if(inside.has(q)||q===WHO.mesh)return;const T=q.geometry?.attributes?.position;if(T&&!q.isInstancedMesh&&!q.isSprite&&!EDITS_MESH.has(q)&&T.count<400000){const e=q.matrixWorld.elements,still=e[0]===1&&e[5]===1&&e[10]===1&&!e[12]&&!e[13]&&!e[14];
      if(!still){if(q.parent===scene&&mine(e[12],-e[14])){const h=q.geometry.parameters?.height||0,m=moveOf(e[13]-h/2,e[13]+h/2,e[12],-e[14],P9);if(m)P9.out.push({q,how:[m.grow?{at:e[13]}:m],z:[e[13]],y:[q.position.y]})}}else if(!seen.has(T)){seen.add(T);gather(T,q.isPoints?null:q.geometry.index?.array||null,null,(v,y)=>y,T.count>4000)}}for(const c of q.children)walk(c)};walk(scene);
  P9.tags=labs.filter(l=>!l.sg&&mine(l.x,l.y)).map(l=>[l,l.z,moveOf(l.z,l.z,l.x,l.y,P9)]).filter(t=>t[2]);return P9}
const EDITS_MESH=new Set();
// an outside that arrives after its building was changed is fitted to it
let builtN=0;setInterval(()=>{const n=Object.values(ROOMS).filter(r=>r.built).length;if(n===builtN)return;builtN=n;for(const[i,e]of EDITS){const f=e.now.h/e.start.h;carry(e.parts,1);e.parts=partsOf(i);carry(e.parts,f);settle()}},400);
function carry({steps,out,tags},f){const go=rideAlong(steps,f),by=(m,z)=>m.roof!==undefined?m.roof*(f-1):m.at!==undefined?go(m.at)-m.at:go(z)-z;for(const p of out){if(p.q){p.q.position.y=p.y[0]+by(p.how[0],p.z[0]);p.q.updateMatrix();p.q.updateMatrixWorld(true);continue}const A=p.T.array;let lo=1e9,hi=0;for(let k=0;k<p.at.length;k++){const v=p.at[k];A[v*3+1]=p.y[k]+by(p.how[k],p.z[k])}
    if(!p.runs){p.runs=[];const S=[...p.at].sort((a,b)=>a-b);let a=S[0],e=a;for(const v of S){if(v>e+400){p.runs.push([a,e]);a=v}e=v}p.runs.push([a,e])}for(const[a,e]of p.runs)p.T.addUpdateRange(a*3,(e-a+1)*3);p.T.needsUpdate=true}for(const[l,z,m]of tags)l.z=z+by(m,z)}
const settle=()=>{shadowAt=null};
const undo=i=>{const e=EDITS.get(i);if(e){e.now=e.start;redo(i);settle()}};
