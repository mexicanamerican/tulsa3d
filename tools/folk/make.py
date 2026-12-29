"""Makes src/folk.bin, the people on the street, from a copy of github.com/microsoft/Microsoft-Rocketbox.
  npm i --no-save meshoptimizer && python3 tools/folk/make.py PATH_TO_ROCKETBOX
Each person is simplified three times (near, middle and far), hung on 22 bones, given a recorded walk and a way of standing, and one picture."""
import json,struct,gzip,io,glob,subprocess,sys,pathlib,shutil
import numpy as np
from PIL import Image
from read import go,JS,ROOT,WORK
BOX=pathlib.Path(sys.argv[1]);B=str(BOX/'Assets/Avatars')+'/'
NAMES=['Pelvis','Spine','Spine1','Spine2','Neck','Head','L_Clavicle','L_UpperArm','L_Forearm','L_Hand','R_Clavicle','R_UpperArm','R_Forearm','R_Hand','L_Thigh','L_Calf','L_Foot','L_Toe0','R_Thigh','R_Calf','R_Foot','R_Toe0']
MW,FW='m_walk_neutral.max.fbx','f_walk_neutral_01.max.fbx';MI,FI='m_idle_neutral_01.max.fbx','f_idle_neutral_01.max.fbx'
# folder, walk, stand, how much of the shirt can change color
WHO=[('Adults/Male_Adult_08',MW,MI,1),('Adults/Female_Adult_17',FW,FI,1),('Adults/Male_Adult_12','m_walk_neutral_01.max.fbx','m_idle_neutral_02.max.fbx',0),('Adults/Female_Adult_09','f_walk_neutral.max.fbx',FI,.8),('Professions/Wood_Male_01','m_walk_neutral_02.max.fbx',MI,.7),('Professions/Business_Female_01',FW,'f_idle_neutral_02.max.fbx',0),('Adults/Male_Adult_05',MW,'m_idle_neutral_02.max.fbx',.7),('Adults/Female_Adult_05','f_walk_neutral.max.fbx','f_idle_neutral_02.max.fbx',.9),('Professions/Business_Male_02','m_walk_neutral_01.max.fbx',MI,0),('Adults/Female_Adult_14',FW,FI,.8),('Adults/Male_Adult_16','m_walk_neutral_01.max.fbx',MI,0)]
NW,NI=16,20
WORK.mkdir(exist_ok=True)
subprocess.run(['npx','esbuild','tools/folk/browser.mjs','--bundle','--format=iife','--outfile='+str(WORK/'ex.js')],cwd=ROOT,check=True);(WORK/'index.html').write_text('<script src=ex.js></script>')
for p,w,s,_ in WHO:
    n=p.split('/')[1];shutil.copy(f'{B}{p}/Export/{n}.fbx',WORK)
    for a,d in((w,'xy'),(s,'static')): shutil.copy(BOX/f'Assets/Animations/all_animations_max_motextr_{d}/{a}',WORK)
subprocess.run([sys.executable,str(ROOT/'tools/folk/shirt.py'),str(BOX)],check=True)
def one(k,path,wa,ia,dye):
    n=path.split('/')[1];flag=n=='Male_Adult_16'
    r=go(JS,[n+'.fbx',wa,NW]);s=go(JS,[n+'.fbx',ia,NI])
    order=[r['bones'].index('Bip01_'+b) for b in NAMES];inv=np.argsort(order);o2=[s['bones'].index('Bip01_'+b) for b in NAMES]
    P=np.array(r['pos']).reshape(-1,3)/100;N=np.array(r['nor']).reshape(-1,3);UV=np.array(r['uv']).reshape(-1,2);M=np.array(r['mt']);BI=inv[np.array(r['bi']).reshape(-1,3)];BW=np.array(r['bw']).reshape(-1,3)
    F=np.concatenate([np.array(r['fr']).reshape(NW,-1,7)[:,order],np.array(s['fr']).reshape(NI,-1,7)[:,o2]]);F[:,:,4:]/=100
    # standing: keep the feet where they are, over the same spot
    F[NW:,:,4]-=F[NW:,0,4].mean()*0
    for a,b in((0,NW),(NW,NW+NI)):
        for f in range(a+1,b):
            for q in range(22):
                if (F[f,q,:4]*F[f-1,q,:4]).sum()<0: F[f,q,:4]*=-1
    F[NW:]*=1
    for q in range(22):
        if (F[NW,q,:4]*F[0,q,:4]).sum()<0: F[NW:,q,:4]*=-1
    # one picture: body, head, and loose hair beneath
    BS=768 if flag else 512;HS=384;has=(M==2).any();T=lambda t:Image.open(glob.glob(f'{B}{path}/Textures/*_{t}_color.tga')[0])
    body=(Image.open(WORK/'tee_body.png') if flag else T('body')).convert('RGB').resize((BS,BS),Image.LANCZOS);W=BS+HS;A=Image.new('RGBA',(W,BS),(0,0,0,255));A.paste(body,(0,0));A.paste(T('head').convert('RGB').resize((HS,HS),Image.LANCZOS),(BS,0));OS=BS-HS
    if has: A.paste(T('opacity').resize((OS,OS),Image.LANCZOS),(BS,HS))
    b=io.BytesIO();A.save(b,'WEBP',quality=78,method=6);pic=b.getvalue()
    u=UV[:,0]%1.0000001;v=1-UV[:,1]%1.0000001
    U=np.where(M==0,u*BS,np.where(M==1,BS+u*HS,BS+u*OS))/W;V=np.where(M==0,v*BS,np.where(M==1,v*HS,HS+v*OS))/BS
    # which corners are shirt: on the trunk or an arm, and not skin colored
    bd=np.array(body).astype(float);px=bd[np.clip((v*BS).astype(int),0,BS-1),np.clip((u*BS).astype(int),0,BS-1)];skin=(px[:,0]-px[:,2]>45)&(px[:,0]>px[:,1]*1.12)&(px[:,0]>110)
    main=BI[np.arange(len(BI)),BW.argmax(1)];shirt=(M==0)&np.isin(main,[1,2,3,6,7,8,10,11,12])&(~skin if dye else True)
    if n in('Female_Adult_09','Female_Adult_14'):   # long knits hang past the waist: the hem takes the color too
        mean=np.median(px[shirt],0);shirt|=(M==0)&np.isin(main,[0,14,18])&(np.abs(px-mean).sum(1)<95)
    ml=float((((px[shirt]/255)**2.2)@[.3,.5,.2]).mean()) if shirt.any() else .2
    lo,hi=P.min(0),P.max(0);Pq=np.round((P-lo)/(hi-lo)*65535).astype(int);Nq=np.round(N*127).astype(int);Uq=np.round(np.stack([U,V],1)*65535).astype(int);Wq=np.round(BW*255).astype(int);Wq[:,0]=255-Wq[:,1]-Wq[:,2]
    rec=np.concatenate([Pq,Uq,Nq,BI,Wq,M[:,None],(shirt*1)[:,None]],1);uq,I=np.unique(rec,axis=0,return_inverse=True);I=I.reshape(-1)
    p=lo+uq[:,:3]/65535*(hi-lo);at=np.concatenate([uq[:,5:8]/127,uq[:,3:5]/65535*[W/512,BS/512]],1)
    # heads and hands keep more of their corners
    json.dump(dict(p=p.reshape(-1).tolist(),a=at.reshape(-1).tolist(),w=[.35,.35,.35,.7,.7],i=I.tolist(),near=3600,mid=1900,far=850),open(WORK/'s.json','w'));print(n,subprocess.run(['node',str(ROOT/'tools/folk/simplify.mjs'),str(WORK/'s.json'),str(WORK/'o.json')],capture_output=True,text=True).stdout.strip(),end=' ')
    L=json.load(open(WORK/'o.json'));near,mid,far=[np.array(L[k]) for k in('near','mid','far')]
    def hairlast(i): t=i.reshape(-1,3);m=uq[t[:,0],14]==2;return np.concatenate([t[~m],t[m]]).reshape(-1)
    near,mid,far=hairlast(near),hairlast(mid),hairlast(far);seen={};
    for i in np.concatenate([far,mid,near]):
        if i not in seen: seen[i]=len(seen)
    q=uq[list(seen)];near=np.array([seen[i] for i in near],'<u2');mid=np.array([seen[i] for i in mid],'<u2');far=np.array([seen[i] for i in far],'<u2')
    qf=np.round(F[:,:,:4]*32767).astype('<i2');tl=F[:,:,4:].reshape(-1,3);a,b_=tl.min(0),tl.max(0);tq=np.round((F[:,:,4:]-a)/(b_-a)*65535).astype('<u2')
    # each column on its own, so it squeezes well
    blob=b''.join([q[:,0:3].astype('<u2').T.tobytes(),q[:,3:5].astype('<u2').T.tobytes(),q[:,5:8].astype('i1').T.tobytes(),q[:,8:11].astype('u1').T.tobytes(),q[:,11:14].astype('u1').T.tobytes(),q[:,15].astype('u1').tobytes()]);blob+=b'\0'*(len(blob)%2)+near.tobytes()+mid.tobytes()+far.tobytes()+qf.tobytes()+tq.tobytes()
    H=dict(nv=len(q),near=len(near),mid=len(mid),far=len(far),lo=lo.round(5).tolist(),hi=hi.round(5).tolist(),a=a.round(6).tolist(),b=b_.round(6).tolist(),step=round(float(np.linalg.norm(r['move']))/100,3),rest=round(s['D'],2),dye=dye,ml=round(ml,4),hd=round(BS/W,4),hy=round(HS/BS,4) if has else 1,geo=len(blob),pic=len(pic))
    print(len(q),'geo gz',len(gzip.compress(blob,9)),'pic',len(pic),'step',H['step'],'idle',H['rest']);return H,blob,pic
R=[one(k,*w) for k,w in enumerate(WHO)]
geo=gzip.compress(b''.join(r[1] for r in R),9,mtime=0);head=json.dumps(dict(license='Microsoft Rocketbox, github.com/microsoft/Microsoft-Rocketbox. '+(BOX/'LICENSE.md').read_text().strip(),nb=22,nw=NW,ni=NI,gz=len(geo),who=[r[0] for r in R]),separators=(',',':')).encode();head+=b' '*(-len(head)%4)
out=struct.pack('<I',len(head))+head+geo+b''.join(r[2] for r in R);open(ROOT/'src/folk.bin','wb').write(out);print('total',len(out),'shapes',len(geo),'pictures',sum(len(r[2]) for r in R))
