// ---------- Cain's Ballroom: the front on Main Street, and a show inside ----------
// room layout from the National Register nomination: 79 by 90 foot ballroom, stage centred on the east wall, foyer and door on the west
const CU=[.9175,.3977],CV=[-.3977,.9175],CO0=[-389.1,917.5],cw=(u,v)=>[CO0[0]+u*CU[0]+v*CV[0],CO0[1]+u*CU[1]+v*CV[1]],cl=(x,y)=>{x-=CO0[0];y-=CO0[1];return[x*CU[0]+y*CU[1],x*CV[0]+y*CV[1]]};
const CE=Math.atan2(CU[0],CU[1]),HZ=.15,SZ=1.3,BZ=3.15,H0=6.5,H1=34,V0=8.2,V1=32.2,VM=20.2,SU=28.9;      // eye bearing to the stage; hall floor, stage, balcony levels; hall and stage edges
const cRoof=v=>8.55-Math.abs(v-VM)*.158;
const cains={inside:false,near:0};
// where feet can be inside: a level, null for a wall, undefined for outdoors
function cainsFoot(x,y,z){const[u,v]=cl(x,y);if(u<0||u>42||v<.4||v>40.6)return;if(u<.75)return v>18.8&&v<21.6?HZ:null;
  if(u<H0)return z<2?(v>15.6&&v<24.6?HZ:null):z>2&&v>V0+.3&&v<21&&u>H0-.1?BZ:null;
  if(u<H0+.5&&z<2)return v>17.8&&v<22.6?HZ:null;if(u>H1-.2+3||v<V0+.35||v>V1-.35)return null;
  if(v<10&&u>10.2&&u<16.4){const s=lerp(BZ,HZ,(u-10.2)/6.2);return Math.abs(s-z)<.75?s+.02:null}                // stair up the south wall
  if(z>2&&u<10.3)return v<20.9?BZ:null;if(z>1.9)return null;if(u<10.3&&v<10&&z<2)return null;
  if(u<13.4&&v>29)return null;if(u<10.9&&v>22.7&&v<27.7)return null;                                                  // bar, sound booth
  if(u>SU-.25){if(v>9.2&&v<11&&u<31.6)return lerp(HZ,SZ,clamp((v-9.3)/1.6,0,1));if(v>=11&&v<29.4)return u<35.6&&(z>.7||u<SU)?SZ:null;return u<H1-.4?HZ:null}
  return HZ}
const CSPOT=(u,v,z,a,p)=>{const q=cw(u,v);return{x:q[0],y:q[1],z,a,p,in:'cains'}};
const CSPOTS={foyer:()=>CSPOT(2.2,20.2,HZ,CE,.06),floor:()=>CSPOT(15.5,19.2,HZ,CE,.13),front:()=>CSPOT(27.4,21.6,HZ,CE-.10,.22),stage:()=>CSPOT(31.2,14.2,SZ,CE+Math.PI-.30,-.02),balcony:()=>CSPOT(9.2,14.6,BZ,CE-.16,-.07)};
// ---------- outside ----------
function cainsFront(scene,S){const W_=0xe9e6dc,GR=0x17392a,ang=Math.atan2(CV[1],CV[0]),F_=(v0,v1,z0,z1,o,c,h=.2)=>{const p=cw(-o+h/2,(v0+v1)/2);prism([rect(p[0],p[1],v1-v0,h,ang)],z0,z1,S(10,c))};
  // pitched roof behind the parapet
  {const a=cw(.6,0),b=cw(38.9,0),c=cw(38.9,VM),d=cw(.6,VM),e=cw(43.6,VM),f=cw(43.6,40.6),g=cw(.6,40.6),k=cw(43.6,13.6),o={...S(10,0x6d6a66)};quad([...a,5.45],[...b,5.45],[...c,8.7],[...d,8.7],o);quad([...cw(38.9,13.6),7.65],[...k,7.65],[...e,8.7],[...c,8.7],o);quad([...d,8.7],[...e,8.7],[...f,5.45],[...g,5.45],o);quad([...k,5],[...f,5],[...e,8.7],[...e,8.7],S(10,W_));quad([...k,5],[...e,8.7],[...k,7.65],[...k,5],S(10,W_));quad([...cw(38.9,0),5],[...cw(38.9,13.6),5],[...cw(38.9,13.6),7.65],[...cw(38.9,0),5.45],S(10,W_))}
  // castle parapet, painted white, with a green cap
  F_(0,40.7,5.3,7.2,.02,W_,.62);F_(0,40.7,7.2,7.36,.08,GR,.74);for(const[v,w,h]of[[1.3,1.7,9.3],[4.3,1.7,9.3],[36.4,1.7,9.3],[39.4,1.7,9.3]]){F_(v-w/2,v+w/2,7.2,h,.10,W_,.8);F_(v-w/2-.08,v+w/2+.08,h,h+.18,.16,GR,.92)}
  for(const[v,h]of[[14.6,8.0],[17.4,8.45],[20.35,9.0],[23.3,8.45],[26.1,8.0]]){F_(v-.75,v+.75,7.2,h,.06,W_,.7);F_(v-.8,v+.8,h,h+.14,.1,GR,.78)}
  for(const z of[4.95,4.45,1.05])F_(0,40.7,z,z+.13,.07,GR,.1);for(const v of[6.9,33.8])for(let i=0;i<5;i++)F_(v-1.1,v+1.1,5.75+i*.22,5.85+i*.22,.10,GR,.12);
  // boarded and shaded windows, the double doors, glass block and awning
  for(const[v,w,c]of[[37.4,1.5,GR],[33.2,3,0x23282b],[27.6,2.8,0x23282b],[24.6,1.3,GR],[14.2,3.4,0x9fb7b4],[10,2.8,GR]]){F_(v-w/2-.14,v+w/2+.14,1.35,4.0,.05,GR,.1);F_(v-w/2,v+w/2,1.5,3.85,.09,c,.1);if(c===0x23282b)F_(v-.05,v+.05,1.5,3.85,.12,GR,.1)}
  F_(30.0,31.3,.05,2.5,.09,GR,.1);F_(4.2,5.4,.4,2.7,.09,0x5a3220,.1);F_(18.2,22.2,0,3.3,.05,0x9fb7b4,.1);for(let i=0;i<9;i++)F_(18.2,22.2,.35+i*.35,.38+i*.35,.08,0x6f8886,.08);F_(18.75,21.65,0,2.72,.10,0x2a1810,.1);for(const v of[19.5,20.9])for(const z of[.35,1.5])F_(v-.52,v+.52,z,z+.95,.14,0x5b3420,.08);for(const v of[20.05,20.35])F_(v-.03,v+.03,1.0,1.5,.2,0xb08a3a,.08);
  {const a=cw(-.05,17.7),b=cw(-.05,22.7),c=cw(-1.9,22.7),d=cw(-1.9,17.7),o=S(10,0x1d4a34);quad([...d,2.95],[...c,2.95],[...b,3.75],[...a,3.75],o);quad([...a,3.70],[...b,3.70],[...c,2.90],[...d,2.90],o);quad([...d,2.65],[...c,2.65],[...c,2.95],[...d,2.95],S(10,0xe9e6dc))}
  // neon: the big roof sign on its steel frame, BALLROOM DANCING on the parapet
  const face=Math.atan2(-CU[0],CU[1]),N_=(t,u,v,z,w,h,c,k)=>{const p=cw(u,v);sign(scene,t,p[0],p[1],z,w,h,face,c,k)};N_("CAIN'S",.9,VM,12.5,15,4.8,[1,.16,.10],2.8);N_('BALLROOM',-.42,VM+7.4,6.35,8.6,1.35,[1,.95,.85],2.0);N_('DANCING',-.42,VM-7.4,6.35,7.6,1.35,[1,.95,.85],2.0);for(let i=0;i<5;i++){const p=cw(1.3,VM-6.6+i*3.3);prism([rect(p[0],p[1],.16,.16,ang)],7,14.8,S(10,0x3c3f40));const q=cw(3.6,VM-6.6+i*3.3);loft(rect(q[0],q[1],.14,.14,ang),7.4,rect(p[0],p[1],.14,.14,ang),14.2,S(10,0x3c3f40),false)}for(const z of[10,12.4,14.7]){const p=cw(1.35,VM);prism([rect(p[0],p[1],14.4,.12,ang)],z,z+.12,S(10,0x3c3f40))}
  for(const[v,c,r]of[[VM,[1,.32,.22],26],[VM-9,[1,.45,.3],20],[VM+9,[1,.45,.3],20]]){const p=cw(-5,v);flood(p[0],p[1],c,r,.42)}{const p=cw(-1.1,VM);light(p[0],p[1],3.2,[1,.78,.45],1.6)}}
// ---------- inside ----------  built by rooms/cains.js
let cainG;
function cainsStep(dt){const inn=mode==='street'&&eye.in==='cains',p=camera.position,door=cw(0,VM),d=Math.hypot(p.x-door[0],-p.z-door[1]);cains.inside=inn;if(cainG)cainG.visible=inn;if(!inn){tunes.play('cains',mode==='street'&&!eye.in?.55*Math.pow(clamp(1-d/85,0,1),1.6):0,500+900*clamp(1-d/30,0,1));return}
  if(cainG)cainsShow(p)}

// ---------- what it hands the city ----------  see src/cards.js for what each line means
card('cains',{
 rooms:{cains:{crowd:'dancers',up:()=>[()=>cainsInside(scene)],what:()=>[cainG]},
  dancers:{file:'fans',needs:['folk','cains'],up:()=>[...fanSteps(),cainsCrowd,cainsBand],what:()=>[dancersG]}},
 door:()=>({n:"Cain's Ballroom",k:'foyer',p:cw(-3.2,20.2),a:CE+Math.PI,far:cw(-12.5,20.2),way:[cw(-1,20.2),cw(2.6,20.2),cw(5.2,20.2)],tag:[...cw(-1,20.2),3.35],ex:[...cw(.5,20.2),2.5]}),
 dir:{s:'Music hall, 423 North Main Street',x:'The front doors are in the middle of the Main Street side, under the green awning and the neon sign.',at:'Front doors, Main Street',inn:'Foyer. The dance floor is straight ahead, with the stage at the far end.',out:'Outside the front doors, on Main Street.'},
 spots:CSPOTS,flat:()=>[padBox(cl,-1,44,0,41),cw(-3,VM),14,20],
 stand:(x,y)=>{const z=cainsFoot(x,y,eg.z),q=cl(x,y);if(z===undefined)return q[0]<0&&q[0]>-6&&q[1]>-2&&q[1]<43?[0,false]:undefined;return z!==null&&(eye.in||q[0]<=1.6)&&[z,'cains']},foot:cainsFoot,
 zone:()=>{const u=cl(eye.x,eye.y)[0];return u<H0?'Foyer':eye.z>2?'Balcony':u>SU-.3&&eye.z>1?'Stage':'Dance floor'},
 step:cainsStep,closed:()=>cains.inside&&[cainG],still:()=>cains.inside,bright:1.5,ring:.7,});
