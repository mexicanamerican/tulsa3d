// ---------- draw only what is in view ----------
// The city is built as a few very large pieces. tile() cuts a finished one along the squares of a map, and three.js then passes over every square the camera, or the sun, can't see.
// All the squares of a piece share its corners, so nothing is stored twice.
//   size: a square downtown, in metres. They get bigger out where little is built.  far: for small things, how far off they are still worth drawing
//   layer: for flat pieces painted one over another: which coat a corner belongs to
const shadeOnly=f=>f===sun.shadow.getFrustum();   // for shapes that are only there to cast a shadow
function tile(o,size,far=1e9,layer=null){const G=new THREE.Group(),g=o.geometry,inst=o.isInstancedMesh,P=g.attributes.position.array,B=new Map(),at=[],M=inst&&o.instanceMatrix.array,X=inst?null:g.index.array;
  const put=(i,x,z,c=0)=>{const m=Math.max(Math.abs(x),Math.abs(z)),l=m<1600?0:m<6400?1:2,s=[size,1600,6500][l],k=((c*3+l)*1000+Math.floor(x/s)+500)*1000+Math.floor(z/s)+500;let b=B.get(k);if(!b)B.set(k,b={c,i:[]});b.i.push(i)};
  if(inst)for(let i=0;i<o.count;i++)put(i,M[i*16+12],M[i*16+14]);else for(let i=0;i<X.length;i+=3){const a=X[i]*3,b=X[i+1]*3,c=X[i+2]*3;put(i,(P[a]+P[b]+P[c])/3,(P[a+2]+P[b+2]+P[c+2])/3,layer?layer(X[i]):0)}
  const J=inst?null:new THREE.BufferAttribute(new Uint32Array(X.length),1),own=Object.keys(g.attributes).filter(k=>g.attributes[k].isInstancedBufferAttribute),lone=()=>{const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(J||g.index);return q};let n=0,reach=0;
  if(inst){g.computeBoundingSphere();reach=g.boundingSphere.center.length()+g.boundingSphere.radius}
  for(const b of B.values()){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],see=(x,y,z,r)=>{const v=[x,y,z];for(let a=0;a<3;a++){if(v[a]-r<lo[a])lo[a]=v[a]-r;if(v[a]+r>hi[a])hi[a]=v[a]+r}};let t;
    if(inst){const q=own.length?lone():g;t=new THREE.InstancedMesh(q,o.material,b.i.length);for(const k of own){const w=g.attributes[k],s=w.itemSize,v=new Float32Array(b.i.length*s);b.i.forEach((i,j)=>{for(let e=0;e<s;e++)v[j*s+e]=w.array[i*s+e]});q.setAttribute(k,new THREE.InstancedBufferAttribute(v,s))}
      b.i.forEach((i,j)=>{const m=M.subarray(i*16,i*16+16);t.instanceMatrix.array.set(m,j*16);at[i]=[t,j];see(m[12],m[13],m[14],reach*Math.max(Math.hypot(m[0],m[1],m[2]),Math.hypot(m[4],m[5],m[6]),Math.hypot(m[8],m[9],m[10])))})}
    else{const q=lone(),n0=n;for(const i of b.i)for(let e=0;e<3;e++){const v=X[i+e];J.array[n++]=v;see(P[v*3],P[v*3+1],P[v*3+2],0)}q.setDrawRange(n0,n-n0);t=new THREE.Mesh(q,o.material)}
    // the ground goes up and down inside the square, and all of it moves with the ground under the camera
    let l0=1e9,l1=-1e9;for(let j=0;j<7;j++)for(let i=0;i<7;i++){const l=land(lerp(lo[0],hi[0],i/6),-lerp(lo[2],hi[2],j/6));l0=Math.min(l0,l);l1=Math.max(l1,l)}
    const y=(lo[1]+l0+hi[1]+l1)/2,s=t.boundingSphere={center:new V3((lo[0]+hi[0])/2,y,(lo[2]+hi[2])/2),radius:Math.hypot(hi[0]-lo[0],hi[1]+l1-lo[1]-l0,hi[2]-lo[2])/2+6};
    t.intersectsFrustum=f=>{s.center.y=y-U.uLc.value;return(far>1e8||camera.position.distanceTo(s.center)-s.radius<far)&&(o.intersectsFrustum!==shadeOnly||shadeOnly(f))&&f.intersectsSphere(s)};
    t.castShadow=o.castShadow;t.receiveShadow=o.receiveShadow;t.renderOrder=o.renderOrder+b.c*.001;G.add(t)}
  G.updateMatrixWorld=()=>{};G.setMatrixAt=(i,m)=>{const[t,j]=at[i];t.setMatrixAt(j,m);t.instanceMatrix.needsUpdate=true};return G}
