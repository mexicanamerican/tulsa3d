// ---------- getting around ----------
// Every takeoff, flight and landing follows one path that is worked out before it starts: over the roofs that are really there,
// and down along the most open way in, which downtown is usually the street. Nothing pushes the camera about on the way.
const tripDir=new V3();
const aim=v=>[Math.atan2(v.x,-v.z),Math.asin(clamp(v.y,-1,1))];
// where the camera sits for a view from the air, lifted clear if that spot is on somebody's roof
function orbitAt(c){const k=Math.cos(c.p),x=c.x+Math.sin(c.a)*k*c.d,y=c.y+Math.cos(c.a)*k*c.d,z=c.z+Math.sin(c.p)*c.d;let h=0;for(const[a,b]of[[0,0],[5,0],[-5,0],[0,5],[0,-5]])h=Math.max(h,heightAt(x+a,y+b));return[x,y,z,h>.5&&h>z-5?h+7-z:0]}
// a curve from A to B ([x,y,height]) leaving along `out` and arriving along `inn`, with the lowest smooth height that clears every roof under it
function curve(A,B,out,inn){const D=Math.hypot(B[0]-A[0],B[1]-A[1]),n=clamp(Math.round(D/5),24,150),c1=out||[lerp(A[0],B[0],1/3),lerp(A[1],B[1],1/3)],c2=inn||[lerp(A[0],B[0],2/3),lerp(A[1],B[1],2/3)];
  const X=[],Y=[],S=[0],raw=[],R=[];for(let i=0;i<=n;i++){const u=i/n,v=1-u,a=v*v*v,b=3*v*v*u,c=3*v*u*u,d=u*u*u;X.push(a*A[0]+b*c1[0]+c*c2[0]+d*B[0]);Y.push(a*A[1]+b*c1[1]+c*c2[1]+d*B[1]);if(i)S.push(S[i-1]+Math.hypot(X[i]-X[i-1],Y[i]-Y[i-1]))}
  const T=S[n]||1e-6;for(let i=0;i<=n;i++){const e=Math.min(S[i],T-S[i]),j=Math.min(n,i+1),k=Math.max(0,i-1),dx=X[j]-X[k],dy=Y[j]-Y[k],l=Math.hypot(dx,dy)||1,w=Math.min(7,1+e*.3);let h=0;for(const f of[-.5,0,.5])for(const s of[-1,0,1]){const g=(T/n)*f;h=Math.max(h,heightAt(X[i]+dx/l*g-dy/l*w*s,Y[i]+dy/l*g+dx/l*w*s))}raw.push(i&&i<n&&h>1?h:0);const f=S[i]/T;R.push(Math.max(h>1?h+Math.min(9,2+e*.4):0,Math.min(A[2],B[2])+Math.max(0,D-150)*.5*f*(1-f)))}
  R[0]=A[2];R[n]=B[2];let H;for(let go_=0;go_<4;go_++){
    // the tightest line over the roofs, then rounded off
    const q=[];for(let i=0;i<=n;i++){while(q.length>1){const a=q[q.length-2],b=q[q.length-1];if((R[b]-R[a])*(S[i]-S[a])<=(R[i]-R[a])*(S[b]-S[a]))q.pop();else break}q.push(i)}
    H=[];for(let k=1;k<q.length;k++)for(let i=q[k-1];i<q[k];i++)H.push(lerp(R[q[k-1]],R[q[k]],(S[i]-S[q[k-1]])/((S[q[k]]-S[q[k-1]])||1)));H.push(R[n]);
    for(let r=0,W_=Math.max(2,Math.round(n*.09));r<3;r++){const p=[0];for(let i=0;i<=n;i++)p.push(p[i]+H[i]);H=H.map((_,i)=>{const w=Math.min(W_,i,n-i);return(p[i+w+1]-p[i-w])/(2*w+1)})}
    let bad=false;for(let i=1;i<n;i++)if(raw[i]&&H[i]<raw[i]+3){R[i]+=raw[i]+4-H[i];bad=true}if(!bad)break}
  const L=[0];let steep=0,top=0;for(let i=1;i<=n;i++){const a=S[i]-S[i-1],b=H[i]-H[i-1];L.push(L[i-1]+Math.hypot(a,b));steep=Math.max(steep,Math.abs(b)/Math.max(a,.3));top=Math.max(top,H[i])}
  // how hard the tightest bend would push you sideways
  let push=0;const v0=1.9*L[n]/clamp(1.8+L[n]/290,1.8,5.4);for(let i=1;i<n;i++){const a=X[i]-X[i-1],b=Y[i]-Y[i-1],c=X[i+1]-X[i],d=Y[i+1]-Y[i],f=L[i]/L[n],v=v0*Math.pow(4*f*(1-f),.6);push=Math.max(push,Math.abs(Math.atan2(a*d-b*c,a*c+b*d))/(Math.hypot(a,b)+.5)*v*v)}
  let graze=0;for(let i=1;i<n;i++)if(raw[i]>H[i])graze++;
  return{X,Y,H,L,n,len:L[n],cost:graze*60+Math.max(0,push-120)*1.2+L[n]+3*Math.max(0,top-Math.max(A[2],B[2],Math.min(A[2],B[2])+Math.max(0,D-150)*.125))+70*Math.min(steep,12)}}
// running average that leaves both ends exactly where they are
const soft=(v,win,times=3)=>{const n=v.length-1;for(let r=0;r<times;r++){const p=[0];for(let i=0;i<=n;i++)p.push(p[i]+v[i]);v=v.map((_,i)=>{const w=Math.min(win,i,n-i);return(p[i+w+1]-p[i-w])/(2*w+1)})}return v};
// even steps along the curve, corners rounded in every direction
function rounded(r){const n=200,p=[];for(let i=0;i<=n;i++)p.push(along(r,i/n));const[X,Y,Z]=[0,1,2].map(k=>soft(p.map(q=>q[k]),12)),L=[0];let H=Z;
  // rounding can shave the edge of a roof: where it does, the whole stretch rises a little
  for(let k=0;k<3;k++){const w=H.map((h,i)=>{if(i<3||i>n-3)return 0;let r=0;for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])r=Math.max(r,heightAt(X[i]+a,Y[i]+b));return r>1?Math.max(0,r+2-h):0});if(!w.some(q=>q>0))break;const wide=w.map((_,i)=>Math.max(...w.slice(Math.max(0,i-16),i+17))*Math.min(1,i/5,(n-i)/5)),up=soft(wide,12);H=H.map((h,i)=>h+up[i]*1.15)}
  for(let i=1;i<=n;i++)L.push(L[i-1]+Math.hypot(X[i]-X[i-1],Y[i]-Y[i-1],H[i]-H[i-1]));return{X,Y,H,L,n,len:L[n]}}
function route(A,B){let best=curve(A,B);const D=Math.hypot(B[0]-A[0],B[1]-A[1]),all=[best];if(D<12)return rounded(best);let out=null,inn=null;
  for(const end of[1,0]){const E=end?B:A;if(E[2]>140)continue;let pick_=null;for(const l of[.3,.6,1])for(let i=0;i<16;i++){const a=i*Math.PI/8,r=clamp(D*l,25,330),c=[E[0]+Math.sin(a)*r,E[1]+Math.cos(a)*r],q=end?curve(A,B,out,c):curve(A,B,c,inn);all.push(q);if(q.cost<best.cost){best=q;pick_=c}}if(end)inn=pick_;else out=pick_}
  // the best one that really does clear everything once its corners are rounded
  all.sort((a,b)=>a.cost-b.cost);let first=null;for(const c of all.slice(0,12)){const r=rounded(c);first??=r;if(!r.X.some((x,i)=>i&&i<r.n&&[0,.5].some(f=>heightAt(lerp(x,r.X[i+1],f),lerp(r.Y[i],r.Y[i+1],f))>lerp(r.H[i],r.H[i+1],f))))return r}return first}
const along=(r,t)=>{const s=t*r.len;let a=0,b=r.n;while(b-a>1){const m=(a+b)>>1;r.L[m]<=s?a=m:b=m}const k=clamp((s-r.L[a])/((r.L[b]-r.L[a])||1),0,1);return[lerp(r.X[a],r.X[b],k),lerp(r.Y[a],r.Y[b],k),lerp(r.H[a],r.H[b],k)]};
// set off from wherever the camera is now
const trip=(sec=0)=>({p:[camera.position.x,-camera.position.z,camera.position.y],q:aim(camera.getWorldDirection(tripDir)),t:0,sec:Infinity,want:sec,rt:null,sh:0});
// where to look along the way: turn to the place, keep it in view, then settle into the view at the end. Worked out ahead, so passing close by never whips you around
function gaze(tr,a1,p1){const n=100,s=tr.see||tr.end,A=[],Q=[];let b=tr.q[0],c=tr.q[1],seen=false;for(let i=0;i<=n;i++){const q=along(tr.rt,ease(i/n)),dx=s[0]-q[0],dy=s[1]-q[1],d=Math.hypot(dx,dy);if(d>(tr.see?8:25)){b=near2(b,Math.atan2(dx,dy));c=clamp(Math.atan2(s[2]-q[2],d),-1,.45);seen=true}const w=seen?ease(i/n/.45):0;A.push(lerp(tr.q[0],b,w));Q.push(lerp(tr.q[1],c,w))}
  const e=near2(b,a1);for(let i=0;i<=n;i++){const w=ease((i/n-.6)/.4);A[i]=lerp(A[i],e,w);Q[i]=lerp(Q[i],p1,w)}
  tr.A=soft(A,11);tr.Q=soft(Q,11);tr.a1=e;tr.p1=p1}
// move PP and LL, which hold the pose at the far end, back along the way there
function travel(tr){const[a1,p1]=aim(LL),B=[PP.x,-PP.z,PP.y];if(!tr.rt){tr.rt=route(tr.p,B);tr.end=B;tr.sec=calm?.01:tr.want||clamp(1.8+tr.rt.len/290,1.8,5.4);gaze(tr,a1,p1)}
  const e=ease(tr.t),q=along(tr.rt,e),k=clamp(tr.t,0,1)*100,i=Math.min(99,k|0),f=k-i;for(let i=0;i<3;i++)q[i]+=(B[i]-tr.end[i])*e;
  const a=lerp(tr.A[i],tr.A[i+1],f)+(near2(tr.a1,a1)-tr.a1)*e,p=lerp(tr.Q[i],tr.Q[i+1],f)+(p1-tr.p1)*e;
  PP.set(q[0],q[2],-q[1]);LL.set(Math.sin(a)*Math.cos(p),Math.sin(p),-Math.cos(a)*Math.cos(p));return[a,p,e]}
// come down and stand at x,y, facing a. From another street this takes off first, in the same move
function landAt(x,y,z,a,p,cb,see){if(mode==='street'){if(eye.in)stepOut();mode='orbit'}setMode('street',[x,y,a]);eye.z=eg.z=z;eye.p=eg.p=p;blend.see=see;arrive=cb||null}
// draw everything once, very small, while the page loads: the rooms, and the close-up people, trees and cars. Then nothing has to be prepared at the moment you land
function warm(){philUp(scene);const t=new THREE.WebGLRenderTarget(16,16,{type:THREE.HalfFloatType,samples:TEST?0:4}),was=[];scene.traverse(o=>{was.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false});
  R.shadowMap.needsUpdate=true;R.setRenderTarget(t);R.render(scene,camera);for(const[o,v,f]of was){o.visible=v;o.frustumCulled=f}R.setRenderTarget(null);t.dispose();shadowAt=null}
