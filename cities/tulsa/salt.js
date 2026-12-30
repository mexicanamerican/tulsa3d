// ---------- Utica Square, and Salt Yoga at 1708 ----------
// The first place outside downtown: 21st and Utica, two miles southeast. This part is only what the city has to know before anyone goes there: where it is, its level ground,
// its trees, and where feet can go. Everything you see is in src/rooms/salt.js, which is fetched when someone heads that way. Until then plain blocks stand in for it.
// Placed from the 2017 laser scan and the city map (tools/area.py, tools/utica.py), and from photographs of the front.
// Positions in here: a runs east into the shop from its front wall, b runs north, z up from the sidewalk, in metres.
const UT0=[2171,-2210],utW=(a,b)=>[UT0[0]+a,UT0[1]+b],utL=(x,y)=>[x-UT0[0],y-UT0[1]];
const{x:UTX,y:UTY,nx:UTN,ny:UTM_}=PATCH[0];   // its corner, and how many squares each way
const utNear=(x,y,k=0)=>x>UTX-k&&x<UTX+UTN*2.5+k&&y>UTY-k&&y<UTY+UTM_*2.5+k,utHi=patchAt;   // its own patch of the height map
const salt={near:1e9};
// how high something is, over a rectangle or an outline, for walking and tapping
function utMark(p,h,id){const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);for(let y=Math.min(...ys)+.6;y<Math.max(...ys);y+=1.2)for(let x=Math.min(...xs)+.6;x<Math.max(...xs);x+=1.2){const k=utHi(x,y);if(k>=0&&inPoly(x,y,p)&&h>=hmap[k]){hmap[k]=h;if(id)imap[k]=id}}}
const utR=(a0,a1,b0,b1)=>[utW(a0,b0),utW(a1,b0),utW(a1,b1),utW(a0,b1)];
function uticaUp(){const id=(name,h,c,tag)=>{info.push({name,h,c,tag});return info.length-1},s=id('Salt Yoga',4,utW(5,3),1);id('Utica Square',5,[2300,-2240],1);
  for(const[r,h]of[[[12.3,31.6,-53,46],5.6],[[0,12.3,-53,-21],3.2],[[0,12.3,28,46],3.6],[[-.5,7,-21,-10.5],5.6],[[-5.9,0,-54,-29.3],3.1],[[0,12.3,-10.5,18],3.5]])utMark(utR(...r),h,h===3.5?s:0);utMark(utR(-47.8,-18.4,7.4,42),5.4)}
// ---------- where feet can be ----------  a level, null for a wall, undefined for the open outdoors
const UTPOST=[[-.25,-1.72,.42],[-3.55,.8,.2],[-3.55,2.1,.2],[-3.55,1.45,.6],[.72,.10,.56],[-.62,3.1,.5],[-2.75,11.5,.5],[-1.5,-14.8,.9],[-1.5,-16.5,.9],[-3.9,-20.4,.2],[-3.7,-9.9,.5],[-3.75,5.8,.5],[-3.55,-2.95,.2],[-3.55,-4.25,.2],[-3.55,-3.6,.6]];   // columns, posts, the rose bed, the stump, the flower pot, the bike rack, a sign, two trees, the other pair of posts and roses
const UTIN=[[1.3,1.38,.56],[1.3,2.66,.56],[.80,2.02,.3],[.75,4.0,.6],[.75,5.15,.6],[2.65,4.12,.58],[3.3,4.12,.6],[4.0,4.12,.58],[4.75,-.18,.4],[5.25,-.18,.4]];   // the two seats, the stump table, the window display, the desk, the clothes rail
// the slanted glass wall of the entry: from the end of the white wall back to a white pier. Its length, its direction, and a point s along it, d into the room
const UTG=[[.95,.95],[5.6,-1.25]],UTL=Math.hypot(4.65,2.2),UTU=[4.65/UTL,-2.2/UTL],UTN_=[-UTU[1],UTU[0]],UTA=Math.atan2(-UTN_[1],-UTN_[0]),UTGP=(s,d)=>[.95+UTU[0]*s+UTN_[0]*d,.95+UTU[1]*s+UTN_[1]*d],utGd=(a,b)=>(a-.95)*UTN_[0]+(b-.95)*UTN_[1],utGs=(a,b)=>(a-.95)*UTU[0]+(b-.95)*UTU[1];
function utFoot(x,y){const[a,b]=utL(x,y);if(a<-6||a>12.6||b<-28||b>19)return;
  for(const[p,q,r]of UTPOST)if(Math.hypot(a-p,b-q)<r)return null;
  if(a>.3&&b>5.55&&b<12.7){if(b<6.25)return a>4.82&&a<5.58?0:null;return a<1.25||a>11.85||b>12.1||a>11.45&&b<6.95?null:0}   // the yoga room, and the way into it
  if(a>-1.15&&a<0&&(b<-4.6&&b>-7.5||b<-8.7&&b>-11||b<-21.9&&b>-26.2||b>11.4&&b<14.6||b>15.6&&b<18.1))return null;   // the stone planters, the barber shop's window, its bench
  if(a<-.3&&b>-10.3||a<-1.15)return 0;                                               // the sidewalk, right up to the shop fronts and the brick wall
  {const g=utGd(a,b),q=utGs(a,b);if(q>1.62&&q<2.28&&g>-.32&&g<.34)return 0;if(b<.72&&b>-4.4&&a<8.6&&g<-.26)return a>5.4&&b>-2.35||a>3.1&&b<-3.75||q>2.6&&q<4.3&&g>-1?null:0;   // the covered entry, its bench and its rail, and the door in the slant
    if(b<5.6&&a>-.25&&a<6.2&&(g<.34||q>2.3&&q<2.56&&g<1.05))return null}
  if(b>18||a<-.25&&b>-10.3)return undefined;
  if(a>5.55&&b>1.7&&b<5.8)return a<6.55?b>5.02&&b<5.62?0:null:a<9.1&&b>1.8&&b<5.65&&!(a<7&&b<4.45)?0:null;   // the lockers, and the little door to them
  if(b<-1||b>5.55||a>(b>2.85&&b<4.85?5.22:5.55)||a<.35)return null;
  for(const[p,q,r]of UTIN)if(Math.hypot(a-p,b-q)<r)return null;return 0}
const utIn=(x,y)=>{const[a,b]=utL(x,y);return a>.2&&a<12.4&&b<12.6&&b>-1.3&&(b>5.6||utGd(a,b)>0)};
const UTSPOT=(a,b,la,lb,p,h=1.62)=>{const w=utW(a,b);return{x:w[0],y:w[1],z:0,h,a:Math.atan2(la-a,lb-b),p,in:'salt'}};
const utTall=()=>W/Hh<.8,UTSPOTS={slobby:()=>UTSPOT(4.8,1.4,0,utTall()?2.2:2.7,utTall()?-.24:-.05),sboard:()=>UTSPOT(4.5,2.0,0,2.0,utTall()?-.26:-.08),sdesk:()=>UTSPOT(3.9,1.1,3.7,4.9,utTall()?-.16:-.03),sroom:()=>UTSPOT(utTall()?1.9:2.9,utTall()?8.6:7.2,12.1,utTall()?9.5:10.2,utTall()?-.02:.06),scub:()=>UTSPOT(utTall()?6.6:6.0,7.4,.5,utTall()?9.0:9.2,utTall()?-.16:0)};   // on a tall screen the card covers the bottom, so look down a little
// trees around the square, from the laser scan: east and north of the corner of the patch, and height in decimetres
const UTT=/*trees*/[194,17,140,151,20,140,16,21,140,16,37,140,176,38,140,194,39,140,244,44,140,295,45,140,263,51,140,177,55,140,18,59,140,275,59,140,148,60,140,260,64,140,294,64,140,218,86,140,187,88,140,209,95,140,223,97,140,296,120,140,25,121,140,271,128,140,156,130,140,188,131,140,294,134,140,241,139,140,174,150,140,212,153,140,144,160,140,289,170,140,337,176,140,162,177,140,187,198,140,296,205,140,191,213,140,230,219,140,157,221,140,249,223,140,186,224,140,179,235,140,248,251,140,311,275,140,128,290,140,274,291,140,253,292,140,288,296,140,233,108,138,24,78,136,157,156,134,378,63,133,228,295,133,365,59,132,175,170,132,208,243,132,26,146,131,197,153,131,141,224,131,232,158,128,140,178,127,217,40,126,101,127,125,373,198,124,158,278,124,103,297,124,205,74,123,205,130,123,191,58,122,350,71,122,207,208,121,94,278,121,82,297,121,228,70,120,184,77,120,257,30,119,202,232,119,17,108,118,33,169,118,15,179,118,358,46,116,216,70,116,207,261,116,171,17,115,230,59,115,110,97,115,288,276,115,67,85,114,261,85,113,18,167,113,376,20,111,83,161,111,22,285,110,293,84,109,294,102,109,292,158,109,277,277,109,238,86,108,258,120,108,339,242,108,134,153,105,113,67,104,216,123,104,166,232,104,129,37,102,113,48,102,100,83,101,248,276,98,200,120,97,142,294,97,215,20,96,272,157,96,139,205,96,374,168,95,248,176,94,161,197,94,235,16,93,141,262,93,162,37,91,116,282,91,106,277,90,148,40,89,206,280,89,359,79,88,305,159,88,207,175,88,206,187,88,356,275,88,156,85,87,318,156,87,141,279,87,24,93,84,88,136,84,138,243,83,66,286,83,255,156,82,228,180,82,374,257,82,171,298,82,336,49,81,333,86,81,107,114,81,212,223,81,298,250,81,27,201,80,112,81,79,110,159,79,358,217,79,194,295,79,128,107,77,156,100,76,37,299,76,205,38,75,230,196,75,297,263,75,320,253,74,354,101,73,332,115,73,117,209,73,240,128,72,96,158,72,233,259,72,340,293,72,118,251,71,86,17,70,248,198,70,387,233,70,334,155,69,357,249,69,355,115,68,111,141,68,132,54,67,335,263,66,117,196,63,160,249,63,339,277,63,52,298,62,61,157,60,229,240,60,370,280,60,128,130,59,118,226,58,312,81,57,358,233,56,384,44,55,338,141,54,281,138,52,356,139,52,278,174,51,168,188,50]/*end*/;
UTT.push(...[[-3.7,-9.9,97],[-3.75,5.8,97],[-16.5,-12.6,98],[-1.4,-28.8,44]].flatMap(([a,b,h])=>[UT0[0]+a-UTX,UT0[1]+b-UTY,h]));   // and four in front of the shops, placed from photographs
const UTC=[[-44,-38,1],[-44,-26.8,-1],[-44,-24,1],[-44,-49,1],[-12,-31,-1],[-12,-36.5,1],[-12,-42,-1],[-12,-47.6,1],[-27,-28,1],[-27,-33.6,-1],[-27,-39.2,1],[-32.6,-30.8,-1],[-32.6,-42,1],[-32.6,-36.4,-1]];   // cars in the lot on the west side
let saltG=null,utG=null;
// every frame: is anyone near. The front room can be seen through its windows, so it is drawn from outside too
function saltStep(){const p=camera.position,[a,b]=utL(p.x,-p.z);salt.near=Math.hypot(a,b);const ok=!!ROOMS.salt.ok;if(ok)clearHollow('salt');
  if(utG)utG.visible=ok&&salt.near<2600;if(saltG){saltG.visible=ok&&(eye.in==='salt'||salt.near<42&&!eye.in);if(saltG.visible)SLM.uCam.value.set(p.x,p.y+U.uLc.value-PADS.salt.z,p.z)}
  const y=b>5.95;tunes.play('yoga',mode==='street'&&eye.in==='salt'?y?.6:.2:0,y?16e3:700)}   // om and a singing bowl in the yoga room, muffled through the wall from the front room
const SLM={uCam:{value:new V3()},uSl:U.uSun,uDay:U.uDay,uN:U.uN,uZen:U.uZen,uHor:U.uHor,uSunC:U.uSunC,uSt:U.uSt,uFlA:U.uFlA,tS:{value:null}};

// ---------- what it hands the city ----------  see src/cards.js for what each line means
card('salt',{
 rooms:{salt:{r:900,far:2650,up:()=>[saltPaint,...utHand,()=>uticaSquare(scene),()=>saltFront(scene),()=>saltInside(scene)],what:()=>[utG,saltG]}},
 door:()=>({n:'Salt Yoga',k:'slobby',p:utW(-2.6,-.4),a:-Math.PI/2,far:utW(-7.5,-.6),way:[utW(-1.6,-.86),utW(1.5,-.95),utW(...UTGP(1.95,-.75)),utW(...UTGP(1.95,.7)),utW(4.2,1.7)],tag:[...utW(...UTGP(1.95,-.1)),2.5],ex:[...utW(...UTGP(1.95,.15)),2.2]}),
 dir:{s:'Yoga studio, 1708 Utica Square',x:'The door is tucked back under the canopy, just past the white brick and the round sign.',at:'Front door, across from the bank',inn:'The front room. Past the desk: the yoga room, and the lockers next to it.',out:'Outside the front door, facing the bank drive-through.'},
 face:()=>[-1.38,-.05],spots:UTSPOTS,flat:()=>[padBox(utL,-64,308,-214,69),utW(-3,0),4,40],span:[UTX-60,UTX+UTN*HG+60,UTY-60,UTY+UTM_*HG+60],
 area:['Utica Square',(x,y)=>utNear(x,y)],stand:(x,y)=>{const f=utFoot(x,y);if(f!==undefined)return f!==null&&[f,utIn(x,y)&&'salt']},foot:utFoot,
 hollow:(x,y)=>x>2109&&x<2478&&y>-2422&&y<-2142,grove:()=>{const T=[];for(let i=0;i<UTT.length;i+=3)T.push([UTX+UTT[i],UTY+UTT[i+1],UTT[i+2]/82,i*2.4%6.283,i*.37%1]);return T},
 parked:()=>UTC.map(([a,b,s])=>{const w=utW(a,b);return{x:w[0],y:w[1],z:0,dx:s,dy:0}}),
 zone:()=>{const[a,b]=utL(eye.x,eye.y);return b>5.95?'Yoga room':a>6.3?'Lockers':'Front room'},step:saltStep,ride:()=>[saltG],
 afoot:{'Salt Yoga':()=>[...utW(-12.5,-3.2),0,...utW(0,1.0),.045]},});
