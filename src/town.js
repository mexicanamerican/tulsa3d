// ---------- the town ----------
// Everyone on foot and every moving car, and all the rules they live by. CONTEXT.md has the words.
// This file decides. It never draws, and it knows nothing about cameras, screens or graphics, so nothing done to make the picture faster can change how anyone behaves.
//   makeTown(world)          world: the streets, the lights, the ground, and a pair of dice
//   town.step(dt, visitor)   everyone moves on a little. visitor: where you are and which way you look (whereYouAre() in people.js)
//   town.walkers, town.cars  where they all are now. px, py: where one is standing or driving, h or dx, dy: which way they face. Look, don't touch
//   town.close               the walkers near you, as [how far, squared, who]
// tests/town.mjs tries the rules out on a small made-up town, in seconds.
const newWalker=(x,y,o)=>({x,y,tx:x,ty:y,h:luck()*6.283,v:1.05+luck()*.55,amp:0,rest:luck()*9,id:1+(luck()*900|0),z:0,...o});   // id: their look and small habits. amp: 0 standing, 1 walking
const clearWay=(x,y,X,Y,ok)=>{const n=Math.ceil(Math.hypot(X-x,Y-y)/.4);for(let i=0;i<=n;i++)if(!ok(lerp(x,X,i/(n||1)),lerp(y,Y,i/(n||1))))return false;return true};   // can you walk straight there
function makeTown(world){const{ground,lobbyFloor,roads,routes,lights,time,phone}=world,walkers=[...world.standing],cars=[],close=[],crossing=[];   // crossing: who is in the road near you, so cars can wait
  const REACH=phone?130:180,WALKERS=phone?34:56,CARS_NEAR=phone?22:34,CAR_REACH=210;   // how far from you walkers are looked after, and how many there should be
  let flagGuy,ways=[],waysF=0;   // ways: where cars drive. waysF: how many a minute they carry between them
  const openGround=(x,y)=>ground(x,y)<.6;
  const clear=(x,y,X,Y,ok=openGround)=>clearWay(x,y,X,Y,ok);
  // the nearest point of a stretch: how far along it, and how far away
  const onto=(x,y,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=clamp(((x-a[0])*u+(y-a[1])*v)/(u*u+v*v||1),0,1);return[t,Math.hypot(a[0]+u*t-x,a[1]+v*t-y)]};
  const alongWay=(r,x,y)=>{let s=0,d=1e9;for(let i=1;i<r.p.length;i++){const[t,q]=onto(x,y,r.p[i-1],r.p[i]);if(q<d){d=q;s=lerp(r.L[i-1],r.L[i],t)}}return[s,d]};
  const spot=(r,s)=>{let i=1;while(i<r.L.length-1&&r.L[i]<s)i++;const a=r.p[i-1],b=r.p[i],l=r.L[i]-r.L[i-1]||1,t=(s-r.L[i-1])/l;return[lerp(a[0],b[0],t),lerp(a[1],b[1],t),(b[0]-a[0])/l,(b[1]-a[1])/l,r.z?lerp(r.z[i-1],r.z[i],t):0]};
  // the lights, in step with the lamps on the masts in street.js. For someone going this way: under .42 is green, under .48 yellow, then red
  const lightFor=(dx,dy)=>(time()/38+(Math.abs(dx*.919+dy*.394)>.5?.5:0))%1;

  // ---- sidewalks ----
  const ENDS=[];   // both ends of every stretch of sidewalk; ENDS[i^1] is the other end of the same stretch. out: toward the buildings. room: how much width there is that way
  // the corners you could carry on to from the end of a block, counting across the street
  const corners=i=>{const e=ENDS[i];return e.near||(e.near=ENDS.map((q,k)=>k).filter(k=>{if(k>>1===i>>1)return false;const q=ENDS[k],d=Math.hypot(q[0]-e[0],q[1]-e[1]);return d<28&&clear(...e,q[0],q[1])}))};
  const mayCross=(e,q)=>{if(!lights.some(g=>Math.hypot(g[0]-e[0],g[1]-e[1])<g[2]+22))return true;const l=Math.hypot(q[0]-e[0],q[1]-e[1])||1;return lightFor((q[0]-e[0])/l,(q[1]-e[1])/l)<.33};
  // where in the width of the sidewalk they walk: people going one way keep to one half, the rest to the other
  const laneAt=(w,e)=>{const q=ENDS[e],r=ENDS[e&~1].room||0,h=w.id*.37%1,k=e&1?-.2+h*(r*.5+.1):r*.5+.15+h*Math.max(0,r*.5-.15),o=q.out;return[q[0]+o[0]*Math.min(k,r),q[1]+o[1]*Math.min(k,r)]};
  const atEnd=w=>{[w.tx,w.ty]=laneAt(w,w.e)};

  // ---- walkers ----
  // each one has a place to be and a pace. They walk there, sometimes stop for a moment, then pick somewhere new
  function nextPlace(w,near){
    if(w.home){for(let n=0;n<8;n++){const t=luck()*6.283,r=1.5+luck()*w.far,X=w.home[0]+Math.cos(t)*r,Y=w.home[1]+Math.sin(t)*r;if(clear(w.x,w.y,X,Y,w.in?lobbyFloor:openGround)){w.tx=X;w.ty=Y;return}}w.rest=3+luck()*5;return}
    if(w.to!==undefined){w.e=w.to;w.to=undefined;w.cross=true;return atEnd(w)}   // from the very corner
    if(!w.cross){const e=ENDS[w.e],c=corners(w.e).filter(k=>{const q=ENDS[k];return Math.hypot(q[0]-e[0],q[1]-e[1])<12||!near||mayCross(e,q)});   // around the corner, or over the street that has the light. Nobody stands and waits
      if(c.length&&luck()<.96){w.to=c[luck()*c.length|0];if(clear(w.x,w.y,...laneAt(w,w.to))){w.e=w.to;w.to=undefined;w.cross=true;atEnd(w)}else[w.tx,w.ty]=e;return}}
    w.cross=false;w.e^=1;atEnd(w)}
  // those near you make room for each other: a step to the side for someone coming, a slower pace behind someone slow. The step is never so big that it leaves the sidewalk
  function giveWay(dt,V){const W=walkers.filter(w=>w.e!==undefined&&(w.x-V.x)**2+(w.y-V.y)**2<6400),k=Math.exp(-dt*1.6);for(const w of W){w.sx=(w.sx||0)*k;w.sy=(w.sy||0)*k;w.slow=1}
    for(let i=0;i<W.length;i++)for(let j=i+1;j<W.length;j++){const a=W[i],b=W[j];let x=b.x+b.sx-a.x-a.sx,y=b.y+b.sy-a.y-a.sy,d=Math.hypot(x,y);if(d>2.2)continue;
      const same=Math.cos(a.h-b.h)>.5;if(same){const f=x*Math.cos(a.h)+y*Math.sin(a.h),s=Math.abs(y*Math.cos(a.h)-x*Math.sin(a.h));if(s<.7){const w=f>0?a:b,o=f>0?b:a;if(!(o.rest>0))w.slow=Math.min(w.slow,o.v/w.v,d<1.3?.75:1)}}
      if(d<1.15){if(d<.02){x=.01;y=.02;d=.0224}
        // mostly sideways, so nobody is pushed along or held up
        const h=a.h,u=-Math.sin(h),v=Math.cos(h),side=(x*u+y*v)||((a.id&1)-.5),g=Math.sign(side)*(1.15-d)*dt*4;a.sx-=u*g;a.sy-=v*g;b.sx+=u*g;b.sy+=v*g}}
    for(const w of W){const m=Math.hypot(w.sx,w.sy);if(m>.75){w.sx*=.75/m;w.sy*=.75/m}}}
  function walk(dt,V){const ez=1-Math.exp(-dt*7);
    for(const w of walkers){if(w.nt&&V.night<.35)continue;let go=0;
      if(!w.nt){if(w.rest>0)w.rest-=dt;else{const dx=w.tx-w.x,dy=w.ty-w.y,d=Math.hypot(dx,dy);if(d<.08){nextPlace(w,V.near);if(w.home)w.rest=1+luck()*9;else if(!w.cross&&luck()<.2)w.rest=1+luck()*4}
          else{const s=Math.min(d,w.v*(w.slow||1)*dt);w.x+=dx/d*s;w.y+=dy/d*s;go=1;w.ph=(w.ph||0)+s;let t=Math.atan2(dy,dx)-w.h;t-=Math.round(t/6.28319)*6.28319;w.h+=t*ez;if(!w.home&&!w.cross&&luck()<dt*.003)w.rest=2+luck()*4}}
        w.amp+=(go-w.amp)*ez}
      const X=w.x-V.x,Y=w.y-V.y;w.px=w.x+(w.sx||0);w.py=w.y+(w.sy||0);if(X*X+Y*Y+V.up*V.up>REACH**2)continue;if(w.cross&&w.amp>.3)crossing.push(w);
      if(V.street&&Math.abs(V.up-w.z-1.7)<1){const d=Math.hypot(X,Y);if(d<1.3&&d>.01){w.px+=X/d*(1.3-d);w.py+=Y/d*(1.3-d)}}   // they step around you
      close.push([X*X+Y*Y+(V.up-1.6)**2,w])}}

  // ---- cars ----
  // put a car on a street, going one of the ways it runs, in one of its lanes, at its own pace
  function sendCar(c,r,s){if(c.r)c.r.on.splice(c.r.on.indexOf(c),1);r.on.push(c);const ln=r.c===0?Math.max(1,Math.floor((r.w-4)/3.7)):r.o?Math.max(1,Math.floor(r.w/3.5)):Math.max(1,Math.floor(r.w/2/3.5)),j=luck()*ln|0;c.r=r;c.dir=r.o?1:luck()<.5?1:-1;c.o=r.o?(j-(ln-1)/2)*3.5:1.9+j*3.4;c.i=1;c.s=s??(c.dir>0?0:r.len);c.top=(r.c===0?25:9)+luck()*5;c.pace=1;c.v??=c.top}
  const stopsOn=r=>r.stops||(r.stops=lights.flatMap(g=>{const[s,d]=alongWay(r,g[0],g[1]);return d<g[2]&&spot(r,s)[4]<1?[{s,h:g[2]+8.4}]:[]}));   // the lights along a street, and how far before each one to stop
  // what a driver looks out for besides the car in front: the light, and someone coming from the side. Of two who meet, one always gives way
  function heed(c,want){for(const g of stopsOn(c.r)){const gap=(g.s-c.s)*c.dir-g.h;if(gap<-5||gap<-.5&&c.v>2||gap>50||c.dx===undefined)continue;const p=lightFor(c.dx,c.dy);if(p>=.42&&!(p<.48&&gap<c.v*c.v/11))want=Math.min(want,gap<.6?0:Math.sqrt(6*gap))}
    if(c.px!==undefined&&c.pz<1&&carsFor&&carsFor.off(c.px,c.py)<230){const n=cars.indexOf(c);for(let i=0;i<n;i++){const q=cars[i];if(q.px===undefined||q.pz>1||q.r===c.r&&!q.turn&&!c.turn||Math.abs(q.px-c.px)+Math.abs(q.py-c.py)>40)continue;if(Math.abs(q.dx*c.dy-q.dy*c.dx)<.35)continue;
      for(const t of[0,.8,1.6]){const X=q.px+q.dx*q.v*t-c.px,Y=q.py+q.dy*q.v*t-c.py,a=X*c.dx+Y*c.dy,b=Math.abs(Y*c.dx-X*c.dy);if(a>0&&a<8+c.v*c.v/11&&b<3.4){want=Math.min(want,a<8?0:c.v*.5);break}}}}
    return want}
  // at the end of a street a car turns onto the next one. Where the map has none it turns around, if you could see it leave
  function turnOff(c,V){const r=c.r,k=c.dir>0?1:0,e=r.p[k?r.p.length-1:0],N=(r.next??=[])[k]??=routes.flatMap(q=>{if(q===r||q.c===0||q.w<5)return[];const[s,d]=alongWay(q,e[0],e[1]),[,,ux,uy,z]=spot(q,s);if(d>9||Math.abs(z-(r.z?r.z[k?r.z.length-1:0]:0))>1.5)return[];return[1,-1].filter(v=>(v>0||!q.o)&&(v>0?q.len-s:s)>45).map(v=>({q,s,v,ux:ux*v,uy:uy*v}))});
    const on=N.filter(n=>n.ux*c.dx+n.uy*c.dy>-.6),was=[c.px,c.py,Math.atan2(c.dy,c.dx)];
    if(on.length){const n=on.sort(()=>luck()-.5).find(n=>!(n.q.on??=[]).some(q=>q.dir===n.v&&(q.s-n.s)*n.v>-9&&(q.s-n.s)*n.v<16));if(!n){c.s=k?r.len:0;c.v=0;return true}   // wait for a gap
      sendCar(c,n.q,n.s+n.v*4);c.dir=n.v}else if(!r.o&&V.street&&carsFor&&carsFor.off(c.px,c.py)<300&&carsFor.open(c.px,c.py)){c.s=clamp(c.s,0,r.len);c.dir*=-1;c.i=1}else return false;
    c.v=Math.min(c.v,4.5);c.turn={was};return true}
  // around the corner: from where the car was to where it should be, a little at a time
  function steer(c,x,y,dx,dy,dt){const T=c.turn,near_=a=>a-Math.round(a/6.28319)*6.28319,h=Math.atan2(dy,dx);if(T.was){T.x=T.was[0]-x;T.y=T.was[1]-y;T.a=near_(T.was[2]-h);T.was=null}const k=Math.exp(-dt*1.5);T.x*=k;T.y*=k;T.a*=Math.exp(-dt*1.9);if(Math.abs(T.a)<.01&&Math.hypot(T.x,T.y)<.05){c.turn=null;return[x,y,dx,dy]}const a=h+T.a;return[x+T.x,y+T.y,Math.cos(a),Math.sin(a)]}
  function drive(dt,V){const afoot=V.street&&!V.inside&&V.feet.z<1,ox=afoot?V.feet.x:V.x,oy=afoot?V.feet.y:V.y;
    for(const c of cars){let r=c.r,want=c.top*c.pace;if(luck()<dt*.15)c.pace=.7+luck()*.4;
      for(const q of r.on)if(q!==c&&q.dir===c.dir&&q.o===c.o){const g=(q.s-c.s)*c.dir;if(g>0&&g<7+c.v*1.1)want=Math.min(want,g<7?0:q.v*.95)}   // keep back from the car in front
      if(c.px!==undefined&&c.pz<1&&Math.abs(c.px-ox)<110&&Math.abs(c.py-oy)<110){const stop=(x,y)=>{const a=(x-c.px)*c.dx+(y-c.py)*c.dy,b=Math.abs((y-c.py)*c.dx-(x-c.px)*c.dy);if(a>0&&a<6.5+c.v*c.v/13&&b<2.5)want=0};for(const w of crossing)stop(w.x,w.y);if(afoot)stop(V.feet.x,V.feet.y)}   // and wait for anyone in the road, you included
      if(V.near)want=heed(c,want);c.v+=clamp(want-c.v,-9*dt,3*dt);c.wt=c.v<.3?(c.wt||0)+dt:0;c.s+=c.v*c.dir*dt;
      if((c.s>r.len||c.s<0)&&V.near&&turnOff(c,V))r=c.r;else if(c.s>r.len||c.s<0){let t=luck()*waysF;r=ways.find(q=>(t-=q.flow)<=0)||ways[0];sendCar(c,r)}
      while(c.i<r.L.length-1&&r.L[c.i]<c.s)c.i++;while(c.i>1&&r.L[c.i-1]>c.s)c.i--;const a=r.p[c.i-1],b=r.p[c.i],l=r.L[c.i]-r.L[c.i-1]||1,t=(c.s-r.L[c.i-1])/l;let dx=(b[0]-a[0])/l*c.dir,dy=(b[1]-a[1])/l*c.dir,x=lerp(a[0],b[0],t)+dy*c.o,y=lerp(a[1],b[1],t)-dx*c.o;
      if(c.turn)[x,y,dx,dy]=steer(c,x,y,dx,dy,dt);c.px=x;c.py=y;c.pz=r.z?lerp(r.z[c.i-1],r.z[c.i],t)+.1:0;c.dx=dx;c.dy=dy}}

  // ---- the streets around you ----
  // Downtown is far too big to fill, so the people and cars that are somewhere you can't see are brought to the streets you are on. Nobody may ever appear or vanish in front of you.
  // where you are, whether you have only just come, and what can be seen from there
  const about=(V,was)=>{const[x,y]=V.at,[fx,fy]=V.look,fl=Math.hypot(fx,fy)||1;return{x,y,fresh:!was||Math.hypot(x-was.x,y-was.y)>45||V.arriving,off:(X,Y)=>Math.hypot(X-x,Y-y),eyeOff:(X,Y)=>Math.hypot(X-V.x,Y-V.y),
    open:(X,Y)=>{const a=X-x,b=Y-y,l=Math.hypot(a,b);for(let s=3;s<l;s+=3)if(ground(x+a*s/l,y+b*s/l)>lerp(V.h,1.7,s/l)+.5)return false;return true},   // nothing stands between you and that spot
    ahead:(X,Y)=>((X-V.x)*fx+(Y-V.y)*fy)/(Math.hypot(X-V.x,Y-V.y)||1)/fl>V.cone}};                                                                    // it is in front of you
  const tooHigh=V=>V.up>260&&!V.flying||V.inside;
  let walkN=0,walkersFor=null,carN=0,carsFor=null;
  function bringWalkers(V){if(walkN++%12||tooHigh(V))return;const A=about(V,walkersFor),{fresh,off,open,ahead}=A;walkersFor=A;
    const free=walkers.filter(w=>w.e!==undefined&&!w.flag),R_=REACH-10,near=free.filter(w=>off(w.x,w.y)<R_),street=near.filter(w=>open(w.x,w.y)),need=Math.max(WALKERS-near.length,WALKERS*.45-street.length|0);if(need<=0)return;
    const far=free.filter(w=>off(w.x,w.y)>REACH+30&&A.eyeOff(w.x,w.y)>REACH+30),S=[];
    for(let i=0;i<ENDS.length;i+=2){const[t]=onto(A.x,A.y,ENDS[i],ENDS[i+1]),a=ENDS[i],b=ENDS[i+1];if(off(lerp(a[0],b[0],t),lerp(a[1],b[1],t))<R_)S.push(i)}if(!S.length)return;
    for(const w of far.slice(0,fresh?need:Math.min(need,5)))for(let n=0;n<24;n++){const i=S[luck()*S.length|0],a=ENDS[i],b=ENDS[i+1],t=luck(),X=lerp(a[0],b[0],t),Y=lerp(a[1],b[1],t),d=off(X,Y),front=ahead(X,Y),o=d<REACH+25&&open(X,Y);
      if(d<5||d>REACH+25||Math.hypot(b[0]-a[0],b[1]-a[1])<30||!fresh&&front&&o&&d<REACH+2||!o&&luck()<.85||fresh&&(!front&&luck()<.5||luck()*150<d)||free.some(q=>Math.abs(q.x-X)+Math.abs(q.y-Y)<7))continue;
      const k=off(...a)<off(...b)?0:1,e=i+(d>50===luck()<.75?k:1-k);Object.assign(w,{x:X,y:Y,e,cross:false,to:undefined,rest:0,sx:0,sy:0});{const q=laneAt(w,e);w.x+=q[0]-ENDS[e][0];w.y+=q[1]-ENDS[e][1]}atEnd(w);w.h=Math.atan2(w.ty-Y,w.tx-X);break}}   // from far off, most come your way
  function bringCars(V){if(carN++%15||tooHigh(V))return;const A=about(V,carsFor),{fresh,off,open,ahead}=A;carsFor=A;
    const known=cars.filter(c=>c.px!==undefined&&c.r.c>0),near=known.filter(c=>off(c.px,c.py)<CAR_REACH&&c.pz<1),street=near.filter(c=>open(c.px,c.py)),need=near.length>CARS_NEAR*1.4?0:Math.max(CARS_NEAR-near.length,CARS_NEAR*.6-street.length|0);if(need<=0)return;
    const spare=known.filter(c=>{const d=Math.min(off(c.px,c.py),A.eyeOff(c.px,c.py));return d>330&&!(d<700&&ahead(c.px,c.py)&&open(c.px,c.py))||c.wt>50&&!open(c.px,c.py)}),S=[];
    for(const r of ways)if(r.c>0)for(let i=1;i<r.p.length;i++)if(onto(A.x,A.y,r.p[i-1],r.p[i])[1]<CAR_REACH)S.push([r,i]);if(!S.length)return;
    for(const c of spare.slice(0,fresh?need:Math.min(need,2)))for(let n=0;n<16;n++){const[r,i]=S[luck()*S.length|0],s=lerp(r.L[i-1],r.L[i],luck()),[X,Y,,,z]=spot(r,s),d=off(X,Y),o=d<290&&open(X,Y);
      if(d<16||d>CAR_REACH+50||z>1||!fresh&&o&&(ahead(X,Y)||d<45)||!o&&luck()<.7||s<12||s>r.len-12||stopsOn(r).some(g=>Math.abs(g.s-s)<g.h+2)||r.on.some(q=>Math.abs(q.s-s)<16)||crossing.some(w=>Math.hypot(w.x-X,w.y-Y)<14))continue;   // no gap, no car
      sendCar(c,r,s);c.v=Math.min(c.top,9);c.turn=null;c.wt=0;break}}

  // ---- who lives here ----
  {const W=[],R_=roads.filter(r=>!r.z&&r.c>0&&r.c<5&&Math.hypot(...r.p[0])<1400);
    // a sidewalk that would run down the middle of another street, as beside a divided one, is no sidewalk
    const inRoad=(x,y,own)=>R_.some(r=>{if(r===own)return false;for(let i=1;i<r.p.length;i++){const a=r.p[i-1],u=r.p[i][0]-a[0],v=r.p[i][1]-a[1],t=clamp(((x-a[0])*u+(y-a[1])*v)/(u*u+v*v||1),0,1);if(Math.hypot(x-a[0]-u*t,y-a[1]-v*t)<r.w/2-.2)return true}return false});
    for(const r of roads){if(r.z||r.c<1||r.c>3)continue;for(let i=1;i<r.p.length;i++){let a=r.p[i-1];const b=r.p[i];let l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<40)continue;a=[lerp(a[0],b[0],13/l),lerp(a[1],b[1],13/l)];if(Math.hypot(...a)>1080)continue;const dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l;l-=26;
      for(const s of[-1,1]){const o=r.w/2+2.1,p=[a[0]-dy*o*s,a[1]+dx*o*s],q=[p[0]+dx*l,p[1]+dy*l],n=ENDS.length;if(!clear(...p,...q)||[.2,.35,.5,.65,.8].filter(t=>inRoad(lerp(p[0],q[0],t),lerp(p[1],q[1],t),r)).length>1)continue;   // some sidewalks run under a building
        p.out=q.out=[-dy*s,dx*s];p.room=0;for(const m of[.6,1.2,1.8,2.4]){const at=(c,k)=>[c[0]-dy*s*k,c[1]+dx*s*k];if(!clear(...at(p,m+.35),...at(q,m+.35)))break;p.room=m}ENDS.push(p,q);
        const k=Math.hypot(...a)>640||luck()<.35?0:luck()<.5?1:3;for(let j=0;j<k;j++){const t=luck(),e=n+(luck()<.5?0:1);W.push(newWalker(lerp(p[0],q[0],t),lerp(p[1],q[1],t),{e,tx:ENDS[e][0],ty:ENDS[e][1],rest:luck()<.12?luck()*6:0,h:Math.atan2(ENDS[e][1]-p[1]-dy*l*t,ENDS[e][0]-p[0]-dx*l*t)}))}}}}
    W.push(...world.gathered());for(let i=W.length-1;i>0;i--){const j=luck()*(i+1)|0;[W[i],W[j]]=[W[j],W[i]]}
    {const e=luck()*ENDS.length|0,a=ENDS[e],b=ENDS[e^1],t=luck();flagGuy=newWalker(lerp(a[0],b[0],t),lerp(a[1],b[1],t),{e,tx:a[0],ty:a[1],rest:0,v:1.3,h:Math.atan2(a[1]-b[1],a[0]-b[0]),flag:1});W.unshift(flagGuy)}   // one man in a Tulsa flag shirt, somewhere new every visit
    walkers.push(...W)}
  function addCars(n){ways=routes.filter(r=>r.c===0||r.w>7);const tot=ways.reduce((s,r)=>{r.on=[];r.share=r.len*(r.c===0?1.8:1);waysF+=r.flow=r.c===0?50:11;return s+r.share},0);
    for(const r of ways){const k=Math.max(1,Math.round(n*r.share/tot));for(let i=0;i<k&&cars.length<n;i++){const c={};sendCar(c,r,luck()*r.len);cars.push(c)}}
    for(let i=cars.length-1;i>0;i--){const j=luck()*(i+1)|0;[cars[i],cars[j]]=[cars[j],cars[i]]}}

  return{walkers,cars,close,flagGuy,addCars,sidewalks:ENDS,corners,lightFor,stopsOn,
    step(dt,V){if(V.walkers){crossing.length=close.length=0;if(V.near){bringWalkers(V);giveWay(dt,V)}walk(dt,V)}if(V.cars){if(V.near)bringCars(V);drive(dt,V)}}}}
