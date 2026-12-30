// ---------- small shapes many things are made with ----------
const DEG=Math.PI/180;
// several shapes as one, each keeping a number that says what it is made of
function mergeB(L){const p=[],n=[],k=[];for(const[g,id]of L){const q=g.index?g.toNonIndexed():g;p.push(...q.attributes.position.array);n.push(...q.attributes.normal.array);for(let i=0;i<q.attributes.position.count;i++)k.push(id)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n),3));g.setAttribute('aP',new THREE.BufferAttribute(new Float32Array(k),1));return g}
const bxg=(x,y,z,w,h,d)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
function noFace(g,drop){const q=g.toNonIndexed(),p=[],n=[];for(let f=0;f<6;f++){if(drop.includes(f))continue;for(let v=f*6;v<f*6+6;v++){for(let c=0;c<3;c++){p.push(q.attributes.position.array[v*3+c]);n.push(q.attributes.normal.array[v*3+c])}}}const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));o.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n),3));return o}
const h01=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
