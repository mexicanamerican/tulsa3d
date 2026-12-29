// ---------- cars: a sedan, an SUV and a pickup, drawn from numbers ----------
// x runs forward, y up, z to the right, in meters. They are no maker's: no badge, grille or lamp shape is copied.
// Every corner carries a part number (aP) and its place on that part (aG). The seams, glass, lamps and grille are painted from those, close up and far off alike.
//   0 body   1 cabin   2 tire   3 rim   4 dark trim   5 brake disc   6 bright trim   7 plate   8 mirror glass
const carve=P=>t=>{let i=0;while(i<P.length-2&&t>P[i+1][0])i++;const p=P[i],q=P[i+1],s=j=>{const a=P[Math.max(0,j-1)],b=P[Math.min(P.length-1,j+1)];return(b[1]-a[1])/(b[0]-a[0]||1)},h=q[0]-p[0],u=clamp((t-p[0])/h,0,1),v=u*u,w=v*u;return p[1]*(2*w-3*v+1)+s(i)*h*(w-2*v+u)+q[1]*(-2*w+3*v)+s(i+1)*h*(w-v)};
const NOSE=[[0,2.20],[.10,2.33],[.24,2.392],[.45,2.405],[.66,2.396],[.82,2.372],[.93,2.325],[1,2.25]],WAIST=[[0,.800],[.12,.788],[.4,.738],[.7,.672],[.88,.622],[1,.565]];
// ax axles, T wheel, yb sill, W width, sh shoulder line, re tail, then the cabin: cf windshield, cr back, cy heights, rf where the roof ends
// f how far the face moves out and up, r the same for the tail, d door edges, g window edges, s seats, hood where it starts
const CARS=[
 {ax:[-1.41,1.45],T:.350,yb:.185,W:1,n:[5.2,5.4],sh:[[-2.42,.900],[-2.2,.945],[-1.7,.968],[-.9,.950],[0,.925],[.9,.900],[1.4,.862],[1.9,.806],[2.2,.755],[2.42,.712]],re:[[0,-2.16],[.10,-2.29],[.24,-2.365],[.45,-2.392],[.62,-2.380],[.78,-2.392],[.90,-2.385],[.965,-2.350],[1,-2.300]],
  cn:[4.6,4.2],cf:[[0,1.12],[.25,.83],[.5,.55],[.75,.27],[.9,.08],[1,-.08]],cr:[[0,-2.02],[.25,-1.84],[.5,-1.62],[.75,-1.36],[.9,-1.17],[1,-1.00]],cy:[[0,.885],[.25,1.025],[.5,1.165],[.75,1.300],[.9,1.372],[1,1.405]],rf:[-.80,-.28],f:[0,0],r:[0,0],d:[.905,-.285,-1.089,-1.130],g:[-.64,.815,.023],s:[.02,-.86,0,-1.45],hood:1.20,lt:[2.40,-2.42,.64,.83,.70],mir:.72,hd:[-.17,-.95],pl:[-2.404,.60]},
 {ax:[-1.40,1.45],T:.375,yb:.25,W:1.02,n:[6,5.4],sh:[[-2.36,1.06],[-2.1,1.10],[-1.2,1.105],[0,1.08],[.9,1.055],[1.4,1.03],[1.9,.990],[2.2,.952],[2.42,.915]],re:[[0,-2.14],[.10,-2.26],[.28,-2.325],[.5,-2.345],[.7,-2.345],[.9,-2.335],[1,-2.300]],
  cn:[5.6,4.2],cf:[[0,1.15],[.25,.90],[.5,.66],[.75,.41],[.9,.24],[1,.08]],cr:[[0,-2.27],[.25,-2.24],[.5,-2.17],[.75,-2.06],[.9,-1.96],[1,-1.84]],cy:[[0,1.04],[.25,1.195],[.5,1.35],[.75,1.50],[.9,1.585],[1,1.625]],rf:[-1.65,-.10],f:[0,.190],r:[.047,.165],d:[.905,-.235,-1.089,-1.175],g:[-.88,.80,.034],s:[.06,-.86,.18,-2.0],hood:1.23,lt:[2.40,-2.38,.83,.99,.72],mir:.74,hd:[-.12,-.95],pl:[-2.358,.765]},
 {ax:[-1.74,1.87],T:.395,yb:.32,W:1.055,n:[11,6],sh:[[-2.95,1.12],[-2.0,1.125],[-.9,1.125],[0,1.12],[1.0,1.125],[1.8,1.125],[2.3,1.105],[2.6,1.08],[2.82,1.05]],re:[[0,-2.80],[.08,-2.885],[.2,-2.905],[.5,-2.905],[.8,-2.905],[.95,-2.900],[1,-2.880]],
  cn:[8,4.6],cf:[[0,1.45],[.25,1.21],[.5,.97],[.75,.74],[.9,.58],[1,.43]],cr:[[0,-.93],[.25,-.915],[.5,-.89],[.75,-.85],[.9,-.80],[1,-.70]],cy:[[0,1.07],[.25,1.245],[.5,1.42],[.75,1.59],[.9,1.685],[1,1.735]],rf:[-.56,.22],f:[.40,.305],r:[-.50,.10],d:[1.17,.13,-.80,-9],g:[-.93,.80,.078],s:[.42,-.42,.24,-.84],hood:1.52,lt:[2.80,-2.93,.94,.94,.79],mir:1.02,hd:[.25,-.66],pl:[-2.922,.46]}];
const carKind=id=>{const t=id*7919%10;return t<4?0:t<8?1:2};
// q 1 for the few cars beside you, less for the rest of the street
function carGeo(D,q){const p=[],n=[],k=[],g=[],ix=[],lo=q<.7;let N=0;
  const vert=(P,M,part,G=[0,0,0])=>{p.push(P[0],P[1],P[2]);n.push(...M);k.push(part);g.push(...G);return N++},quad=I=>ix.push(I[0],I[1],I[2],I[0],I[2],I[3]);
  // a sheet of points with smooth normals that face the way `mid` says
  const sheet=(R,part,mid,G)=>{const r=R.length,c=R[0].length,ids=R.map((row,i)=>row.map((P,j)=>{const a=R[Math.min(r-1,i+1)][j],b=R[Math.max(0,i-1)][j],d=row[Math.min(c-1,j+1)],e=row[Math.max(0,j-1)],u=[0,1,2].map(t=>a[t]-b[t]),v=[0,1,2].map(t=>d[t]-e[t]),m=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],o=mid(P),h=Math.hypot(...m),w=h>1e-9?m:o[1]>.5?[0,1,0]:o,l=Math.hypot(...w)*(w[0]*o[0]+w[1]*o[1]+w[2]*o[2]<0?-1:1);return vert(P,w.map(t=>t/l),part,G?G(P):[0,0,0])}));
    for(let i=0;i<r-1;i++)for(let j=0;j<c-1;j++)quad([ids[i][j],ids[i][j+1],ids[i+1][j+1],ids[i+1][j]])};
  const box=(x0,x1,y0,y1,z0,z1,part)=>{const L=[[x0,x1],[y0,y1],[z0,z1]];for(let w=0;w<3;w++)for(const s of[0,1]){const A=[0,1,2].filter(i=>i!==w),M=[0,0,0];M[w]=s*2-1;quad([[0,0],[1,0],[1,1],[0,1]].map(t=>{const P=[];P[w]=L[w][s];P[A[0]]=L[A[0]][t[0]];P[A[1]]=L[A[1]][t[1]];return vert(P,M,part)}))}};
  // half an outline seen from above, back to front: straight sides, round corners
  const plan=(nb,nf,ends,sides)=>{const e=(Z,s,m)=>[s*(1-Z**m)**(1/m),Z],o=[],xb=(1-.86**nb)**(1/nb),xf=(1-.86**nf)**(1/nf);for(let i=0;i<ends;i++)o.push(e(.86*i/ends,-1,nb));for(let i=0;i<=sides;i++){const t=i/sides,X=lerp(-xb,xf,t-Math.sin(t*6.2832)/6.2832*.55),m=X<0?nb:nf;o.push([X,(1-Math.abs(X)**m)**(1/m)])}for(let i=ends-1;i>=0;i--)o.push(e(.86*i/ends,1,nf));return[...o,...o.slice(1,-1).reverse().map(([a,b])=>[a,-b]),o[0]]};
  // the body: rings from the sill to the shoulder, then a skin over the top
  const sh=carve(D.sh),nose=carve(NOSE),re=carve(D.re),W=D.W,yb=D.yb,T=D.T,[nb,nf]=D.n,front=v=>nose(v)+D.f[0],long=front(.5)/2.4,truck=D.f[0]>0,
    out=carve([[0,.790],[.07,.850],[.16,.878],[.30,.874],[.44,.882],[.60,.908],[.705,.930],[.725,.921],[.80,.912],[.89,.890],[.96,.852],[1,truck?.835:.800]]),bow=x=>1-.040*Math.pow(Math.abs(x)/2.4/long,2.4);
  const rows=(lo?[0,.11,.27,.48,.66,.718,.80,.91,1]:[0,.05,.11,.18,.27,.37,.48,.58,.66,.700,.712,.728,.77,.83,.89,.935,.97,1]).map(v=>plan(nb,nf,Math.round(16*q),Math.round(46*q)).map(([X,Z])=>{const x=lerp(re(v),front(v),(X+1)/2),ar=Math.max(0,1-Math.abs(x-D.ax[1])/.62,1-Math.abs(x-D.ax[0])/.62);return[x,lerp(yb+.05*Math.max(0,Math.abs(x)-1.95*long),sh(x),v),Z*W*(out(v)*bow(x)+.020*ar*ar*(3-2*ar)*Math.exp(-(((v-.62)/.3)**2))),X,Z,v]})),top=rows.at(-1);
  const skin=(x,z)=>{const a=Math.abs(z)/W;return sh(x)+(truck&&x<-.8?0:x>.5?lerp(.018,.055,clamp((2.35*long-x)/1.1,0,1)):.030)*(1-Math.min(1,a/.8)**2.6)+(x>.8?.010*Math.exp(-(((a-.46)/.085)**2))*clamp((2.25*long-x)/.4,0,1):0)};
  for(const u of lo?[.08,.24,.55,1]:[.05,.12,.22,.36,.54,.76,1])rows.push(top.map(P=>{const x=lerp(P[0],clamp(P[0],D.re[3][1]+.27,front(.5)-.4),u**1.4*.9),z=P[2]*(1-u);return[x,skin(x,z),z,P[3],P[4],1+u]}));
  sheet(rows,0,P=>[P[0]*.35,(P[1]-yb-.36)*2.2,P[2]],P=>P.slice(3));box(D.re[3][1]+.5,front(.5)-.5,yb+.005,yb+.08,-.72,.72,4);
  // the cabin: glass, pillars and roof in one piece
  const cf=carve(D.cf),cr=carve(D.cr),cz=carve(WAIST),cy=carve(D.cy),yr=cy(1),cab=(lo?[0,.14,.4,.7,.9,1]:[0,.06,.14,.26,.40,.55,.70,.82,.90,.95,1]).map(w=>plan(...D.cn,Math.round(12*q),Math.round(26*q)).map(([X,Z])=>[lerp(cr(w),cf(w),(X+1)/2),cy(w),Z*W*cz(w)*(1-.04*X*X),X,Z,w])),rim=cab.at(-1);
  for(const u of lo?[.2,.6,1]:[.08,.2,.4,.7,1])cab.push(rim.map(P=>[lerp(P[0],clamp(P[0],...D.rf),u*.9),yr+.040*(1-(1-u)**2.2),P[2]*(1-u),P[3],P[4],1+u]));
  {const xm=(D.rf[0]+D.rf[1])/2,ym=(D.cy[0][1]+yr)/2-.14;sheet(cab,1,P=>[P[0]-xm,(P[1]-ym)*2.2,P[2]*1.4],P=>P.slice(3))}
  // how far out the body is at a point, for the lips of the arches and the wells behind them
  const side=(X,Y)=>{const v=clamp((Y-yb)/(sh(X)-yb),0,1),x=clamp((X-re(v))/(front(v)-re(v))*2-1,-1,1),m=x<0?nb:nf;return W*(1-Math.abs(x)**m)**(1/m)*(out(v)*bow(X)+.020)};
  // wheels. aG.z holds the axle, so the shader can roll them
  const m=Math.round(lo?14:36),A0=Math.asin(clamp((yb-T)/(T+.065),-1,1))+.02,R_=T-.350,lathe=(x,z,s,R,m,part)=>{for(let i=0;i<R.length-1;i++){const[r0,z0]=R[i],[r1,z1]=R[i+1],l=Math.hypot(r1-r0,z1-z0),nr=-(z1-z0)/l,nz=(r1-r0)/l,I=[R[i],R[i+1]].map(([r,o])=>Array.from({length:m+1},(_,j)=>{const a=j/m*6.28318,c=Math.cos(a),d=Math.sin(a);return vert([x+c*r,T+d*r,z+s*o],[c*nr,d*nr,s*nz],part,[a,r-R_,x])}));for(let j=0;j<m;j++)quad([I[0][j],I[0][j+1],I[1][j+1],I[1][j]])}};
  for(const x of D.ax)for(const s of[-1,1]){const z=.762*W*s,G=([r,o])=>[r+R_,o];
    lathe(x,z,s,(lo?[[.256,.094],[.300,.112],[.350,.060],[.350,-.09]]:[[.256,.094],[.268,.107],[.300,.112],[.328,.101],[.344,.080],[.350,.052],[.350,-.09],[.32,-.12]]).map(G),m,2);lathe(x,z,s,(lo?[[.262,.092],[.244,.095],[.236,-.02]]:[[.262,.092],[.260,.102],[.250,.104],[.244,.090],[.238,.02],[.228,-.10]]).map(G),m,3);
    if(!lo)lathe(x,z,s,[[.172,.012],[.066,.012]].map(G),24,5);
    // slim spokes in pairs, dished toward the hub
    for(let i=0;i<10;i++){const a=(i>>1)*1.25664+(i%2?.17:-.17)+(x>0?.3:0),b=(i>>1)*1.25664+(i%2?.085:-.085)+(x>0?.3:0),f=(r,t,o,h)=>[x+Math.cos(t)*r-Math.sin(t)*o,T+Math.sin(t)*r+Math.cos(t)*o,z+s*h],S=[[.045,b,.020,.066],[.13,(a+b)/2,.0155,.078],[.248+R_,a,.0150,.092]],t=[-Math.sin(a),Math.cos(a),0];if(lo)S.splice(1,1);
      for(let j=0;j<S.length-1;j++){const[r0,t0,w0,h0]=S[j],[r1,t1,w1,h1]=S[j+1],B=[f(r0,t0,-w0,h0),f(r0,t0,w0,h0),f(r1,t1,w1,h1),f(r1,t1,-w1,h1)],dn=P=>[P[0],P[1],P[2]-s*.045],face=(P,M)=>quad(P.map(c=>vert(c,M,3,[0,.15,x])));face(B,[-Math.cos(a)*.1,-Math.sin(a)*.1,s*.99]);if(!lo){face([B[1],dn(B[1]),dn(B[2]),B[2]],t);face([B[0],dn(B[0]),dn(B[3]),B[3]],t.map(v=>-v))}}}
    if(!lo)lathe(x,z,s,[[.001,.080],[.032,.078],[.046,.066],[.050,.03]],16,3);
    // the dark well, and the lip of the arch
    const c=lo?9:19,arc=(r,h,dz)=>Array.from({length:c},(_,i)=>{const a=A0+i/(c-1)*(3.1416-2*A0),X=x+Math.cos(a)*r,Y=T+Math.sin(a)*r;return[X,Y,s*(h?h(X,Y):dz)]}),r=T+.078;sheet([arc(r,(X,Y)=>side(X,Y)-.022),arc(r,0,.42)],4,P=>[x-P[0],T-P[1],0]);sheet([arc(r,0,.60),arc(.001,0,.60)],4,()=>[0,0,s]);
    if(!lo)sheet([0,1,2,3,4,5].map(j=>{const b=j/5*3.1416;return arc(T+.065+Math.cos(b)*.013,(X,Y)=>side(X,Y)+Math.sin(b)*.010-.004)}),D===CARS[1]?4:0,()=>[0,0,s],()=>[0,s,9])}
  // mirrors, handles, plate, roof rails, antenna fin
  const my=sh(D.mir)+.095;for(const s of[-1,1]){const c=lo?7:15,E=(lo?[0,2,4,6,8]:[0,1,2,3,4,5,6,7,8]).map(i=>{const a=i/8*3.1416,o=Math.max(0,Math.sin(a))**.55,X=-Math.cos(a),e=v=>Math.sign(v)*Math.abs(v)**.8;return Array.from({length:c},(_,j)=>{const b=j/(c-1)*6.28318;return[D.mir+(X>0?X*.105:X*.045),my+e(Math.sin(b))*o*.066,s*(.965*W+e(Math.cos(b))*o*.108)]})});sheet(E,0,P=>[P[0]-D.mir,P[1]-my,P[2]-s*.965*W],()=>[0,s,9]);
    box(D.mir-.02,D.mir+.04,my-.08,my-.048,s>0?.76*W:-.885*W,s>0?.885*W:-.76*W,4);if(!lo){const x=D.mir-.052;quad([[-.053,.878],[-.053,1.05],[.053,1.05],[.053,.878]].map(([y,z])=>vert([x,my+y,s*z*W],[-1,0,0],8)));for(const x of D.hd){const y=sh(x)-.15,z=side(x,y)-.008;box(x-.10,x+.10,y,y+.023,s>0?z-.03:-z-.012,s>0?z+.012:-z+.03,6)}}
    if(D===CARS[1])box(-1.62,-.25,yr+.012,yr+.045,s*.535-.017,s*.535+.017,4)}
  {const[x,y]=D.pl;quad([[-.155,0],[.155,0],[.155,.155],[-.155,.155]].map(([z,h],i)=>vert([x,y+h,z],[-1,0,0],7,[i%3?1:0,i>1?1:0,0])))}
  const G=new THREE.BufferGeometry();for(const[a,d,w]of[['position',p,3],['normal',n,3],['aP',k,1],['aG',g,3]])G.setAttribute(a,new THREE.BufferAttribute(new Float32Array(d),w));G.setIndex(ix);return G}
const PAINT=`vec3 paint(float n){float q=fract(sin(n*12.9)*437.5);return q<.22?vec3(.66):q<.42?vec3(.018):q<.56?vec3(.17,.18,.19):q<.68?vec3(.40,.42,.43):q<.78?vec3(.29,.020,.018):q<.88?vec3(.03,.075,.20):q<.93?vec3(.30,.25,.17):vec3(.05,.10,.07);}`;
let plateTex;
function plates(){const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d');x.fillStyle='#e9edf0';x.fillRect(0,0,128,64);x.fillStyle='#2f6fae';x.fillRect(0,0,128,12);x.fillStyle='#1b2a3a';x.textAlign='center';x.font='800 27px Archivo,sans-serif';x.fillText('TUL 3D',64,46);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
// one paint job for all three; the numbers that differ come in per kind
function carMat(D){plateTex??=plates();
  const K={kA:{value:new THREE.Vector4(...D.ax,D.T,D.yb)},kF:{value:new THREE.Vector4(...D.f,...D.r)},kD:{value:new THREE.Vector4(...D.d)},kG:{value:new THREE.Vector4(...D.g,CARS.indexOf(D))},kS:{value:new THREE.Vector4(...D.s)},kH:{value:new THREE.Vector3(D.hood,D.W,D.pl[1]+.0775)},tPl:{value:plateTex}};
  const m=mat({side:THREE.DoubleSide,vd:'attribute float aP,aW;attribute vec3 aG;varying float vP,vMv;varying vec3 vPt,vL,vG;varying vec2 vF;uniform vec4 kA;'+PAINT,vm:'vP=aP;vG=aG;vL=transformed;vF=instanceMatrix[0].xz;vPt=paint(floor(abs(aW)));vMv=aW<0.?0.:1.;',
   fd:`varying float vP,vMv;varying vec3 vPt,vL,vG;varying vec2 vF;uniform vec4 kA,kF,kD,kG,kS;uniform vec3 kH;uniform sampler2D tPl;
float bx(vec2 p,vec2 c,vec2 h,float r){vec2 q=abs(p-c)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float ln(float d,float w){float f=fwidth(d)*1.1;return(1.-smoothstep(max(0.,w-f*.4),w+f+.0008,abs(d)))*min(1.,w*1.9/max(f,1e-5));}   // a line thinner than a pixel fades, so it can't blink
float fil(float d){float f=fwidth(d);return 1.-smoothstep(-f*.5,f*.5+1e-5,d);}
vec3 inC(vec3 v){return vec3(dot(v.xz,vF),v.y,dot(v.xz,vec2(-vF.y,vF.x)));}
// what the metal in the paint gathers: sky above, walls across the street, pavement below, and the lamps along the curb
vec3 soft(vec3 d){vec3 s=skyR(vec3(d.x,max(d.y*.8+.12,.05),d.z)),L=street(vW.xz),c=mix(s*.55,s,smoothstep(.05,.55,d.y));c=mix(c,vec3(.075)*uDay+L*.10,smoothstep(.06,-.22,d.y));vec3 l=inC(d);
 return c+L*2.6*(pow(max(dot(l,vec3(.026,.640,.768)),0.),9.)+pow(max(dot(l,vec3(-.05,.640,-.768)),0.),9.));}
// what the clear coat and the glass mirror: the city itself up close, sky and ground farther off
vec3 crisp(vec3 d,float far){float k=max(max(smoothstep(.004,.018,length(fwidth(d))),smoothstep(24.,34.,far)),uN*.86);   // lit windows would jump about in a curved hood, so at night they are only a hint
 vec3 q=k<1.?min(cityR(vW+vec3(0.,.3,0.),d),vec3(1.1)):vec3(0.),s=skyR(vec3(d.x,max(d.y,.02),d.z));return mix(q,mix(mix(s*.5,s,smoothstep(.10,.30,d.y)),vec3(.06)*uDay+street(vW.xz)*.10,smoothstep(.02,-.02,d.y)),k);}
// seats behind the glass, or the light through the far window
vec3 inside(vec3 p,vec3 d,vec3 w){vec3 c=vec3(.012)*uDay+street(vW.xz)*.012;float best=9.,h=kS.z;
 for(int i=0;i<2;i++){float X=i==0?kS.x:kS.y,t=(X-p.x)/(abs(d.x)<1e-4?1e-4:d.x);if(t>0.&&t<best){vec3 q=p+d*t;q.y-=h;float z=abs(q.z)-.36,s=min(bx(vec2(z,q.y),vec2(0.,.86),vec2(.235,.245),.10),bx(vec2(z,q.y),vec2(0.,1.185),vec2(.125,.075),.05));if(i==1)s=min(s,bx(q.zy,vec2(0.,.80),vec2(.60,.22),.08));if(s<0.){best=t;c=mix(vec3(.075,.070,.066),vec3(.030),smoothstep(-.08,0.,s))*(uDay*.9+.03)*(i==0?1.:.7);}}}
 float tz=((d.z>0.?.70:-.70)-p.z)/(abs(d.z)<1e-4?1e-4:d.z);vec3 q=p+d*tz;q.y-=h;vec3 o=skyR(vec3(w.x,max(w.y,.08),w.z))*.26;if(tz>0.&&tz<best&&q.y>.98&&q.y<1.33&&q.x>kS.w&&q.x<kS.x+.60-(q.y-.98)*1.6)c=o;
 float tx=((d.x>0.?kS.x+.63:kS.w-.2)-p.x)/(abs(d.x)<1e-4?1e-4:d.x);q=p+d*tx;q.y-=h;if(tx>0.&&tx<best&&tx<abs(tz)&&q.y>1.&&q.y<1.30&&abs(q.z)<.6)c=o;return c;}`,
   color:`vec3 p=vL,c=vec3(.02),e=vec3(0.),md=vec3(0.);bool bk=dot(N,V)<0.;int P=int(vP+.5);float az=abs(p.z)/kH.y,T=kA.z,sy=p.y-kA.w+.185,coat=0.,k9=kG.w,near=1.-smoothstep(.006,.030,fwidth(p.y)+fwidth(p.x)*.5);
 if(P==0&&vG.z<1.01&&az>.55&&min(length(p.xy-vec2(kA.y,T)),length(p.xy-vec2(kA.x,T)))<T+.065)discard;
 if(P==0&&bk&&vG.z<1.5){diffuseColor.rgb=vec3(.004);}else{if(bk)N=-N;NN=N;vec3 R=reflect(-V,N);float nv=max(dot(N,V),0.),F=.055+.945*pow(1.-nv,5.);
 ${GROW}AOv*=mix(.35,1.,smoothstep(.05,.60,p.y));vec3 S=soft(R);float lum=dot(vPt,vec3(.333));c=vPt*mix(1.05,.60,pow(1.-nv,1.6))*.85;md=vPt*S*.70*(1.-.7*smoothstep(.3,.6,lum));
 if(P==0){coat=1.;float seam=0.;float x=p.x,y=p.y;
  if(vG.z<=1.001){float sd=step(.60,az)*step(-1.95+min(kF.z,0.),x)*step(x,1.75+kF.x);
   // doors: the front edge, the post between them, the back edge that bends around the wheel, the sill
   float dw=length(p.xy-vec2(kA.x,T)),be=k9>1.5||y>kA.w+.515?x-kD.z+(y-kA.w-.515)*.07:x<kA.x?9.:dw-T-.125;
   seam=max(max(ln(x-kD.x-.055*smoothstep(.55,.25,sy),.0022),ln(x-kD.y,.0022))*step(.235,sy),max(ln(be,.0022)*step(.30,sy)*step(kA.x+.03,x)*step(.004,abs(y-kA.w-.515)),ln(sy-.240,.0022)*step(kD.z+.10,x)*step(x,kD.x+.02)));
   if(k9>1.5)seam=max(seam,ln(x+.935,.0055));if(p.z<0.)seam=max(seam,ln(bx(p.xy,vec2(kA.x-.21,kA.w+.65),vec2(.075,.065),.02),.0016));seam*=sd;
   // the SUV wears dark cladding around the wheels and along the sill
   if(k9>.5&&k9<1.5){float a=min(length(p.xy-vec2(kA.y,T)),dw);float cl=max(fil(a-T-.125)*step(.5,az),fil(sy-.300));c=mix(c,vec3(.014),cl);md*=1.-cl;coat*=1.-cl*.95;seam*=1.-cl*.7;}
   // ----- the face: a slim dark band from lamp to lamp, one wide intake below -----
   float X=x-kF.x,Y=y-kF.y;if(X>1.75){vec2 q=vec2(az,Y);
    float gr=bx(q,vec2(0.,.622+.023-kG.z+.022*smoothstep(.2,.62,az)),vec2(.535,kG.z),.020),ge=ln(gr,k9>1.5?.0035:.0018),m=fil(gr);if(m>0.){float b=fract((Y-.60)/(k9>.5?.026:.0155));c=mix(c,mix(vec3(.022),vec3(.006)+.05*smoothstep(.10,.28,b)*(1.-smoothstep(.62,.80,b))*smoothstep(0.,.12,abs(fract(p.z/.085+.5)-.5)*2.),near),m);md*=1.-m;coat*=1.-m*.75;}md=mix(md,S*.42,ge);coat*=1.-ge*.6;
    float lo=fil(bx(q,vec2(0.,.385),vec2(.50-.55*(Y-.385),k9>1.5?.050:.088),.035)),si=fil(bx(q,vec2(.735+.10*(Y-.40),.400),vec2(.022,.085),.018))*step(2.12,X)*step(k9,1.5);
    c=mix(c,vec3(.008)+.018*mix(.5,step(.5,fract((Y-.26)/.0245)),near),lo);c=mix(c,vec3(.008),si);md*=(1.-lo)*(1.-si);coat*=(1.-lo)*(1.-si);
    if(k9>1.5){float bp=fil(max(abs(Y-.385)-.11,-X+2.0))*(1.-lo);c=mix(c,vec3(.10),bp);md=mix(md,S*.55,bp);}
    // a slim housing with three lenses and a line of light along the top
    float yy=Y-(.632+.030*smoothstep(.45,.90,az)),w=smoothstep(.50,.86,az),hm=fil(max(abs(yy)-mix(.026,.046,w)*(k9>1.5?1.5:1.),max(.545+yy*.5-az,1.90-X)));if(hm>0.){float t=(az-.590)/.086,i=floor(t),f=fract(t)-.5,r=length(vec2(f*.092,yy+.004)),dl=ln(yy-mix(.018,.035,w)*(k9>1.5?1.5:1.),.0030);vec3 k=vec3(.010),j=S*.05;if(i>=0.&&i<3.){float L=1.-smoothstep(.018,.020,r);k=mix(k,vec3(.10,.11,.12),L);j=mix(j,S*.55,L);e+=L*hm*vec3(1.,.96,.88)*uN*3.6*(1.-r*22.)*vMv;k=mix(k,vec3(.20),ln(r-.0215,.0016));}
     e+=dl*hm*vec3(1.,.98,.94)*mix(.35,2.4,uN)*vMv;c=mix(c,mix(k,vec3(.75),dl),hm);md=mix(md,j,hm);seam*=1.-hm;}}
   // ----- the tail -----
   X=x-kF.z;Y=y-kF.w;if(X<-1.80&&x<kA.x-.35){vec2 q=vec2(az,Y);float on=mix(.25,2.4,uN)*mix(.12,1.,vMv);
    if(k9<1.5){float yy=Y-(.822+.012*smoothstep(.4,.9,az)),tm=fil(max(abs(yy)-mix(.024,.050,smoothstep(.45,.85,az)),max(.40-yy*.6-az,X+2.02))),rb=clamp(ln(yy,.0065)+(ln(yy+.026,.004)+ln(yy-.026,.004))*step(.56,az),0.,1.),br=ln(yy,.0045)*step(az,.42);
     c=mix(c,mix(vec3(.105,.004,.005),vec3(.55,.012,.012),rb),tm);md=mix(md,S*.04,tm);e+=tm*vec3(1.,.035,.02)*(rb*on+.10*uN*vMv);float bm=fil(max(abs(yy)-.012,az-.40));c=mix(c,vec3(.02),bm);md*=1.-bm;c=mix(c,vec3(.45,.012,.012),br);e+=br*vec3(1.,.035,.02)*on*.7;
     seam=max(seam,ln(Y-.565,.0020)*step(az,.80));if(k9>.5)seam=max(seam,ln(az-.70,.0022)*step(.565,Y)*step(x,-2.2));}
    else{float tm=fil(max(abs(y-.945)-.125,.795-az)),b=step(.10,abs(fract((y-.82)/.0833)-.5));c=mix(c,mix(vec3(.10,.004,.005),vec3(.42,.012,.012),b),tm);md=mix(md,S*.04,tm);e+=tm*b*vec3(1.,.035,.02)*on*.55;
     seam=max(seam,ln(bx(vec2(az,y),vec2(0.,.90),vec2(.775,.255),.02),.0035));float hn=fil(bx(vec2(az,y),vec2(0.,1.02),vec2(.11,.028),.012)),bp=fil(y-.605)*step(x,-2.6);c=mix(c,vec3(.012),hn);md*=1.-hn;c=mix(c,vec3(.10),bp);md=mix(md,S*.6,bp);}
    float pl=bx(vec2(az,y),vec2(0.,kH.z),vec2(.235,.100),.03),df=fil(bx(q,vec2(0.,.285),vec2(.72,.062),.03))*step(k9,1.5),rf=fil(bx(q,vec2(.72,.40),vec2(.075,.011),.006))*step(X,-2.20);if(k9<1.5){c*=1.-.40*fil(pl);md*=1.-.4*fil(pl);seam=max(seam,ln(pl,.0016)*.6);}c=mix(c,vec3(.010),df);md*=1.-df;coat*=1.-df;c=mix(c,vec3(.25,.006,.006),rf);}
   float sl=fil(sy-.222);c=mix(c,vec3(.010),sl);md*=1.-sl;coat*=1.-sl;
  }else if(vG.z<2.5){   // the hood, the trunk lid, or the bed of the pickup
   float u=(vG.z-1.)*.80;if(x>.6){float cw=fil(max(x-kH.x+az*az*.22,az-.70));seam=ln(u-.085,.0022)*step(kH.x-.25,x);c=mix(c,vec3(.010),cw);md*=1.-cw;coat*=1.-cw;}else if(k9<.5&&x<-1.6)seam=ln(u-.085,.0022)*step(x,-1.90);
   else if(k9>1.5&&x<-.97&&x>-2.845&&az<.755){vec3 d=-inC(V);d.y=min(d.y,-1e-3);float Z=.755*kH.y,tf=(.66-y)/d.y,tz=((d.z>0.?Z:-Z)-p.z)/(abs(d.z)<1e-4?1e-4:d.z),tx=((d.x>0.?-.97:-2.845)-x)/(abs(d.x)<1e-4?1e-4:d.x),t=min(tf,min(tz,tx));vec3 h=p+d*t;float well=step(abs(h.x-kA.x),.46)*step(h.y,.86);
    N=t==tf?vec3(0.,1.,0.):N;NN=N;float sh_=smoothstep(.45,1.12,h.y)*.7+.3;c=vec3(.030)*(t==tf?.55+.35*mix(.5,smoothstep(.3,.5,abs(fract(h.z/.13)-.5)),near):sh_*(1.-.45*well));AOv*=.55+.45*smoothstep(.0,.35,min(Z-abs(h.z),min(h.x+2.845,-.97-h.x)));md=vec3(0.);coat=0.;}}
  c=mix(c,vec3(.004),seam);md*=1.-seam;coat*=1.-seam;}
 else if(P==1){float X=vG.x,Z=vG.y,w=vG.z,a=abs(Z);coat=1.;
  if(w<1.){float sd=min(min(w-.13,.865-.05*X*X-w)*.52,min((kG.y-.10*w-X)*1.35,(X-kG.x-.10*(1.-w))*1.35)),gl;bool side=a>.72&&abs(X)<.955;
   if(side){gl=1.-fil(sd);float ch=ln(sd-.004,.0050),po=max(fil(abs(p.x-kD.y-.02*(p.y-1.))-.036),fil(abs(p.x-kD.w+(p.y-1.-kS.z)*.32)-.011)),pi=po*fil(-sd);gl*=1.-po;c=mix(c,vec3(.008),pi);md*=1.-pi;coat=mix(coat,.55,pi);c=mix(c,vec3(.02),ch);md=mix(md,S*.80,ch);coat*=1.-ch*.6;}
   else{float s=X>0.?min(min(w-.02,.93-w)*.7,(.885-a)*.75):min(min(w-.12,.90-w)*.7,(.83-a)*.75);gl=1.-fil(s);float bd=(1.-smoothstep(.0,.030,s))*gl;c=mix(c,vec3(.006),bd);md*=1.-bd;if(bd>.5)gl=0.;}
   if(gl>0.){vec3 dw=refract(-V,N,.80);c=mix(c,vec3(.002),gl);md=mix(md,inside(p,inC(dw),dw)*.72,gl);F=mix(F,.07+.93*pow(1.-nv,4.2),gl);}
   if(side){float bl=ln(w-.045,.022)*step(-.95,X);c=mix(c,vec3(.006),bl);md*=1.-bl;}}}
 else{md=vec3(0.);
  if(P==2){float r=vG.y,sd=smoothstep(.4,.8,abs(dot(N.xz,vec2(-vF.y,vF.x)))),a=vG.x;c=vec3(.021)*(1.-.35*sd*near*(ln(r-.268,.0012)+ln(r-.305,.0012)+step(.5,fract(a*24.))*step(.309,r)*step(r,.322)*.5));c*=1.-(1.-sd)*step(.33,r)*.5*near*max(step(.80,fract(p.z*34.)),step(.86,fract(a*30.+abs(p.z)*8.)));}
  else if(P==3){c=vec3(.14);md=mix(S,vec3(dot(S,vec3(.333))),.6)*.52;coat=.2;}else if(P==5){c=vec3(.05);md=S*.10;}else if(P==4)c=vec3(.009);else if(P==6){md=S*.85;coat=.2;}else if(P==7){c=texture2D(tPl,vG.xy).rgb*.8;e+=c*uN*vMv*.5;}else{c=vec3(0.);md=skyR(vec3(R.x,abs(R.y),R.z))*.8;}}
 diffuseColor.rgb=c;glow+=md+e+c*street(vW.xz)*(.32+.68*smoothstep(-.3,1.,N.y));if(coat>.05)glow+=crisp(R,camD)*F*coat*mix(.45,1.,smoothstep(.15,.6,p.y));SPC=coat*.22;SPN=N;}`});
  const o=m.onBeforeCompile;m.onBeforeCompile=s=>{o(s);Object.assign(s.uniforms,K);s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 if(aP>1.5&&aP<3.5){float a=-dot(instanceMatrix[3].xz,instanceMatrix[0].xz)/kA.z*step(0.,aW)+floor(abs(aW))*2.4,c=cos(a),s=sin(a);transformed.xy-=vec2(aG.z,kA.z);transformed.xy=mat2(c,s,-s,c)*transformed.xy+vec2(aG.z,kA.z);objectNormal.xy=mat2(c,s,-s,c)*objectNormal.xy;}`)};const k=m.customProgramCacheKey();m.customProgramCacheKey=()=>'car'+k;return m}

function farCar(){const p=[],n=[],k=[],T=(a,b,c,id)=>{const u=b.map((v,i)=>v-a[i]),v=c.map((w,i)=>w-a[i]),m=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...m);for(const q of[a,b,c]){p.push(...q);n.push(m[0]/l,m[1]/l,m[2]/l);k.push(id)}},
  cut=(P,Z,id,top)=>{for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],A=[...a,-Z(i)],B=[...b,-Z(i+1)],C=[...b,Z(i+1)],E=[...a,Z(i)],w=top===i?0:id;T(A,E,C,w);T(A,C,B,w);if(i)for(const s of[1,-1]){const O=[...P[0],Z(0)*s],M=[...a,Z(i)*s],Q=[...b,Z(i+1)*s];s>0?T(O,Q,M,id):T(O,M,Q,id)}}};
  cut([[-2.28,.28],[-2.38,.62],[-2.3,.94],[-1.7,.98],[1.15,.95],[2.15,.84],[2.38,.62],[2.3,.27]],i=>i<1||i>6?.86:.93,0);cut([[-2.0,.94],[-1.1,1.42],[.1,1.45],[1.15,.94]],i=>i%3?.60:.80,1,1);
  for(const x of[-1.4,1.44])for(const s of[1,-1])for(let i=0;i<6;i++){const f=j=>[x+Math.cos(j*1.0472)*.35,.35+Math.sin(j*1.0472)*.35,s*.94],c=[x,.35,s*.94];s>0?T(c,f(i),f(i+1),5):T(c,f(i+1),f(i),5)}
  const g=new THREE.BufferGeometry();for(const[a,d,w]of[['position',p,3],['normal',n,3],['aP',k,1]])g.setAttribute(a,new THREE.BufferAttribute(new Float32Array(d),w));return g}
