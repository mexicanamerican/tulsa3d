// ---------- buildings modelled by hand, on their real footprints ----------
const GCO=Math.cos(GRID),GSI=Math.sin(GRID);
// Arnie's Bar, since it was repainted: black brick, a red wooden front and a neon sign over the sidewalk
function arniesFront(){const b=(s0,s1,z0,z1,d0,d1,c)=>prism([[[-s1,9.72+d0],[-s0,9.72+d0],[-s0,9.72+d1],[-s1,9.72+d1]].map(q=>bdW(...q))],z0,z1,{s:10,c:rgb(c),sd:3}),K=0x25272a,r=0x9c2a25;
  b(10.80,16.85,2.95,4.33,-.2,.05,K);b(10.80,11.27,0,2.95,-.2,.05,K);b(16.38,16.85,0,2.95,-.2,.05,K);b(11.27,16.38,0,.64,-.2,-.02,r);b(11.27,16.38,2.56,2.95,-.2,.02,r);for(const s of[11.25,12.68,13.28,14.33,14.93,16.24])b(s,s+.16,.64,2.56,-.2,-.03,r);for(const z of[2.0])for(const[p,q]of[[11.4,12.7],[13.42,14.35],[15.07,16.28]])b(p,q,z,z+.07,-.2,-.05,r)}
let LM;
function landmarks(D,scene){const S=(s,c,sd=0,x={})=>({s,c:rgb(c),sd,...x}),lit=(c,k=1)=>({s:11,c:rgb(c),H:k}),red=(x,y,z,k=1.5)=>light(x,y,z,[1,.06,.03],k,2);
  const TERRA=RX({bw:3.05,fh:3.65,ww:.62,wh:.56,n:2,gap:.32,chan:1,rec:.38,my:2,sp:0xd2c8b0,fr:0x55534c,tx:1,t:DK,F:.12,b:[13,2,0xe2d9c4,1],c:[9,3,0xeae2cf],cor:1.7,cool:.4,fl:1}),
   BOSTON=RX({bw:3.5,fh:3.65,ww:.62,wh:.54,n:2,gap:.3,chan:1,rec:.34,my:2,sp:0xdacdb2,fr:0x5e5a52,tx:0,b:[13.4,3,0xddd1b8,1],c:[7.4,1,0xe2d7bf],cor:1.7,fl:.7}),
   TEMPLE=RX({bw:2.5,fh:5,ww:.52,wh:.74,rec:.5,my:3,mx:2,tx:1,c:[1.4,0,0xe6dcc6],b:[0,0,0,1],fl:1,lit:.6}),
   GOTH=RX({bw:3.2,fh:9,ww:.34,wh:.74,rec:.5,my:4,tx:1,c:[2.4,3,0xcdbf9f],cor:1.2,fl:.5,lit:.6}),UCT=RX({bw:3.3,fh:3.45,ww:.86,wh:.46,rec:.9,mx:2,my:1,tx:2,b:[5,4,0x9c968b,2],c:[2,0,0xd2ccbf],lit:.42,cool:.05,bl:.6}),
   G10=(c,sd)=>S(10,c,sd),L_=(r,z,o,h,c,d)=>ledge(r,z,o,h,rgb(c),0,d);LM={S,lit,red,GOTH,UCT,L_};
  // BOK Tower: the crown, its beacons and the roof plant
  seat(245142481);red(-20,300,206,2.2);red(-38,305,204);red(-2,284,204);prism([rect(-20.5,294.5,26,26,GRID)],202,206.4,S(10,0x77797a));{const r=heroRing[245142481];if(r){L_(r,203.3,.35,.8,0xdcdddc);L_(r,9.6,.5,.9,0xc9cac8)}}
  // Mid-Continent Tower: the 1984 tower stands over the 1918 Cosden Building, set back from Boston and 4th, under a copper roof. Heights and setbacks from the 2017 laser scan
  {const m=(u0,u1,v0,v1)=>rect(142+(u0+u1)/2*GCO-(v0+v1)/2*GSI,24+(u0+u1)/2*GSI+(v0+v1)/2*GCO,u1-u0,v1-v0,GRID),f=m(-21.5,22,-13.8,18.6),t=m(-15.2,22.6,-14.3,14.8),w=0xe8e0cd,c=mid(t);LIFT=baseOf(f,0).L;prism([f],0,53.5,{...S(TERRA,w,31),para:.6});L_(f,53.5,1.6,1.8,0xeee7d6,true);for(const[r,z]of[[m(-21.4,-5,-18.7,-13.8),10],[m(-5,22,-18.7,-13.8),5.5]]){prism([r],0,z,{...S(TERRA,w,31),para:.6});mark(r,z,'Mid-Continent Tower',rgb(w))}mark(f,53.5,'Mid-Continent Tower',rgb(w).map(v=>v*.62));L_(f,13.2,.8,1.1,0xe6ddc9);prism([t],53.9,143,{...S(TERRA,w,31),base:0,para:.8});L_(t,134,.6,.9,0xeee7d6);L_(t,143,1.7,2.2,0xf0e9d8,true);
    const n=t.length;for(let i=0;i<n;i++){const a=t[i],b=t[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.round(l/3.05);for(let k=0;k<=m;k++){const x=lerp(a[0],b[0],k/m),y=lerp(a[1],b[1],k/m),big=k%m===0;loft(rect(x,y,big?2.4:.8,big?2.4:.8,GRID),143,rect(x,y,big?2:.6,big?2:.6,GRID),big?147.5:144.6,S(10,w));loft(rect(x,y,big?2.2:.7,big?2.2:.7,GRID),big?147.5:144.6,rect(x,y,.1,.1,GRID),big?152.5:146.2,S(big?14:10,big?0x5b9681:w),false)}}
    const r1=offset(t,-2.4),r2=offset(t,-9.5);prism([r1],143,146.4,S(TERRA,w,31));loft(r1,146.4,r2,159.6,S(14,0x54917b));L_(r2,160,.5,.8,0x5fa08a);prism([offset(t,-10.5)],159.6,161.2,S(10,0x4b8571));for(let i=0;i<n;i++){const a=r2[i],b=r2[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let k=0;k<l;k+=1.1)prism([rect(lerp(a[0],b[0],k/l),lerp(a[1],b[1],k/l),.22,.22,GRID)],160,161.6,{...S(14,0x5fa08a),top:false})
      for(const g of[.25,.5,.75]){const x=lerp(lerp(r1[i][0],r1[(i+1)%n][0],g),lerp(a[0],b[0],g),.28),y=lerp(lerp(r1[i][1],r1[(i+1)%n][1],g),lerp(a[1],b[1],g),.28);prism([rect(x,y,2.6,3.2,Math.atan2(b[1]-a[1],b[0]-a[0]))],146.4,151.4,S(TERRA,w,31));loft(rect(x,y,3,3.6,Math.atan2(b[1]-a[1],b[0]-a[0])),151.4,rect(x,y,.1,3.4,Math.atan2(b[1]-a[1],b[0]-a[0])),153.6,S(14,0x54917b),false)}}
    mark(t,163,'Mid-Continent Tower',rgb(w).map(v=>v*.62));red(c[0],c[1],165)}
  // 320 South Boston: wings around a light court, stepped tower, temple, cupola and weather light. Heights and setbacks from the 2017 laser scan
  LIFT=null;{const c=0x9d7a57,o={...S(BOSTON,c,77),para:.9},cr=0xe6dbc4,m=q=>q.map(([u,v])=>[46+u*GCO-v*GSI,85+u*GSI+v*GCO]),bx=(a,b,d,e)=>m([[a,d],[b,d],[b,e],[a,e]]);for(const[z,f]of[[46,m([[19.3,40.5],[1.5,40.5],[1.5,8.5],[-23.5,8.5],[-23.5,-9.5],[.5,-9.5],[.5,-51.9],[19.3,-51.9]])],[52.5,bx(-8.5,1.5,21,38.6)],[30.6,bx(-23.5,-8.5,8.5,40.5)],[21.4,bx(-23.5,.5,-26.5,-9.5)],[11,bx(-8.5,1.5,8.5,21)]]){LIFT??=baseOf(f,0).L;prism([f],0,z,o);mark(f,z,'320 South Boston Building',rgb(c).map(v=>v*.7));if(z>12)L_(f,z,z>40?2:1.2,z>40?2.2:1.4,cr,true);if(z===46)L_(f,38.4,.6,.9,cr);if(z>20)L_(f,13.5,.7,1,0xddd1b8)}const x=60.6,y=70.6,T=(w,d,z0,z1,k=o)=>prism([rect(x,y,w,d,GRID)],z0,z1,k),K=(w,d,z,a,h)=>L_(rect(x,y,w,d,GRID),z,a,h,cr,true);T(25,27,20,82);K(25,27,82,1.3,1.8);K(25,27,74.4,.5,.8);T(21.5,18,81,94,{...S(BOSTON,c,77),para:.6});K(21.5,18,94,1,1.4);T(12,12.5,93,101,S(TEMPLE,0xe2d7bf,80));K(12,12.5,101,.9,1.2);
    for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const q=rot(a*9.4,b*7.6,GRID);loft(rect(x+q[0],y+q[1],1.6,1.6,GRID),94,rect(x+q[0],y+q[1],.2,.2,GRID),98.5,S(10,cr),false)}T(9.6,10.4,101,104.5,S(TEMPLE,0xe6dbc4));K(9.6,10.4,104.6,.6,.8);for(let i=0;i<10;i++){const a=i/10*6.283;prism([circ(x+Math.cos(a)*4.3,y+Math.sin(a)*4.3,.34,8)],104.6,110.6,{...S(10,cr),top:false})}
    prism([circ(x,y,3.4,14)],104.6,110.6,lit(0xdfffe8,1.1));L_(circ(x,y,4.6,16),111.4,.5,.9,cr);dome(x,y,4.6,111.4,4.2,S(14,0x5b9681),16,5);loft(circ(x,y,.7,6),115.4,circ(x,y,.12,6),122,S(10,0xd8cfb8));mark(rect(x,y,25,27,GRID),82,'320 South Boston Building',rgb(c).map(v=>v*.7));mark(rect(x,y,21.5,18,GRID),94,'320 South Boston Building',rgb(c).map(v=>v*.7));mark(rect(x,y,10,10,GRID),113,'320 South Boston Building',rgb(cr));light(x,y,113,[.10,1,.38],7,3.5);light(x,y,121,[.10,1,.38],3,3.5)}
  // Philtower: steep tiled roof, dormers and lantern over the set-back tower
  seat(60965508);{const c=[165.5-GCO+1.35*GSI,-29-GSI-1.35*GCO],f=rect(...c,22,20.1,GRID),k=rect(...c,19.6,17.7,GRID),tip=(p,z,h=4.5)=>loft(rect(...p,1.5,1.5,GRID),z,rect(...p,.1,.1,GRID),z+h,S(10,0xdccfb6),false);
    prism([k],82,84.6,S(10,0xd9ccb1));loft(k,84.6,rect(...c,3.4,2.8,GRID),97.4,S(13,0xffffff),false);
    for(const[u,v,w,d]of[[-7.9,-3.4,3.2,2.4],[-7.9,3.4,3.2,2.4],[7.9,-3.4,3.2,2.4],[7.9,3.4,3.2,2.4],[-4,-7,2.4,3.2],[4,-7,2.4,3.2],[-4,7,2.4,3.2],[4,7,2.4,3.2]]){const q=rot(u,v,GRID),p=[c[0]+q[0],c[1]+q[1]];prism([rect(...p,w,d,GRID)],84.2,88.2,S(TEMPLE,0xd9ccb1));loft(rect(...p,w+.4,d+.4,GRID),88.2,w>d?rect(...p,w+.2,.1,GRID):rect(...p,.1,d+.2,GRID),90,S(14,0x54917b),false)}
    prism([rect(...c,3,2.4,GRID)],97.2,100.4,lit(0xffe2b0,1.2));loft(rect(...c,3.7,3.1,GRID),100.4,rect(...c,.1,.1,GRID),105.4,S(14,0x54917b),false);
    f.forEach(p=>tip(p,83.4));ccw(heroRing[60965508]).forEach(p=>tip(p,43.6));mark(k,92,'Philtower',rgb(0xa9855e).map(v=>v*.7))}
}
// the rest, once the recipes have added their trims
function landmarksAfter(D,scene){const{S,lit,red,GOTH,UCT,L_}=LM;
  // First Place, Arvest, 110 West 7th: rooftop plant and beacons
  for(const[id,c]of[[60965501,0xe6e0d2],[60964203,0xe8e4da],[60965490,0xeeebe3]])for(const[n,{r,H,L}]of(heroTop[id]||[]).entries()){if(H<60)continue;LIFT=L;L_(r,H,.5,1,c);if(!n)red(...mid(r),H+3,1.7)}
  // Inheritance Juicery: the white brick front steps up twice over the sign
  seat(250495291);for(const[l,z]of[[10.7,6.9],[8.4,7.5]])prism([rect(183.9,398.15,.5,l,GRID)],5.4,z,S(10,0xe4e4e0));
  LIFT=null;arenaShell(scene,S,lit);
  // Mayo Hotel sign, Cain's neon
  mayoTop(scene,S);
  LIFT=null;mayoFront(scene);arniesFront();cainsFront(scene,S);philFront(scene,S);
  // Boston Avenue Church
  rnd();churchOut(scene);   // same as the dome below: the old one rolled the dice once here
  // Spires
  const spire=(x,y,w,h0,h1,c,a=GRID,sc=0x4f6f62)=>{LIFT=baseOf(rect(x,y,w,w,a),0).L;prism([rect(x,y,w,w,a)],0,h0,S(GOTH,c,60));L_(rect(x,y,w,w,a),h0,.4,.7,c);for(const[i,j]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const q=rot(i*w*.44,j*w*.44,a);loft(rect(x+q[0],y+q[1],1.3,1.3,a),h0,rect(x+q[0],y+q[1],.1,.1,a),h0+w*.7,S(14,sc),false)};loft(rect(x,y,w*.95,w*.95,a),h0,rect(x,y,.2,.2,a),h1,S(14,sc),false);mark(rect(x,y,w,w,a),h1);LIFT=null;flood(x,y,[1,.75,.45],18,.5)};
  spire(-7,-541,8.5,44,76.5,0xc7b08a,GRID,0x3d4346);spire(2,-524,7,34,51,0xc7b08a,GRID,0x3d4346);spire(13,-554,7,34,51,0xc7b08a,GRID,0x3d4346);spire(316,-318,8,34,52,0xc9b48f);spire(214,-800,8,36,56,0xcdbf9f);spire(396,1003,5.5,15,17,0x8d4433,0);
  // The Blue Dome
  rnd();domeOut(scene);   // the old one rolled the dice once here, and every tree and car after it depends on that
  // Center of the Universe: brick circle on the bridge over the tracks, with Artificial Cloud beside it
  {const x=-92.5,y=487,z=6.25,p=ring(D.plaza);prism([p],0,z,S(10,0x9b5e47));for(const[r,c]of[[7,0x7c4636],[5.4,0xa86a50],[3.6,0x84503f],[1.25,0xcfc7b8]])prism([circ(x,y,r,32)],z,z+.02+(7-r)*.012,S(10,c));for(let i=0;i<10;i++){if(i%5===2)continue;const a=i/10*6.283;prism([circ(x+Math.cos(a)*7.9,y+Math.sin(a)*7.9,.8,8)],z,z+.75,S(10,0xb9ab98))}
    mark(p,.4,'Center of the Universe');const cx=-104,cy=498;prism([rect(cx,cy,1.3,.5,GRID)],0,19,S(10,0x6b4a38));for(const[dx,h,r]of[[0,22,2.3],[-2.4,20.6,1.8],[2.4,20.4,1.9]]){const q=rot(dx,0,GRID);prism([circ(cx+q[0],cy+q[1],r,14,.35,GRID)],h-r,h+r*.4,S(10,0x6b4a38))}light(x,y,z+2,[1,.75,.45],3,3.5);spots.push([x,y,[1,.7,.4],17,1])}
  depotFront(scene);uticaUp();vbUp();
  // ONEOK Field: seats, roof, light towers
  {const line=[[158,826],[166,862],[178,902],[193,922],[214,923],[245,908],[280,890]],hm=[212,868],out=k=>line.map(p=>{const d=Math.hypot(p[0]-hm[0],p[1]-hm[1]);return[p[0]+(p[0]-hm[0])/d*k,p[1]+(p[1]-hm[1])/d*k]});for(let r=0;r<9;r++){const a=out(-5+r*1.9),b=out(-3.1+r*1.9),z=1+r*.95;for(let i=1;i<a.length;i++){quad([...a[i],z],[...a[i-1],z],[...b[i-1],z],[...b[i],z],S(10,r%3?0x24513b:0x9b978d));quad([...a[i],z-.95],[...a[i-1],z-.95],[...a[i-1],z],[...a[i],z],S(10,0x8f8b82))}}
    const a=out(12.1),b=out(20);for(let i=1;i<a.length;i++){quad([...b[i-1],0],[...b[i],0],[...b[i],13],[...b[i-1],13],S(RX({bw:5,fh:5.6,ww:.62,wh:.56,arch:1,mx:4,my:3,b:[5.6,2,0x8d5642,0],tx:0,lit:.7}),0x8d5642,51));quad([...a[i],0],[...a[i-1],0],[...a[i-1],13],[...a[i],13],S(10,0x4d4a45));quad([...a[i],13],[...a[i-1],13],[...b[i-1],13],[...b[i],13],S(10,0x5f6a66))}
    for(const[x,y]of[[150,842],[172,934],[228,934],[290,902],[312,846],[262,768]]){prism([circ(x,y,.45,6)],0,37,S(10,0x9aa0a2));prism([rect(x,y,7,.6,Math.atan2(860-y,226-x)+1.57)],34,38.5,lit(0xeaf3ff,3.2));light(x,y,36,[.86,.94,1],9,3.4)}for(const[x,y]of[[205,880],[235,865],[190,850],[225,835],[255,838],[270,820],[210,815],[240,800]])flood(x,y,[.80,.92,1],44,.55);mark([[158,826],[178,902],[193,922],[178,934],[150,842]],13,'ONEOK Field')}
  // neighbourhood colour: neon in the Blue Dome and Arts districts, warm bulbs on Guthrie Green
  for(const[x,y,c]of[[290,392,[1,.2,.45]],[250,410,[.3,.8,1]],[215,425,[1,.35,.2]],[345,372,[1,.6,.2]],[395,372,[1,.25,.3]],[310,520,[.3,1,.55]],[-250,650,[1,.3,.5]],[-215,690,[.4,.7,1]],[-280,700,[1,.6,.2]],[-105,672,[1,.45,.3]],[-370,900,[.4,.6,1]],[385,980,[1,.72,.4]]])flood(x,y,c,21,.95);
  // Greenwood Avenue: warm bulbs along the brick storefronts north of Archer
  for(let i=0;i<9;i++)for(const k of[-1,1]){const x=402-4.9*i+k*9.2,y=800+11.5*i+k*3.9;flood(x,y,[1,.70,.38],15,1.1);light(x,y,4.4,[1,.72,.38],.8)}
  // University Club Tower, the round one south of downtown
  {const x=-62,y=-1682;LIFT=baseOf(circ(x,y,17,16)).L;prism([circ(x,y,17,48)],0,115,S(UCT,0xd2ccbf,66));prism([circ(x,y,9,20)],115,119,S(10,0x8d8a84));mark(circ(x,y,17),115,'University Club Tower');red(x,y,121);LIFT=null}
}
// ---------- guided tour ----------  t: target x,y,z  d: distance  a: compass bearing the camera looks from, degrees  p: pitch
CITY.stops=[
 {n:'Downtown Tulsa',s:'The skyline from the river side',t:[40,10,70],d:1250,a:222,p:12,w:9,x:'Oil money raised the first skyline here. The streets run square to the railroad, not to north, so the whole grid sits at a tilt.'},
 {n:'BOK Tower',s:'1976, 667 feet',t:[-20,294,105],d:430,a:205,p:14,x:'If it looks familiar, there is a reason: Minoru Yamasaki designed it after his own World Trade Center in New York. It is still the tallest building in Tulsa.'},
 {n:'Center of the Universe',s:'On the Boston Avenue pedestrian bridge',t:[-90,484,11],d:64,a:22,p:13,x:'Stand on the small concrete circle and speak. Your voice comes back louder than you sent it, and people outside the ring barely notice. The tall steel piece beside it is Artificial Cloud, by Bob Haozous.'},
 {n:'Union Depot',s:'1931, now the Jazz Depot',t:[-26,447,12],d:112,a:262,p:15,x:'Bridges carry the streets over the tracks here, so the front doors open straight off the Boston Avenue bridge and the trains ran a story below. The three railroads that shared it built the same grand front at both ends.'},
 {n:"Cain's Ballroom",s:'Built 1924, on Main Street',t:[-390,937,6],d:50,a:240,p:15,x:'It started as a garage. Bob Wills and the Texas Playboys made it the home of Western swing from 1935 to 1942.'},
 {n:'Inside: the show',s:"Cain's Ballroom, tonight",eye:()=>CSPOTS.balcony(),pan:.028,x:'A maple dance floor laid in rings, a neon star, and a mirror ball. The band is invented and so is every note it plays. Turn on Sound to hear it.'},
 {n:'Greenwood',s:'Black Wall Street',t:[384,850,4],d:104,a:160,p:33,x:'By 1921 about 10,000 Black Tulsans lived here, around one of the country\u2019s best-known Black business districts. White mobs burned more than 35 blocks on May 31 and June 1 of that year. Residents rebuilt, and the interstate later cut through.'},
 {n:'ONEOK Field',s:'Baseball with a skyline view',t:[222,862,6],d:300,a:338,p:23,x:'The seats look south over the outfield to downtown. The lights come up after sunset.'},
 {n:'The Blue Dome',s:'2nd and Elgin, about 1925',t:[315,359,5.2],d:30,a:20,p:10,x:'A Route 66 gas station that never closed. The attendant lived upstairs, inside the dome.'},
 {n:'Mid-Continent Tower',s:'1918 below, 1984 above',t:[142,24,98],d:255,a:128,p:12,x:'The top 20 floors hang over the original 16-story Cosden Building without resting on it. White terra cotta and a green copper roof tie the two together.'},
 {n:'Philtower',s:'1928, for oilman Waite Phillips',t:[165,-28,84],d:130,a:172,p:19,x:'Look at the roof: patterned tile, floodlit at night. Phillips gave the building to the Boy Scouts in 1941.'},
 {n:'320 South Boston',s:'1917, raised to 400 feet by 1929',t:[56,84,84],d:185,a:292,p:13,x:'The light at the top was a weather forecast. Green meant fair weather, red meant a storm was coming. Here it is set to green.'},
 {n:'Centennial Clock',s:'3rd and Boston, 16 feet tall',t:[57,164,3.2],d:5.6,a:212,p:-6,x:'Presented to the city in 2005, ahead of Oklahoma\u2019s 100th birthday. All four faces always keep the real time in Tulsa, even when you change the sky.'},
 {n:'BOK Center',s:'2008, by C\u00e9sar Pelli',t:[-500,2,17],d:215,a:104,p:12,x:'About 33,000 stainless steel panels climb around the arena in a spiral. The glass wall is 103 feet tall and leans out five degrees.'},
 {n:'Inside: the lobby',s:'BOK Center',eye:()=>SPOTS.lobby(),pan:.035,x:'The street wall opens into one tall room behind the glass. The grand stair follows the curve up to the balcony, and round medallions are set into the terrazzo floor.'},
 {n:'Inside: the bowl',s:'BOK Center, game night',eye:()=>SPOTS.seats(),pan:.03,x:'Home ice of the Tulsa Oilers, with about 17,000 seats for hockey. The scoreboard is showing this game live.'},
 {n:'Boston Avenue Church',s:'1929, Art Deco landmark',t:[528,-945,31],d:150,a:322,p:7,x:'A 225-foot tower that ends in raised hands. Adah Robinson and Bruce Goff shaped it, and historians still argue over who did more.'},
 {n:'Tulsa after dark',s:'Yours to explore',t:[60,60,60],d:980,a:328,p:17,w:12,x:'That is the loop. Drag to look around, drop to street level, or run the clock back to daylight.',day:{n:'Back over downtown',x:'That is the loop. Drag to look around, drop to street level, or open Sky to see it all lit up at night.'}}];
CITY.land=[['First Place Tower',84,-28,300],['Mayo Hotel',...myW(0,16),240],['Arvest Tower',-6,-217,260],['110 West 7th',-12,-435,260],['Philcade',...phW(20.5,-77),230],['Pythian Building',...pyW(21,15),190],['Guthrie Green',-161,770,230],['Holy Family Cathedral',20,-532,200],['University Club Tower',-62,-1682,300],['Arvest Convention Center',-640,-321,300],['Utica Square',2290,-2275,400]];
card('skyline',{rooms:{kit:{up:()=>[],what:()=>[]}},   // parts several buildings share
 raise:landmarks,crown:landmarksAfter});
