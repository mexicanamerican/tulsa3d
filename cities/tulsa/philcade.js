// ---------- the Philcade, 501 South Boston, and the tunnel to the Philtower ----------
// The outline and the roofs come from the map and the 2017 laser scan; the bays, floors and openings from the architect's 1929 elevations and photographs.
// It shares the Philtower's frame: u runs east from Boston Avenue, v north. 5th Street lies between them, 25 metres across, and the two side doors face each other.
const PCD=20.55,PCX=-77.6,PCH=2.15,PCW=41.9/9,PCB=46.3/8;            // middle of the arcade and its 5th Street door; middle of the cross hall and its Boston door; half a hall; a bay on 5th and on Boston
const PCV=[-42.5,-75.45],PCS=4.7,PCE=[2.1,30.8],PCC=4.1;             // the arcade from its doors to the cross hall, and a shop front; the cross hall end to end, and one of its vaults
// underground: metres are counted from the Philcade's floor. The stairs under each building, the passage that joins them, and the arched part under the street
const UGF=-3.85,UGX=6.6,UGA=[-8.6,-49.55],UGT=.28,UGN=[28,23],UGS=17.2;
const pcLift=()=>PADS.phc.z,phLift=()=>PADS.phil.z+PHZ-PADS.phc.z;    // the Philtower's floor is this much higher
const PCMASS=()=>{const r=P=>P.map(q=>phW(...q)),b=(a0,a1,b0,b1)=>[r([[a0,b0],[a1,b0],[a1,b1],[a0,b1]])],W=14.72,E=27.8;return[
  {z:52,u:0,r:[r([[-.4,-40],[-.4,-86.3],[41.5,-86.3],[41.5,-40],[E,-40],[E,-67.6],[W,-67.6],[W,-40]])]},{z:48.4,u:0,r:b(W,E,-52.2,-44.5)},{z:11.05,u:0,r:b(W,E,-44.5,-40)},{z:11.05,u:0,r:b(W,E,-67.6,-52.2)},
  {z:54.2,u:50,r:b(1.2,13.2,-60,-46)},{z:54.2,u:50,r:b(29.4,40,-60,-46)},{z:55,u:50,r:b(8.2,33,-85,-69.2)},{z:61,u:55,r:b(14.2,27,-80,-70.4)},{z:60.4,u:55,r:b(25,37,-85.4,-80.6)}]};
const PCHOLE=`{vec2 q=vW.xz-vec2(${PH0[0]},${-PH0[1]});float a=dot(q,vec2(${PHU[0]},${-PHU[1]})),b=dot(q,vec2(${PHV[0]},${-PHV[1]}));if(a>-.46&&a<41.4&&b>-86.2&&b<-39.94&&vW.y<10.9&&(a>-.3&&b<-40.1||abs(a-${PCD})<1.55&&vW.y<4.75||abs(b+${-PCX})<1.55&&vW.y<4.75))discard;}`;   // both doorways, and whatever would cut through the lobby
const phc={inside:false,near:1e9};let pcG=null,pcI=null,pcU=null,pcTick=null;
// ---------- where feet can go ----------
// the way under the street: undefined when you are not on it, null for its walls. h: how high the feet or the finger are
function tunFoot(x,y,h=eg.z){const[u,v]=phL(x,y),g=land(x,y)-pcLift(),lo=UGF-g;
  for(const i of[0,1]){const n=UGN[i],e=UGS-(n-1)*UGT,top=i?0:phLift();if(u>e-.2&&u<18.62&&Math.abs(v-UGA[i])<1.4){if(Math.abs(v-UGA[i])>.72)return null;return u>=UGS?top-g:u<=e?lo:lerp(UGF,top,(u-e)/(UGS-e))-g}}
  if(u>5.2&&u<13.2&&v<-7.2&&v>-50.9&&(h<-1.4||v>-15||v<-40)){if(Math.abs(u-UGX)<.95&&v<UGA[0]+.75&&v>UGA[1]-.75)return lo;for(const c of UGA)if(Math.abs(v-c)<.72&&u>UGX)return lo;return null}
  return h<-1.4?null:undefined}
function phcFoot(x,y){const[u,v]=phL(x,y),a=Math.abs(u-PCD),b=Math.abs(v-PCX);
  if(v>-40.3&&v<-37.8&&a<1.35||u<-.1&&u>-2.6&&b<1.35)return 0;       // under the doorways: the coarse height map puts a sliver of wall across them
  if(u<-.7||u>41.8||v>-39.7||v<-86.6)return;
  if(v>-42.75)return a<1.32&&!(v<-41.9&&a>.98)?0:null;if(u<PCE[0]+.25&&b<3)return b<1.32&&!(u>1.5&&b>.98)?0:null;
  if(a<1.78&&v>PCV[1]-1||u>18.5&&u<19&&Math.abs(v-UGA[1])<.70)return 0;if(b<1.78&&u<30.3){if(u>25.6&&u<29&&v<-78.35)return null;return 0}return null}
// feet anywhere in the two buildings: the halls, or the way between them
const undFoot=(x,y,h)=>{const t=roomReady('phc')?tunFoot(x,y,h):undefined;return t!==undefined?t:phL(x,y)[1]>-27.5?philFoot(x,y):phcFoot(x,y)};
const pcIn=(x,y)=>{const[u,v]=phL(x,y);return v<-42.6&&u>PCE[0]+.1},phAt=(x,y)=>phL(x,y)[1]>-27.5?'phil':'phc';
const PCSPOT=(u,v,a,p,z=0)=>{const q=phW(u,v);return{x:q[0],y:q[1],z:z+pcLift()-land(q[0],q[1]),a:PHE+a,p,in:v>-27.5?'phil':'phc'}};     // a: 0 east, a quarter turn is south
const PCSPOTS={parc:()=>PCSPOT(PCD,-44.6,1.5708,.06),pgold:()=>PCSPOT(PCD,-58,1.5708,.55),pcross:()=>PCSPOT(PCD,-67.2,1.5708,.13),plook:()=>PCSPOT(24.4,-77.5,Math.PI,.52),plift:()=>PCSPOT(PCD,-73.2,1.5708,.03),pdown:()=>PCSPOT(PCD+1.2,-49.5,Math.PI,-.10),ptun:()=>PCSPOT(UGX,-38,-1.5708,.02,UGF),pmid:()=>PCSPOT(UGX,-29.6,-1.5708,.03,UGF)};
const pcZone=()=>{const[u,v]=phL(eye.x,eye.y),z=eye.z+land(eye.x,eye.y)-pcLift();return z<UGF+.5?v<-15&&v>-40?'Under 5th Street':'The tunnel':z<-.2?'Tunnel stairs':u<18.4&&v>-60?'Tunnel stairs':v>-45?'5th Street doors':v>-75.4?'The arcade':u<4.4?'Boston Avenue doors':'Elevator hall'};
function phcStep(){const p=camera.position,[u,v]=phL(p.x,-p.z),ok=ROOMS.phc.ok,here=mode==='street'?eye.in:0;phc.near=Math.hypot(Math.max(0,-.4-u,u-41.5),Math.max(0,v+40,-86.3-v),p.y*.6);phc.inside=here==='phc';if(!ok){if(here==='phil'&&!ROOMS.phc.soon)headFor('phc');return}
  const low=here==='phil'&&(u>12&&u<27&&v<-1.5||p.y+U.uLc.value-pcLift()<1.2);pcG.visible=!ROOMS.phc.cold||phc.near<400;pcI.visible=phc.inside||phc.near<30&&(v>-41&&Math.abs(u-PCD)<16||u<.5&&Math.abs(v-PCX)<16);pcU.visible=low||phc.inside&&(v>-56||u<18.5);pcTick()}
// the tunnel: a sign over each arch walks you down, under the street, and up into the other building
function tunnelSigns(){const L=(u,v,z)=>{const q=phW(u,v);return[...q,z+pcLift()-land(...q)]},e=i=>UGS-(UGN[i]-1)*UGT,T=[L(20.0,UGA[0],phLift()),L(17.3,UGA[0],phLift()),L(e(0)-.1,UGA[0],UGF),L(UGX,UGA[0],UGF),L(UGX,-20,UGF),L(UGX,-34,UGF),L(UGX,UGA[1],UGF),L(e(1)-.1,UGA[1],UGF),L(17.3,UGA[1],0),L(PCD,UGA[1],0)];
  for(const i of[0,1]){const b=document.createElement('button');b.className='lab sign';b.textContent=i?'Tunnel to the Philtower':'Tunnel to the Philcade';b.onclick=()=>{seq=null;user();hint('');follow(0,(i?[...T].reverse():T).map(p=>[...p]),()=>{eg.a=near2(eg.a,PHE+(i?-Math.PI/2+1.9:Math.PI/2));eg.p=.12;hint(i?'You came up in the Philtower. The lobby is around the corner.':'You came up in the Philcade. Look up.',7000)})};$('labs').append(b);const q=L(18.3,UGA[i],i?3.3:phLift()+3.05);labs.push({b,sg:'ex',v:i?'phc':'phil',x:q[0],y:q[1],z:q[2],w:0,when:()=>{const[u,v]=phL(eye.x,eye.y);return roomReady('phc')&&eye.z+land(eye.x,eye.y)-pcLift()>-.3&&Math.abs(v-UGA[i])<(i?26:9)&&u>17.5&&(i||v<-1)}})}}

// ---------- what it hands the city ----------  see src/cards.js for what each line means
card('phc',{
 rooms:{phc:{needs:['kit'],r:340,far:480,up:()=>[...pcSteps],what:()=>[pcG,pcI,pcU]}},
 door:()=>({n:'Philcade',k:'parc',p:phW(PCD,-37),a:PHE-Math.PI/2,far:phW(PCD,-34),way:[phW(PCD,-39.6),phW(PCD,-42.6),phW(PCD,-45.2)],tag:[...phW(PCD,-40.6),3.3],ex:[...phW(PCD,-43.1),2.95]}),
 dir:{s:'Office building and arcade, 501 South Boston Avenue',x:'The way in is the carved doorway in the middle of the 5th Street side, under the lantern. There\u2019s another one on Boston Avenue. The real building is closed to visitors right now, so go ahead and use ours.',at:'5th Street doors',inn:'The arcade. Look up. The elevators are at the far end, and the stairs on the right go down to the tunnel.',out:'Outside the front doors, on 5th Street.'},
 face:()=>[PHE+Math.PI/2,.12],spots:PCSPOTS,flat:()=>[padBox(phL,-.4,41.5,-86.3,-40),phW(20.55,-37),5,14],hole:PCHOLE,signs:tunnelSigns,
 stand:(x,y)=>{const f=phcFoot(x,y);if(f!==undefined)return f!==null&&[f,pcIn(x,y)&&'phc']},foot:undFoot,slopes:1,zone:pcZone,
 step:phcStep,ride:()=>[pcI,pcU],glow:.30,
 afoot:{'Philcade':()=>[...phW(PCD+(W/Hh<.8?1.5:4.5),W/Hh<.8?-22.5:-24.5),0,...phW(PCD,-40),W/Hh<.8?.24:.17]},});
