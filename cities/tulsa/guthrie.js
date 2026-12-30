// ---------- Guthrie Green: the stage, The Dock and the show ----------
// Footprints of the stage canopy and The Dock are OpenStreetMap's. The canopy really is metal with color-changing lights from sundown. The band and the crowd are invented.
const GU=[.9177,.3973],GV=[-.3973,.9177],GC=[-132.75,726.65],gp=(s,t)=>[GC[0]+GU[0]*s+GV[0]*t,GC[1]+GU[1]*s+GV[1]*t],gbox=(a,b,c,d)=>[gp(a,c),gp(b,c),gp(b,d),gp(a,d)];
const UG={uGB:{value:0}},green={near:0};let gBeams;
const GPAL=`uniform float uT,uN,uGB;vec3 gpal(float x){x=fract(x);vec3 a=vec3(1.,.12,.42),b=vec3(.30,.16,1.),c=vec3(.05,.62,1.),d=vec3(1.,.50,.10);return x<.25?mix(a,b,x*4.):x<.5?mix(b,c,x*4.-1.):x<.75?mix(c,d,x*4.-2.):mix(d,a,x*4.-3.);}`;
const greenWalkers=[];   // the band's crowd on the green: they stand and listen, after dark
function greenUp(){const S=(c,s=10)=>({s,c:rgb(c),sd:5}),metal=S(0xb4babd),dark=S(0x24272a),vine=S(0x3c5a2b),conc=S(0x9a958b);
  // stage: deck, back wall, tall canopy over the middle, a long low trellis with green rooms either side
  prism([gbox(-9.4,9.4,1,12.6)],0,1.1,S(0x4a4640));mark(gbox(-9.4,9.4,1,12.6),3);prism([gbox(-9.4,9.4,.6,1.1)],1.1,7.4,dark);
  prism([gbox(-10,10,-.4,13.6)],8.3,8.62,metal);prism([gbox(-10,10,13.3,13.62)],7.75,8.7,metal);prism([gbox(-10,10,-.4,-.1)],7.75,8.7,metal);
  for(const s of[-9.6,-3.2,3.2,9.6])for(const t of[.3,12.9])if(t<1||Math.abs(s)>9)prism([circ(...gp(s,t),.17,8)],0,8.4,metal);
  for(const e of[-1,1]){prism([gbox(...[e*10,e*32.1].sort((a,b)=>a-b),0,4.4)],4.1,4.32,metal);prism([gbox(...[e*23.3,e*32.1].sort((a,b)=>a-b),4.4,12.9)],4.1,4.32,metal);
    const r=gbox(...[e*11.5,e*22].sort((a,b)=>a-b),.6,3.7);prism([r],0,3.7,vine);mark(r,3.7);
    for(let i=0;i<4;i++)prism([circ(...gp(e*(10.6+i*7.1),4.1),.11,6)],0,4.1,metal);for(const s of[23.6,31.8])prism([circ(...gp(e*s,12.6),.11,6)],0,4.1,metal);
    // line arrays, stacks and wedges
    for(let i=0;i<6;i++)prism([rect(...gp(e*8.9,12.4+i*.06),1,.7,.4086)],7.3-i*.42,7.68-i*.42,dark);prism([gbox(...[e*7.2,e*8.6].sort((a,b)=>a-b),11.2,12.3)],1.1,2.5,dark);prism([gbox(...[e*1.2,e*2.1].sort((a,b)=>a-b),11.9,12.4)],1.1,1.45,dark)}
  // backline: drum riser and kit, two amps, microphone stands
  prism([gbox(-1.7,1.7,2.6,5.4)],1.1,1.5,dark);prism([circ(...gp(0,4.6),.34,12)],1.5,2.12,S(0x8c1f2c));for(const[s,t,z]of[[-.62,4.5,2.1],[.62,4.5,2.1],[.95,3.9,2]])prism([circ(...gp(s,t),.22,10)],z-.28,z,S(0x8c1f2c));for(const[s,t]of[[-1,4.9],[1,4.9]])prism([circ(...gp(s,t),.3,10)],2.55,2.575,S(0xc9a24a));
  for(const s of[-4.6,4.6])prism([gbox(s-.5,s+.5,3.4,3.9)],1.1,2.5,dark);for(const s of[-3.4,0,3.4])prism([circ(...gp(s,10.1),.025,5)],1.1,2.62,metal);
  // The Dock: a long flat roof with solar panels along the north side of the lawn
  {const p=[[-193.9,785.1],[-187.3,769.9],[-126.5,796.6],[-133.1,811.7]],q=offset(ccw(p),-1);prism([p],5.5,5.95,metal);prism([q],5.95,6.05,S(0x14233f));for(let i=0;i<=8;i++)for(const[a,b]of[[p[0],p[3]],[p[1],p[2]]]){const k=.02+i*.12;prism([circ(lerp(a[0],b[0],k),lerp(a[1],b[1],k),.2,8)],0,5.5,metal)}}
  // light on the ground: color in front of the stage, warm along the paths and under The Dock
  for(const[s,t,c,r,a]of[[-6,16,[1,.18,.45],13,.8],[6,16,[.25,.35,1],13,.8],[0,24,[.55,.25,1],19,.5],[-20,8,[.15,.6,1],10,.7],[20,8,[1,.4,.2],10,.7]])flood(...gp(s,t),c,r,a);
  for(let i=0;i<8;i++)flood(-187+i*8.2,776+i*3.6,[1,.74,.42],9,.8);
  for(const e of[-38,38])for(let t=6;t<76;t+=9){const q=gp(e,t);flood(...q,[1,.76,.45],7,.8);light(...q,1,[1,.76,.42],.8);prism([circ(...q,.09,6)],0,1,dark)}
  // strings of bulbs from the stage canopy out over the lawn
  for(let k=-3;k<=3;k++){const a=gp(k*3,13.6),b=gp(k*9,58);prism([circ(...b,.08,6)],0,6.6,metal);for(let i=1;i<18;i++){const t=i/18;light(lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(8.2,6.5,t)-Math.sin(t*3.1416)*1.9,[1,.74,.38],.4)}}
  // five players and the people who came to hear them, once it is dark
  const put=(s,t,z,back)=>{const p=gp(s,t),d=back?GV:[-GV[0],-GV[1]],j=(luck()-.5)*.6;greenWalkers.push(newWalker(...p,{h:Math.atan2(d[1],d[0])+j,z,nt:1,amp:back?.18:luck()*.3}))};
  for(const[s,t]of[[-3.4,9.7],[0,9.7],[3.4,9.7],[-5.6,7],[5.6,7]])put(s,t,1.1,1);
  for(let i=0;i<(touch?52:110);i++){const t=16.5+Math.pow(luck(),1.5)*34,s=(luck()-.5)*(20+t*.7);if(Math.abs(s+3)<2.2&&t>24)continue;put(s,t,0,0)}
}
// the wash on the canopy, the back wall and the deck, and beams through the air
function greenGlow(scene){const P=[],A=[],X=[],q=(a,b,c,d,ph,k,dp=.045)=>{const i=P.length/3;[a,b,c,d].forEach((p,n)=>{P.push(p[0],p[2],-p[1]);A.push(ph+(n===1||n===2?dp:0),k)});X.push(i,i+1,i+2,i,i+2,i+3)},f=(s0,s1,t0,t1,z,ph,k)=>q([...gp(s0,t0),z],[...gp(s1,t0),z],[...gp(s1,t1),z],[...gp(s0,t1),z],ph,k),w=(s0,s1,t,z0,z1,ph,k)=>q([...gp(s0,t),z0],[...gp(s1,t),z0],[...gp(s1,t),z1],[...gp(s0,t),z1],ph,k);
  for(let i=0;i<8;i++){const s=-10+i*2.5,h=i*.045;f(s,s+2.5,-.3,13.3,8.27,h,.85);w(s,s+2.5,13.66,7.78,8.68,h,1.05);if(i<7)w(-9.2+i*2.63,-9.2+(i+1)*2.63,1.14,1.1,7.4,h+.2,.42);f(-9.3+i*2.32,-9.3+(i+1)*2.32,1.2,12.5,1.13,h+.1,.24)}
  for(const e of[-1,1])for(let i=0;i<6;i++){const a=e*(10+i*3.68),b=e*(10+(i+1)*3.68);for(const h of[.3+i*.05]){f(Math.min(a,b),Math.max(a,b),.1,4.3,4.07,h,.55);w(Math.min(a,b),Math.max(a,b),4.44,4.1,4.32,h,.9)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('aG',new THREE.BufferAttribute(new Float32Array(A),2));g.setIndex(X);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{...U,...UG},vertexShader:GLAND+'attribute vec2 aG;varying vec2 vG;varying vec3 vW;void main(){vG=aG;vW=position;gl_Position=projectionMatrix*viewMatrix*onLand(vec4(position,1.));}',fragmentShader:GPAL+'varying vec2 vG;varying vec3 vW;void main(){float r=.82+.18*sin(vW.x*3.+vW.z*2.);gl_FragColor=vec4(gpal(uT*.022+vG.x)*vG.y*uN*r*(.84+.16*exp(-fract(uGB)*3.)),1.);}'}));m.frustumCulled=false;m.renderOrder=10;scene.add(m);
  const c=new THREE.CylinderGeometry(.08,1.5,15,16,1,true).translate(0,-7.5,0);gBeams=new THREE.InstancedMesh(c,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{...U,...UG},vertexShader:GLAND+'varying vec3 vN,vW;varying float vY,vI;void main(){vI=float(gl_InstanceID);vY=-position.y/15.;vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*onLand(w);}',fragmentShader:GPAL+'varying vec3 vN,vW;varying float vY,vI;void main(){vec3 V=normalize(cameraPosition-vW);float e=pow(abs(dot(normalize(vN),V)),2.2);gl_FragColor=vec4(gpal(uT*.022+vI*.13)*e*uN*(.34*exp(-vY*2.4)+.035)*(1.-smoothstep(.72,1.,vY))*(.75+.45*exp(-fract(uGB+mod(vI,2.)*.5)*3.)),1.);}'}),8);gBeams.frustumCulled=false;gBeams.renderOrder=24;scene.add(gBeams)}
const _gd=new V3(),_gu=new V3(0,-1,0),_gq=new THREE.Quaternion(),_gm=new THREE.Matrix4(),_go=new V3(),_gs=new V3(1,1,1);
function greenStep(){const c=gp(0,14),p=camera.position,d=Math.hypot(p.x-c[0],-p.z-c[1],p.y*.8);green.near=d;const night=U.uN.value;gBeams.visible=night>.05&&d<700;if(d<1100){const b=UG.uGB.value=tunes.beat('green'),t=U.uT.value;if(gBeams.visible)for(let i=0;i<8;i++){const s=-8.4+i*2.4,o=gp(s,12.9),q=gp(s+Math.sin(t*(.5+i%3*.13)+i)*7,16+7*Math.sin(t*.37+i*1.7)+(i%2?9:0));_go.set(o[0],8,-o[1]);_gd.set(q[0]-o[0],-7.6,-(q[1]-o[1])).normalize();_gq.setFromUnitVectors(_gu,_gd);_gm.compose(_go,_gq,_gs);gBeams.setMatrixAt(i,_gm)}gBeams.instanceMatrix.needsUpdate=true}
  const inn=mode==='street'&&eye.in;tunes.play('green',inn?0:night*Math.pow(clamp(1-(d-16)/210,0,1),2.2),18000-clamp(d-30,0,170)*88)}
// no trees on the stage, on the lawn in front of it or through the roof of The Dock
const onGreen=(x,y)=>{const s=(x-GC[0])*GU[0]+(y-GC[1])*GU[1],t=(x-GC[0])*GV[0]+(y-GC[1])*GV[1];return t>-3&&t<82&&Math.abs(s)<33};

// ---------- what it hands the city ----------  see src/cards.js for what each line means
card('green',{
 flat:()=>[padBox((x,y)=>[(x-GC[0])*GU[0]+(y-GC[1])*GU[1],(x-GC[0])*GV[0]+(y-GC[1])*GV[1]],-33,33,-1,15),gp(0,16),13,16],
 crown:greenUp,finish:(D,scene)=>greenGlow(scene),step:greenStep,standing:greenWalkers,lawn:onGreen,
 afoot:{'Guthrie Green':()=>[...gp(-3,33),0,...gp(0,8),.09]},});
