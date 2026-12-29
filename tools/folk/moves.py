"""Makes src/moves.bin, how a crowd dances, claps, cheers and sits, from the recorded movements in github.com/microsoft/Microsoft-Rocketbox.
  python3 tools/folk/moves.py PATH_TO_ROCKETBOX      (run make.py first)
Each recording is cut to a piece that loops, as many beats long as it was danced. The same movement is hung on every person in src/folk.bin."""
import json,struct,gzip,sys,pathlib,shutil
import numpy as np
from read import go,ROOT,WORK
BOX=pathlib.Path(sys.argv[1]);SRC=BOX/'Assets/Animations/all_animations_max_motextr_static'
NAMES=['Pelvis','Spine','Spine1','Spine2','Neck','Head','L_Clavicle','L_UpperArm','L_Forearm','L_Hand','R_Clavicle','R_UpperArm','R_Forearm','R_Hand','L_Thigh','L_Calf','L_Foot','L_Toe0','R_Thigh','R_Calf','R_Foot','R_Toe0']
WHO=['Male_Adult_08','Female_Adult_17','Male_Adult_12','Female_Adult_09','Wood_Male_01','Business_Female_01','Male_Adult_05','Female_Adult_05','Business_Male_02','Female_Adult_14']
# kind, recording, seconds between bounces, and how many frames between the ones we keep. One bounce is two beats
DANCE=[('m_dancing_cool',.87),('m_dancing_neutral',.90),('m_dancing_aggressive',.97),('f_dancing_cool',.81),('f_dancing_neutral',.93),('f_dancing_affective',1.07)]
CHEER=['m_cheer_04','m_cheer_05','f_cheer_04','f_cheer_05'];CLAP=['m_claphands_01','m_claphands_02','f_claphands_01','f_claphands_02']
STAND=['m_idle_neutral_01','f_idle_neutral_01']
SIT=[('m_sit_chair_breathe_01',[1,6]),('m_sit_chair_idle_neutral_01',[3,30]),('m_sit_chair_idle_neutral_02',[7,20]),('m_sit_chair_idle_relaxed_01',[8,25]),('f_sit_chair_breathe_01',[1,8]),('f_sit_chair_idle_neutral_01',[3,22]),('f_sit_chair_idle_neutral_02',[7,18]),('f_sit_chair_idle_relaxed_01',[8,28])]
for n in[d[0] for d in DANCE]+CHEER+CLAP+[s[0] for s in SIT]+STAND: shutil.copy(SRC/(n+'.max.fbx'),WORK)
JS="""async([who,names])=>{const keep=n=>/Pelvis|Spine|Neck|Head$|Clavicle|Arm|Hand|Thigh|Calf|Foot$|Toe0/i.test(n),out={},bind={};const q=new T.Quaternion(),t=new T.Vector3(),s=new T.Vector3(),flat=M=>{M.decompose(t,q,s);return[q.x,q.y,q.z,q.w,t.x/100,t.y/100,t.z/100]};let m,B;const O={};
 const get=async w=>{const o=await load(w+'.fbx');o.traverse(q=>{if(q.isSkinnedMesh)m=q});B=m.skeleton.bones.filter(b=>keep(b.name));bind[w]={n:B.map(b=>b.name),v:B.map(b=>flat(m.skeleton.boneInverses[m.skeleton.bones.indexOf(b)].clone().multiply(m.bindMatrix)))};return O[w]=[o,B]};for(const w of who)await get(w);const hands={};for(const w of who.slice(0,2)){let m;O[w][0].traverse(q=>{if(q.isSkinnedMesh)m=q});const g=m.geometry,S=m.skeleton,v=new T.Vector3();hands[w]={L:[],R:[]};for(let i=0;i<g.attributes.position.count;i++){let b=0,e=0;for(let k=0;k<4;k++){const c=g.attributes.skinWeight.getComponent(i,k);if(c>e){e=c;b=g.attributes.skinIndex.getComponent(i,k)}}const n=S.bones[b].name;for(const s of['L','R'])if(new RegExp('_'+s+'_(Hand|Finger[1-4])').test(n)){let q=S.bones[b];while(!/Hand$/.test(q.name))q=q.parent;v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(m.bindMatrix).applyMatrix4(S.boneInverses[S.bones.indexOf(q)]);hands[w][s].push(v.x/100,v.y/100,v.z/100)}}}
 for(const n of names){const[o,B]=O[n[0]=='m'?who[0]:who[1]],a=await load(n+'.max.fbx'),mx=new T.AnimationMixer(o),c=a.animations[0];mx.clipAction(c).play();const N=Math.floor(c.duration*30),F=[];for(let f=0;f<N;f++){mx.setTime(f/30);o.updateMatrixWorld(true);for(const b of B)F.push(...flat(b.matrixWorld))}mx.stopAllAction();out[n]={N,F,n:B.map(b=>b.name)}}return{out,bind,hands}}"""
import contextlib,io
import band
allm=[d[0] for d in DANCE]+CHEER+CLAP+[s[0] for s in SIT]+STAND;F={}
for i in range(0,len(allm),3):
    with contextlib.redirect_stdout(io.StringIO()): r=go(JS,[WHO if i==0 else WHO[:2],allm[i:i+3]])
    if i==0: bind=r['bind'];hands={w:{k:np.array(v).reshape(-1,3) for k,v in q.items()} for w,q in r['hands'].items()}
    for n,v in r['out'].items(): F[n]=np.array(v['F']).reshape(v['N'],-1,7)[:,[v['n'].index('Bip01_'+b) for b in NAMES]]
def cont(A):
    for f in range(1,len(A)): A[f,:,:4]*=np.where((A[f,:,:4]*A[f-1,:,:4]).sum(1)<0,-1,1)[:,None]
    return A
def cut(A,s,L,X=12):
    """L frames from s that end where they begin: the last few turn into the ones just before s"""
    A=cont(A.copy());o=A[s:s+L].copy()
    for i in range(X):
        w=(i+1)/(X+1);w=w*w*(3-2*w);b=A[s-X+i].copy();j=L-X+i;b[:,:4]*=np.where((b[:,:4]*o[j,:,:4]).sum(1)<0,-1,1)[:,None];o[j]=o[j]*(1-w)+b*w;o[j,:,:4]/=np.linalg.norm(o[j,:,:4],axis=1,keepdims=True)
    o[:,:,4]-=o[:,0,4].mean();o[:,:,6]-=o[:,0,6].mean();return cont(o)
def best(A,Ls,act):
    P=A[:,:,4:]-A[:,:1,4:]*[1,0,1];V=np.gradient(P,axis=0);r=[]
    for L in Ls:
        for s in range(24,len(A)-L-24,2): r.append((np.linalg.norm(P[s]-P[s+L],axis=1).mean()+3*np.linalg.norm(V[s]-V[s+L],axis=1).mean()-V[s:s+L].std()*act,s,L))
    return min(r)
rows=[];M=[]
def add(kind,n,o,step,beats,y=None,cyc=0):
    # y is lowest on the beat (hips in a dance, the gap between the hands in a clap), cyc times a loop
    off=0
    if cyc: w=np.exp(-2j*np.pi*cyc*np.arange(len(o))/len(o));ph=-np.angle(((y-y.mean())*w).sum());off=round(float((ph+np.pi)/(2*np.pi)/cyc%1),4)
    k=max(2,round(len(o)/step));t=np.arange(k)*len(o)/k;i=t.astype(int);f=(t-i)[:,None,None];a=o[i];b=o[(i+1)%len(o)].copy();b[:,:,:4]*=np.where((b[:,:,:4]*a[:,:,:4]).sum(2)<0,-1,1)[:,:,None];q=a*(1-f)+b*f;q[:,:,:4]/=np.linalg.norm(q[:,:,:4],axis=2,keepdims=True);M.append([kind,n[0],sum(map(len,rows)),k,beats,off]);rows.append(q);print(kind,n,'rows',k,'beats',beats,'on the beat at',off)
for n,b in DANCE:
    A=F[n];c=[(best(A,range(round(k*b*30)-2,round(k*b*30)+3),3),k) for k in(4,6,8)];(c_,s,L),k=min(c,key=lambda x:x[0][0]-x[1]*.002);print('  match',round(c_,3),'at',s,'frames',L);o=cut(A,s,L);add('dance',n,o,3,2*k,o[:,0,5],k)
for n in CHEER: c_,s,L=best(F[n][24:-40],range(24,46),4);print('  match',round(c_,3),s,L);add('cheer',n,cut(F[n][24:-40],s,L,8),3,2)
def claps(A):   # one clap to the next: the hands come together
    d=np.linalg.norm(A[:,9,4:]-A[:,13,4:],axis=1);h=[i for i in range(30,len(A)-40) if d[i]<=d[i-3:i+4].min() and d[i]<.16];return h
for n in CLAP:
    A=F[n];h=claps(A);c=[(np.linalg.norm(A[a,:,4:]-A[b,:,4:],axis=1).mean(),a,b-a) for a in h for b in h if 26<=b-a<=70];c_,s,L=min(c);k=sum(s<=x<s+L for x in h);print('  claps',k,'match',round(c_,3),s,L);o=cut(A,s,L,4);add('clap',n,o,2,k,np.linalg.norm(o[:,9,4:]-o[:,13,4:],axis=1),k)
for n,ts in SIT:
    A=cont(F[n].copy());i=[int(t*30) for t in ts];
    # lounge: feet too far out for a row of seats
    for t in i: a=A[[t,min(t+45,len(A)-1)]].copy();a[:,:,4]-=a[:,:1,4];a[:,:,6]-=a[:,:1,6];M.append(['sit' if max(a[:,16,6].max(),a[:,20,6].max())<.50 else 'lounge',n[0],sum(map(len,rows)),2,0,0]);rows.append(a)
# the band
rig=[]
for q in band.build(F['m_idle_neutral_01'][40],F['f_idle_neutral_01'][40],F['m_sit_chair_breathe_01'][30],band.Hands(hands[WHO[0]]),band.Hands(hands[WHO[1]])):
    M.append(['band','mf'[q['k']%2],sum(map(len,rows)),len(q['rows']),4,0,q['k']]);rows.append(cont(q['rows']));flat=lambda F:{a:np.round(b,4).tolist() for a,b in F.items()} if F else None;rig.append(dict(name=q['name'],k=q['k'],hold={a:[flat(f),band.I[b] if b else -1] for a,(f,b) in q['hold'].items()}))
# the hockey players: every man can skate
ice,sticks=band.hockey(F['m_idle_neutral_01'][40],band.Hands(hands[WHO[0]]))
for n,q in ice.items(): M.append([n,'m',sum(map(len,rows)),len(q),1,0]);rows.append(cont(q))
R=np.concatenate(rows);qf=np.round(R[:,:,:4]*32767).astype('<i2');tl=R[:,:,4:].reshape(-1,3);a,b=tl.min(0),tl.max(0);tq=np.round((R[:,:,4:]-a)/(b-a)*65535).astype('<u2')
# frame to frame very little changes, so the differences squeeze better
dq=np.diff(qf,axis=0,prepend=np.zeros_like(qf[:1])).astype('<i2');dt=np.diff(tq.astype('<i4'),axis=0,prepend=0).astype('<i2')
H=json.dumps(dict(license='Movements: Microsoft Rocketbox, github.com/microsoft/Microsoft-Rocketbox. '+(BOX/'LICENSE.md').read_text().strip(),rows=len(R),a=a.round(6).tolist(),b=b.round(6).tolist(),moves=M,rig=rig,sticks=sticks),separators=(',',':')).encode();H+=b' '*(-len(H)%4)
BI=np.array([[bind[w]['v'][bind[w]['n'].index('Bip01_'+k)] for k in NAMES] for w in WHO],'<f4')
raw=struct.pack('<I',len(H))+H+BI.tobytes()+dq.transpose(1,2,0).tobytes()+dt.transpose(1,2,0).tobytes();out=gzip.compress(raw,9,mtime=0);open(ROOT/'src/moves.bin','wb').write(out);print('rows',len(R),'raw',len(raw),'file',len(out))
