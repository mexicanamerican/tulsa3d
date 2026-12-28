"""Make the landing page's small map (site/city.json) from the simulator's map. Run after tools/pack.py.
b: [height m, 1 if matched to photos, wall colour, name, outline, OpenStreetMap ID, and the pieces its roof steps in: [height, outline]]   r: street lines.   Outlines are steps of half a metre."""
import json,gzip,re
from shapely.geometry import Polygon
D=json.loads(gzip.open('src/city.gz').read()); IDS=json.load(open('data/ids.json')); S=2; NEAR=1500
RECIPE={int(i):(int(k,16),float(h) if h else 0) for i,k,h in re.findall(r'^ (\d+):\{(?:n:(?:\'[^\']*\'|\"[^\"]*\"),)?k:0x([0-9a-f]+)(?:,h:([\d.]+))?',open('src/recipes.js').read(),re.M)}   # wall colour, and the height when the map has it wrong
def dec(a):
    o=[];x=y=0
    for i in range(0,len(a)-1,2): x+=a[i]; y+=a[i+1]; o.append((x/5,y/5))
    return o
def enc(p):
    o=[];lx=ly=0
    for x,y in p:
        X,Y=round(x*S),round(y*S)
        if o and (X,Y)==(lx,ly): continue
        o+=[X-lx,Y-ly]; lx,ly=X,Y
    return o
near=lambda p:min(x*x+y*y for x,y in p)<NEAR**2
B=[]
for (h,st,col,rings,rnd,name,*x),i in zip(D['B'],IDS):
    p=dec(rings[0]); k=RECIPE.get(i)
    if near(p): B.append([k and k[1] or h/5,int(k is not None),k[0] if k else 0,name,enc(p),i]+([[[q[0]/5,enc(dec(q[2]))] for q in x[1] if q[0] and Polygon(dec(q[2])).area>60]] if k and len(x)>1 else []))
R=[enc(p) for p in (dec(r[4]) for r in D['R'] if r[0]<=5) if len(p)>1 and near(p)]
json.dump(dict(b=B,r=R),open('site/city.json','w'),separators=(',',':'))
print(len(B),'buildings,',sum(b[1] for b in B),'matched to photos,',len(R),'street lines')
