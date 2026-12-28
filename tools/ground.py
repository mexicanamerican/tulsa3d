"""Turn the laser scan's ground (tools/heights.py) into the slope the streets are laid on: data/ground.json.
  python3 tools/ground.py FOLDER        FOLDER holds ground.json and far.json
The simulator draws bridges, ramps and freeways as heights above the street, so the slope has to be the street's own: the railroad cut and the freeway embankments are left out and filled in from the ground around them.
Decimetres above the ground at 0,0. near: every 40 metres, 1.5 km each way. far: every 200 metres, 6 km each way. Rows run south to north."""
import json,sys
import numpy as np, shapely
from scipy import ndimage
S=sys.argv[1]
def grid(f): g=json.load(open(f'{S}/{f}.json')); return np.array(g['dm'],float).reshape(g['n'],g['n'])/10,g['first'],g['step']
N,n0,ns=grid('ground'); F,f0,fs=grid('far')
D=json.load(open('data/tulsa.json'))['f']; pts=lambda g:list(zip(g[::2],g[1::2]))
cut=[];streets=[]
for k,i,t,g in D:
    if k!='w': continue
    h=t.get('highway',''); br=t.get('bridge') not in(None,'no')
    if t.get('railway')=='rail' or br or h.startswith(('motorway','trunk')): cut.append(shapely.LineString(pts(g)).buffer(30 if h.startswith(('motorway','trunk')) else 24))
    elif h in('primary','secondary','tertiary','residential','unclassified'): streets+=pts(g)
cut=shapely.union_all(cut); shapely.prepare(cut)
def clean(G,first,step,sig):
    n=len(G); v=first+step*np.arange(n); X,Y=np.meshgrid(v,v); w=(~shapely.contains_xy(cut,X,Y)).astype(float); out=np.zeros_like(G); left=np.ones_like(G,bool)
    for s in(sig,sig*2,sig*4,sig*8):                       # fill the gaps from as near as there is ground to go by
        a=ndimage.gaussian_filter(G*w,s/step,mode='nearest'); b=ndimage.gaussian_filter(w,s/step,mode='nearest'); k=left&(b>.12); out[k]=(a/np.maximum(b,1e-9))[k]; left&=~k
    return ndimage.gaussian_filter(out,.35*sig/step,mode='nearest')
N=clean(N,n0,ns,26); F=clean(F,f0,fs,140)
at=lambda G,first,step,x,y:ndimage.map_coordinates(G,[(np.asarray(y)-first)/step,(np.asarray(x)-first)/step],order=3,mode='nearest')
z0=float(at(N,n0,ns,[0],[0])[0])
v=np.arange(-1500,1501,40.); w=np.arange(-6000,6001,200.); X,Y=np.meshgrid(v,v); A=at(N,n0,ns,X,Y)-z0; X2,Y2=np.meshgrid(w,w); B=at(F,f0,fs,X2,Y2)-z0
# the coarse map takes the fine one's word where they meet
k=(np.abs(X2)<1450)&(np.abs(Y2)<1450); B[k]=at(N,n0,ns,X2[k],Y2[k])-z0
json.dump(dict(zero=round(z0,1),near=[int(round(q*10)) for q in A.ravel()],far=[int(round(q*10)) for q in B.ravel()]),open('data/ground.json','w'),separators=(',',':'))
# how close is it to the ground the scan saw, along the streets?
G,_,_=grid('ground'); P=np.array([p for p in streets if max(abs(p[0]),abs(p[1]))<1300]); P=P[~shapely.contains_xy(cut,P[:,0],P[:,1])]
raw=ndimage.map_coordinates(G,[(P[:,1]-n0)/ns,(P[:,0]-n0)/ns],order=1); e=at(A,-1500,40,P[:,0],P[:,1])+z0-raw
print('zero',z0,'near',A.min(),A.max(),'far',B.min(),B.max(),'| street error m: mean',e.mean().round(3),'typical',np.median(np.abs(e)).round(3),'95%',np.percentile(np.abs(e),95).round(2),'worst',np.abs(e).max().round(1),'of',len(P))
