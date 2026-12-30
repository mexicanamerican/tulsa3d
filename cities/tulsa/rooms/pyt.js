// ---------- the Pythian Building: the terra cotta fronts and the tiled lobby ----------
// Studied from photographs. The tile, the painted beams and the etched glass are drawn fresh in that spirit, not copied piece for piece.
const PYM={tile:0,mold:1,gran:2,lanc:3,slot:4,ochre:5,zig:6,dia:7,sash:8,shop:9,iron:10,awn:11,brick:12,plas:13,carv:14,rope:15,lace:16,lamp:17,floor:18,btn:19,fan:20,soff:21,roof:22,tan:23};
const PYOM={vd:'attribute vec2 aB;attribute vec2 aU;varying vec2 vB;varying vec2 vU;',vm:'vB=aB;vU=aU;',fd:`varying vec2 vB;varying vec2 vU;
float yR(float x,float w){return 1.-smoothstep(w*.4,w,abs(x));}
// carved things, as heights from 0 to 1. x and y in metres
float yH(int k,vec2 q){float h=0.;
 if(k==6||k==7){float w=k==6?.225:.33,y=fract(q.y/w)-.5,x=abs(q.x)/.17;float v=y+x*.34;h=k==6?max(yR(v+.12,.26)*step(x,1.),(1.-smoothstep(.10,.16,abs(q.x)/.17*.5+abs(y-.30)*.8))*.9):(1.-smoothstep(.30,.40,abs(q.x)/.21*.42+abs(y)*.8));}
 else if(k==14){float y=fract(q.x/.46)-.5,x=q.y-.5;h=max(yR(abs(x)-abs(y)*.9,.09)*step(abs(y),.42),yR(abs(y)-.47,.03));h=max(h,(1.-smoothstep(.10,.13,length(vec2(x*.8,y))))*.9);}
 else if(k==19){float a=.27,b=.255;vec2 p=vec2(fract(q.x/a)-.5,fract(q.y/b)-.5);h=sqrt(max(0.,1.-dot(p*vec2(3.3,2.5),p*vec2(3.3,2.5))));}
 return h;}
`,color:`
 float K=floor(vB.x+.5);int k=int(K);vec2 u=vU,wid=vec2(0.);vec3 c=vec3(.5),T=normalize(vec3(N.z,0.,-N.x)+1e-5),R=reflect(-V,N);float F=.04+.96*pow(1.-max(dot(V,N),0.),5.),P=pw(vW.xz),fx=max(fwidth(u.x),fwidth(u.y)),wash=1.;AOv=vB.y;
 if(k==8||k==9||k==3){wid=vec2(floor((u.x+32.)/64.),K);u.x-=wid.x*64.;fx=min(fx,.2);}
 if((k==6||k==7||k==14||k==19)&&fx<.2){float e=max(.005,fx*.6),h=yH(k,u),hx=yH(k,u+vec2(e,0.)),hy=yH(k,u+vec2(0.,e));NN=normalize(N-(T*(hx-h)+vec3(0.,1.,0.)*(hy-h))/e*.030*(1.-smoothstep(.02,.12,fx)));}
 // glazed terra cotta the color of heavy cream: every block a shade of its own, dark lines between them
 vec3 tc=mix(vec3(.655,.605,.480),vec3(.745,.700,.575),vn(u*1.3+3.))*(.95+.07*vn(u*37.));float gz=.55;
 if(k==0){vec2 s=vec2(.46,.305);vec2 q=u/s,id=floor(q),f=(.5-abs(fract(q)-.5))*s;float j=(1.-smoothstep(.003,.010+fx*.7,min(f.x,f.y)))*(1.-smoothstep(.03,.16,fx)),b=h1(id+7.);c=tc*(.87+.20*b)*mix(vec3(1.),vec3(1.02,.98,.90),h1(id+31.));c=mix(c,vec3(.150,.098,.062),j*.68);c*=1.-.16*smoothstep(.55,.95,vn(vec2(u.x*2.1,u.y*.3)));}
 else if(k==1){float y=abs(fract(u.y/.61)-.5)*.61;c=tc*1.02;c=mix(c,vec3(.13,.08,.05),(1.-smoothstep(.003,.009+fx*.7,.305-y))*.75*(1.-smoothstep(.03,.16,fx)));}
 else if(k==2){c=mix(vec3(.105,.066,.058),vec3(.235,.150,.128),vn(u*31.)*.6+.4*vn(u*7.));c=mix(c,vec3(.34,.26,.23),smoothstep(.72,.9,vn(u*vec2(3.,9.)+4.))*.5);}
 else if(k==3){ // a row of narrow blue lancets, each with a point on top and a wedge at the foot. wid carries how tall it is
  float H=wid.x*.05,x=abs(u.x),y=u.y,w=.062;float in_=step(x,w)*step(0.,y)*step(y,H-.06*(x/w));float cap=yR(x-w-.022,.026)*step(-.02,y)*step(y,H+.05)+yR(y-H-.03+x*.7,.035)*step(x,w+.05),ft=step(y,0.)*step(-.13,y)*step(x,.03+(-y)*.55);vec3 b=mix(vec3(.215,.310,.420),vec3(.415,.505,.585),vn(vec2(u.x*23.,vW.y*13.+wid.x)));c=tc*(1.-.28*cap*step(x,w+.012));c*=1.+.10*cap+.10*ft;c=mix(c,b*.85,in_);c*=1.-.45*in_*smoothstep(H-.16,H,y);float g=abs(x-.205);c*=1.-.60*(1.-smoothstep(.004,.012+fx,g))*(1.-smoothstep(.03,.14,fx));float jy=abs(fract(vW.y/.61)-.5)*.61;c=mix(c,vec3(.13,.08,.05),(1.-smoothstep(.003,.009+fx*.7,.305-jy))*.6*(1.-in_)*(1.-smoothstep(.03,.16,fx)));}
 else if(k==4){float y=abs(fract(u.y/.55)-.5)*.55;c=mix(vec3(.030,.095,.460),vec3(.070,.165,.640),vn(u*vec2(9.,3.)))*(1.-.5*(1.-smoothstep(.003,.010+fx,.275-y)));gz=.9;}
 else if(k==5||k==23){c=mix(vec3(.440,.200,.092),vec3(.580,.300,.150),vn(u*3.+vW.xz))*(.9+.14*vn(u*41.));if(k==23)c=mix(c,tc,.45);}
 else if(k==6){float h=yH(6,u),x=abs(u.x)/.17,y=fract(u.y/.225)-.5,d=1.-smoothstep(.10,.15,x*.5+abs(y-.30)*.8),v=yR(y+x*.34+.12,.26);c=tc*.92;c=mix(c,vec3(.500,.240,.105),smoothstep(.3,.6,v)*step(x,1.));c=mix(c,vec3(.115,.205,.235),d);c*=.62+.46*h;}
 else if(k==7||k==14||k==19){float h=fx<.2?yH(k,u):.5;c=tc*mix(k==14?.60:.74,1.10,h);if(k==19)c=mix(c,vec3(.560,.285,.115),smoothstep(.55,.8,h)*step(.5,fract(floor(u.x/.27)*.5))*.75);}
 else if(k==8){float b=yR(u.x,.035);float on=step(.60,h1(wid+7.)),bl=step(2.62*(.30+.7*h1(wid)),u.y);vec3 g=cityR(vW+N*2.,R)*F*1.1+vec3(.030,.028,.026)*(.6+.4*bl)*uDay+on*uN*P*vec3(1.,.74,.44)*(.20+.10*bl);c=vec3(.26,.18,.095)*b;glow+=g*(1.-b);wash=b;gz=0.;}
 else if(k==9){vec2 id=wid;float hh=h1(id),on=step(.18,h1(id+4.)),y=u.y,bw=.62,bi=floor(u.x/bw+hh*3.),bh=h1(vec2(bi,hh*9.)),bx_=abs(fract(u.x/bw+hh*3.)-.5)*bw,ob=step(bx_,.13+.13*bh)*step(y,.62+.62*bh);vec3 bk=mix(vec3(.24,.17,.105),vec3(.155,.165,.150),step(.5,hh));
  vec3 g=bk*(.35+.65*vn(vec2(u.x*1.2+hh*5.,y)))*(1.-.72*ob)*(vec3(.13)*uDay+vec3(1.,.70,.40)*uN*P*on*1.05*(.35+.65*smoothstep(.2,2.7,y)));c=vec3(.012);glow+=cityR(vW+N*2.,R)*F+g;wash=.1;gz=0.;}
 else if(k==10){c=vec3(.020,.018,.017)*(.8+.5*vn(u*9.));glow+=cityR(vW+N*2.,R)*F*.12;wash=.5;gz=0.;}
 else if(k==11){c=vec3(.016,.015,.017)*(.9+.2*sin(u.x*40.));c=mix(c,vec3(.62,.60,.55),step(u.y,.055+.030*cos(u.x*31.4))*step(.018+.030*cos(u.x*31.4),u.y));wash=.5;gz=0.;}
 else if(k==12){vec2 s=vec2(.215,.072);float r=floor(u.y/s.y),x=u.x/s.x+mod(r,2.)*.5;vec2 f=vec2((.5-abs(fract(x)-.5))*s.x,(.5-abs(fract(u.y/s.y)-.5))*s.y);float e=(1.-smoothstep(.003,.010+fx*.5,min(f.x,f.y)))*(1.-smoothstep(.02,.1,fx));c=mix(mix(vec3(.270,.165,.088),vec3(.430,.285,.160),h1(vec2(floor(x),r))),vec3(.34,.29,.22),e*.7);gz=0.;}
 else if(k==13){c=mix(vec3(.520,.440,.330),vec3(.610,.525,.400),vn(u*1.9))*(.93+.12*vn(u*vec2(13.,3.)));c*=1.-.14*smoothstep(.5,.9,vn(u*vec2(5.,1.)));gz=.1;}
 else if(k==15){float a=(u.x/.085+u.y*1.)*6.2832,f=1.-smoothstep(.012,.05,fx);c=tc*mix(.8,.60+.50*abs(sin(a*.5)),f);}
 else if(k==16){float x=fract(u.x/.30)-.5,y=u.y;float m=yR(length(vec2(x,y-.17)*vec2(.30,1.))-.085,.030);m=max(m,yR(length(vec2(abs(x)-.5,y-.17)*vec2(.30,1.))-.05,.030));m=max(m,yR(y-.02,.03)+yR(y-.33,.035));m=max(m,yR(abs(x*.30)-abs(y-.17),.02)*.8);c=mix(vec3(.022,.020,.020),vec3(.165,.150,.130),clamp(m,0.,1.)*(1.-smoothstep(.05,.2,fx)*.5));glow+=vec3(1.,.66,.34)*(1.-clamp(m,0.,1.))*uN*P*.28;wash=.6;gz=0.;}
 else if(k==17||k==21){float g=k==21?max(yR(fract(u.x/.60)-.5,.03),yR(fract(u.y/.60)-.5,.03)):0.;c=mix(vec3(.55,.50,.42),vec3(.03),g);glow+=vec3(1.,.72,.42)*(1.-g)*(k==17?uN*2.2*P+.25*uDay:uN*P*1.15+.06*uDay);wash=0.;gz=0.;}
 else if(k==18){vec2 g=abs(fract(u/.31)-.5);c=mix(vec3(.250,.185,.140),vec3(.350,.275,.215),h1(floor(u/.31)))*(1.-.5*yR(max(g.x,g.y)-.5,.03));gz=.3;}
 else if(k==20){ // bent iron over the doors, like a bundle of reeds opening up
  float x=u.x,y=u.y,b=abs(x)*(1.-.16*y)-.09*y*y,m=yR((fract(b/.31)-.5)*.31,.026);m=max(m,yR(x,.03));m=max(m,yR(y-.02,.05));c=vec3(.022,.020,.019);glow+=(cityR(vW+N*2.,R)*F+vec3(.06,.055,.05)*uDay+vec3(1.,.72,.42)*uN*P*.45)*(1.-m);wash=m*.4;gz=0.;}
 else c=mix(vec3(.24,.235,.22),vec3(.37,.36,.335),vn(vW.xz*.7));
 diffuseColor.rgb=c;SPC=gz*.10;if(gz>.2)glow+=cityR(vW+N*2.,R)*F*gz*.40;glow+=c*street(vW.xz)*exp(-vW.y/6.)*.55+c*smoothstep(.2,.9,-N.y)*(uHor*.12+uZen*.08+uSunC*max(uSun.y,0.)*.13)*uDay;
 // at night: shop light on the lower wall, the canopy, the lamp in the 5th Street doorway, a little wash on the crown
 if(uN>.01&&wash>0.){vec2 q=vW.xz-vec2(${PY0[0]},${-PY0[1]});float a=dot(q,vec2(${PYU[0]},${-PYU[1]})),b=dot(q,vec2(${PYV[0]},${-PYV[1]}));vec3 w=vec3(1.,.74,.44);float d1=length(vec3(max(abs(a+1.6)-1.,0.),max(abs(b-${PYY})-2.,0.),vW.y-2.8)),d2=length(vec3(a-${PYX},b-.3,vW.y-3.3));
  glow+=c*w*uN*P*wash*(1.5/(1.+1.6*d1*d1)+1.7/(1.+1.5*d2*d2)+.15*exp(-abs(vW.y-2.4)*.55)+.42*smoothstep(12.6,13.4,vW.y)*exp(-(vW.y-13.)*.28));}`};
const pySet=(K,m)=>{const P=K.G.p;for(let i=0;i<P.length;i+=3)P[i+1]+=(P[i+1]<.002?-.14:0)+PADS.pyt.z-land(P[i],-P[i+2]);const q=K.mesh(m);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;pyG.add(q);return q};
// the top of a Tudor arch: nearly straight up to the point, round at the shoulders. x from the middle, w: half its width
const pyTop=(x,w,z1=4.2)=>{const q=Math.abs(x),r=.5;return q<=w-r?lerp(z1,z1-.42,q/(w-r)):z1-.42-.5*(1-Math.sqrt(Math.max(0,1-((q-w+r)/r)**2)))},pyXs=w=>{const h=[0,.35,.62,.78,.86,.92,.96,.985,1].map(t=>t*w);return[...h.slice(1).reverse().map(v=>-v),...h]};
function pyOutside(){pyG=new THREE.Group();pyG.visible=false;scene.add(pyG);const K=vbKit(pyW,PYU,PYV),k=PYM,{qd,B,bx,lathe,wall,cut,tube,flat,W_,E_,N_,S_}=K,sg=[-1,1],PI=Math.PI,D=.34,box=(F,s0,s1,z0,z1,d0,d1,m,o=1,no='')=>bx(F,s0,s1,z0,z1,d0,d1,m,o,no);
  let wn=0;const num=(F,s0,s1,z0,z1,d,m,y0,n=++wn)=>wall(F,s0,s1,z0,z1,d,m,1,((c,h,i)=>[[i-h,z0-y0],[i+h,z0-y0],[i+h,z1-y0],[i-h,z1-y0]])(0,(s1-s0)/2,n*64));
  const strip=(F,s,w,z0,z1,d,m)=>wall(F,s-w,s+w,z0,z1,d,m,1,[[-w,z0],[w,z0],[w,z1],[-w,z1]]);
  // ----- piers: a wide one between bays, a narrow one between a pair of windows. Both end in a drop at the bottom and an orange cap on top -----
  const drop=(F,s,w,z,d)=>{for(const[a,b,e]of[[w,.0,.0],[w*.72,.12,-.03],[w*.42,.24,-.06]])box(F,s-a,s+a,z-b-.12,z-b,0,d+e,k.mold)};
  const major=(F,s,z0=3.5)=>{const top=15.62;for(const[w,d,t]of[[.62,.07,-.42],[.44,.13,-.22],[.235,.20,0]])box(F,s-w,s+w,z0+(w<.3?-.1:0),top+t,D-.1,D+d,k.tile,1,'b');drop(F,s,.44,z0,D+.12);strip(F,s,.17,13.2,15.42,D+.206,k.zig);strip(F,s,.2,5.9,13.0,D+.204,k.mold);box(F,s-.20,s+.20,15.5,15.9,D-.3,D+.225,k.ochre);for(const e of sg)strip(F,s+e*.53,.085,13.2,15.0,D+.074,k.btn)};
  const minor=(F,s)=>{box(F,s-.205,s+.205,4.72,15.3,D-.1,D+.09,k.mold,1,'b');drop(F,s,.17,4.74,D+.09);strip(F,s,.2,5.0,13.0,D+.095,k.dia);strip(F,s,.17,13.1,15.1,D+.096,k.zig);box(F,s-.15,s+.15,15.22,15.52,D-.25,D+.11,k.ochre)};
  // ----- the crown over each window: blue slots between columns of orange blocks -----
  const crown=(F,s0,s1,n=4)=>{const p=(s1-s0)/(n+.7);wall(F,s0-.08,s1+.08,12.95,15.1,D+.005,k.mold);for(let i=0;i<n;i++){const c=s0+p*(i+.85);strip(F,c,.075,13.42,14.86,D-.03+.045,k.slot);for(const e of sg)box(F,c+e*.10-.022,c+e*.10+.022,13.34,14.96,D-.05,D+.05,k.mold,1,'b')}
    for(let i=0;i<=n;i++){const c=s0+p*(i+.35);for(let j=0;j<9;j++){const z=12.98+j*.245;box(F,c-.062,c+.062,z,z+.175,D-.02,D+.105,k.ochre,1,'b')}box(F,c-.066,c+.066,15.18,15.42,D-.22,D+.11,k.ochre);box(F,c-.12,c+.12,15.02,15.24,D-.22,D+.06,k.mold)}
    wall(F,s1+.1,s0-.1,14.5,15.1,D-.26,k.mold,.7);qd(F(s0-.1,15.1,D),F(s1+.1,15.1,D),F(s1+.1,15.1,D-.26),F(s0-.1,15.1,D-.26),k.mold)};
  // blue lancets under the windows. zb: where each one starts
  const lancets=(F,s0,s1,zt,zb,z0,z1,n=5)=>{const p=(s1-s0)/n;for(let i=0;i<n;i++){const c=s0+p*(i+.5),b=typeof zb==='function'?zb(c):zb,H=Math.round((zt-b)/.05),d=D+.012,a=typeof z0==='function'?z0(c):z0;wall(F,c-p/2,c+p/2,a,z1,d,k.lanc,1,[[H*64-.205,a-b],[H*64+.205,a-b],[H*64+.205,z1-b],[H*64-.205,z1-b]])}};
  const win=(F,s0,s1,z0,z1,n=2)=>{num(F,s0,s1,z0,z1,.07,k.sash,z0);box(F,s0,s1,z0-.07,z0+.03,.02,D+.05,k.mold);box(F,s0,s1,z1-.05,z1,.0,.12,k.tan);for(let i=n>2?0:9;i<=n;i++)box(F,lerp(s0,s1,i/n)-.03,lerp(s0,s1,i/n)+.03,z0,z1,0,.13,k.tan,1,'tb')};
  // ----- one bay at street level: the arch, its reeded edge, and a shop behind it -----
  const arch=(F,c,P,w,{back=.03,shop=true,door=0,awn=false}={})=>{const X=pyXs(w),T=x=>pyTop(x,w),top=4.4;
    for(const e of sg)wall(F,Math.min(c+e*w,c+e*P/2),Math.max(c+e*w,c+e*P/2),0,top,D,k.tile);
    for(let i=0;i<X.length-1;i++){const a=X[i],b=X[i+1],A=T(a),B_=T(b);qd(F(c+a,A,D),F(c+b,B_,D),F(c+b,top,D),F(c+a,top,D),k.tile,1,[[c+a,A],[c+b,B_],[c+b,top],[c+a,top]]);qd(F(c+b,B_,D),F(c+a,A,D),F(c+a,A,back),F(c+b,B_,back),k.mold,.6)}
    const z=T(w);qd(F(c-w,0,back),F(c-w,0,D),F(c-w,z,D),F(c-w,z,back),k.mold,.7);qd(F(c+w,0,D),F(c+w,0,back),F(c+w,z,back),F(c+w,z,D),k.mold,.7);
    const path=[[-w-.03,0],...X.map(x=>[x*(1+.03/w),T(x)+.03]),[w+.03,0]];tube(path.map(([x,y])=>F(c+x,y,D+.02)),.055,k.rope,7);
    if(!shop)return;const i=++wn,G=(a,b,y0,A,B_,d)=>qd(F(c+a,y0,d),F(c+b,y0,d),F(c+b,B_,d),F(c+a,A,d),k.shop,1,[[i*64+a,y0],[i*64+b,y0],[i*64+b,B_],[i*64+a,A]]);for(let j=0;j<X.length-1;j++)G(X[j],X[j+1],0,T(X[j]),T(X[j+1]),back+.01);
    box(F,c-w,c+w,2.74,2.94,-.05,.17,k.iron);box(F,c-.045,c+.045,2.94,4.18,-.05,.13,k.iron,1,'b');for(const e of sg)box(F,c+e*(w-.05)-.05,c+e*(w-.05)+.05,0,3.7,-.05,.14,k.iron,1,'tb');const dr=door?[door*.72-.52,door*.72+.52]:[9,9];
    for(const[a,b]of door?[[-w,dr[0]],[dr[1],w]]:[[-w,w]]){box(F,c+a,c+b,0,.50,-.05,D-.06,k.gran);box(F,c+a,c+b,.50,.60,-.05,.18,k.iron)}for(const x of door?dr:[-.75,.75])box(F,c+x-.045,c+x+.045,0,2.74,-.05,.15,k.iron,1,'tb');if(door){box(F,c+dr[0],c+dr[1],2.18,2.28,-.05,.14,k.iron);box(F,c+dr[0],c+dr[1],0,.22,-.05,.12,k.iron)}
    if(awn){const y=2.96,d=.95;qd(F(c-w,2.56,d),F(c+w,2.56,d),F(c+w,y,.16),F(c-w,y,.16),k.awn,1,[[0,.3],[w*2,.3],[w*2,1],[0,1]]);wall(F,c-w,c+w,2.36,2.56,d,k.awn,1,[[0,0],[w*2,0],[w*2,.2],[0,.2]]);for(const e of sg){const q=[F(c+e*w,2.56,.16),F(c+e*w,2.56,d),F(c+e*w,y,.16)];e<0?qd(q[0],q[1],q[2],q[0],k.awn,.7,[[0,.3],[1,.3],[0,1],[0,.3]]):qd(q[1],q[0],q[2],q[1],k.awn,.7,[[1,.3],[0,.3],[0,1],[1,.3]])}}};
  // ----- a whole bay. kind: a shop, or one of the two ways in -----
  const bay=(F,c,P,o={})=>{const W=P/2-.62,w=W-.05,h=c-P/2;
    if(o.way==='5th'){cut(F,h,c+P/2,0,4.4,D,[[c,1.62,0,4.17,1]],k.tile,.12,k.mold);wall(F,c-W+.02,c+W-.02,4.4,5.62,D+.03,k.plas);box(F,c-W+.02,c+W-.02,5.62,5.80,D-.1,D+.09,k.mold);for(const e of sg)box(F,c+e*(W-.18)-.2,c+e*(W-.18)+.2,3.1,5.5,D-.1,D+.10,k.plas);cut(F,h,c+P/2,4.4,13,D,[[c,W-.12,5.95,8.62],[c,W-.12,10.15,12.92]],k.tile,.27,k.mold);
      for(const z of[5.95,10.15])win(F,c-W+.12,c+W-.12,z,z===5.95?8.62:12.92,3);lancets(F,c-W+.06,c+W-.06,9.82,9.02,8.68,10.06,9);crown(F,c-W+.05,c+W-.05,9);return}
    if(o.way==='boulder')arch(F,c,P,w,{back:-.50,shop:false});else arch(F,c,P,w,o);
    const H=[];for(const e of sg){const a=c+e*(e>0?.27:W-.04),b=c+e*(e>0?W-.04:.27);for(const[z0,z1]of[[5.95,8.62],[10.15,12.92]]){H.push([(a+b)/2,(b-a)/2,z0,z1]);win(F,a,b,z0,z1)}const s0=Math.min(a,b)-.03,s1=Math.max(a,b)+.03;
      lancets(F,s0,s1,5.68,s=>4.78+.36*(1-Math.abs(s-c)/W),s=>4.50+.18*(1-Math.abs(s-c)/W),5.86);lancets(F,s0,s1,9.82,9.02,8.68,10.06);crown(F,s0+.02,s1-.02)}
    cut(F,h,c+P/2,4.4,13,D,H,k.tile,.27,k.mold);minor(F,c)};
  // ----- the corner: ribs that step out, then a round shaft with buttons at the top -----
  const corner=(m,flip)=>{const S=[[1.64,0],[1.64,-.10],[1.36,-.10],[1.36,-.18],[1.02,-.18],[1.02,-.26],[.72,-.26]],P=S.map(q=>[...q]);for(let i=1;i<8;i++){const t=-PI/2-i/8*PI/2;P.push([.72+Math.cos(t)*.98,.72+Math.sin(t)*.98])}for(let i=S.length-1;i>=0;i--)P.push([S[i][1],S[i][0]]);
    const Q=P.map(q=>m(q)),n=Q.length,rd=i=>i>=S.length-1&&i<=S.length+7,nm=q=>{const c=m([.72,.72]),a=[q[0]-c[0],q[1]-c[1]],l=Math.hypot(...a);return[a[0]/l,a[1]/l,0]};
    const seg=(z0,z1,mt)=>{let L=0;for(let i=0;i<n-1;i++){const a=Q[i],b=Q[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),uv=[[L,z0],[L+l,z0],[L+l,z1],[L,z1]],r=rd(i)&&rd(i+1),na=nm(a),nb=nm(b);flip?qd([...b,z0],[...a,z0],[...a,z1],[...b,z1],mt,1,[uv[1],uv[0],uv[3],uv[2]],r?[nb,na,na,nb]:undefined):qd([...a,z0],[...b,z0],[...b,z1],[...a,z1],mt,1,uv,r?[na,nb,nb,na]:undefined);L+=l}};
    seg(.55,12.95,k.tile);seg(12.95,15.5,k.btn);const C=m([.9,.9]);for(let i=0;i<n-1;i++){const a=[...Q[i],15.5],b=[...Q[i+1],15.5];flip?qd([...C,15.5],b,a,[...C,15.5],k.mold):qd([...C,15.5],a,b,[...C,15.5],k.mold)}
    // granite foot
    {const G=P.map(q=>m([q[0]-(q[0]<.7?.05:0),q[1]-(q[1]<.7?.05:0)]));let L=0;for(let i=0;i<n-1;i++){const a=G[i],b=G[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),uv=[[L,0],[L+l,0],[L+l,.58],[L,.58]];flip?qd([...b,0],[...a,0],[...a,.58],[...b,.58],k.gran,.9,[uv[1],uv[0],uv[3],uv[2]]):qd([...a,0],[...b,0],[...b,.58],[...a,.58],k.gran,.9,uv);L+=l}}};
  corner(q=>q,true);corner(q=>[PYL-q[0],q[1]],false);
  const S=S_(D),W=W_(D),E=E_(PYL-D);
  for(const[F,s]of[[S,1.19],[S,PYL-1.19],[W,-1.19],[E,1.19]]){strip(F,s,.17,13.1,15.36,D+.186,k.zig);box(F,s-.19,s+.19,15.42,16.1,D-.35,D+.21,k.ochre)}
  // 5th Street: seven bays, the way in is the middle one
  for(let i=0;i<7;i++){const c=1+PYP*(i+.5);bay(S,c,PYP,i===3?{way:'5th'}:{door:[0,1,0,0,-1,0,1][i],awn:i>4});if(i)major(S,1+PYP*i)}
  // Boulder: five, and the doors are in the fourth
  for(let i=0;i<5;i++){const c=1+PYQ*(i+.5);bay(W,-c,PYQ,i===3?{way:'boulder'}:{door:[1,0,0,0,-1][i],awn:i===4});if(i)major(W,-1-PYQ*i)}major(W,-1-PYQ*5,.6);wall(W,-PYN,-PYQ*5-1.5,0,15.2,D,k.tile);
  // the alley side: one more bay of the good stuff, then brick
  bay(E,1+PYQ/2,PYQ,{});major(E,1+PYQ,.6);wall(E,1.5+PYQ,PYN,0,15.0,.08,k.brick);{const N=N_(PYN);wall(N,-PYL,0,0,15.0,.06,k.brick);const H=[[2.0,1.7],[6.2,2.4],[10.4,2.4]];for(const[F,ss]of[[E,[10.2,13.6,17.6,21,25,28.4]],[N,[-39,-34,-14,-10,-5]]])for(const s of ss)for(const[z,h]of F===E?H.slice(1):H.slice(1)){num(F,s-.95,s+.95,z,z+h,.095,k.sash,z);box(F,s-1.05,s+1.05,z-.12,z,0,.16,k.mold);for(const x of[-.95,.95])box(F,s+x-.04,s+x+.04,z,z+h,.0,.13,k.iron)}for(let i=0;i<3;i++)box(E,1.6+PYQ,PYN,14.0+i*.32,14.2+i*.32,0,.13+i*.05,k.brick)}
  for(const[F,a,b]of[[E,1.5+PYQ,PYN],[N_(PYN),-PYL,0]])box(F,a,b,15.0,15.14,-.3,.16,k.mold);
  // granite along the sidewalk, except across the openings
  for(const[F,n,P,f]of[[S,7,PYP,s=>s],[W,5,PYQ,s=>-s]])for(let i=0;i<=n;i++){const x=1+P*i,a=i?x-.68:1.6,b=i<n?x+.68:F===W?PYN:PYL-1.6;if(i===0||i===n&&F===S)continue;const s=[f(a),f(b)].sort((p,q)=>p-q);box(F,...s,0,.56,D-.1,D+.05,k.gran,.9)}
  // ----- in from 5th Street: a round arch that steps back in carved rings -----
  {const F=S,c=PYX,sp=2.55,n=16,ring=(r0,d0,r1,d1,m,o)=>{const P=[[r0,0,r1,0],[r0,sp,r1,sp]];for(let i=1;i<=n;i++)P.push(i/n*PI);const at=(r,j)=>j===0?[r,0]:j===1?[r,sp]:j<=n+1?[Math.cos((j-1)/n*PI)*r,sp+Math.sin((j-1)/n*PI)*r]:[-r,0];let L=0;for(let j=0;j<n+2;j++){const a=at(r0,j),b=at(r0,j+1),p=at(r1,j),q=at(r1,j+1),l=Math.hypot(b[0]-a[0],b[1]-a[1]);qd(F(c+a[0],a[1],d0),F(c+b[0],b[1],d0),F(c+q[0],q[1],d1),F(c+p[0],p[1],d1),m,o,[[L,0],[L+l,0],[L+l,1],[L,1]]);L+=l}},rope=(r,d,w)=>{const P=[[r,0],[r,sp]];for(let i=1;i<=n;i++)P.push([Math.cos(i/n*PI)*r,sp+Math.sin(i/n*PI)*r]);P.push([-r,0]);tube(P.map(([x,y])=>F(c+x,y,d)),w,k.rope,7)};
    ring(1.62,D-.1,1.34,.02,k.carv,.85);rope(1.33,.03,.065);ring(1.30,.02,1.12,-.58,k.carv,[.8,.8,.55,.55]);rope(1.12,-.58,.05);ring(1.12,-.58,1.04,-.62,k.mold,.6);for(const r of[1.66,1.80])tube([[r,0],[r,sp],...Array.from({length:n},(_,i)=>[Math.cos((i+1)/n*PI)*r,sp+Math.sin((i+1)/n*PI)*r]),[-r,0]].map(([x,y])=>F(c+x,y,D+.01)),.035,k.mold,6);
    // the doors, standing open, and the reeds over them
    const d=-.72;box(F,c-1.04,c+1.04,2.34,2.48,d-.08,d+.08,k.iron);for(let i=0;i<n;i++){const a=i/n*PI,b=(i+1)/n*PI,p=[Math.cos(a)*1.04,Math.sin(a)*1.04],q=[Math.cos(b)*1.04,Math.sin(b)*1.04];qd(F(c+q[0],2.48,d),F(c+p[0],2.48,d),F(c+p[0],sp+p[1],d),F(c+q[0],sp+q[1],d),k.fan,1,[[q[0],0],[p[0],0],[p[0],p[1]],[q[0],q[1]]])}for(const e of sg){box(F,c+e*.97-.07,c+e*.97+.07,0,2.34,d-.08,d+.08,k.iron,1,'b')}
    qd(F(c-1.7,.012,d-.4),F(c+1.7,.012,d-.4),F(c+1.7,.012,D+.5),F(c-1.7,.012,D+.5),k.floor);box(F,c-1.7,c+1.7,0,.011,D+.3,D+.5,k.gran)}
  // ----- in from Boulder: glass doors under the arch, and the steel canopy -----
  {const F=W,c=-PYY,w=PYQ/2-.67,d=-.50,X=pyXs(w);for(let i=0;i<X.length-1;i++)qd(F(c+X[i],2.95,d),F(c+X[i+1],2.95,d),F(c+X[i+1],pyTop(X[i+1],w),d),F(c+X[i],pyTop(X[i],w),d),k.fan,1,[[X[i],0],[X[i+1],0],[X[i+1],pyTop(X[i+1],w)-2.95],[X[i],pyTop(X[i],w)-2.95]]);
    box(F,c-w,c+w,2.86,3.0,d-.08,d+.10,k.iron);box(F,c-w,c+w,2.24,2.36,d-.08,d+.08,k.iron);const i=++wn;for(const e of sg)wall(F,c+(e<0?-w:.2),c+(e<0?-.2:w),2.36,2.86,d,k.sash,1,[[i*64-1,.3],[i*64+1,.3],[i*64+1,.8],[i*64-1,.8]]);box(F,c-.20,c+.20,0,2.95,d-.10,d+.12,k.iron,1,'b');for(const e of sg){box(F,c+e*(w-.05)-.05,c+e*(w-.05)+.05,0,3.7,d-.08,d+.1,k.iron,1,'b');const a=e*1.74,b=e*(w-.1);num(F,Math.min(c+a,c+b),Math.max(c+a,c+b),0,2.24,d,k.sash,-.4);box(F,c+a-.035,c+a+.035,0,2.24,d-.07,d+.07,k.iron,1,'b')}
    qd(F(c-w,.012,d-.4),F(c+w,.012,d-.4),F(c+w,.012,D+.5),F(c-w,.012,D+.5),k.floor);box(F,c-w,c+w,0,.011,D+.3,D+.5,k.gran);
    const q=2.45,o=3.25,z=2.98;box(F,c-q,c+q,z+.06,z+.36,D,o,k.iron);wall(F,c-q,c+q,z,z+.36,o+.012,k.lace,1,[[-q,0],[q,0],[q,.36],[-q,.36]]);for(const e of sg){const A=[F(c+e*(q+.012),z,D),F(c+e*(q+.012),z,o),F(c+e*(q+.012),z+.36,o),F(c+e*(q+.012),z+.36,D)],uv=[[0,0],[o-D,0],[o-D,.36],[0,.36]];e<0?qd(...A,k.lace,1,uv):qd(A[1],A[0],A[3],A[2],k.lace,1,[uv[1],uv[0],uv[3],uv[2]]);tube([F(c+e*(q-.25),z+.36,o-.2),F(c+e*(q-.25),5.15,D+.02)],.022,k.iron,6);{const m=F(c+e*(q-.25),lerp(z+.36,5.15,.42),lerp(o-.2,D,.42));lathe([m[0],m[1]],[[.02,m[2]-.12],[.05,m[2]-.08],[.05,m[2]+.08],[.02,m[2]+.12]],7,k.iron)}box(F,c+e*(q-.25)-.10,c+e*(q-.25)+.10,5.0,5.3,D,D+.09,k.iron);lathe(F(c+e*(q-.02),0,o-.02).slice(0,2),[[.02,z+.30],[.09,z+.36],[.10,z+.60],[.06,z+.68],[.015,z+.78]],8,k.lamp)}
    qd(F(c-q+.1,z+.055,D+.1),F(c+q-.1,z+.055,D+.1),F(c+q-.1,z+.055,o-.1),F(c-q+.1,z+.055,o-.1),k.soff,1,[[0,0],[q*2-.2,0],[q*2-.2,o-D-.2],[0,o-D-.2]])}
  pySet(K,mat({...PYOM,side:THREE.DoubleSide}))}
// ---------- what the inside is made of ----------
const PYR={wall:0,pila:1,cap:2,plas:3,beam:4,shell:5,haun:6,cove:7,ceil:8,mold:9,bronze:10,lamp:11,iron:12,fan:13,day:14,shop:15,floor:16,tread:17,pan:18,white:19,sun:20,sky:21,lift:22,rail:23,art:24,scon:25,wired:26,dark:27,globe:28,slab:29,rib:30};
const PYU_={uCam:{value:new V3()},uDay:U.uDay,uN:U.uN,uZen:U.uZen,uHor:U.uHor,uA:{value:null}},PYBW=(19.1-1.2)/4,PYBS=(PYT[0]-1.7)/4,PYH=[5.86,5.40,5.04,.78];   // a bay of each hall; the flat ceiling, the bottom of a beam, where its bracket meets the wall, how far the bracket reaches
const PYFX=[[22.75,22.5],[28.75,22.5]],PYFH=[2.5,2.3];                 // the two glass ceilings, and half their size
const PYRS=`uniform vec3 uCam,uZen,uHor;uniform float uDay,uN,uMir;uniform sampler2D uA;varying vec2 vB,vU;varying vec3 vP,vN;
const vec3 WARM=vec3(1.,.82,.585),CREAM=vec3(.730,.590,.390),SLATE=vec3(.115,.170,.185),BLUE=vec3(.055,.095,.330),RUST=vec3(.330,.080,.032),UMB=vec3(.062,.026,.018),OCH=vec3(.560,.235,.060),TAN=vec3(.560,.455,.270),LIME=vec3(.360,.400,.075),NAVY=vec3(.030,.034,.052),TEAL=vec3(.130,.330,.310);
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float mR(float x,float w){return 1.-smoothstep(w*.4,w,abs(x));}
float tri(float x){return abs(fract(x)-.5)*2.;}
#define LI(Q,C,I,S) {vec3 l=(Q)-p;float d=dot(l,l);c+=(C)*(max(dot(n,l*inversesqrt(d))*.76+.24,0.)*(I)/(d+(S)));}
int reg(vec3 p){return p.y<${PYT[0]}?p.x<19.1?(p.y<18.6&&p.x<18.9?0:0):1:p.x<19.1?0:2;}
vec3 irr(vec3 p,vec3 n,int r){vec3 q0=p+n*.05;vec3 s=(uZen*.5+uHor*.6)*uDay,c=WARM*(.150+.05*n.z);
 if(q0.x<19.1&&q0.y>18.6&&q0.y<23.6){float k=clamp(floor((p.x-1.2)/${PYBW.toFixed(4)}+.001),1.,2.);for(int i=-1;i<2;i++)LI(vec3(1.2+(k+float(i)+.5)*${PYBW.toFixed(4)},${PYY},4.5),WARM,2.05,.35);LI(vec3(.4,${PYY},1.8),s,2.6,1.2);LI(vec3(${PYFX[0].join()},5.9),vec3(1.,.90,.74),2.2,3.);}
 else if(q0.y<${PYT[0]}){float k=clamp(floor((p.y-1.7)/${PYBS.toFixed(4)}+.001),1.,2.);for(int i=-1;i<2;i++)LI(vec3(${PYX},1.7+(k+float(i)+.5)*${PYBS.toFixed(4)},4.5),WARM,2.05,.35);LI(vec3(${PYX},.9,1.8),s,2.0,1.2);LI(vec3(${PYFX[0].join()},5.9),vec3(1.,.90,.74),2.2,3.);}
 else{for(int i=0;i<2;i++)for(int j=-1;j<2;j+=2)LI(vec3(i==0?${PYFX[0][0].toFixed(2)}:${PYFX[1][0].toFixed(2)},${PYFX[0][1].toFixed(2)}+float(j)*1.1,5.75),vec3(1.,.90,.74),2.7,1.4);LI(vec3(1.2+3.5*${PYBW.toFixed(4)},${PYY},4.5),WARM,1.6,.5);LI(vec3(${PYX},1.7+3.5*${PYBS.toFixed(4)},4.5),WARM,1.6,.5);if(q0.z<2.74&&p.y>21.5){LI(vec3(22.4,25.3,2.2),WARM,1.0,.5);LI(vec3(27.2,25.3,2.2),WARM,1.0,.5);}}
 return c;}
// ----- the floor: small square tiles laid into diamonds and stars, like a blanket, with a zigzag running along every wall -----
vec3 floorP(vec2 p,float fx){float dW=p.x<21.?min(${PYG}-abs(p.y-${PYY}),p.x-1.2):-9.,dS=p.y<20.5?min(${PYS}-abs(p.x-${PYX}),p.y-1.7):-9.;vec2 a=vec2(min(p.x-19.1,${PYR1}-p.x),min(p.y-${PYT[0]},${PYT[2]}-p.y));float dC=min(a.x,a.y),d=max(max(dW,dS),dC),s=dW>=d?(p.x-1.2<${PYG}-abs(p.y-${PYY})?p.y:p.x):dS>=d?(p.y-1.7<${PYS}-abs(p.x-${PYX})?p.x:p.y):a.x<a.y?p.y:p.x;
 const float T=.0250;vec2 tp=(floor(p/T)+.5)*T;float near=1.-smoothstep(.008,.026,fx);vec2 g=mix(p,tp,near);float shade=mix(1.,.86+.24*h1(floor(p/T)),near);vec3 c;
 if(d<.50){float dq=mix(d,(floor(d/T)+.5)*T,near),sq=mix(s,(floor(s/T)+.5)*T,near),z=tri(sq/.40),t=(dq-.07)/.37;c=t<z*.42?UMB*1.5:t<z*.42+.26?SLATE*1.5:t<z*.42+.60?CREAM:mix(SLATE*1.5,CREAM,.25);if(dq<.075)c=NAVY*1.6;if(dq>.435)c=RUST;}
 else{vec2 q=vec2(g.x-${PYX},g.y-${PYY})/.55+vec2(0.,.5),id=floor(q);q=q-id-.5;vec2 A=abs(q);float n=A.x+A.y,m=max(A.x,A.y),l=min(A.x,A.y);
  if(mod(id.x+id.y,2.)<.5){c=CREAM;if(n<.455)c=SLATE*1.55;if(n<.33&&fract(q.x*11.+.25)<.62)c=BLUE*1.15;if(n>.56&&n<.88){float b=floor(A.y*22.);if(mod(b,2.)<.5&&A.x>.26+.10*mod(b,3.)*.5&&A.x<.46)c=RUST;}}
  else{c=CREAM;if(m>.335&&l<m-.085)c=SLATE*1.5;if(m<.30&&m>.10&&A.y>A.x+.035)c=SLATE*1.5;if(m<.30&&m>.17&&A.x>A.y+.05)c=mix(CREAM,OCH,.35);if(n<.10)c=RUST;}}
 c*=shade;vec2 f=abs(fract(p/T)-.5);c=mix(c,vec3(.20,.15,.10),smoothstep(.40,.47,max(f.x,f.y))*.55*(1.-smoothstep(.003,.009,fx)));return c;}
// glazed tile: which one, and how close to its edge
vec2 tile(vec2 u,vec2 s,float off,float fx,out vec2 id){float r=floor(u.y/s.y);vec2 q=vec2(u.x/s.x+mod(r,2.)*off,u.y/s.y);id=floor(q);vec2 f=(.5-abs(fract(q)-.5))*s;return vec2((1.-smoothstep(.0020,.0060+fx*.6,min(f.x,f.y)))*(1.-smoothstep(.02,.09,fx)),h1(id+3.));}
vec3 bandZ(vec2 u){float x=u.x/.36,i=floor(x),f=fract(x),y=u.y/.30;vec3 c=mix(CREAM,OCH,.45);float a=abs(f-.5)*2.;if(y<1.-a)c=mod(i,2.)<.5?SLATE*1.1:UMB*2.2;if(y<1.-a&&y>1.-a-.34)c=f<.5?CREAM*1.05:mix(OCH,CREAM,.25);return c;}
// ----- the beams, painted in rows -----
vec3 beamP(vec2 u){float x=u.x,y=u.y;vec3 c=TAN;if(y>.03&&y<.15){float f=fract(x/.21);if(f>.22&&abs(fract(f*4.5)-.5)<.34)c=mix(OCH,CREAM,.25);}
 if(y>.19&&y<.52){float v=(y-.19)/.33,f=x/.30,a=fract(f+v*.5),b=fract(f-v*.5),i=floor(f+v*.5),j=floor(f-v*.5);c=LIME*1.15;if(abs(a-.5)<.20)c=TAN*1.12;if(abs(b-.5)<.20)c=TAN*1.12;if(abs(a-.5)<.115)c=mod(i,2.)<.5?NAVY*1.3:RUST*.95;if(abs(b-.5)<.115&&abs(a-.5)>.2)c=mod(j,2.)<.5?TEAL*.45:NAVY*1.3;if(abs(a-.5)<.16&&abs(b-.5)<.16)c=vec3(.42,.42,.40);}
 if(y>.58&&y<.74){float f=fract(x/.13)-.5,v=(y-.66)/.08;c=TAN*.80;float e=abs(abs(f)*2.-abs(v));if(e<.22)c=TAN*1.2;if(length(vec2(f*2.,v))<.42)c=mod(floor(x/.13),2.)<.5?RUST:SLATE*1.3;}
 if(y>.80)c=TAN*(1.+.10*step(.90,y));return c;}
void main(){vec3 p=vec3(vP.x,-vP.z,vP.y),n=normalize(vec3(vN.x,-vN.z,vN.y)),cam=vec3(uCam.x,-uCam.z,uCam.y);if(uMir>.5){if(p.z<.004||int(floor(vB.x+.5))==12&&(p.x<1.16||p.y<1.66))discard;cam.z=-cam.z;}
 vec3 V=normalize(cam-p);if(dot(V,n)<0.)n=-n;int K=int(floor(vB.x+.5));vec2 u=vU;float fx=max(fwidth(u.x),fwidth(u.y)),F=.04+.96*pow(1.-max(dot(n,V),0.),5.),gl=0.,A=1.,met=0.,ao=abs(vB.y);vec3 c=vec3(.5),e=vec3(0.),N=n,T=normalize(vec3(-n.y,n.x,0.)+1e-5),B=abs(n.z)>.8?vec3(0.,1.,0.):vec3(0.,0.,1.);
 if(K==0){float z=u.y;if(z<2.42){vec2 id;vec2 j=tile(u+vec2(0.,.01),vec2(.305,.150),.5,fx,id);c=mix(vec3(.430,.290,.115),vec3(.590,.430,.205),j.y)*(.93+.10*vn(u*29.));c=mix(c,vec3(.560,.460,.290),step(.86,h1(id+17.))*.5);c=mix(c,vec3(.20,.13,.06),j.x*.6);N=normalize(n+(T*(h1(id+5.)-.5)+B*(j.y-.5))*.045);
   if(z<.17){c=NAVY*1.4;c=mix(c,vec3(.10),mR(fract(u.x/.305)-.5,.0)*.0);}if(z>2.12){c=bandZ(vec2(u.x,z-2.12))*(.90+.18*vn(u*23.));c=mix(c,UMB,mR(z-2.125,.012)+mR(z-2.415,.010));}gl=.62;}
  else{c=mix(vec3(.700,.625,.485),vec3(.760,.690,.555),vn(u*1.4))*(.965+.05*vn(u*17.));}}
 else if(K==1){float x=(u.x+.24)/.48*7.,i=floor(x),f=fract(x),r=u.y/.165;bool sl=mod(i,2.)<.5;float y=sl?r:r+(mod(i,4.)<1.5?f:1.-f)*.62,k=floor(y);c=sl?mix(NAVY*1.4,SLATE*.75,h1(vec2(i,k))):mod(k,2.)<.5?CREAM*.98:mix(OCH,RUST,.15);c*=.86+.22*h1(vec2(i,k)+3.);float g=min(min(f,1.-f)*.0686,(.5-abs(fract(y)-.5))*.165);c=mix(c,vec3(.17,.13,.09),(1.-smoothstep(.0015,.0045+fx*.6,g))*(1.-smoothstep(.02,.07,fx))*.8);gl=.7;}
 else if(K==2){float x=abs(u.x),y=u.y,a=atan(x,y+.02),k=floor(a*5.2);c=k<1.?RUST:k<2.?TEAL*.55:k<3.?CREAM:k<4.?NAVY*1.3:OCH;if(length(u-vec2(0.,.0))<.07)c=CREAM;float ed=max(x-.215,(y+x*.80)-.345);c=mix(c,mix(OCH,CREAM,.4),smoothstep(-.012,-.004,ed));gl=.7;}
 else if(K==3)c=mix(vec3(.700,.625,.485),vec3(.760,.690,.555),vn(u*1.4))*(.965+.05*vn(u*17.));
 else if(K==4)c=mix(beamP(u),TAN*.93,smoothstep(.03,.12,fx))*(.93+.10*vn(u*vec2(19.,5.)));
 else if(K==5){vec2 q=u/.235;q.x+=mod(floor(q.y),2.)*.0;vec2 i=floor(q),f=fract(q)-.5;float l=length(f),a=atan(f.x,f.y+.46),w=abs(sin(a*9.));c=mix(vec3(.500,.355,.255),vec3(.690,.560,.430),w*.6+.4*(1.-l));c=mix(c,TAN*.62,smoothstep(.44,.50,l));N=normalize(n+vec3(f.x,f.y,0.)*.8*step(l,.47));}
 else if(K==6){ // the bracket at each end of a beam: a fan of ribs, rows of dots, arrowheads, more ribs
  float a=atan(u.y+.05,u.x+.05)/1.5708,r=length(u+.05);c=TAN;if(a>.03&&a<.27){float k=fract(a*26.);c=mix(LIME*1.3,LIME*.55,step(.55,k));if(r<.14)c=TAN;}
  else if(a>.30&&a<.60){float v=(a-.30)/.30*4.,k=fract(v),i=floor(v);c=k<.18?TAN:NAVY*.9;float x=fract(r/.10+i*.5)-.5;if(k>.18&&abs(x)*1.2+abs(k-.59)*1.0<.36)c=mod(floor(r/.10+i*.5),3.)<1.?CREAM:mod(floor(r/.10+i*.5),3.)<2.?SLATE*1.3:RUST;if(r<.16)c=TAN;}
  else if(a>.63&&a<.80){float v=(a-.63)/.17,k=fract((r-abs(v-.5)*.13)/.085);c=k<.55?LIME*1.2:LIME*.42;if(v<.08||v>.92||r<.2)c=TAN;}
  else if(a>.82){float k=fract(a*34.);c=k<.55?UMB*1.4:TAN*.8;}
  c=mix(c,TAN*.72,smoothstep(.03,.12,fx));}
 else if(K==7){ // between beams the ceiling leans in: a row of pleated fans
  float w=.31,x=(fract(u.x/w)-.5)*2.,y=u.y,t=1.-abs(x);if(y<t){float k=fract(atan(x*.5,1.12-y)*7.);c=mix(TAN*1.12,TAN*.60,smoothstep(.45,.75,k));N=normalize(n+T*(k-.5)*.5);if(y<.30&&fract(x*3.5+.5)<.5-y)c=RUST*.9;}else c=mix(LIME*.62,TAN*.55,y);if(abs(y-t)<.05)c=CREAM;if(y>.94||y<.04)c=TAN;}
 else if(K==8){float x=abs(u.x);c=mix(vec3(.690,.610,.450),vec3(.750,.670,.510),vn(u*1.7))*(.97+.05*vn(u*21.));for(int i=0;i<2;i++){float d=x-(i==0?vB.y*.0+.56:.96);if(abs(d)<.05){float k=fract(u.y/.085);c=TAN*mix(.62,1.05,step(.30,abs(k-.5)*2.))*(1.-.25*mR(abs(d)-.045,.010));}}ao=1.;}
 else if(K==9)c=TAN*(.94+.12*vn(u*13.));
 else if(K==30){float k=fract(u.x/.075);c=TAN*mix(.52,1.08,smoothstep(.15,.45,abs(k-.5)));}
 else if(K==10){c=mix(vec3(.260,.145,.050),vec3(.400,.240,.095),vn(u*vec2(17.,4.)));met=.85;gl=.3;}
 else if(K==11){ // a lamp: frosted glass with a fan etched at each end
  float x=u.x/.17,y=abs(u.y)/.52,a=atan(x,(1.02-y)*2.2);float m=step(.40,y)*step(.5,abs(fract(a*3.2)-.5)*2.)*.22+mR(x,.05)*.10+mR(y-.40+abs(x)*.10,.03)*.3;c=vec3(.6);e=mix(vec3(1.,.93,.80),vec3(1.,.80,.52),y*.7+abs(x)*.25)*(1.75-.85*y)*(1.-m*1.5);}
 else if(K==12){c=vec3(.022,.019,.017)*(.8+.5*vn(u*9.));gl=.25;}
 else if(K==13||K==14){vec3 s=(uZen*.45+uHor*.65)*uDay+vec3(1.,.72,.42)*uN*.10;if(K==14){float y=p.z+dot(-V,vec3(0.,0.,1.))*6.;float h=u.x*1.;vec2 g=vec2(abs(fract(h/1.1)-.5),fract((y+40.)/1.9));vec3 wl=mix(vec3(.30,.235,.175),vec3(.36,.30,.235),step(.5,fract(h/7.)));wl=mix(wl,vec3(.075,.095,.115),step(g.x,.28)*step(.3,g.y)*step(g.y,.85));s=mix(s,wl*(uDay*.62)+step(g.x,.28)*step(.3,g.y)*step(g.y,.85)*step(.55,h1(floor(vec2(h/1.1,(y+40.)/1.9))))*uN*vec3(1.,.74,.42)*.45,smoothstep(5.2,4.9,y));s=mix(vec3(.12,.115,.11)*(uDay+.18*uN),s,smoothstep(.2,.5,y));}
  float m=0.;if(K==13){float b=abs(u.x)*(1.-.16*u.y)-.09*u.y*u.y;m=mR((fract(b/.31)-.5)*.31,.028);m=max(m,mR(u.x,.03));m=max(m,mR(u.y-.02,.05));}c=vec3(.02)*m;e=s*(1.-m)*(K==13?.95:.9);}
 else if(K==15){float id=floor((u.x+16.)/32.);vec2 q=vec2(u.x-id*32.,u.y);float k=h1(vec2(id,3.));vec3 bk=mix(vec3(.26,.18,.10),vec3(.13,.15,.13),step(.5,k));float par=dot(V,T)/max(dot(V,n),.2)*.3;q.x-=par;float i=floor(q.x/.46+k*7.),x=(fract(q.x/.46+k*7.)-.5)*.46,o=h1(vec2(i,id)),m=step(abs(x),.09+.08*o)*step(q.y,.75+.5*o);c=vec3(.01);e=bk*(.30+.5*smoothstep(.3,2.4,q.y))*mix(1.,.30,m)*vec3(1.,.82,.58)*.75;gl=.8;}
 else if(K==16){c=floorP(p.xy,max(fwidth(p.x),fwidth(p.y)));gl=.5;A=1.-clamp(.07+F*.85,0.,.70);}
 else if(K==17){bool one=p.y<${PYI[2]}+.01&&p.x<${PYI[1]}+.01;if(n.z>.5){c=mix(vec3(.180,.200,.170),vec3(.265,.280,.235),vn(p.xy*17.)*.6+.4*vn(p.xy*3.));vec2 d=abs(vec2(p.x-${((PYI[1]+PYR1)/2).toFixed(2)},p.y-${((PYT[0]+PYI[2])/2).toFixed(2)}));if(!one&&p.z<1.6){float q=max(d.x-1.0,d.y-1.28);if(abs(q)<.06)c=RUST;else if(q<-.06)c=floorP(p.xy,fx);}gl=.4;}
  else if(one?abs(n.x)>.5:abs(n.y)>.5){float z=fract(p.z/.1667+.001);c=bandZ(vec2(one?p.y:p.x,z*.30))*.9;gl=.6;}else{vec2 id,q=vec2(one?p.x:p.y,p.z);vec2 j=tile(q,vec2(.305,.150),.5,fx,id);c=mix(vec3(.430,.290,.115),vec3(.590,.430,.205),j.y);c=mix(c,vec3(.20,.13,.06),j.x*.6);gl=.6;}}
 else if(K==18){ // the ceiling over the crossing: diagonal bands of flowers, zigzags and waves near the glass, and rays along the walls
  vec2 q=p.xy;float d=9.;for(int i=0;i<2;i++){vec2 a=abs(q-(i==0?vec2(${PYFX[0].join()}):vec2(${PYFX[1].join()})))-vec2(${PYFH.join()});d=min(d,max(a.x,a.y));}float w=min(min(q.x-19.1,${PYR1}-q.x),min(q.y-${PYT[0]},${PYT[2]}-q.y));bool hz=abs(q.y-22.5)>2.2;float s=hz?q.x:q.y,t=d;
  if(d<.64){float f=fract((s+t*1.1)/2.3);if(f<.44){vec2 g=vec2(s,t)/.23,i=floor(g);g=g-i-.5+(vec2(h1(i),h1(i+4.))-.5)*.4;float l=length(g);c=mix(vec3(.145,.185,.075),vec3(.230,.265,.110),vn(vec2(s+t,s-t)*vec2(3.,17.)));if(l<.36)c=mix(TEAL*.95,vec3(.28,.47,.44),step(.20,l));if(l<.09)c=CREAM;}
   else if(f<.54||f>.90){float z=(f<.54?f-.44:f-.90)/.10,k=tri((s-t)/.13);c=z<.12||z>.88?UMB:z<.15+k*.7?RUST*.75:TAN*1.02;}
   else{float k=fract((f-.54)*21.+.35*sin((s-t)*9.));c=k<.42?vec3(.33,.215,.155):TAN*.95;}}
  else{float wd=max(w+d-.64,.3),W=wd>1.?.86:.52,o=w/wd,i=floor(s/W),x=(fract(s/W)-.5)*2.;bool up=o<1.-abs(x);if(!up){float h=s/W+.5;i=floor(h)+7.;x=(fract(h)-.5)*2.;o=1.-o;}float a=atan(x,o*1.5+.12),k=fract(a*5.2+.5);bool g=mod(i,2.)<.5;c=k<.36?(g?vec3(.050,.160,.080):RUST*.75):TAN*.96;if(abs(o-1.+abs(x))<.05)c=UMB*1.6;if(o<.10)c=up?TEAL*.8:RUST*.8;}
  c=mix(c,vec3(.33,.27,.17),smoothstep(.03,.10,fx));c*=.90+.14*vn(q*31.);}
 else if(K==19)c=mix(vec3(.700,.640,.520),vec3(.760,.700,.585),vn(u*3.));
 else if(K==20){ // the edge of the glass: half suns with pleats between them
  float w=.92,x=fract(u.x/w)*w-w*.5,y=u.y*.52;bool sn=abs(x)<.30;if(sn){float l=length(vec2(x,y)),a=atan(x,y);float r1=.42+.05*step(.5,fract(a*3.2+.5));c=vec3(.055,.185,.085);if(l<r1){float k=fract(a*6.4+.5);c=k<.12?UMB:mix(OCH,CREAM,.30);if(l<.27)c=fract(a*3.8+.5)<.12?UMB:TEAL*1.15;if(l<.165)c=fract(a*4.+.5)<.5-(.165-l)*4.?CREAM:TEAL;if(l<.115)c=fract(a*5.+.5)<.10?UMB:vec3(.44,.075,.055);}}else{float k=fract((abs(x)-.30)/.04*(1.-y*.5));c=mix(CREAM*1.05,CREAM*.72,step(.6,k));}
  if(y>.50||y<.012)c=CREAM;e=c*.10;}
 else if(K==21){ // etched glass with the lights on behind it: clouds and fans
  vec2 q=u;float m=0.;for(int i=0;i<3;i++){vec2 o=q-vec2(.0,.45+float(i)*.62);o.x=abs(o.x);float l=length(o-vec2(.12,0.));m=max(m,mR(fract(l*7.)-.5,.10)*step(l,.36));}float a=atan(q.x,q.y+.05);m=max(m,step(.55,abs(fract(a*4.)-.5)*2.)*step(length(q),.42));float g=.72+.28*vn(q*5.);e=vec3(1.,.94,.83)*(.80*g+.40*exp(-pow((q.y-1.2)*.9,2.)))*(1.-.38*m);c=vec3(.6);}
 else if(K==22){float x=abs(u.x),y=u.y;c=mix(vec3(.165,.092,.036),vec3(.270,.165,.070),vn(u*vec2(31.,2.)));float a=atan(x,2.2-y),z=abs(fract(y/.36)-.5)*.36;float m=mR(x,.012);m=max(m,mR(x-.10-z,.012)*step(.25,y)*step(y,1.95));m=max(m,mR(x-.24-z*.5,.010)*step(.25,y)*step(y,1.95));m=max(m,step(1.95,y)*step(.5,fract(a*4.))*.7);c=mix(c,vec3(.62,.44,.20),m);met=.8;gl=.4;}
 else if(K==23){ // wrought iron: uprights, a row of diamonds, and a flower in every other panel
  float w=.40,i=floor(u.x/w),x=(fract(u.x/w)-.5)*w,y=u.y,m=mR(abs(x)-w*.5,.016);m=max(m,mR(abs(x)-.095,.010)*step(.10,y));m=max(m,mR(y-.10,.014)+mR(y-.74,.012));m=max(m,mR(abs(x)+abs(y-.42)*.62-.095,.013)*step(abs(y-.42),.30));if(mod(i,2.)<.5)m=max(m,mR(length(vec2(x,y-.42))-.05,.014));else m=max(m,mR(abs(x)+abs(y-.42)-.045,.02));m=max(m,mR(fract(x/.05)-.5,.12)*step(.74,y)*step(y,.86));if(m<.42)discard;c=vec3(.030,.025,.021);gl=.2;}
 else if(K==24){vec4 t=texture2D(uA,u);if(t.a<.35)discard;c=t.rgb*t.rgb;e=c*.40;gl=.1;}
 else if(K==25){c=vec3(.270,.250,.215);met=.5;gl=.2;}
 else if(K==26){vec2 g=abs(fract(u/vec2(.145,.19))-.5);float w=smoothstep(.46,.49,max(g.x,g.y))*(1.-smoothstep(.02,.06,fx));c=mix(vec3(.300,.310,.270),vec3(.10,.11,.10),w*.6);e=vec3(1.,.86,.62)*.045*(1.-w*.5);gl=.5;}
 else if(K==27)c=vec3(.014,.012,.011);
 else if(K==28){c=vec3(.7);e=vec3(1.,.86,.62)*2.2;}
 else if(K==29){c=mix(vec3(.105,.130,.105),vec3(.175,.195,.155),vn(p.xy*2.3)*.6+.4*vn(p.xy*23.));float d=min(p.y-24.2,p.x-19.1);if(p.x<${PYI[1]}&&d<.30&&d>.0)c=bandZ(vec2(p.y-24.2<p.x-19.1?p.x:p.y,.30-d))*.9;gl=.5;}
 int r=reg(p+n*.05);float w0=p.z<2.8?1.:1.;ao*=mix(.62,1.,smoothstep(0.,.45,p.z))*(K==16?1./.62:1.);if(K==16){float dd=p.x<19.1?${PYG}-abs(p.y-${PYY}):p.y<${PYT[0]}?${PYS}-abs(p.x-${PYX}):9.;ao=mix(.62,1.,smoothstep(0.,.5,dd));}
 vec3 L=irr(p,N,r)*ao;
 // the half bowls on the walls throw their light up
 if((K==0||K==3||K==7)&&p.z>2.5){vec3 q=p+n*.05;bool wh=q.x<19.1&&q.y>18.6&&q.y<23.6;float s=wh?(fract((p.x-1.2)/${PYBW.toFixed(4)}+.5)-.5)*${PYBW.toFixed(4)}:q.y<${PYT[0]}?(fract((p.y-1.7)/${PYBS.toFixed(4)}+.5)-.5)*${PYBS.toFixed(4)}:9.,h=p.z-3.30;bool on=wh?p.x>3.5&&p.x<17.2:p.y>3.6&&p.y<17.;if(on&&h>-.1)L+=WARM*1.15*exp(-pow(s/(.10+max(h,0.)*.42),2.))*exp(-max(h,0.)*1.15)*smoothstep(-.06,.05,h);}
 vec3 R=reflect(-V,N),o=c*L*(1.-met*.45)+e;if(gl>0.||met>0.){vec3 Lr=irr(p+R*.5,R,r);vec3 q=r==0?vec3(1.2+(clamp(floor((p.x-1.2)/${PYBW.toFixed(4)}),0.,3.)+.5)*${PYBW.toFixed(4)},${PYY},4.5):r==1?vec3(${PYX},1.7+(clamp(floor((p.y-1.7)/${PYBS.toFixed(4)}),0.,3.)+.5)*${PYBS.toFixed(4)},4.5):vec3(p.x<25.75?${PYFX[0][0].toFixed(2)}:${PYFX[1][0].toFixed(2)},22.5,5.9);float sp=pow(max(dot(R,normalize(q-p)),0.),r==2?14.:60.);
  o+=c*met*(Lr+WARM*sp*1.6)*ao;o+=(Lr*gl*(F*.8+.03)+WARM*sp*gl*.45)*ao;}
 if(uMir>.5)o*=.86;gl_FragColor=vec4(max(o,0.),A);}`;
const PYW_={};
function pyAtlas(){const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';const put=(k,X,Y,W,H,f)=>{x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();x.translate(X,Y);f(W,H);x.restore();PYW_[k]=[X/512,1-(Y+H)/512,(X+W)/512,1-Y/512,W/H]};
  put('name',0,0,512,64,(W,H)=>{x.fillStyle='#e9dcc0';x.font='800 40px Archivo';try{x.letterSpacing='9px'}catch{}x.fillText('PYTHIAN BUILDING',W/2+4,H/2+2,W-12)});
  put('dir',0,70,250,360,(W,H)=>{x.fillStyle='#120d09';x.fillRect(0,0,W,H);x.strokeStyle='#a97a35';x.lineWidth=12;x.strokeRect(6,6,W-12,H-12);x.fillStyle='#e7cb8a';x.font='800 24px Archivo';x.fillText('PYTHIAN BUILDING',W/2,42,W-40);x.fillStyle='rgba(226,206,160,.8)';for(let i=0;i<22;i++){x.fillRect(26,74+i*11.8,52+(i*41%70),4);x.fillRect(W-54,74+i*11.8,24,4)}});
  put('num',260,70,240,120,(W,H)=>{x.fillStyle='#120c07';x.fillRect(0,0,W,H);x.strokeStyle='#c08e3c';x.lineWidth=7;x.beginPath();x.arc(W/2,H-8,100,Math.PI,0);x.stroke();x.fillStyle='#e2b65e';x.font='800 30px Archivo';['1','2','3'].forEach((t,i)=>{const a=Math.PI*(1-(i+.5)/3);x.fillText(t,W/2+Math.cos(a)*70,H-14-Math.sin(a)*70)});x.save();x.translate(W/2,H-8);x.rotate(-1.05);x.fillRect(-4,-56,8,56);x.restore()});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;PYU_.uA.value=t}
// ---------- the lobby ----------
let pyDn=null,pyStreet=[];
function pyLobby(){pyI=new THREE.Group();pyI.position.set(PY0[0],0,-PY0[1]);pyI.rotation.y=PYA;pyI.visible=false;scene.add(pyI);
  const id=(a,b)=>[a,b],K=vbKit(id,[1,0],[0,1]),KF=vbKit(id,[1,0],[0,1]),KS=vbKit(id,[1,0],[0,1]),k=PYR,{qd,B,flat,bx,lathe,tube,wall,steps}=K,sg=[-1,1],PI=Math.PI,[ZC,ZB,ZW,HR]=PYH,ZT=6.1,box=(F,s0,s1,z0,z1,d0,d1,m,o=1,no='')=>bx(F,s0,s1,z0,z1,d0,d1,m,o,no);let gn=0;
  // ----- pieces that go on a wall. F(s, z, d): along it, up, and out into the room -----
  const pil=(F,s,w=.24)=>{box(F,s-w,s+w,0,2.5,0,.055,k.mold,1,'tb');wall(F,s-w,s+w,0,2.5,.058,k.pila,1,[[-.24,0],[.24,0],[.24,2.5],[-.24,2.5]]);const d=.075,P=[[-w,2.5],[w,2.5],[w,2.66],[0,2.86],[-w,2.66]].map(([x,z])=>[s+x,z]),f=(q,e=d)=>F(q[0],q[1],e),t=q=>[(q[0]-s)*.24/w,q[1]-2.5];qd(f(P[0]),f(P[1]),f(P[2]),f(P[4]),k.cap,1,[P[0],P[1],P[2],P[4]].map(t));qd(f(P[4]),f(P[2]),f(P[3]),f(P[4]),k.cap,1,[P[4],P[2],P[3],P[4]].map(t));for(let i=0;i<5;i++){const a=P[i],b=P[(i+1)%5];qd(f(a,0),f(b,0),f(b),f(a),k.mold)}};
  const glass=(F,s0,s1,z0,z1,d,m=k.shop)=>{const i=(++gn)*32,h=(s1-s0)/2;wall(F,s0,s1,z0,z1,d,m,1,[[i-h,z0],[i+h,z0],[i+h,z1],[i-h,z1]])};
  // a shop window or a door let into the tile
  const open=(F,s0,s1,z0,z1,{door=false,bars=1,tiled=true}={})=>{if(tiled){const w=.12;box(F,s0-w,s0,Math.max(0,z0-w),z1+w,0,.045,k.wall,1,'b');box(F,s1,s1+w,Math.max(0,z0-w),z1+w,0,.045,k.wall,1,'b');wall(F,s0-w,s1+w,z1,z1+w,.046,k.wall,1,[[s0,1.9],[s1,1.9],[s1,2.02],[s0,2.02]]);if(z0>.2)wall(F,s0-w,s1+w,z0-w,z0,.046,k.wall)}
    glass(F,s0,s1,z0,z1,.012);const b=.045;for(let i=0;i<=bars;i++){const s=lerp(s0+b,s1-b,i/bars);box(F,s-b,s+b,z0,z1,0,.05,k.iron,1,'tb')}box(F,s0,s1,z1-.09,z1,0,.055,k.iron);box(F,s0,s1,z0,z0+(door?.26:.08),0,.055,k.iron);if(door){box(F,s0,s1,1.0,1.08,0,.052,k.iron);lathe(F(s1-.16,0,.09).slice(0,2),[[.001,1.10],[.028,1.12],[.028,1.16],[.001,1.18]],8,k.bronze)}};
  const sconce=(F,s,z=3.28)=>{const q=F(s,z,.02);lathe([q[0],q[1]],[[.012,z-.17],[.07,z-.14],[.135,z-.05],[.165,z+.03]],16,k.scon);lathe([q[0],q[1]],[[.165,z+.03],[.150,z+.035],[.01,z+.02]],16,k.globe)};
  // ----- a hall. M(l, x, z): along it from the street doors, across, and up -----
  const hall=(M,hw,L0,BW)=>{const xi=hw-HR,L=i=>L0+BW*i,rg=i=>i===0?[L0,L0+.32]:i===4?[L(4)-.44,L(4)]:[L(i)-.24,L(i)+.24];
    for(let i=0;i<5;i++){const[a,b]=rg(i);for(const[l,o]of[[a,-.025],[b,.025]]){if(i===0&&l===a)continue;qd(M(l,-xi,ZB),M(l,xi,ZB),M(l,xi,ZC),M(l,-xi,ZC),k.beam,1,[[-xi,0],[xi,0],[xi,1],[-xi,1]]);
        for(const e of sg){const P=[[xi,ZB],[hw-.10,ZW],[hw,ZW],[hw,ZC+.04],[xi,ZC+.04]],m=q=>M(l+o,e*q[0],q[1]),t=q=>[q[0]-xi,ZC+.04-q[1]];qd(m(P[4]),m(P[0]),m(P[1]),m(P[3]),k.haun,1,[P[4],P[0],P[1],P[3]].map(t));qd(m(P[3]),m(P[1]),m(P[2]),m(P[3]),k.haun,1,[P[3],P[1],P[2],P[3]].map(t))}}
      qd(M(a,-xi,ZB),M(a,xi,ZB),M(b,xi,ZB),M(b,-xi,ZB),k.shell,1,[[-xi,0],[xi,0],[xi,b-a],[-xi,b-a]]);for(const e of sg){const A=a-.025,B_=b+.025,s=Math.hypot(HR-.10,ZB-ZW);qd(M(A,e*xi,ZB),M(B_,e*xi,ZB),M(B_,e*(hw-.10),ZW),M(A,e*(hw-.10),ZW),k.rib,1,[[0,0],[B_-A,0],[B_-A,s],[0,s]]);qd(M(A,e*(hw-.10),ZW),M(B_,e*(hw-.10),ZW),M(B_,e*hw,ZW),M(A,e*hw,ZW),k.mold)}}
    for(let i=0;i<4;i++){const a=rg(i)[1],b=rg(i+1)[0];qd(M(a,-xi,ZC),M(a,xi,ZC),M(b,xi,ZC),M(b,-xi,ZC),k.ceil,1,[[-xi,a],[xi,a],[xi,b],[-xi,b]]);for(const e of sg){qd(M(a,e*hw,ZW),M(b,e*hw,ZW),M(b,e*xi,ZC-.05),M(a,e*xi,ZC-.05),k.cove,1,[[a,0],[b,0],[b,1],[a,1]]);qd(M(a,e*xi,ZC-.05),M(b,e*xi,ZC-.05),M(b,e*(xi-.05),ZC),M(a,e*(xi-.05),ZC),k.mold)}}
    for(const e of sg){qd(M(L0,e*hw,0),M(L(4),e*hw,0),M(L(4),e*hw,ZW+.03),M(L0,e*hw,ZW+.03),k.wall,1,[[L0,0],[L(4),0],[L(4),ZW],[L0,ZW]]);const F=(s,z,d)=>M(s,e*(hw-d),z);for(let i=1;i<4;i++){pil(F,L(i));sconce(F,L(i))}pil(F,L(4)-.30)}};
  const MW=(l,x,z)=>[l,PYY+x,z],MS=(l,x,z)=>[PYX+x,l,z];hall(MW,PYG,1.2,PYBW);hall(MS,PYS,1.7,PYBS);
  const WS=(s,z,d)=>MW(s,-PYG+d,z),WN=(s,z,d)=>MW(s,PYG-d,z),SW=(s,z,d)=>MS(s,-PYS+d,z),SE=(s,z,d)=>MS(s,PYS-d,z);
  // the Boulder hall: a door by the corner, a case for notices, another door; shop glass across from them; office windows up above, some of them swung open
  open(WS,16.9,17.75,0,2.1,{door:true});box(WS,12.0,13.4,.42,1.72,0,.09,k.iron);wall(WS,12.08,13.32,.50,1.64,.095,k.dark);open(WS,7.4,8.25,0,2.1,{door:true});open(WS,3.3,4.6,.8,2.0);
  open(WN,14.5,17.9,0,2.10,{bars:4});open(WN,10.6,13.4,.55,2.0,{bars:3});open(WN,6.2,7.05,0,2.1,{door:true});open(WN,3.2,4.8,.8,2.0,{bars:2});
  for(let i=0;i<4;i++)for(const o of[1.25,3.2]){const c=1.2+PYBW*i+o,w=.40,z0=3.48,z1=4.72;for(const[F,sw]of[[WS,0],[WN,1]]){if(!sw&&o>2&&i%2)continue;box(F,c-w-.05,c+w+.05,z0-.05,z1+.05,0,.02,k.iron);wall(F,c-w,c+w,z0,z1,.024,k.dark);if(sw){const t=.62+.25*((i*7+(o>2?3:0))%3)/2,C=Math.cos(t),S_=Math.sin(t),G=(s,z,d)=>F(c+w-(w-s)*C-d*S_,z,.03+(w-s)*S_+d*C);wall(G,-w,w,z0,z1,.012,k.wired,1,[[0,0],[.8,0],[.8,1.24],[0,1.24]]);for(const s of[-w,w-.03])box(G,s,s+.03,z0,z1,0,.03,k.iron);for(const z of[z0,z1-.03,(z0+z1)/2])box(G,-w,w,z,z+.03,0,.03,k.iron)}else{wall(F,c-w,c+w,z0,z1,.028,k.wired,1,[[0,0],[.8,0],[.8,1.24],[0,1.24]]);box(F,c-.015,c+.015,z0,z1,0,.04,k.iron)}}}
  // the 5th Street hall: three windows and a door on the east, plain tile on the west
  for(const c of[15.6,11.4,7.2])open(SE,c-.55,c+.55,.78,2.02);open(SE,3.2,4.05,0,2.1,{door:true});
  // ----- the street doors, seen from inside -----
  {const w=2.2,F=(s,z,d)=>[1.2+d,PYY+s,z],X=pyXs(w),T=x=>pyTop(x,w);for(const e of sg)wall(F,Math.min(e*w,e*PYG),Math.max(e*w,e*PYG),0,ZC,0,k.wall);for(let i=0;i<X.length-1;i++){const a=X[i],b=X[i+1];qd(F(a,T(a),0),F(b,T(b),0),F(b,ZC,0),F(a,ZC,0),k.plas,1,[[a,T(a)],[b,T(b)],[b,ZC],[a,ZC]]);qd(F(a,T(a),0),F(b,T(b),0),F(b,T(b),-.4),F(a,T(a),-.4),k.mold);qd(F(a,2.98,-.12),F(b,2.98,-.12),F(b,T(b),-.12),F(a,T(a),-.12),k.fan,1,[[a,0],[b,0],[b,T(b)-2.98],[a,T(a)-2.98]])}
    tube([[-w,0],...X.map(x=>[x,T(x)]),[w,0]].map(([s,z])=>F(s,z,-.10)),.05,k.iron,6);box(F,-w,w,2.86,3.0,-.2,-.04,k.iron);box(F,-w,w,2.24,2.36,-.2,-.05,k.iron);box(F,-.2,.2,0,2.95,-.2,-.03,k.iron,1,'b');for(const e of sg){const a=e*1.74;box(F,a-.035,a+.035,0,2.86,-.2,-.05,k.iron,1,'b');box(F,e*.98-.03,e*.98+.03,2.36,2.86,-.2,-.06,k.iron,1,'b');
      // the leaves, pushed open toward the street
      for(const[h,q]of[[e*.24,1],[e*1.70,-1]]){const G=(s,z,d)=>F(h+q*e*(.10*s+d),z,-.2-s);box(G,0,.70,0,.24,0,.04,k.iron);box(G,0,.70,2.1,2.24,0,.04,k.iron);for(const s of[0,.62])box(G,s,s+.08,.24,2.1,0,.04,k.iron,1,'tb')}}
    qd(F(-w,.01,-1.6),F(w,.01,-1.6),F(w,.01,0),F(-w,.01,0),k.slab);KS.qd(F(-7,-.2,-2.2),F(7,-.2,-2.2),F(7,7,-2.2),F(-7,7,-2.2),k.day,1,[[-7,0],[7,0],[7,7],[-7,7]])}
  {const r=1.04,sp=2.55,n=18,F=(s,z,d)=>[PYX+s,1.7+d,z],P=i=>[-Math.cos(i/n*PI)*r,sp+Math.sin(i/n*PI)*r];for(const e of sg)wall(F,Math.min(e*r,e*PYS),Math.max(e*r,e*PYS),0,ZC,0,k.wall);for(let i=0;i<n;i++){const a=P(i),b=P(i+1);qd(F(a[0],a[1],0),F(b[0],b[1],0),F(b[0],ZC,0),F(a[0],ZC,0),k.plas,1,[a,b,[b[0],ZC],[a[0],ZC]]);qd(F(a[0],a[1],0),F(b[0],b[1],0),F(b[0],b[1],-.4),F(a[0],a[1],-.4),k.mold);qd(F(a[0],2.48,-.12),F(b[0],2.48,-.12),F(b[0],b[1],-.12),F(a[0],a[1],-.12),k.fan,1,[[a[0],0],[b[0],0],[b[0],b[1]-2.48],[a[0],a[1]-2.48]])}
    tube([[-r,0],...Array.from({length:n+1},(_,i)=>P(i)),[r,0]].map(([s,z])=>F(s,z,-.08)),.05,k.iron,6);box(F,-r,r,2.34,2.48,-.2,-.04,k.iron);for(const e of sg){const G=(s,z,d)=>F(e*(.95-.10*s-d),z,-.2-s);box(G,0,.82,0,.24,0,.04,k.iron);box(G,0,.82,2.1,2.3,0,.04,k.iron);for(const s of[0,.74])box(G,s,s+.08,.24,2.1,0,.04,k.iron,1,'tb')}
    qd(F(-r,.01,-1.6),F(r,.01,-1.6),F(r,.01,0),F(-r,.01,0),k.slab);KS.qd(F(-6,-.2,-2.4),F(6,-.2,-2.4),F(6,7,-2.4),F(-6,7,-2.4),k.day,1,[[13,0],[25,0],[25,7],[13,7]])}
  // ----- the crossing -----
  const[V0,V1,V2]=PYT,U0=19.1,U1=PYR1,[A0,A1,A2]=PYI,XS=PYX+PYS,CS=(s,z,d)=>[s,V0+d,z],CN=(s,z,d)=>[s,V2-d,z],CW=(s,z,d)=>[U0+d,s,z],CE=(s,z,d)=>[U1-d,s,z];
  const wl=(F,s0,s1,z0,z1,b0=0,b1=b0,d=0)=>qd(F(s0,z0,d),F(s1,z0,d),F(s1,z1,d),F(s0,z1,d),k.wall,1,[[s0,z0-b0],[s1,z0-b1],[s1,z1-b1],[s0,z1-b0]]);
  wl(CS,XS,A0,0,ZT);wl(CS,A0,A1,0,ZT,0,1.5);wl(CS,A1,U1,0,ZT,1.5);wl(CE,V0,A2,0,ZT,1.5);wl(CE,A2,V1,0,ZT,1.5,PYZ);wl(CE,V1,V2,0,ZT,PYZ);wl(CN,U0,U1,0,2.75);wl(CN,U0,U1,PYZ-.01,ZT,PYZ);const VN=PYY+PYG;wl(CW,VN,V1,0,ZT);wl(CW,V1,V2,0,2.75);wl(CW,V1,V2,PYZ-.01,ZT,PYZ);
  // the wall under the head of the stair, with the door to the basement in it
  {const F=(s,z,d)=>[A1-d,s,z];wl(F,V1-.1,V2,0,2.62);open(F,V1+.75,V1+1.62,0,2.05,{door:true})}
  for(const[F,a,b]of[[CW,V0,VN],[CS,U0,XS]])wall(F,a,b,ZC-.02,ZT,0,k.white);
  // tile columns at the corners, blue-black down the edge
  pil(CS,XS+.34);pil(CW,VN+.34);for(const[u,v]of[[U0,V0],[XS,V0],[U0,VN]])B(u-.05,u+.05,v-.05,v+.05,0,2.64,k.pila,1,'b');
  // the stair: up to a landing, then left along the wall to the balcony
  steps(A0,A1,V0,A2,0,1.5,9,'a',k.tread,0);B(A1,U1,V0,A2,0,1.5,k.tread,1,'b');steps(A1,U1,A2,V1,1.5,PYZ,9,'b',k.tread,0);
  B(U0,A1,V1,V2,2.75,PYZ-.012,k.plas,1);B(A1,U1,V1,V2,2.6,PYZ-.012,k.plas,1);flat(U0,U1,V1,V2,PYZ,k.slab);{const F=(s,z,d)=>[s,V1-d,z];box(F,U0,A1,2.70,2.78,0,.05,k.mold);box(F,U0,A1,2.98,3.03,0,.05,k.mold);wall(F,U0,A1,2.76,3.0,.03,k.wall,1,[[0,2.13],[A1-U0,2.13],[A1-U0,2.41],[0,2.41]])}
  {const rail=(p,q,{n0=true,n1=true}={})=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),up=(a,h)=>[a[0],a[1],a[2]+h];qd(p,q,up(q,.86),up(p,.86),k.rail,1,[[0,0],[l,0],[l,.86],[0,.86]]);tube([up(p,.90),up(q,.90)],.034,k.bronze,8);tube([up(p,.03),up(q,.03)],.016,k.iron,5);for(const[a,o]of[[p,n0],[q,n1]])if(o){B(a[0]-.045,a[0]+.045,a[1]-.045,a[1]+.045,a[2]-.02,a[2]+.98,k.iron);lathe([a[0],a[1]],[[.02,a[2]+.98],[.055,a[2]+1.02],[.055,a[2]+1.07],[.01,a[2]+1.12]],8,k.bronze)}};
    rail([U0+.06,V1+.07,PYZ],[A1-.07,V1+.07,PYZ],{n0:false});rail([A0+.05,A2-.07,.19],[A1+.07,A2-.07,1.66]);rail([A1+.07,A2-.07,1.66],[A1+.07,V1+.07,PYZ+.04],{n0:false,n1:false});for(const[u,z]of[[A0+.05,0],[A1+.07,1.4]])B(u-.045,u+.045,A2-.115,A2-.025,z,z+.3,k.iron);for(const u of[22.4,27.2])lathe([u,25.3],[[.02,2.50],[.10,2.53],[.125,2.62],[.09,2.74]],12,k.globe)}
  // under the balcony: two elevators and the directory. On it: office doors
  const lift=c=>{const F=CN;box(F,c-.72,c+.72,0,2.36,0,.05,k.mold,1,'b');for(const e of sg)box(F,c+e*.60-.07,c+e*.60+.07,0,2.28,0,.09,k.bronze,1,'b');box(F,c-.67,c+.67,2.14,2.28,0,.10,k.bronze);for(const e of sg)wall(F,c+(e<0?-.53:0),c+(e<0?0:.53),0,2.14,.052,k.lift,1,[[e<0?-.53:0,0],[e<0?0:.53,0],[e<0?0:.53,2.14],[e<0?-.53:0,2.14]]);art(F,c,2.50,.30,.03,'num')},art=(F,s,z,h,d,q)=>{const[a,b,c,e,r]=PYW_[q],w=h*r/2;qd(F(s-w,z-h/2,d),F(s+w,z-h/2,d),F(s+w,z+h/2,d),F(s-w,z+h/2,d),k.art,1,[[a,b],[c,b],[c,e],[a,e]])};
  lift(22.4);lift(25.6);box(CN,23.62,24.38,.92,2.02,0,.04,k.bronze);art(CN,24,1.47,1.0,.05,'dir');for(const u of[20.6,27.4,29.3])pil(CN,u,.20);
  for(const[F,s]of[[(s,z,d)=>CN(s,z+PYZ,d),22.6],[(s,z,d)=>CN(s,z+PYZ,d),27.0],[(s,z,d)=>CW(s,z+PYZ,d),25.6]]){box(F,s-.55,s+.55,0,2.18,0,.05,k.iron,1,'b');wall(F,s-.42,s+.42,.95,2.02,.055,k.wired,1,[[0,0],[.84,0],[.84,1.07],[0,1.07]]);wall(F,s-.42,s+.42,.14,.85,.055,k.dark);lathe(F(s+.36,0,.09).slice(0,2),[[.001,PYZ+.93],[.028,PYZ+.95],[.028,PYZ+.99],[.001,PYZ+1.01]],8,k.bronze)}for(const u of[20.6,24.8,29.2])pil((s,z,d)=>CN(s,z+PYZ,d),u,.20);
  open((s,z,d)=>CS(s,z,d),24.5,25.9,.78,2.02,{bars:2});
  // ----- the ceiling over it -----
  {const[hx,hy]=PYFH,U=[U0,...PYFX.flatMap(q=>[q[0]-hx,q[0]+hx]),U1],V=[V0,PYFX[0][1]-hy,PYFX[0][1]+hy,V2];for(let i=0;i<5;i++)for(let j=0;j<3;j++)if(!(j===1&&i%2))flat(U[i],U[i+1],V[j],V[j+1],ZT,k.pan,1,false);
    const ring=(a0,a1,b0,b1,w,z0,z1,m)=>{B(a0-w,a1+w,b0-w,b0,z0,z1,m);B(a0-w,a1+w,b1,b1+w,z0,z1,m);B(a0-w,a0,b0,b1,z0,z1,m);B(a1,a1+w,b0,b1,z0,z1,m)};
    ring(U[1]-.66,U[4]+.66,V[1]-.66,V[2]+.66,.11,ZT-.12,ZT,k.white);ring(U0+.14,U1-.14,V0+.14,V2-.14,.14,ZT-.12,ZT,k.white);for(const u of[U[1]-.72,U[4]+.61])for(const[a,b]of[[V0+.1,V[1]-.7],[V[2]+.7,V2-.1]])B(u,u+.11,a,b,ZT-.10,ZT,k.white);for(const v of[V[1]-.72,V[2]+.61])for(const[a,b]of[[U0+.1,U[1]-.7],[U[4]+.7,U1-.1]])B(a,b,v,v+.11,ZT-.10,ZT,k.white);
    for(const[cu,cv]of PYFX){ring(cu-hx+.02,cu+hx-.02,cv-hy+.02,cv+hy-.02,.12,ZT-.15,ZT+.05,k.white);const o=[hx-.02,hy-.02],n=[hx-.50,hy-.50],z0=ZT+.03,z1=ZT+.33;
      for(const e of sg){const a=(s,t,z)=>[cu+s,cv+e*t,z],b=(s,t,z)=>[cu+e*s,cv+t,z];qd(a(-o[0],o[1],z0),a(o[0],o[1],z0),a(n[0],n[1],z1),a(-n[0],n[1],z1),k.sun,1,[[-o[0],0],[o[0],0],[n[0],1],[-n[0],1]].map(q=>[q[0]+.46,q[1]]));qd(b(o[0],-o[1],z0),b(o[0],o[1],z0),b(n[0],n[1],z1),b(n[0],-n[1],z1),k.sun,1,[[-o[1],0],[o[1],0],[n[1],1],[-n[1],1]].map(q=>[q[0]+.0,q[1]]))}
      // the glass, folded like a paper fan, in a bronze frame
      const N=4,w=n[0]*2/N,zt=z1-.01,zr=ZT-.10,R=n[1]-.55,q=n[1],bar=(a,b,r=.022)=>tube([a,b],r,k.bronze,6);for(let i=0;i<N;i++){const x0=cu-n[0]+w*i,x1=x0+w,xm=x0+w/2;for(const e of sg){const E=t=>cv+e*t;for(const[x,d]of[[x0,-1],[x1,1]])qd([x,E(q),zt],[x,cv,zt],[xm,cv,zr],[xm,E(R),zr],k.sky,1,[[d*.30,0],[d*.30,q],[0,q],[0,.55]]);qd([x0,E(q),zt],[x1,E(q),zt],[xm,E(R),zr],[x0,E(q),zt],k.sky,1,[[-.45,0],[.45,0],[0,.6],[-.45,0]]);bar([x0,E(q),zt],[xm,E(R),zr]);bar([x1,E(q),zt],[xm,E(R),zr]);bar([x0,E(q*.42),zt],[xm,E(q*.42),zr],.014);bar([x1,E(q*.42),zt],[xm,E(q*.42),zr],.014)}bar([xm,cv-R,zr],[xm,cv+R,zr]);for(const x of i?[x1]:[x0,x1])bar([x,cv-q,zt],[x,cv+q,zt],.026)}}
    // white points hanging all the way around, where the beams meet it
    const tooth=(F,a,b)=>{const n=Math.round((b-a)/.36),w=(b-a)/n/2;for(let i=0;i<n;i++){const s=a+(i*2+1)*w,t=[F(s-w,ZT-.10,.02),F(s+w,ZT-.10,.02),F(s,ZT-.36,.02),F(s,ZT-.10,.15)];qd(t[0],t[2],t[3],t[0],k.white);qd(t[2],t[1],t[3],t[2],k.white)}};tooth(CW,V0,V2);tooth(CE,V0,V2);tooth(CS,U0,U1);tooth(CN,U0,U1);
    for(const[u,v]of[[19.75,25.7],[31.9,25.7],[31.9,19.3],[25.75,19.1]])lathe([u,v],[[.02,ZT-.33],[.10,ZT-.30],[.125,ZT-.21],[.09,ZT-.11]],12,k.globe)}
  // ----- the chandeliers: four panes of etched glass, long and pointed, in a bronze cage -----
  const KL=vbKit(id,[1,0],[0,1]);{const{qd:Q,lathe:L,bx:X,fr,tube:T_}=KL,a=.17;for(let i=0;i<4;i++){const F=fr(i*90,a),P=[[-a,-.36],[0,-.53],[a,-.36],[a,.36],[0,.53],[-a,.36]],f=q=>F(q[0],q[1],0);Q(f(P[0]),f(P[1]),f(P[2]),f(P[3]),k.lamp,1,[P[0],P[1],P[2],P[3]]);Q(f(P[0]),f(P[3]),f(P[4]),f(P[5]),k.lamp,1,[P[0],P[3],P[4],P[5]]);for(let j=0;j<6;j++)if(j!==2&&j!==5)T_([f(P[j]),f(P[(j+1)%6])],.011,k.bronze,4);const c=[Math.cos((i*90+45)*DEG)*a*1.414,Math.sin((i*90+45)*DEG)*a*1.414];L(c,[[.004,-.56],[.016,-.50],[.013,-.40],[.013,.42],[.020,.50],[.012,.56],[.003,.66]],6,k.bronze);const g=[c[0]*.36,c[1]*.36];L(g,[[.010,.40],[.010,.92],[.004,1.0]],5,k.bronze);T_([[c[0],c[1],.46],[g[0],g[1],.62]],.009,k.bronze,4);T_([[c[0],c[1],-.44],[0,0,-.60]],.009,k.bronze,4)}
    L([0,0],[[.004,-.80],[.030,-.74],[.045,-.66],[.020,-.60],[.055,-.54],[.012,-.48]],10,k.bronze);L([0,0],[[.012,.3],[.012,1.30],[.05,1.31],[.105,1.345],[.11,1.362]],10,k.bronze);for(const z of[.60,.76,.92])L([0,0],[[.01,z-.02],[.075,z],[.01,z+.02]],8,k.bronze)}
  // ----- the floor, and everything again upside down under it -----
  KF.flat(1.2,19.1,PYY-PYG,PYY+PYG,.002,k.floor);KF.flat(PYX-PYS,PYX+PYS,1.7,V0,.002,k.floor);KF.flat(U0,A1,V0,V2,.002,k.floor);
  const mk=(mir,o={})=>new THREE.ShaderMaterial({uniforms:{...PYU_,uMir:{value:mir}},vertexShader:'attribute vec2 aB;attribute vec2 aU;varying vec2 vB,vU;varying vec3 vP,vN;void main(){vec4 w=vec4(position,1.);vec3 n=normal;\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;n=mat3(instanceMatrix)*n;\n#endif\nvP=w.xyz;vN=n;vB=aB;vU=aU;gl_Position=projectionMatrix*modelViewMatrix*w;}',fragmentShader:PYRS,side:THREE.DoubleSide,...o}),m0=mk(0),hallG=K.mesh(m0).geometry,st=KS.mesh(m0).geometry,la=KL.mesh(m0).geometry,M=new THREE.Matrix4(),up=new THREE.Group(),dn=new THREE.Group();dn.scale.y=-1;pyI.add(dn,up);pyStreet=[];
  const at=[];for(let i=0;i<4;i++)at.push([1.2+PYBW*(i+.5),PYY],[PYX,1.7+PYBS*(i+.5)]);
  for(const[g,mir]of[[dn,1],[up,0]]){const m=mir?mk(1):m0,add=o=>{o.frustumCulled=false;if(mir)o.renderOrder=-1;g.add(o);return o};add(new THREE.Mesh(hallG,m));pyStreet.push(add(new THREE.Mesh(st,m)));const l=add(new THREE.InstancedMesh(la,m,8));at.forEach(([u,v],i)=>l.setMatrixAt(i,M.makeTranslation(u,4.5,-v)))}
  const f=KF.mesh(mk(0,{transparent:true}));f.frustumCulled=false;f.renderOrder=2;up.add(f);pyDn=dn;
  pyTick=(u,v)=>{const p=camera.position;PYU_.uCam.value.set(u,p.y+U.uLc.value-PADS.pyt.z,-v);for(const q of pyStreet)q.visible=pyt.inside}}
const pySteps=[pyAtlas,pyOutside,pyLobby];
// ---------- the walk through it ----------  one stop at a time, in order
INNER.pyt=[{n:'The Boulder hall',s:'In from the street',eye:E_('yhall'),pan:.006,x:'You came in off Boulder Avenue. From across the street it\u2019s a good-looking three-story building. Then somebody opens the door and you get all of this.'},
 {n:'Look down',s:'Small tiles, big plans',eye:E_('yfloor'),pan:.006,x:'The floor is laid out like a Native American blanket, in little squares about the size of your thumb. Then they kept going, right up the walls. We placed ours one square at a time too. It was easier on our knees.'},
 {n:'Look up',s:'Painted beams',eye:E_('ybeam'),pan:.008,x:'Seashells, arrowheads and zigzags on every beam. The eight skinny chandeliers were made by the Empire Chandelier company in Sand Springs, so they didn\u2019t have far to travel. Go ahead and count them.'},
 {n:'The big lamp',s:'Not a skylight',eye:E_('ysky'),pan:.010,x:'Everybody thinks that\u2019s a skylight. It\u2019s a light fixture, folded like a paper fan, and there\u2019s an office floor sitting on top of it. We drew our own pattern in the glass.'},
 {n:'The stair',s:'East end',eye:E_('ystair'),pan:.006,x:'A stair this grand, and all it does is go up one level and stop. The plan was ten more floors, with a hotel in them. Climb it anyway. The elevators are under the balcony if you\u2019re not feeling it.'},
 {n:'The balcony',s:'Best view in the house',eye:E_('ybalc'),pan:.008,x:'When the work stopped at three floors, they left the tops of the columns ready up on the roof, in case somebody wanted to come back and add the other ten. Nobody has. The offer stands.'},
 {n:'The 5th Street hall',s:'The other way out',eye:E_('y5th'),pan:.005,w:14,x:'J. M. Gillette and H. C. Tyrrell broke ground in 1929, which turned out to be a rough year to start anything. The Knights of Pythias bought the place and finished the job. The tile, the beams and the lamps come from photos. The shop windows, and which door goes where, are our best guess.'}];
// ---------- what the spot you are on is called ----------
const pyZone=()=>{const[u,v]=pyL(eye.x,eye.y);return eye.z>2.6?'The balcony':eye.z>.1?'The stair':u<3?'Boulder Avenue doors':v<3.4?'5th Street doors':u<18.6?'Boulder hall':v<PYT[0]?'5th Street hall':'The crossing'};
CARD.pyt.zone=pyZone;
