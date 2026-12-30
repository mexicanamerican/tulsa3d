// ---------- unpack the map ----------
async function unpack(){const r=await fetch(FILES.map);if(!r.ok)throw Error('map '+r.status);
  const D=JSON.parse(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).text()),C=D.far,F=[];
  // the plain houses come neighbor by neighbor, each one's place given as steps from the last (see build.mjs)
  for(let i=0,x=0,y=0;i<C[0].length;i++){x+=C[0][i];y+=C[1][i];F.push(x,y,C[2][i],C[3][i],C[4][i],C[5][i])}D.far=F;return D}
const dec=a=>{const o=[];let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];o.push([x/5,y/5])}return o};
const area=p=>{let s=0;for(let i=0,j=p.length-1;i<p.length;j=i++)s+=p[j][0]*p[i][1]-p[i][0]*p[j][1];return s/2};
const ring=a=>{const p=dec(a),n=p.length-1;if(p.length>3&&p[0][0]===p[n][0]&&p[0][1]===p[n][1])p.pop();return p};
const mid=p=>{let x=0,y=0;for(const q of p){x+=q[0];y+=q[1]}return[x/p.length,y/p.length]};
// ---------- one big mesh for everything built ----------
const P=[],N=[],F=[],C=[],Q=[],LF=[];let I=[];              // position, normal, facade data, colour+seed, bay width+wall length, 1 if it sits on LIFT, index
const rgb=h=>{const c=[(h>>16&255),(h>>8&255),h&255].map(v=>Math.pow(v/255,2.2)*255),l=c[0]*.3+c[1]*.6+c[2]*.1;return c.map(v=>lerp(l,v,.74))};
const OLD={0:()=>pick_('mid',1,0x8f5a43),4:()=>SHOP[0],6:()=>CIV,7:()=>DECO,8:()=>pick_('band',0,0)},sid=s=>s>9?s:OLD[s]?OLD[s]():10;
// which building each corner belongs to, by its line in the map from 1, or 0. Only kept when the page asks for it (window.TRACK) or a landmark's height was changed, so visitors hardly ever carry it
let WHO=window.TRACK?[]:null,who=0;
function vert(p,n,u,v,H,s,c,sd,b,l){WHO&&WHO.push(who);P.push(p[0],LIFT===null?p[2]:p[2]+LIFT-land(p[0],p[1]),-p[1]);LF.push(LIFT===null?0:1);N.push(n[0],n[2],-n[1]);F.push(u,v,H,s);C.push(c[0],c[1],c[2],sd);Q.push(b??1,l??1);return P.length/3-1}
function quad(a,b,c,d,o){const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];
  let l=Math.hypot(...n);if(l<1e-6){const g=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];n=[e[1]*g[2]-e[2]*g[1],e[2]*g[0]-e[0]*g[2],e[0]*g[1]-e[1]*g[0]];l=Math.hypot(...n)||1}n=n.map(v=>v/l);
  const w=Math.hypot(...e),h=Math.hypot(...f),k=o.u||0,z=o.v??a[2],q=[[k,z],[k+w,z],[k+w,z+h],[k,z+h]];const i=[a,b,c,d].map((p,j)=>vert(p,n,q[j][0],q[j][1],o.H??0,sid(o.s),o.c,o.sd||0,o.bw,o.L));I.push(i[0],i[1],i[2],i[0],i[2],i[3])}
// walls + roof from a footprint. o: s surface or recipe, c colour, sd seed, H total height for the facade, top:false to skip the roof, para: parapet
const facing=a=>'enws'[((Math.round((a-Math.PI/2-GRID)/(Math.PI/2))%4)+4)%4];   // which side of the street grid a wall faces
function prism(rings,z0,z1,o){const R=rings.map((r,i)=>{r=r.slice();if((area(r)>0)!==(i===0))r.reverse();return r});o={H:z1,...o};if(LIFT!==null&&z0===0)z0=footOf(R);const s=sid(o.s),d=s>15?RC[s].d:null;
  for(const r of R){const n=r.length,A=[],dir=[];for(let i=0;i<n;i++){const a=r[i],b=r[(i+1)%n];A.push(Math.hypot(b[0]-a[0],b[1]-a[1]));dir.push(Math.atan2(b[1]-a[1],b[0]-a[0]))}
    // a wall runs until the footprint really turns a corner; windows are fitted to whole walls
    const turn=i=>{let t=Math.abs(dir[i]-dir[(i+n-1)%n]);if(t>Math.PI)t=2*Math.PI-t;return t>.36};let st=0;for(let i=0;i<n;i++)if(turn(i)){st=i;break}
    for(let k=0;k<n;){let e=k+1;while(e<n&&!turn((st+e)%n))e++;let L=0;for(let j=k;j<e;j++)L+=A[(st+j)%n];const W=o.face?.[facing(dir[(st+k)%n])]||[s,o.c],D=W[0]>15?RC[W[0]].d:null,bw=D?L/Math.max(1,Math.round(L/D.bw)):1;let u=0;for(let j=k;j<e;j++){const i=(st+j)%n;if(A[i]>.05)quad([...r[i],z0],[...r[(i+1)%n],z0],[...r[(i+1)%n],z1],[...r[i],z1],{...o,s:W[0],c:W[1],u,v:z0-(o.base||0),bw,L});u+=A[i]}k=e}}
  if(o.top===false)return;let top=R,zt=z1;
  if(o.para){const inn=R.map(r=>offset(r,-.32));zt=z1-o.para;R.forEach((r,j)=>{const q=inn[j],n=r.length,cc=o.pc||o.c;for(let i=0;i<n;i++){const k=(i+1)%n;quad([...r[i],z1],[...r[k],z1],[...q[k],z1],[...q[i],z1],{s:10,c:cc,sd:o.sd});quad([...q[k],zt],[...q[i],zt],[...q[i],z1],[...q[k],z1],{s:10,c:cc,sd:o.sd})}});top=inn}
  const v2=top.map(r=>r.map(p=>new THREE.Vector2(p[0],p[1]))),all=top.flat(),b=P.length/3;const rs=o.rs??(s>15?s:10),rc=o.rc||o.c;
  for(const p of all)vert([...p,zt],[0,0,1],p[0],p[1],o.H,rs,rc,o.sd||0);for(const t of THREE.ShapeUtils.triangulateShape(v2[0],v2.slice(1)))I.push(b+t[0],b+t[1],b+t[2])}
// push every wall of a ring outward by k metres
function offset(r,k){const n=r.length;return r.map((p,i)=>{const a=r[(i+n-1)%n],b=r[(i+1)%n];let x1=p[0]-a[0],y1=p[1]-a[1],x2=b[0]-p[0],y2=b[1]-p[1];const l1=Math.hypot(x1,y1)||1,l2=Math.hypot(x2,y2)||1;x1/=l1;y1/=l1;x2/=l2;y2/=l2;let nx=y1+y2,ny=-x1-x2;const l=Math.hypot(nx,ny);if(l<.2)return[p[0]+y1*k,p[1]-x1*k];nx/=l;ny/=l;const m=Math.min(2.2,1/Math.max(.3,nx*y1-ny*x1));return[p[0]+nx*k*m,p[1]+ny*k*m]})}
const ccw=r=>area(r)>0?r:r.slice().reverse();
// a stepped stone ledge around a building: out metres deep, h tall, its top at z
function ledge(r,z,out,h,c,sd=0,dent=false){r=ccw(r);const o={s:10,c,sd,top:false},n=r.length,st=[[.30,1,.62],[.62,.62,.30],[1,.30,0]];let prev=r,pz=z-h;
  for(const[k,a,b]of st){const q=offset(r,out*k),y0=z-h*a,y1=z-h*b;for(let i=0;i<n;i++){const j=(i+1)%n;quad([...q[i],y0],[...prev[i],y0],[...prev[j],y0],[...q[j],y0],o);quad([...q[i],y0],[...q[j],y0],[...q[j],y1],[...q[i],y1],o)}prev=q}
  for(let i=0;i<n;i++){const j=(i+1)%n;quad([...prev[i],z],[...prev[j],z],[...r[j],z],[...r[i],z],o)}
  if(dent)for(let i=0;i<n;i++){const a=r[i],b=r[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.floor(l/1.1);if(m<3)continue;const an=Math.atan2(b[1]-a[1],b[0]-a[0]),nx=Math.sin(an),ny=-Math.cos(an);for(let k=0;k<m;k++){const t=(k+.5)/m;prism([rect(lerp(a[0],b[0],t)+nx*out*.3,lerp(a[1],b[1],t)+ny*out*.3,.42,out*.6,an)],z-h*1.12,z-h*.60,{s:10,c,sd,top:false})}}}
const rot=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
const rect=(cx,cy,w,d,a=0)=>[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(p=>{const q=rot(...p,a);return[cx+q[0],cy+q[1]]});
const circ=(cx,cy,r,n=20,ry=r,a=0)=>Array.from({length:n},(_,i)=>{const t=i/n*6.28318,q=rot(Math.cos(t)*r,Math.sin(t)*ry,a);return[cx+q[0],cy+q[1]]});
const scale=(p,k)=>{const c=mid(p);return p.map(q=>[c[0]+(q[0]-c[0])*k,c[1]+(q[1]-c[1])*k])};
function loft(p0,z0,p1,z1,o,cap=true){for(let i=0;i<p0.length;i++){const j=(i+1)%p0.length;quad([...p0[i],z0],[...p0[j],z0],[...p1[j],z1],[...p1[i],z1],o)}if(cap)prism([p1],z1-.01,z1,{...o,top:true,rs:o.s,rc:o.c})}
function dome(cx,cy,r,z,h,o,n=20,m=6){for(let k=0;k<m;k++){const a=k/m*1.5708,b=(k+1)/m*1.5708;loft(circ(cx,cy,r*Math.cos(a),n),z+h*Math.sin(a),circ(cx,cy,Math.max(.02,r*Math.cos(b)),n),z+h*Math.sin(b),o,false)}}
// ---------- height map: tap-to-name, camera clearance, street collisions ----------
const HG=2.5,HN=1280,HO=1600,info=[null];
// places too far out for the main map bring a patch of their own: its corner, and how many squares each way (city.json)
const PATCH=[];{let at=HN*HN;for(const[x,y,nx,ny]of CITY.patches||[]){PATCH.push({x,y,nx,ny,at});at+=nx*ny}PATCH.size=at}
const patchAt=(x,y)=>{for(const q of PATCH)if(x>q.x&&x<q.x+q.nx*HG&&y>q.y&&y<q.y+q.ny*HG)return q.at+((y-q.y)/HG|0)*q.nx+((x-q.x)/HG|0);return-1};
const hmap=new Float32Array(PATCH.size),imap=new Uint16Array(PATCH.size);
const hi=(x,y)=>{const i=(x+HO)/HG|0,j=(y+HO)/HG|0;return i<0||j<0||i>=HN||j>=HN?patchAt(x,y):j*HN+i},heightAt=(x,y)=>{const k=hi(x,y);return k<0?0:hmap[k]};
const HM=new Uint8Array(HRN*HRN*4),hcell=HR/HRN;     // colour + height, for reflections and sky occlusion
function fill(rings,cell,org,n,f){let y0=1e9,y1=-1e9;for(const r of rings)for(const q of r){y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}
  const j0=Math.max(0,Math.ceil((y0+org)/cell-.5)),j1=Math.min(n-1,Math.floor((y1+org)/cell-.5));for(let j=j0;j<=j1;j++){const y=(j+.5)*cell-org,X=[];for(const p of rings)for(let i=0,k=p.length-1;i<p.length;k=i++){const a=p[i],b=p[k];if((a[1]>y)!==(b[1]>y))X.push((b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])}
    X.sort((a,b)=>a-b);for(let k=0;k+1<X.length;k+=2){const i0=Math.max(0,Math.ceil((X[k]+org)/cell-.5)),i1=Math.min(n-1,Math.floor((X[k+1]+org)/cell-.5));for(let i=i0;i<=i1;i++)f(j*n+i,i,j)}}}
function mark(p,h,name,col,holes){let id=0;const L=LIFT,up=(i,j,c,o,f)=>L===null?h:h+L-land((i+.5)*c-o,(f?HRN-1-j+.5:j+.5)*c-o);if(name){info.push({name,h,c:mid(p)});id=info.length-1}
  fill([p],HG,HO,HN,(k,i,j)=>{const z=up(i,j,HG,HO);if(z>=hmap[k]){hmap[k]=z;if(id)imap[k]=id}});const c=(col||[150,140,125]).map(v=>Math.sqrt(clamp(v/255,0,1))*255|0);
  fill(holes?[p,...holes]:[p],hcell,HR/2,HRN,(k,i,j)=>{const q=((HRN-1-j)*HRN+i)*4,hh=clamp(Math.round(up(i,j,hcell,HR/2)),0,255);if(hh>=HM[q+3]){HM[q]=c[0];HM[q+1]=c[1];HM[q+2]=c[2];HM[q+3]=hh}});return id}
// textures made from the height map once everything is standing
function heightTextures(){const tex=(d,n,f,mip,lf)=>{const t=new THREE.DataTexture(d,n,n,f);t.magFilter=lf?THREE.LinearFilter:THREE.NearestFilter;t.minFilter=mip?THREE.LinearMipmapLinearFilter:t.magFilter;t.generateMipmaps=!!mip;t.needsUpdate=true;return t};
  U.uHT.value=tex(HM,HRN,THREE.RGBAFormat,true);const n=256,k=HRN/n,a=new Uint8Array(n*n),m=new Uint8Array(n*n);for(let j=0;j<HRN;j++)for(let i=0,p=j*HRN*4+3,b=(j/k|0)*n;i<HRN;i++,p+=4){const q=b+(i/k|0),v=HM[p];if(v>a[q])a[q]=v}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){let v=0;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const X=i+x,Y=j+y;if(X>=0&&Y>=0&&X<n&&Y<n)v=Math.max(v,a[Y*n+X])}m[j*n+i]=v}U.uHC.value=tex(m,n,THREE.RedFormat);
  const S=512,r=HRN/S,h=new Float32Array(S*S),ao=new Uint8Array(S*S).fill(255);for(let j=0;j<S;j++)for(let i=0;i<S;i++){let v=0;for(let y=1;y<r;y+=2)for(let x=1;x<r;x+=2)v+=HM[((j*r+y)*HRN+i*r+x)*4+3];h[j*S+i]=v/4}
  // flat arrays, not a list of lists: this loop runs 10 million times while the city loads
  const DX=new Int32Array(40),DY=new Int32Array(40),DD=new Float64Array(40);let c=0;for(let t=0;t<8;t++)for(const d of[1,2,4,8,15]){DX[c]=Math.round(Math.cos(t*.7854)*d);DY[c]=Math.round(Math.sin(t*.7854)*d);DD[c++]=d*5}
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){let s=0;for(let c=0;c<40;){let q=0;for(const e=c+5;c<e;c++){const X=i+DX[c],Y=j+DY[c];if(X<0||Y<0||X>=S||Y>=S)continue;const v=h[Y*S+X]/DD[c];if(v>q)q=Math.fround(v)}s+=q*q/(1+q*q)}ao[j*S+i]=255*(1-.70*s/8)}U.uAO.value=tex(ao,S,THREE.RedFormat,false,true);
  const rc=new THREE.DataTexture(new Float32Array(RC.flat()),RW,RC.length,THREE.RGBAFormat,THREE.FloatType);rc.magFilter=rc.minFilter=THREE.NearestFilter;rc.needsUpdate=true;U.uRC.value=rc}
async function wallTextures(){let im=new Image();im.src=FILES.tex;try{await im.decode()}catch{im=new Image();im.src=FILES.texj;await im.decode()}   // phones from before 2022 can't read the small one
  const c=document.createElement('canvas');c.width=512;c.height=2048;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);
  const t=new THREE.DataArrayTexture(new Uint8Array(x.getImageData(0,0,512,2048).data.buffer),512,512,4);t.format=THREE.RGBAFormat;t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;U.uTX.value=t}
const GRID=CITY.grid;                                  // downtown is laid out square to the railroad, not to north
function recipeFor(s,sd,H,A,core){const K=k=>KIND[k][sd%KIND[k].length];
  if(s===3)return[GAR,[0xb7b0a3,0xa8a297,0xc2b9a8,0x9c968b][sd%4]];if(s===5)return[HOUSE,[0xcfc8ba,0xb9b4a8,0x9fa8a6,0xd8d2c4,0xa58f78,0x8b8f88,0x8a5a48][sd%7]];if(s===9)return[BARN,[0xb4b6b4,0x9aa0a0,0xc4bfb2][sd%3]];if(s===6)return[CIV,K('stone')];if(s===2)return[pick_('glass',sd,0),0x8d979c];
  if(s===4){const c=sd%3===0?K('stuc'):K('brick');return[H>7.4?pick_('brickLow',sd,c):SHOP[sd%3],c]}
  if(s===8)return[pick_('band',sd,0),K('conc')];if(s===7)return sd%2?[pick_('mid',sd,K('stone')),K('stone')]:[DECO,K('stone')];
  if(H>14&&sd%5===0)return[pick_('apt',sd,K('brick')),K('brick')];const c=sd%4===1?K('stone'):K('brick');return[H<13?pick_('brickLow',sd,c):pick_('mid',sd,c),c]}
const heroRing={},heroTop={};       // the outline of a building with a recipe, and its pieces, tallest first
// build on top of one of those, at heights counted from where its measured height is
const seat=id=>{const t=heroTop[id]?.[0];LIFT=t?t.L-t.sh:null};
// a recipe, and those of the sides that look different: face:{n:{ww:.3}} changes only what it names
const wallOf=h=>{if(h.id===undefined){h.id=RX(h.r);if(h.face){h.faces={};for(const q in h.face){const{k,...r}=h.face[q];h.faces[q]=[RX({...h.r,...r}),rgb(k??h.k)]}}}return h};
function buildings(D){const kit=[],slant=changed(D);D.B.forEach((b,i)=>{who=i+1;building(b,kit)});for(const[l,w,...k]of kit){if(slant.has(w))continue;LIFT=l;who=w;roofKit(...k)}for(const[w,[id,kind]]of slant)for(const q of heroTop[id]||[]){LIFT=q.L;who=w;roofOn(q.r,q.H,kind,HERO[id].k)}LIFT=null;who=0}
// Buildings changed in the designer (changes.json in the city's folder, put by line in city.mjs): [line, {f: height, times this, k: wall color, r: walls, low: walls of its lower wings, all: every side the same, roof, up: it has parts drawn by hand, so it is changed after everything stands, in changedLate}].
// Each gets a recipe of its own, on top of the one it had. Gives back the ones with a pitched roof
function changed(D){const slant=new Map();for(const[n,{f=1,k,r,low,all,roof,up:late}]of D.ch||[]){if(late)continue;const b=D.B[n],was=HERO[b[6]],key=was?b[6]:'line'+(n+1),sh=baseOf(ring(b[3][0])).sh,up=z=>z&&((z/5-sh)*f+sh)*5,tilt=roof==='hip'||roof==='gable';if(was)wallOf(was);
  b[0]=(Math.max(2.3,b[0]/5-sh)*f+sh)*5;if(b[7])b[7]=b[7].filter(q=>!tilt||!q[1]).map(([z,u,...q])=>[up(z),up(u),...q]);b[6]=key;
  const he=HERO[key]={...was,k,r,id:RX(r),faces:all?undefined:was?.faces,plain:!was||was.plain};if(low)he.low=low.map(([z,q])=>[z*f,{r:q,k}]);if(was?.mass)he.mass=()=>was.mass().map(q=>({...q,z:q.z*f,u:q.u*f}));if(tilt)slant.set(n+1,[key,roof])}return slant}
// one building, from its line in the map and its recipe if it has one. What stands on its roof goes into kit, to be built after
function building([h,s,c,rs,sd,name,oid,pc],kit){const Rg=rs.map(ring).filter(r=>r.length>2);if(!Rg.length)return;
  {const c=name&&CARDS.find(c=>c.instead?.[name]);if(c){c.instead[name](name,sd);return}}   // drawn by hand
  const ft=baseOf(Rg[0]),sh=ft.sh,he=HERO[oid],ms=he?.mass?.(),H=ms?ms[0].z:Math.max(2.3,h/5-sh),A=Math.abs(area(Rg[0])),dist=Math.hypot(...mid(Rg[0])),core=dist<1150;let id,k;
  if(he){id=wallOf(he).id;k=he.k;heroRing[oid]=Rg[0]}else{[id,k]=recipeFor(s,sd,H,A,core);if(c)k=c}
  // measured roofs: a building is one piece, or several that stand side by side, with penthouses on top and open courts between. The tallest comes first
  const all=ms||(pc?pc.map(([z,u,...r])=>({z:z&&Math.max(2.3,z/5-sh),u:u&&u/5-sh,r:r.map(ring)})).filter(q=>q.r[0]?.length>2):[{z:H,u:0,r:Rg}]),pent=all.filter(q=>q.u).map(q=>q.r[0]),col=rgb(k);
  LIFT=ft.L;for(const{z,u,r}of all){const a=Math.abs(area(r[0])),lo=he?.low?.find(q=>z<q[0])?.[1]||he;
    if(!z){LIFT=null;mark(r[0],.6);LIFT=ft.L;continue}
    if(u){prism(r,u-1.5,z,{s:10,c:rgb(d0(RC[id].d,k)).map(v=>v*.9),sd});mark(r[0],z,name,col);ledge(r[0],z,.12,.4,rgb(0xb3ada1),sd);continue}
    const i=lo?wallOf(lo).id:z===H||z>13||s===3||s===5?id:recipeFor(z<9.5&&s!==2&&s!==6?4:s,sd,z,a,core)[0],d=RC[i].d,cl=lo?rgb(lo.k):col,para=core&&s!==5&&a>120?(z>25?1.3:.85):0;
    prism(r,0,z,{s:i,c:cl,sd,para,pc:rgb(d0(d,lo?lo.k:k)),face:lo?.faces});
    const g=d.ww*d.wh;mark(r[0],z,name,d.bw&&s!==5?cl.map((v,i)=>lerp(v,v*.35+d.t[i]*22,g*.55)):cl,r.slice(1));
    const plain=core&&z>9&&s!==5&&s!==9&&s!==3&&d.tx<2&&a<4200,lip=!lo?.cn&&plain&&d.b[0]>4&&d.b[0]<z-3;   // a stone ledge over the ground floor
    if(he){(heroTop[oid]??=[]).push({r:r[0],H:z,L:ft.L,sh,who});if(name&&z===H&&!he.plain)info[info.length-1].tag=1}
    if(z===H&&name&&core&&s!==5&&A>60)named.push({n:name,lip,r:Rg[0],H,d,sd,L:ft.L,id:oid,signed:!!he?.sg||!!CITY.signed?.includes(name)});
    if(lo?.cn)lo.cn.forEach(([y,o,t,cc],n)=>{if(!n||y<z-4)ledge(r[0],n?y:z,o,t,rgb(cc),sd,o>.85)});   // the first is the one along the top
    else if(plain){const cc=rgb(d.c[2]===0x888888?k:d.c[2]);ledge(r[0],z,sd%3?.55:.8,sd%3?.8:1.2,cc,sd,z>13);if(lip)ledge(r[0],d.b[0]+.1,.28,.5,rgb(d.b[2]),sd)}
    if(s===5&&r[0].length<=6&&a<330){const q=r[0],t=scale(q,.12);loft(scale(q,1.05),z,t,z+2.6,{s:10,c:rgb([0x4a4038,0x5a4d42,0x3f3b39][sd%3]),sd},false)}
    else if(core&&a>200&&s!==3)kit.push([ft.L,who,r[0],z-para,a,sd,z,pent]);else if(z>8&&a>350&&s!==6)kit.push([ft.L,who,r[0],z-para,a,sd,z,pent]);
    if(s===3&&core)deckCars.push([r[0],z-para,ft.L])}LIFT=null}
// the ones with hand-drawn parts: put up as they were measured, then changed whole
async function changedLate(D){const L=(D.ch||[]).filter(c=>c[1].up);if(!L.length)return;try{await fetchRoom('redo');scene.updateMatrixWorld(true);for(const[n,{f,k,r,all,roof}]of L)redo(n+1,{h:settingsOf(n+1).h*f,k,r,wall:all&&'all',roof});settle()}catch(e){console.warn('changed landmarks',e)}}
// ---------- pitched roofs ----------
// corners that matter: the ones where the wall really turns
const corners=r=>{const q=ccw(r).filter((p,i,A)=>{const a=A[(i+A.length-1)%A.length],b=A[(i+1)%A.length],u=[p[0]-a[0],p[1]-a[1]],v=[b[0]-p[0],b[1]-p[1]],l=Math.hypot(...u)*Math.hypot(...v);return l>.01&&Math.abs(u[0]*v[1]-u[1]*v[0])/l>.12});return q};
const bulges=r=>r.every((p,i)=>{const a=r[(i+r.length-1)%r.length],b=r[(i+1)%r.length];return(p[0]-a[0])*(b[1]-p[1])-(p[1]-a[1])*(b[0]-p[0])>-.01});
function roofOn(r0,z,kind,k){let r=corners(r0);if(!bulges(r))return;const o={s:10,c:rgb(0x4b443d)},w={s:10,c:rgb(k)},L=r.map((p,i)=>{const q=r[(i+1)%r.length];return Math.hypot(q[0]-p[0],q[1]-p[1])});
  if(r.length!==4){loft(scale(r,1.03),z,scale(r,.14),z+Math.min(9,Math.sqrt(Math.abs(area(r)))*.24),o);return}
  if(L[0]+L[2]<L[1]+L[3])r=[r[1],r[2],r[3],r[0]];const wide=(Math.hypot(r[2][0]-r[1][0],r[2][1]-r[1][1])+Math.hypot(r[0][0]-r[3][0],r[0][1]-r[3][1]))/2,up=Math.min(9,wide*.32),e=scale(r,1.03),half=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let p=half(e[1],e[2]),q=half(e[3],e[0]);
  if(kind==='hip'){const l=Math.hypot(p[0]-q[0],p[1]-q[1]),t=Math.min(.48,wide*.5/l),p1=[lerp(p[0],q[0],t),lerp(p[1],q[1],t)];q=[lerp(q[0],p[0],t),lerp(q[1],p[1],t)];p=p1}
  const T=z+up,E=(a,h)=>[...a,h];quad(E(e[0],z),E(e[1],z),E(p,T),E(q,T),o);quad(E(e[2],z),E(e[3],z),E(q,T),E(p,T),o);quad(E(e[1],z),E(e[2],z),E(p,T),E(p,T),kind==='hip'?o:w);quad(E(e[3],z),E(e[0],z),E(q,T),E(q,T),kind==='hip'?o:w)}
const d0=(d,k)=>d.c[1]===0&&d.c[2]!==0x888888?d.c[2]:k;
const deckCars=[];
// lift houses, air handlers, fans, ducts and vents, placed where the roof really is
function roofKit(r,z,A,sd,H,pent=[]){let s=sd*7919+1;const rn=()=>(s=(s*16807)%2147483647)/2147483647,xs=r.map(q=>q[0]),ys=r.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),used=[];
  const put=(w,d)=>{for(let t=0;t<9;t++){const x=lerp(x0,x1,.12+.76*rn()),y=lerp(y0,y1,.12+.76*rn());const q=rect(x,y,w+2,d+2,-.412+(1.5708-.412>0?0:0));if(q.every(p=>inPoly(...p,r)&&!pent.some(u=>inPoly(...p,u)))&&!pent.some(u=>u.some(p=>inPoly(...p,q)))&&used.every(u=>Math.hypot(u[0]-x,u[1]-y)>u[2]+Math.hypot(w,d)/2)){used.push([x,y,Math.hypot(w,d)/2]);return[x,y]}}return null};
  const g=rgb([0xa9a79f,0xbdbbb2,0x8f8d86][sd%3]),dk=rgb(0x3a3937),a=-.412,big=H>26,S=Math.sqrt(A);
  if((big||A>500)&&!pent.length){const w=big?S*.34:4.2,d=big?S*.26:3.4,h=big?5.2:3,p=put(w,d);if(p){prism([rect(...p,w,d,a)],z,z+h,{s:10,c:rgb(big?0xb3ada1:0x9b9284),sd});if(big){for(let i=0;i<3;i++)prism([circ(p[0]+(i-1)*w*.28,p[1],1.5,12)],z+h,z+h+1.3,{s:10,c:g});prism([circ(p[0]+w*.4,p[1]+d*.3,.09,5)],z+h,z+h+9,{s:10,c:dk,top:false})}}}
  const n=Math.min(11,2+(A/230|0));for(let i=0;i<n;i++){const k=rn();if(k<.55){const w=1.6+rn()*2.6,d=1.4+rn()*1.3,h=1.1+rn()*.9,p=put(w,d);if(!p)continue;prism([rect(...p,w,d,a)],z+.25,z+h,{s:10,c:g,sd:i});prism([circ(p[0],p[1],Math.min(w,d)*.34,10)],z+h,z+h+.14,{s:10,c:dk});if(rn()<.5){const q=rot(w/2+1.3,0,a);prism([rect(p[0]+q[0],p[1]+q[1],2.8,.6,a)],z+.4,z+.95,{s:10,c:rgb(0xc9c9c4)})}}
    else{const p=put(.6,.6);if(p)prism([circ(...p,.16+rn()*.25,7)],z,z+.7+rn()*.8,{s:10,c:k<.8?g:dk})}}}
const inPoly=(x,y,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
// ---------- streets ----------
const curbs=[];let roads=[],routes=[];
function ribbon(p,z,w,kls,T){const n=p.length;let s=0;const base=T.p.length/3;for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)],c=p[i];let dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;let k=1;
    if(i&&i<n-1){const ex=c[0]-a[0],ey=c[1]-a[1],m=Math.hypot(ex,ey)||1;k=1/Math.max(.6,Math.abs((ex*dx+ey*dy)/m))}
    if(i)s+=Math.hypot(c[0]-p[i-1][0],c[1]-p[i-1][1]);const y=z?z[i]+.08:0;for(const q of[-1,1]){T.p.push(c[0]-dy*w/2*q*-1*k,y,-(c[1]+dx*w/2*q*-1*k));T.r.push(q*w/2,s,w/2,kls)}
    if(i){const e=base+i*2;T.i.push(e-2,e-1,e,e-1,e+1,e)}}}
const geo=(T,r='aR')=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(T.p),3));const n=new Float32Array(T.p.length);for(let i=1;i<n.length;i+=3)n[i]=1;g.setAttribute('normal',new THREE.BufferAttribute(n,3));if(T.r)g.setAttribute(r,new THREE.BufferAttribute(new Float32Array(T.r),4));g.setIndex(T.i);return g};
function streets(D,scene){const flat={p:[],r:[],i:[]},up={p:[],r:[],i:[]};
  roads=D.R.map(([c,w,o,b,p,z])=>({c,w:w/10,o,b,p:dec(p),z:z.length?z.map(v=>v/10):null}));
  for(const r of roads)[r.q,r.y]=dense(r.p,r.z);
  const near=r=>Math.min(...r.p.map(q=>Math.max(Math.abs(q[0]),Math.abs(q[1]))))<1450;
  for(const r of roads)if(!r.z&&r.c>0&&r.c<4&&near(r))ribbon(r.q,null,r.w+6,8,flat);
  for(const c of[5,3,4,2,1,0,7])for(const r of roads)if(!r.z&&r.c===c)ribbon(r.q,null,r.w,c+(r.o?10:0),flat);
  for(const j of D.J){const[x,y]=[j[0]/5,j[1]/5],r=j[2]/10,b=flat.p.length/3;for(const q of circ(x,y,r*1.06,14)){flat.p.push(q[0],0,-q[1]);flat.r.push(0,q[1],0,3.4)}for(let i=1;i<13;i++)flat.i.push(b,b+i,b+i+1);
    if(Math.hypot(x,y)<1250)for(let i=3;i<j.length;i+=3){const a=j[i]*Math.PI/180,w=j[i+1]/10,c=[x+Math.cos(a)*(r+2.6),y+Math.sin(a)*(r+2.6)],d=[x+Math.cos(a)*(r+5.4),y+Math.sin(a)*(r+5.4)];if(w>8)ribbon([c,d],null,w-1.2,9,flat)}}
  flat.i=bend(flat.i,flat.p,[[flat.r,4]]);
  const conc=rgb(0xa39c90),o={s:10,c:conc,sd:40};
  for(const r of roads)if(r.z){ribbon(r.q,r.y,r.w,r.c+(r.o?10:0),up);const n=r.p.length;for(let i=1;i<n;i++){const a=r.p[i-1],b=r.p[i],za=r.z[i-1],zb=r.z[i];if(za+zb<.3)continue;const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*r.w/2,ny=(b[0]-a[0])/l*r.w/2,t=r.b?1.5:99,la=Math.max(0,za-t),lb=Math.max(0,zb-t);
      quad([a[0]-nx,a[1]-ny,la],[b[0]-nx,b[1]-ny,lb],[b[0]-nx,b[1]-ny,zb],[a[0]-nx,a[1]-ny,za],o);quad([b[0]+nx,b[1]+ny,lb],[a[0]+nx,a[1]+ny,la],[a[0]+nx,a[1]+ny,za],[b[0]+nx,b[1]+ny,zb],o);
      if(r.b){quad([a[0]+nx,a[1]+ny,la],[b[0]+nx,b[1]+ny,lb],[b[0]-nx,b[1]-ny,lb],[a[0]-nx,a[1]-ny,la],o);if(za>4&&i%2&&r.c!==7)for(const k of r.w>9?[-.55,.55]:[0])prism([circ(a[0]+nx*k,a[1]+ny*k,.75,8)],0,la,{...o,top:false})}}}
  const fl=new THREE.Mesh(geo(flat),mat({...ROAD,depthWrite:false}));fl.renderOrder=-5;const el=new THREE.Mesh(geo(up),mat({...ROAD,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));fl.receiveShadow=el.receiveShadow=true;scene.add(tile(fl,800,1e9,i=>{const c=flat.r[i*4+3];return c===8?0:c===9||c>3&&c<4?2:1}),tile(el,800))   // sidewalks, then roads, then corners and crossings
  routes=D.T.map(([c,o,w,p,z])=>{p=dec(p);const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return{c,o,w:w/10,p,z:z.length?z.map(v=>v/10):null,L,len:L[L.length-1]}})}
// the ground itself: a net, fine downtown and wider toward the horizon
function groundMesh(){const X=[];let v=0;while(v<13000){X.push(v);v+=v<1050?LNC:v<1560?LNC*3:v<6100?200:1400}X.push(13000);const L=[...X.slice(1).reverse().map(v=>-v),...X],n=L.length,p=new Float32Array(n*n*3),m=new Float32Array(n*n*3),I=new Uint32Array((n-1)*(n-1)*6);let k=0;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=(j*n+i)*3;p[q]=L[i];p[q+2]=L[j];m[q+1]=1;if(i<n-1&&j<n-1){const a=j*n+i;I[k++]=a;I[k++]=a+n;I[k++]=a+1;I[k++]=a+1;I[k++]=a+n;I[k++]=a+n+1}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(m,3));g.setIndex(new THREE.BufferAttribute(I,1));return g}
function ground(D,scene){const g=new THREE.Mesh(groundMesh(),mat(GROUND));g.renderOrder=-10;g.receiveShadow=true;scene.add(tile(g,800));let ord=-9.5;
  for(const k of['res','park','lot','pitch','sand','water']){const T={p:[],i:[]};for(const poly of D.G[k]||[]){const R=poly.map(ring).filter(r=>r.length>2);if(!R.length)continue;if(area(R[0])<0)R[0].reverse();for(const h of R.slice(1))if(area(h)>0)h.reverse();const b=T.p.length/3,v=R.map(r=>r.map(p=>new THREE.Vector2(...p)));for(const q of R.flat())T.p.push(q[0],0,-q[1]);for(const t of THREE.ShapeUtils.triangulateShape(v[0],v.slice(1)))T.i.push(b+t[0],b+t[1],b+t[2])}
    T.i=bend(T.i,T.p,[]);const m=new THREE.Mesh(geo(T),mat({...(k==='water'?WATER:LAYERS[k]),depthWrite:false}));m.renderOrder=ord+=.5;m.receiveShadow=true;if(T.i.length)scene.add(tile(m,1600))}}
// ---------- the rest of the city, as simple blocks out to the horizon ----------
function suburbs(D,scene){const n=D.far.length/6,g=new THREE.BoxGeometry(1,1,1).translate(0,.5,0),m=mat({color:`float sd=h1(floor(vI.xy*3.1));vec3 c=N.y>.5?mix(vec3(.15,.125,.11),vec3(.33,.30,.27),h1(vI.xy)):mix(vec3(.48,.43,.36),vec3(.30,.20,.15),sd);
    vec2 q=vec2(dot(vW.xz,vec2(N.z,-N.x)),vW.y);if(N.y<.5){vec2 g=q/vec2(3.4,3.3),f=fract(g);float w=max(fwidth(g.x),fwidth(g.y)),l=smoothstep(.4,1.2,w);float k=mix(step(.3,f.x)*step(f.x,.7)*step(.35,f.y)*step(f.y,.8),.2,l);float on=mix(step(h1(floor(g)+vI.xy),.34*uLit),.10*uLit,l)*pw(vI.xy);c=mix(c,vec3(.05),k*.8);glow+=k*on*mix(vec3(1.,.6,.28),vec3(1.,.85,.65),sd)*1.1;}
    diffuseColor.rgb=c;glow+=c*uN*vec3(.022,.014,.011);`,vd:'varying vec2 vI;',vm:'vI=instanceMatrix[3].xz;',fd:'varying vec2 vI;'}),im=new THREE.InstancedMesh(g,m,n),M=new THREE.Matrix4(),R=new THREE.Matrix4();
  const own=CARDS.filter(c=>c.hollow);for(const c of own)c.hid=[];
  for(let i=0;i<n;i++){const[x,y,w,d,a,h]=D.far.slice(i*6,i*6+6);M.makeRotationY(a*Math.PI/180);R.makeScale(w,h,d);M.multiply(R);M.setPosition(x,0,-y);im.setMatrixAt(i,M);for(const c of own)if(c.hollow(x,y))c.hid.push(i)}scene.add(farM=tile(im,1600))}
// take away the plain blocks that stood in for a place, once the real thing is there
let farM=null;function clearHollow(k){const L=CARD[k].hid;if(!farM||!L||!L.length)return;const M=new THREE.Matrix4().makeScale(0,0,0);for(const i of L)farM.setMatrixAt(i,M);L.length=0;shadowAt=null}
// ---------- lights: every glow in the scene is a point here, plus a painted map of the pools on the ground ----------
const L={p:[],c:[],d:[]};const spots=[];             // position, colour, [size, kind, phase, 0]
const light=(x,y,z,c,size=1,kind=0,ph=rnd())=>{L.p.push(x,LIFT===null?z:z+LIFT-land(x,y),-y);L.c.push(...c);L.d.push(size,kind,ph)};
const WARM=[1,.60,.27],LED=[1,.84,.62],WHITE=[.85,.93,1];
function lamps(D,scene){const poles=[],put=(x,y,z,c,k=1,pole=true,ac=false,an=0)=>{light(x+(ac?0:Math.cos(an)*2.3),y+(ac?0:Math.sin(an)*2.3),z+(ac?4.2:8.6),c,(ac?1.0:1.5)*k);if(z<1)spots.push([x,y,c,17*k,.62]);if(pole&&Math.hypot(x,y)<1250)(ac?lampA:lampC).push([x,y,an,z])};
  for(let i=0;i<D.lamp.length;i+=2)put(D.lamp[i]/5,D.lamp[i+1]/5,0,LED,1,true,true);
  for(const r of roads){if(r.c>4)continue;const m=mid(r.p),d=Math.hypot(...m);const core=d<1250,gap=r.c===0?58:core?r.c<3?31:44:d<2600?95:190,off=r.c===0?r.w/2-1:r.w/2+1.6;let s=(m[0]*7.3+m[1]*3.1)%gap;if(s<0)s+=gap;let side=1,t=0;
    for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!l)continue;const nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l;for(;t+l>s;s+=gap){const k=(s-t)/l,z=r.z?lerp(r.z[i-1],r.z[i],k):0,x=lerp(a[0],b[0],k)+nx*off*side,y=lerp(a[1],b[1],k)+ny*off*side;side*=-1;if(z<1&&heightAt(x,y)>1)continue;put(x,y,z,r.c===0||r.c===4?WARM:core&&r.c<3?LED:rnd()<.7?WARM:LED,core?1:1.15,r.c!==4,d<900&&r.c>1&&r.c<4,Math.atan2(-ny*-side,-nx*-side))}t+=l}}
  for(let i=0;i<9000;i++){const a=rnd()*6.283,d=4300+Math.pow(rnd(),.8)*7200;let x=Math.cos(a)*d,y=Math.sin(a)*d;const g=805;if(rnd()<.62){if(rnd()<.5)x=Math.round(x/g)*g+rnd()*14;else y=Math.round(y/g)*g+rnd()*14}light(x,y,7,rnd()<.62?WARM:rnd()<.6?LED:WHITE,1.5+rnd())}
  for(let i=0;i<D.sig.length;i+=2)if(Math.hypot(D.sig[i],D.sig[i+1])/5>1250)light(D.sig[i]/5,D.sig[i+1]/5,5.6,[1,1,1],.62,1);
  }
function lightmap(){const S=2048,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),k=S/LMS;x.fillStyle='#000';x.fillRect(0,0,S,S);x.globalCompositeOperation='lighter';const cache={};
  for(const[px,py,col,r,a]of spots){const u=(px+LMS/2)*k,v=(LMS/2-py)*k,R=r*k*1.5;if(u<-R||v<-R||u>S+R||v>S+R)continue;const key=col+'|'+a;let s=cache[key];if(!s){s=cache[key]=document.createElement('canvas');s.width=s.height=64;const y=s.getContext('2d'),g=y.createRadialGradient(32,32,0,32,32,32),q=f=>`rgba(${col.map(v=>v*255|0)},${f*a})`;g.addColorStop(0,q(1));g.addColorStop(.3,q(.62));g.addColorStop(.65,q(.2));g.addColorStop(1,q(0));y.fillStyle=g;y.fillRect(0,0,64,64)}x.drawImage(s,u-R,v-R,R*2,R*2)}
  const t=new THREE.CanvasTexture(c);t.flipY=false;t.colorSpace=THREE.NoColorSpace;t.generateMipmaps=true;return t}
const PV=GLAND+`uniform float uT,uN,uPx,uFog,uPw;attribute vec3 aC;attribute vec3 aD;varying vec3 vC;varying float vA;
void main(){vec4 m=viewMatrix*onLand(vec4(position,1.));float d=-m.z;gl_Position=projectionMatrix*m;float s=aD.x*uPx*820./max(d,1.);float mn=1.5*min(uPx,2.);float a=min(1.,pow(s/mn,.62));gl_PointSize=clamp(s,mn,46.*uPx);vec3 c=aC;float k=aD.y;
 if(k==1.){float p=fract(uT/38.+aD.z*.5);c=p<.45?vec3(.1,1.,.45):p<.52?vec3(1.,.65,.1):vec3(1.,.08,.04);}
 if(k==2.)a*=pow(.5+.5*sin(uT*2.1+aD.z*6.28),3.)*1.4;
 vA=a*(k==3.?1.:uN*step(fract(sin(dot(floor(position.xz/118.),vec2(12.99,78.23)))*4375.5),uPw+.02))*exp(-pow(d*uFog*.8,1.3));vC=c;}`;
const PF=`varying vec3 vC;varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;float a=exp(-r*r*5.)*.55+smoothstep(.34,.12,r)*2.6;gl_FragColor=vec4(vC*a*vA*(1.-smoothstep(.85,1.,r)),1.);}`;
function points(p,c,d,dyn){const g=new THREE.BufferGeometry(),A=(n,a)=>{const b=new THREE.BufferAttribute(a instanceof Float32Array?a:new Float32Array(a),3);if(dyn)b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,b)};A('position',p);A('aC',c);A('aD',d);const m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:U,vertexShader:PV,fragmentShader:PF,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));m.frustumCulled=false;m.renderOrder=20;return m}
// ---------- the moving cars, drawn ----------  where they are is up to town.js
let carIM,carPts;const _m=new THREE.Matrix4();
function carShapes(scene,n){carIM=motors.far(n,0);const m=n*4;carPts=points(new Float32Array(m*3),new Float32Array(m*3),new Float32Array(m*3),true);scene.add(carIM,carPts)}
function drawCars(){const cam=camera.position,pa=carPts.geometry.attributes.position.array,ca=carPts.geometry.attributes.aC.array,da=carPts.geometry.attributes.aD.array;
  let shown=0;const E=camera.matrixWorldInverse.elements,tw=camera.aspect*Math.tan(camera.fov*Math.PI/360)*1.25,inView=(x,z,s)=>{const h=z+land(x,-s)-U.uLc.value,d=-(E[2]*x+E[6]*h+E[10]*s+E[14]);return d>-20&&Math.abs(E[0]*x+E[4]*h+E[8]*s+E[12])<d*tw+30};
  town.cars.forEach(({px:x,py:y,pz:z,dx,dy},n)=>{_m.set(dx,0,dy,x,0,1,0,z,-dy,0,dx,-y,0,0,0,1);if(inView(x,z,-y)){carIM.geometry.attributes.aI.array[shown]=n;carIM.setMatrixAt(shown++,_m)}
    const f=((cam.x-x)*dx+(-cam.z-y)*dy)/(Math.hypot(cam.x-x,-cam.z-y)||1),h=clamp(f*1.5+.25,0,1),q=clamp(-f*1.5+.25,0,1);
    const LT=CARS[carKind(n)].lt;for(let k=0;k<4;k++){const e=(n*4+k)*3,front=k<2,sd=k%2?LT[4]:-LT[4],o=front?LT[0]:LT[1],g=front?h*1.5:q;pa[e]=x+dx*o-dy*sd;pa[e+1]=z+(front?LT[2]:LT[3]);pa[e+2]=-(y+dy*o+dx*sd);ca[e]=front?g:g*1.2;ca[e+1]=front?g*.93:g*.05;ca[e+2]=front?g*.8:g*.03;da[e]=front?.62:.46;da[e+1]=0}});
  carIM.count=shown;carIM.instanceMatrix.needsUpdate=carIM.geometry.attributes.aI.needsUpdate=true;for(const k of['position','aC','aD'])carPts.geometry.attributes[k].needsUpdate=true}
