// ---------- Fassler Hall and its beer garden, 304 S Elgin ----------
// From photographs of 2020 to 2026: white stucco with sky-blue trim on Elgin, white painted brick on the south side, and a gravel beer garden in the notch the map leaves in the parking lot beside it.
// The lettering is plain, the umbrellas are plain, and the painted container is our own color blocks: theirs belong to them.
// Positions in here: on the south wall and in the garden, u runs along the wall toward Elgin and v out from it. On the front, u runs north from the garden's corner. In metres, z up.
const FH='251643290',FHU=[.9191,.3939],FHN=[.3939,-.9191],fhP=(u,v)=>[356+u*FHU[0]+v*FHN[0],236.4+u*FHU[1]+v*FHN[1]],fhE=(u,v)=>[375.6-u*FHN[0]+v*FHU[0],244.8-u*FHN[1]+v*FHU[1]],FHL=(x,y)=>[(x-356)*FHU[0]+(y-236.4)*FHU[1],(x-356)*FHN[0]+(y-236.4)*FHN[1]];
const FHT=.51,FHW=21.3,FHD=15.9;                                    // the terrace's height, and the garden's width and depth
const FHTAB=[];for(let i=0;i<3;i++)for(let j=0;j<6;j++)if(i||j!==5)FHTAB.push([11.4+i*3.3,3.7+j*2.05,j%3===1]);   // long tables: middle, and whether that row is painted blue
const FHHI=[[4.7,3.4],[5.6,7.2],[4.7,11.2]],FHUM=[[11.4,5.75,0],[18,7.8,1],[14.7,9.85,0],[18,11.9,0],[11.4,11.9,1]];   // tall tables, umbrellas
function fasslerUp(){const S=c=>({s:10,c:rgb(c),sd:5}),wide=(a,b)=>b-a<.054?[(a+b)/2-.027,(a+b)/2+.027]:[a,b],box=(P,u0,u1,v0,v1,z0,z1,c)=>{[u0,u1]=wide(u0,u1);[v0,v1]=wide(v0,v1);prism([[P(u0,v0),P(u1,v0),P(u1,v1),P(u0,v1)]],z0,z1,typeof c==='number'?S(c):c)},pole=(p,r,z0,z1,c,n=4)=>prism([circ(...p,r,n)],z0,z1,S(c)),glow=(c,H)=>({s:11,c:rgb(c),H,sd:5});
  const stucco=0xffffff,teal=0x57a9bb,black=0x1b1d1f,wood=0x9a6b3e;
  // a side under five centimetres wide is never drawn (src/city.js), so nothing in here is thinner than that
  // ---- on the walls: these stand level with the building, not with the ground
  LIFT=heroTop[FH]?.[0].L??null;who=heroTop[FH]?.[0].who||0;
  // Elgin side: posts and a beam stand out, so what is between them sits back
  for(const[a,b]of[[0,1.0],[3.5,4.4],[7.9,9.0],[13.1,17.4]])box(fhE,a,b,-.1,.32,0,3.75,stucco);box(fhE,0,17.4,-.1,.32,3.4,4.35,stucco);box(fhE,-.05,17.45,-.1,.46,4.35,4.68,teal);
  for(const a of[.1,3.6,8.1,13.2,16.7])box(fhE,a,a+.62,-.25,.30,4.68,5.85,stucco);
  // window by the garden, the roll-up door, and old boards around the blue doors
  box(fhE,1,3.5,-.1,.32,0,.75,stucco);box(fhE,1.0,3.5,0,.10,.75,3.4,teal);box(fhE,1.14,3.36,0,.12,.92,3.2,glow(0xd8c4a4,.5));box(fhE,2.2,2.3,0,.16,.92,3.2,teal);box(fhE,1.14,3.36,0,.16,2.45,2.55,teal);
  box(fhE,4.4,7.9,0,.06,0,3.4,teal);box(fhE,4.6,7.7,0,.09,.05,3.25,0xd9dcdb);for(let i=0;i<4;i++)for(let j=0;j<6;j++)box(fhE,4.66+i*.765,4.66+i*.765+.70,0,.12,.11+j*.525,.11+j*.525+.46,j===3?glow(0xd8c4a4,.5):0x2b5d8c+(i+j)%2*0x0a1210);
  for(let j=0,z=0;j<13;j++,z+=.262)box(fhE,9,13.1,0,.05+(j*7%3)*.012,z,z+.25,[0x7a5338,0x8a6143,0x6d4a33,0x957357,0x80583c][j*3%5]);
  box(fhE,9.25,11.2,0,.12,0,2.42,0x3a261b);for(const a of[9.36,10.26]){box(fhE,a,a+.85,0,.17,.03,2.3,0x5fb3c6);for(const k of[0,.40]){box(fhE,a+.09+k,a+.36+k,0,.185,1.12,2.14,glow(0xf2cf97,.5));box(fhE,a+.09+k,a+.36+k,0,.19,.2,.9,0x4f9fb2)}}
  box(fhE,11.7,12.75,0,.14,1.75,2.95,0x2a1d17);                                                      // the iron shield, without their lion on it
  // south side: two shop windows, the way out to the garden, and shelves to lean on
  for(const[a,b,z0]of[[2.4,4.5,1.95],[7.0,9.6,1.75]]){box(fhP,a-.1,b+.1,0,.05,z0-.1,3.42,0xd8d4ca);box(fhP,a,b,0,.08,z0,3.32,glow(0xc9b79c,.42));const n=Math.round((b-a)/.52);for(let i=0;i<=n;i++){const u=lerp(a,b,i/n);box(fhP,u-.025,u+.025,0,.11,z0,3.32,black)}for(let k=0;k<4;k++){const z=lerp(z0,3.32,k/3);box(fhP,a,b,0,.11,z-.025,z+.025,black)}}
  box(fhP,14.0,15.7,0,.06,0,2.45,0xcac5ba);box(fhP,14.12,15.58,0,.08,0,2.34,glow(0xb9a78c,.30));prism([[fhP(14.1,.06),fhP(14.16,.06),fhP(13.5,1.05),fhP(13.44,1.05)]],.02,2.3,S(0x4c342a));
  for(const[a,b,z]of[[4.9,9.9,1.55],[16.5,20.8,1.08]]){box(fhP,a,b,.1,.62,z,z+.07,0xb4652f);for(const k of[a+.2,b-.25])box(fhP,k,k+.06,.5,.56,a<9?FHT:0,z,black)}
  box(fhP,12.35,12.55,0,.16,0,4.9,0xc9c8c2);box(fhP,12.2,12.7,0,.32,4.35,4.8,0xc9c8c2);
  for(const a of[1.4,5.8,11.3,16.0,19.8]){box(fhP,a,a+.05,0,.55,4.82,4.87,black);prism([circ(...fhP(a+.02,.55),.17,8)],4.66,4.84,S(0x33413b));flood(...fhP(a,1.1),[1,.74,.42],3.6,.13)}
  LIFT=null;who=0;
  // ---- the garden: gravel, and a terrace three steps up
  box(fhP,.05,FHW,.05,FHD,0,.05,0xb9b3a7);box(fhP,.05,8,.05,FHD,.05,FHT,0xb0aa9d);box(fhP,7.7,8.02,.05,FHD,.05,FHT+.012,0x77716a);box(fhP,8.02,8.38,.05,FHD,.05,.355,0x827c74);box(fhP,8.38,8.74,.05,FHD,.05,.2,0x77716a);
  // the painted shipping container that serves as a bar
  {const C=[0x57a9bb,0xe8b23c,0xd9563f,0xf1ead9,0x7a4e96,0x2f7f74,0xe98a55,0x33517f],u0=.35,u1=2.78,v0=1.1,n=48,l=12.1/n;box(fhP,u0,u1,v0,v0+12.1,FHT+.1,FHT+2.65,0x2f3f4c);
    for(let i=0;i<n;i++){const v=v0+i*l;if(v>8&&v<11.6)continue;const k=i*5/n|0,d=i%2?.05:.09;for(let j=0;j<3;j++)box(fhP,u1-.02,u1+d,v,v+l,FHT+.2+j*.8,FHT+1+j*.8,C[(k*3+j*2+(i%7>3?1:0))%8])}
    box(fhP,u1-.02,u1+.03,8,11.7,FHT+1.1,FHT+2.35,glow(0xf3bd74,.75));box(fhP,u1,u1+.5,7.95,11.75,FHT+1.02,FHT+1.1,0xb4652f);quad([...fhP(u1+1.3,7.9),FHT+2.45],[...fhP(u1+1.3,11.8),FHT+2.45],[...fhP(u1+.05,11.8),FHT+2.62],[...fhP(u1+.05,7.9),FHT+2.62],S(0x2b5d8c));quad([...fhP(u1+.05,7.9),FHT+2.6],[...fhP(u1+.05,11.8),FHT+2.6],[...fhP(u1+1.3,11.8),FHT+2.43],[...fhP(u1+1.3,7.9),FHT+2.43],S(0x2b5d8c));
    mark([fhP(u0,v0),fhP(u1,v0),fhP(u1,v0+12.1),fhP(u0,v0+12.1)],FHT+2.65)}
  // boards on the back and the far side, iron rails on Elgin with a gap to walk in through
  for(let i=0;i<47;i++)box(fhP,2.9+i*.391,2.9+i*.391+.375,FHD-.12,FHD-.07-(i%2)*.02,.05,1.95+(i%3)*.012,[0x8a6547,0x7d5a3f,0x94704f][i%3]);for(let i=0;i<8;i++)box(fhP,2.9+i*2.6,3.0+i*2.6,FHD-.07,FHD+.03,0,2.0,0x5d4230);
  for(const[a,b]of[[.2,2.7],[4.5,FHD-.1]]){for(const z of[.18,1.02])box(fhP,FHW-.10,FHW-.05,a,b,z,z+.05,black);for(let v=a;v<=b;v+=.21)box(fhP,FHW-.085,FHW-.065,v,v+.02,.1,1.12,black);for(const v of[a,b])box(fhP,FHW-.12,FHW-.03,v-.045,v+.045,0,1.25,black)}
  // long tables with a bench on each side, green legs
  for(const[u,v,blue]of FHTAB){const t=blue?0x27358c:0xc08a4e;box(fhP,u-1.15,u+1.15,v-.27,v+.27,.74,.78,t);for(const s of[-1,1]){box(fhP,u-1.15,u+1.15,v+s*.62-.13,v+s*.62+.13,.44,.475,t);for(const e of[-.85,.85]){for(const w of[-.1,.1])box(fhP,u+e-.016,u+e+.016,v+s*.62+w-.016,v+s*.62+w+.016,.05,.44,0x1f7a46);box(fhP,u+e-.018,u+e+.018,v+s*.2-.018,v+s*.2+.018,.05,.74,0x1f7a46)}}}
  for(const[u,v]of FHHI){box(fhP,u-.45,u+.45,v-.45,v+.45,FHT+1.0,FHT+1.05,0x34373a);box(fhP,u-.04,u+.04,v-.04,v+.04,FHT,FHT+1,black);box(fhP,u-.3,u+.3,v-.3,v+.3,FHT,FHT+.04,black);for(const[a,b]of[[.75,0],[-.75,0],[0,.75],[0,-.75]]){pole(fhP(u+a,v+b),.17,FHT+.70,FHT+.75,0x2a2c2e,8);for(const[c,d]of[[.11,.11],[-.11,.11],[.11,-.11],[-.11,-.11]])box(fhP,u+a+c-.012,u+a+c+.012,v+b+d-.012,v+b+d+.012,FHT,FHT+.7,black)}}
  // umbrellas
  for(const[u,v,red]of FHUM){const c=fhP(u,v),a=Math.atan2(FHU[1],FHU[0])+Math.PI/8,R=(r,z)=>circ(...c,r,8,r,a),o=S(red?0xa8322d:0x2f74b8),d=S(red?0x6d211e:0x1d4a78);pole(c,.042,.05,2.95,0xb98d5c);loft(R(1.75),2.28,R(.05),2.98,o,false);loft(R(1.75),2.08,R(1.75),2.28,o,false);const q=R(1.73);for(let i=0;i<8;i++){const p=q[i],w=q[(i+1)%8];quad([...w,2.27],[...p,2.27],[...c,2.95],[...c,2.95],d)}}
  // strings of bulbs from the roof out to tall poles
  for(const[u0,u1]of[[1.2,3.4],[6.2,7.6],[11.2,11.8],[16.2,16],[20.6,20.9]]){const n=13,A=fhP(u0,.1),B=fhP(u1,FHD-.25),at=t=>[lerp(A[0],B[0],t),lerp(A[1],B[1],t),lerp(5.0,4.3,t)-Math.sin(t*Math.PI)*.95];pole(B,.045,0,4.35,0x3a3d40);for(let i=0;i<n;i++){const a=at(i/n),b=at((i+1)/n),w=.018;for(const s of[0,1]){const[p,q]=s?[b,a]:[a,b];quad([p[0],p[1],p[2]-w],[q[0],q[1],q[2]-w],[q[0],q[1],q[2]+w],[p[0],p[1],p[2]+w],S(0x202224))}if(i){pole(a,.045,a[2]-.17,a[2]-.02,0xd8d2c2);light(a[0],a[1],a[2]-.12,[1,.74,.38],.34,0,(i*.37+u0)%1)}}}
  for(const[u,v,r]of[[4.5,5,8],[5,12,8],[13,5,9],[17,11,9],[12,12,8]])flood(...fhP(u,v),[1,.72,.38],r,.16);flood(...fhE(10.5,1.6),[1,.7,.42],5,.22);
  // the evening crowd, after dark
  for(const[i,[u,v,a,b,z]]of[[3.7,8.7,2.8,8.7,FHT],[3.8,10.6,2.8,10.4,FHT],[5.5,3.1,4.7,3.4,FHT],[4.3,2.6,4.7,3.4,FHT],[6.4,6.8,5.6,7.2,FHT],[5.3,8.0,5.6,7.2,FHT],[5.5,11.5,4.7,11.2,FHT],[9.4,5.6,10.4,5.6,.05],[9.5,9.2,10.2,8.6,.05],[13.1,2.4,14.4,2.4,.05],[14.3,2.2,13.1,2.5,.05],[20.0,9.3,19.2,8.4,.05]].entries()){const p=fhP(u,v),q=fhP(a,b);fhCrowd.push({x:p[0],y:p[1],tx:p[0],ty:p[1],h:Math.atan2(q[1]-p[1],q[0]-p[0]),v:1.2,amp:0,rest:5,id:41+i*67,z,nt:1})}}
const fhCrowd=[];
// where feet can be: up the steps, between the tables, in from Elgin or out of the side door's way
function fhStand(x,y){const[u,v]=FHL(x,y);if(u<-.1||u>FHW+.15||v<.0||v>FHD+.1)return;if(v>FHD-.35||u<.3||v<.35)return null;if(u>FHW-.3)return v>2.85&&v<4.35?.05:null;if(u<3.1&&v>.8&&v<13.5||u<3.4&&v>7.8&&v<11.9)return null;
  for(const[a,b]of FHTAB)if(Math.abs(u-a)<1.3&&Math.abs(v-b)<.85)return null;for(const[a,b]of FHHI)if(Math.hypot(u-a,v-b)<1.0)return null;return u<8.02?FHT:u<8.38?.355:u<8.74?.2:.05}
card('fassler',{crown:fasslerUp,standing:fhCrowd,stand:(x,y)=>{const f=fhStand(x,y);if(f!==undefined)return f!==null&&[f,false]},
 afoot:{'Fassler Hall':()=>[...fhP(20.5,3.6),.05,...fhP(6,3.4),.04]}});
