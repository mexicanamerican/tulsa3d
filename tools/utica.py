"""Utica Square's buildings and trees, from what tools/area.py gathered. Writes data/utica.json, which cities/tulsa/rooms/salt.js and tools/pack.py read.
  python3 tools/utica.py FOLDER"""
import json,sys
import numpy as np, shapely
from shapely.geometry import Polygon
from scipy import ndimage
S=sys.argv[1]; D=json.load(open(S+'/map.json')); Z=np.load(S+'/surface.npz'); X0,Y0,X1,Y1=Z['box']; top=Z['top']/100; g=np.kron(Z['ground']/100,np.ones((4,4)))[:top.shape[0],:top.shape[1]]; H=np.where(top>-100,top-g,0)
W,B,E,N=2104,-2425,2482,-2140; ny,nx=H.shape; X,Y=np.meshgrid(X0+(np.arange(nx)+.5)*.5,Y0+(np.arange(ny)+.5)*.5)
SKIP={1571785905,250034172,250037984,887592172}      # the bank is newer than the scan, Salt's block is drawn by hand, and two are parking decks at street level
b=[];built=np.zeros_like(H,bool)
for e in D:
    t=e['t']
    if e['k']=='n' or 'building' not in t: continue
    for r in([e['g']] if e['k']=='w' else [m[1] for m in e['g'] if m[0]!='inner']):
        if len(r)<8: continue
        P=Polygon(list(zip(r[::2],r[1::2]))).buffer(0)
        if P.is_empty or P.geom_type!='Polygon': continue
        m=shapely.contains_xy(P.buffer(1.5),X,Y); built|=m; c=P.centroid
        if e['id'] in SKIP or not(W<c.x<E and B<c.y<N) or P.area<60: continue
        z=H[shapely.contains_xy(P.buffer(-1),X,Y)&(H>2)]; h=float(np.percentile(z,60)) if z.size>20 else 4.5
        q=P.simplify(.4); b.append([round(max(3.2,h),1),t.get('name',''),[round(v,1) for p in list(shapely.geometry.polygon.orient(q).exterior.coords)[:-1] for v in p]])
b.sort(key=lambda q:-Polygon(list(zip(q[2][::2],q[2][1::2]))).area)
# trees: the tops of round, rough things that are not buildings
K=np.where(built,0,H); s=ndimage.gaussian_filter(np.clip(K,0,16),2.2); pk=(s==ndimage.maximum_filter(s,size=15))&(s>1.7); t=[]
for j,i in zip(*np.where(pk)):
    x,y=X[j,i],Y[j,i]
    if not(W<x<E and B<y<N): continue
    h=float(np.percentile(K[max(0,j-5):j+6,max(0,i-5):i+6],92))
    if h>5 and not(2110<x<2168 and -2236<y<-2158) and not(2164<x<2184 and -2265<y<-2160): t.append([round(float(x)),round(float(y)),round(min(h,14)*10)])   # not where the new bank stands, nor where Salt's front is drawn by hand
t.sort(key=lambda q:-q[2]); keep=[]
for q in t:
    if all((q[0]-p[0])**2+(q[1]-p[1])**2>11**2 for p in keep): keep.append(q)
t=keep
# parking lots, from the city map
lots=[]
for k,i,tg,g in json.load(open('data/tulsa.json'))['f']:
    if k!='a' or tg.get('amenity')!='parking': continue
    for r in g:
        P=Polygon(list(zip(r[0][::2],r[0][1::2]))).buffer(0)
        if P.is_empty or P.geom_type!='Polygon' or P.area>6000 or P.area<90: continue
        c=P.centroid
        if W<c.x<E and B<c.y<N and c.x>2165: lots.append([round(v) for p in list(shapely.geometry.polygon.orient(P.simplify(1)).exterior.coords)[:-1] for v in p])
json.dump(dict(b=b,t=t,p=lots),open('data/utica.json','w'),separators=(',',':'))
print(len(b),'buildings',len(t),'trees',len(lots),'lots',len(json.dumps(dict(b=b,t=t,p=lots))))
for q in b: print(q[0],q[1],q[2][:6],len(q[2])//2)
