// ---------- the Pythian Building, 423 South Boulder ----------
// Three floors of a planned thirteen, 1930. Outline and heights from the map and the 2017 laser scan, everything else from photographs.
// Positions in here: u runs east along 5th Street, v north along Boulder Avenue, z up, in metres from the corner of the two streets.
// A hall comes in from each street. They meet at the foot of a stair, under a ceiling that is mostly one big lamp.
const PYA=22.7*DEG,PYU=[Math.cos(PYA),Math.sin(PYA)],PYV=[-PYU[1],PYU[0]],PY0=[-60.8,-142.6],pyW=(u,v)=>[PY0[0]+u*PYU[0]+v*PYV[0],PY0[1]+u*PYU[1]+v*PYV[1]],pyL=(x,y)=>{x-=PY0[0];y-=PY0[1];return[x*PYU[0]+y*PYU[1],x*PYV[0]+y*PYV[1]]};
const PYL=42.5,PYN=30.7,PYP=5.786,PYQ=5.74,PYX=21.25,PYY=21.09;       // how long each front is; a bay on 5th and on Boulder; the middle of the 5th Street hall and of the Boulder hall
const PYG=2.45,PYS=2.15,PYT=[18.64,24.2,26.7],PYR1=32.6,PYZ=3.0;       // half the width of each; the crossing: its south wall, the edge of the balcony, the north wall; its east wall; how high the balcony is
const PYI=[27.3,30.2,21.6];                                             // the stair: its foot, the landing, and the line where it turns
const PYE=-PYA;                                                         // facing north
const PYMASS=()=>{const b=(a0,a1,b0,b1)=>[[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(q=>pyW(...q))];return[{z:14.8,u:0,r:b(.34,PYL-.34,.34,PYN)},{z:20.2,u:14,r:b(18.6,36.2,24.6,PYN)},{z:18.4,u:14,r:b(32.2,35.8,14.6,19.4)}]};
const YHOLE=`{vec2 q=vW.xz-vec2(${PY0[0]},${-PY0[1]});float a=dot(q,vec2(${PYU[0]},${-PYU[1]})),b=dot(q,vec2(${PYV[0]},${-PYV[1]}));if(a>.2&&a<42.2&&b>.2&&b<30.5&&vW.y<9.&&(a>.5&&b>.5||b>.5&&abs(b-${PYY})<2.24&&vW.y<4.25||a>.5&&abs(a-${PYX})<1.66&&vW.y<4.3))discard;}`;
const pyt={inside:false,near:1e9};let pyG=null,pyI=null,pyTick=null;
// where feet can go: a level, null for a wall, undefined for outdoors. z: how high the feet or the finger are
function pyFoot(x,y,z=0){const[u,v]=pyL(x,y),a=Math.abs(v-PYY),b=Math.abs(u-PYX);if(u<-3||v<-3||u>PYL+.4||v>PYN+.4)return;
  if(u<.2)return a<2.2?0:undefined;if(v<.2)return b<1.2?0:undefined;                      // the sidewalk in front of the doors: the coarse height map puts a sliver of wall across it
  if(u<1.2)return Math.abs(a-1.02)<.66?0:null;if(v<1.7)return b<.80?0:null;               // the doors stand open
  if(u<19.6&&a<PYG-.32||v<19.2&&b<PYS-.32)return z>2.6?null:0;
  if(u<19.4||u>PYR1-.3||v<PYT[0]+.3||v>PYT[2]-.3)return null;
  if(z>2.6&&v>PYT[1])return v>PYT[1]+.28?PYZ:u>PYI[1]+.25?PYZ:null;
  const st=(f,o)=>Math.abs(f-z)<.55&&o?f:null;
  if(v<PYI[2]+.06&&u>PYI[0]-.05)return u<PYI[1]?st(1.5*clamp((u-PYI[0])/(PYI[1]-PYI[0]),0,1),v>PYT[0]+.32&&v<PYI[2]-.2):st(1.5,1);
  if(u>PYI[1]-.05)return st(1.5+1.5*clamp((v-PYI[2])/(PYT[1]-PYI[2]),0,1),u>PYI[1]+.25&&v<=PYT[1]);
  return 0}
const pyIn=(x,y)=>{const[u,v]=pyL(x,y);return u>.95&&v>1.4};
const PYSPOT=(u,v,z,tu,tv,p)=>{const w=pyW(u,v),l=pyW(tu,tv);return{x:w[0],y:w[1],z,a:Math.atan2(l[0]-w[0],l[1]-w[1]),p,in:'pyt'}};
const PYSPOTS={yhall:()=>PYSPOT(3.4,PYY,0,20,PYY,.08),yfloor:()=>PYSPOT(8.6,PYY,0,20,PYY,-.34),ybeam:()=>PYSPOT(5.2,PYY-.5,0,20,PYY,.42),ysky:()=>PYSPOT(20.6,20.3,0,27.4,23.4,.50),ystair:()=>PYSPOT(22.6,21.7,0,30,21.2,.10),ybalc:()=>PYSPOT(PYX,24.95,PYZ,PYX,6,-.20),y5th:()=>PYSPOT(PYX,16.4,0,PYX,2,.10)};
const pyZone=()=>{const[u,v]=pyL(eye.x,eye.y);return eye.z>2.6?'The balcony':eye.z>.1?'The stair':u<3?'Boulder Avenue doors':v<3.4?'5th Street doors':u<18.6?'Boulder hall':v<PYT[0]?'5th Street hall':'The crossing'};
function pytStep(){const p=camera.position,[u,v]=pyL(p.x,-p.z);pyt.near=Math.hypot(Math.max(0,-u,u-PYL),Math.max(0,-v,v-PYN),p.y*.6);pyt.inside=mode==='street'&&eye.in==='pyt';if(!ROOMS.pyt.ok)return;
  pyG.visible=!ROOMS.pyt.cold||pyt.near<400;pyI.visible=pyt.inside||pyt.near<30&&(u<.6&&Math.abs(v-PYY)<16||v<.6&&Math.abs(u-PYX)<13);pyTick(u,v)}

// ---------- what it hands the city ----------  see src/cards.js for what each line means
card('pyt',{
 rooms:{pyt:{needs:['kit'],r:300,far:430,up:()=>[...pySteps],what:()=>[pyG,pyI]}},
 door:()=>({n:'Pythian Building',k:'yhall',p:pyW(-2.6,PYY-1.02),a:PYE-Math.PI/2,far:pyW(-6.4,PYY-1.02),way:[pyW(-.9,PYY-1.02),pyW(1.9,PYY-1.02),pyW(4.4,PYY)],tag:[...pyW(-.6,PYY),3.9],ex:[...pyW(1.3,PYY),2.85]}),
 dir:{s:'Office building, 423 South Boulder Avenue',x:'The doors are on the Boulder Avenue side, under the steel canopy. There\u2019s another way out on 5th Street. The real one is an office building, so ask before you wander in.',at:'Under the canopy, Boulder Avenue',inn:'Look down. Then look up. The stair is straight ahead.',out:'Outside the doors, on Boulder Avenue.'},
 face:()=>[PYE+Math.PI/2,.12],spots:PYSPOTS,flat:()=>[padBox(pyL,0,42.5,0,30.7),pyW(4,-2.5),9,13],hole:YHOLE,
 stand:(x,y)=>{const f=pyFoot(x,y,eg.z);if(f!==undefined)return f!==null&&[f,pyIn(x,y)&&'pyt']},foot:pyFoot,zone:pyZone,
 step:pytStep,ride:()=>[pyI],closed:()=>pyt.inside&&[pyI],
 afoot:{'Pythian Building':()=>[...pyW(-17,27),0,...pyW(2,W/Hh<.8?17.5:14),W/Hh<.8?-.02:.13]},});
