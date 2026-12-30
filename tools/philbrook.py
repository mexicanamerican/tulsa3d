"""Philbrook's ground and trees, from what tools/area.py gathered. Writes data/philbrook.json, which cities/tulsa/philbrook.js and cities/tulsa/rooms/phb.js carry inside them.
  python3 tools/philbrook.py FOLDER
near: the ground every 4 metres over the estate, decimetres from the terrace floor (216.0 m above the sea), rows south to north, each number the step from the one before
far: the same every 12 metres over a wider square, for the lay of the land before anyone gets there
t: trees: metres east and north of the middle of the villa's garden front, decimetres of ground under them, decimetres tall"""
import json,sys
import numpy as np, shapely
from shapely.geometry import Polygon
from scipy import ndimage
S=sys.argv[1]; Z=np.load(S+'/surface.npz'); X0,Y0,X1,Y1=Z['box']; g=Z['ground']/100-216.; top=Z['top']/100-216.; top=np.where((top<-30)|(top>24),np.nan,top)
OX,OY=1841.2,-3211.7
def G(a,b,s=.6): a,b=np.atleast_1d(a),np.atleast_1d(b); return ndimage.map_coordinates(GS,[(b+OY-Y0)/2-.5,(a+OX-X0)/2-.5],order=1,mode='nearest')
GS=ndimage.gaussian_filter(g,.7)
def grid(a0,b0,na,nb,st):
    A,B=np.meshgrid(a0+np.arange(na)*st,b0+np.arange(nb)*st); return np.round(G(A,B)*10).astype(int)
NEAR=(-128,-196,89,85,4); FAR=(-200,-236,38,38,12)
delta=lambda q:[int(v) for v in np.diff(np.concatenate([[0],q.ravel()]))]
near,far=grid(*NEAR),grid(*FAR)
# trees: round rough tops that are not the buildings and not on the lawns, pools and beds drawn by hand
D=json.load(open(S+'/map.json')); ny,nx=top.shape; X,Y=np.meshgrid(X0+(np.arange(nx)+.5)*.5-OX,Y0+(np.arange(ny)+.5)*.5-OY); gg=ndimage.zoom(GS,4,order=1)[:ny,:nx]; H=np.where(np.isfinite(top),top-gg,0); built=np.zeros_like(H,bool)
for e in D:
    if e['k']=='w' and 'building' in e['t'] and len(e['g'])>7:
        p=Polygon([(x-OX,y-OY) for x,y in zip(e['g'][::2],e['g'][1::2])]).buffer(2.2); built|=shapely.contains_xy(p,X,Y)
H=ndimage.median_filter(np.where(built,0,np.clip(H,0,24)),3); s=ndimage.gaussian_filter(np.clip(H,0,16),3.0); pk=(s==ndimage.maximum_filter(s,size=17))&(s>1.5); t=[]
for j,i in zip(*np.where(pk)):
    a,b=X[j,i],Y[j,i]
    if not(-128<a<222 and -194<b<138): continue
    if -28<a<8 and -46<b<90 or 0<a<62 and -13<b<13.5 or 62<a<134 and -14<b<14 or -36<a<2 and -182<b<-40 or -52<a<-20 and -13<b<13 or abs(b)<4 and a<-20: continue
    h=float(np.percentile(H[max(0,j-7):j+8,max(0,i-7):i+8],93))
    if h>4.5: t.append([round(float(a),1),round(float(b),1),float(G(a,b)[0]),min(h,17)])
t.sort(key=lambda q:-q[3]); keep=[]
for q in t:
    if all((q[0]-p[0])**2+(q[1]-p[1])**2>6.5**2 for p in keep): keep.append(q)
json.dump(dict(near=[*NEAR,delta(near)],far=[*FAR,delta(far)],t=[v for q in keep for v in(round(q[0]),round(q[1]),round(q[2]*10),round(q[3]*10))]),open('data/philbrook.json','w'),separators=(',',':'))
print(len(keep),'trees; near',near.min(),near.max(),'far',far.min(),far.max())
