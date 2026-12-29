"""Opens the models in a browser with three.js and reads them out."""
import sys,http.server,threading,json,pathlib
ROOT=pathlib.Path(__file__).resolve().parents[2]; WORK=ROOT/'tools/folk/work'
sys.path.insert(0,str(ROOT/'tests'))
from server import ARGS
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=str(WORK),**k)
    def log_message(s,*a): pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q); threading.Thread(target=s.serve_forever,daemon=True).start()
def go(js,arg=None):
    with sync_playwright() as p:
        b=p.chromium.launch(args=ARGS); g=b.new_page(); g.on('pageerror',lambda e:print('ERR',e)); g.on('console',lambda m:print(m.text[:300])); g.goto(f'http://127.0.0.1:{s.server_port}/'); r=g.evaluate(js,arg); b.close(); return r
JS="""async ([f,af,NF])=>{const o=await load(f),a=await load(af);let m;o.traverse(q=>{if(q.isSkinnedMesh)m=q});o.updateMatrixWorld(true);
 const g=m.geometry,B=m.skeleton.bones,inv=m.skeleton.boneInverses,clip=a.animations[0];const mix=new T.AnimationMixer(o);const keep=n=>/Pelvis|Spine|Neck|Head$|Clavicle|Arm|Hand|Thigh|Calf|Foot$|Toe0/i.test(n);
 const K=B.map((b,i)=>i).filter(i=>keep(B[i].name)),par=B.map((b,i)=>{let q=b;while(q&&!(q.isBone&&keep(q.name)))q=q.parent;return K.indexOf(B.indexOf(q))});
 const P0=new T.Vector3();let root;o.traverse(q=>{if(q.name==='Bip01')root=q});
 const act=mix.clipAction(clip);act.play();const D=clip.duration,fr=[],mat=(i)=>B[i].matrixWorld.clone().multiply(inv[i]).multiply(m.bindMatrix);
 const rel=B.map(()=>null);mix.setTime(D*.25);o.updateMatrixWorld(true);B.forEach((b,i)=>{const p=K[par[i]];if(p!==i&&!/M|R[A-Z]|L[A-Z]/.test(b.name.slice(6)))rel[i]=mat(p).invert().multiply(mat(i));if(/Finger/.test(b.name))rel[i]=mat(p).invert().multiply(mat(i))});
 const x0=new T.Vector3();mix.setTime(0);o.updateMatrixWorld(true);root.getWorldPosition(x0);mix.setTime(D*.9999);o.updateMatrixWorld(true);const x1=root.getWorldPosition(new T.Vector3());
 for(let f=0;f<NF;f++){mix.setTime(D*f/NF);o.updateMatrixWorld(true);const p=root.getWorldPosition(new T.Vector3()),mv=x1.clone().sub(x0).multiplyScalar(f/NF);const row=[];for(const i of K){const M=mat(i);const q=new T.Quaternion(),t=new T.Vector3(),s=new T.Vector3();M.decompose(t,q,s);t.sub(mv).sub(new T.Vector3(x0.x,0,x0.z));row.push(q.x,q.y,q.z,q.w,t.x,t.y,t.z)}fr.push(row)}
 // fold the fingers into the hand the way they hang while walking
 const n=g.attributes.position.count,pos=[],nor=[],uv=[],bi=[],bw=[],mt=new Array(n).fill(0);for(const q of g.groups)for(let i=q.start;i<q.start+q.count;i++)mt[i]=q.materialIndex;
 const v=new T.Vector3(),w=new T.Vector3(),z=new T.Vector3(),nn=new T.Vector3();for(let i=0;i<n;i++){v.fromBufferAttribute(g.attributes.position,i);nn.fromBufferAttribute(g.attributes.normal,i);z.set(0,0,0);const zn=new T.Vector3(),W={};let s=0;for(let k=0;k<4;k++){const b=g.attributes.skinIndex.getComponent(i,k),e=g.attributes.skinWeight.getComponent(i,k);if(!e)continue;s+=e;const R=rel[b];z.addScaledVector(R?w.copy(v).applyMatrix4(R):v,e);const q=nn.clone();if(R)q.transformDirection(R);zn.addScaledVector(q,e);W[par[b]]=(W[par[b]]||0)+e}
  z.multiplyScalar(1/s);zn.normalize();pos.push(z.x,z.y,z.z);nor.push(zn.x,zn.y,zn.z);uv.push(g.attributes.uv.getX(i),g.attributes.uv.getY(i));const L=Object.entries(W).sort((a,b)=>b[1]-a[1]).slice(0,3);const S=L.reduce((a,b)=>a+b[1],0);for(let k=0;k<3;k++){bi.push(L[k]?+L[k][0]:0);bw.push(L[k]?L[k][1]/S:0)}}
 return{pos,nor,uv,bi,bw,mt,fr,D,move:[x1.x-x0.x,x1.y-x0.y,x1.z-x0.z],bones:K.map(i=>B[i].name),mats:m.material.map(q=>q.name)}}"""
