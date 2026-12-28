"""Turn the laser scan's measurements (tools/heights.py) into the roof heights the city is built from: data/roofs.json.
  python3 tools/roofs.py FOLDER        FOLDER holds heights.json, ground.json and surface.npz
For each building outline: one height, or, where the roof really steps, pieces: [height, height it stands on, outline, holes...], outlines in fifths of a metre.
A piece that stands on 0 goes down to the street, one that stands on more is a penthouse on the roof, and one with height 0 is an open courtyard.
Heights are metres above the ground around the building, to the top of the wall. Buildings that went up after the scan are left out, and pack.py estimates those."""
import json,sys,math
import numpy as np, shapely
from shapely.geometry import Polygon,box
from shapely import affinity
from scipy import ndimage
S=sys.argv[1]; R=1500; pts=lambda r:list(zip(r[::2],r[1::2]))
M=json.load(open(S+'/heights.json')); top=np.load(S+'/surface.npz')['top'].astype(float)/100; top[top<-300]=np.nan
far,near=ndimage.distance_transform_edt(np.isnan(top),return_indices=True); top=top[tuple(near)]        # far: metres to the nearest reading. A dark or wet roof can send nothing back
NEW=set(json.load(open('data/new.json')))        # where one building has replaced another since the scan, found by hand
def cost(v): return v.var()*len(v)
def cut(z,ok,a0,b0,least,out,dep=0):
    """Split a grid of heights along the straight line that explains the most, again and again."""
    v=z[ok]
    if len(v)<least*2 or dep>7: out.append((a0,b0,z.shape,float(np.median(v)) if len(v) else 0)); return
    c=cost(v); best=(0,)
    for ax in(0,1):
        n=z.shape[ax]
        for s in range(4,n-3,1 if n<60 else 2):
            p=(slice(None,s),slice(None)) if ax==0 else (slice(None),slice(None,s)); q=(slice(s,None),slice(None)) if ax==0 else (slice(None),slice(s,None))
            A,B=z[p][ok[p]],z[q][ok[q]]
            if len(A)<least or len(B)<least: continue
            g=c-cost(A)-cost(B)
            if g>best[0]: best=(g,ax,s,p,q)
    if best[0]<max(300,.5*len(v)): 
        out.append((a0,b0,z.shape,float(np.median(v)))); return
    _,ax,s,p,q=best; cut(z[p],ok[p],a0,b0,least,out,dep+1); cut(z[q],ok[q],a0+(s if ax==0 else 0),b0+(s if ax==1 else 0),least,out,dep+1)
TOL={4251986:7}        # the Philcade: one crown runs around the whole roof, so its small steps count as one level
def roofs(P,g,tol=1.3):
    """Pieces of one outline: [[height, polygon]]. The cuts run along the building's own walls."""
    r=P.exterior.coords; e=max(((math.dist(a,b),math.atan2(b[1]-a[1],b[0]-a[0])) for a,b in zip(r,r[1:])))[1]; o=P.centroid
    Q=affinity.rotate(P,-e,origin=o,use_radians=True); x0,y0,x1,y1=Q.bounds; nx,ny=math.ceil(x1-x0),math.ceil(y1-y0)
    X,Y=np.meshgrid(np.arange(nx)+.5+x0,np.arange(ny)+.5+y0); c,s=math.cos(e),math.sin(e); wx=o.x+(X-o.x)*c-(Y-o.y)*s; wy=o.y+(X-o.x)*s+(Y-o.y)*c
    # the map sits about a metre west of the scan here
    z=ndimage.map_coordinates(top,[wy+R-.9,wx+R+.5],order=0,mode='nearest')-g; z=ndimage.median_filter(z,3); ok=shapely.contains_xy(Q.buffer(-.7),X,Y)
    if ok.sum()<12: return None
    out=[]; cut(z,ok,0,0,max(30,min(80,.025*P.area)),out); L=[[h,box(x0+b,y0+a,x0+b+w,y0+a+t)] for a,b,(t,w),h in out]
    # pieces at the same height that touch become one
    go=True
    while go:
        go=False
        for i in range(len(L)):
            for j in range(i):
                if abs(L[i][0]-L[j][0])<max(tol,.025*L[i][0]) and L[i][1].intersection(L[j][1]).length>2:
                    A,B=L[i],L[j]; L[j]=[(A[0]*A[1].area+B[0]*B[1].area)/(A[1].area+B[1].area),shapely.union(A[1],B[1])]; L.pop(i); go=True; break
            if go: break
    # a sliver joins the neighbour it shares the longest edge with
    while len(L)>1:
        i=min(range(len(L)),key=lambda i:L[i][1].buffer(-1.6).area); A=L[i]
        if A[1].buffer(-1.6).area>18: break
        j=max((j for j in range(len(L)) if j!=i),key=lambda j:(A[1].intersection(L[j][1]).length,L[j][1].area)); L[j]=[L[j][0],shapely.union(L[j][1],A[1])]; L.pop(i)
    # a small raised part is a penthouse on the roof it touches most, not a building of its own
    L=[[h,0,b] for h,b in L]; go=True
    while go:
        go=False
        for A in sorted((q for q in L if not q[1]),key=lambda q:-q[0]):
            n=[(A[2].intersection(B[2]).length,B) for B in L if B is not A and not B[1] and 0<A[0]-B[0]<11.5 and B[0]>4 and A[2].area<.5*B[2].area]
            if not n: continue
            l,B=max(n,key=lambda q:q[0])
            if l>.34*A[2].length: A[1]=B[0]; B[2]=shapely.union(A[2],B[2]); go=True; break
    o2=[]
    for h,u,b in L:
        q=affinity.rotate(shapely.intersection(b,Q),e,origin=o,use_radians=True).buffer(-.05).buffer(.05,join_style='mitre')
        for w in getattr(q,'geoms',[q]):
            if w.geom_type=='Polygon' and w.area>12: o2.append([h,u,w.simplify(.25)])
    return o2
res={}; new=[]; stat=dict(one=0,cut=0,pieces=0,none=0)
if __name__=='__main__':
    D=json.load(open('data/tulsa.json'))['f']; ALL=[shapely.make_valid(Polygon(pts(r[0]))) for k,i,t,g in D if k=='a' and ('building' in t or i==256986585) for r in g]; T=shapely.STRtree(ALL)
    for k,i,t,G in D:
        if k!='a' or ('building' not in t and i!=256986585) or str(i) in NEW: continue
        for j,rings in enumerate(G):
            key=f'{i}.{j}' if j else str(i); m=M.get(key); P=shapely.make_valid(Polygon(pts(rings[0]),[pts(r) for r in rings[1:] if len(r)>=8]))
            if not m or 'z' not in m or m['n']<12 or P.geom_type!='Polygon': stat['none']+=1; continue
            g=m['g'][1]; z=m['z']
            # some outlines run underneath a smaller building, like the podium under BOK Tower. Leave that one out
            inner=[ALL[n] for n in T.query(P) if ALL[n].area<P.area*.8 and ALL[n].intersection(P).area>max(20,.5*ALL[n].area)]
            if inner:
                W=P.difference(shapely.union_all(inner).buffer(.6)); W=max(getattr(W,'geoms',[W]),key=lambda w:w.area)
                if W.geom_type=='Polygon' and W.area>60: P=W; print('around another:',key,t.get('name'),round(P.area))
            b=[int(v)+R for v in P.bounds]; X,Y=np.meshgrid(np.arange(b[0],b[2]+1)+.5-R,np.arange(b[1],b[3]+1)+.5-R); w=shapely.contains_xy(P,X,Y)
            gap=(far[b[1]:b[3]+1,b[0]:b[2]+1][w]>2.3).mean() if w.any() else 0
            if gap>.12: print('hole in the scan:',key,t.get('name'),round(P.area),f'{gap:.0%}',z[4])
            if gap>.25: stat['none']+=1; continue
            church=t.get('building') in('church','cathedral') or t.get('amenity')=='place_of_worship'; L=roofs(P,g,TOL.get(i,1.3)) if P.area>150 else None
            if z[4]<2.2 or L and sum(h*w.area for h,_,w in L)<2.6*P.area: new.append((key,round(P.area),t.get('name') or t.get('building'),z[4],z[7])); continue
            # a pitched roof with towers doesn't come in flat steps: one height, for the walls up to where most of the roof is
            if church and L: z=[float(np.average([q[0] for q in L if q[0]>3] or [z[4]],weights=[q[2].area for q in L if q[0]>3] or [1]))]*10; L=None
            if inner and L: z=[float(np.average([q[0] for q in L],weights=[q[2].area for q in L]))]*10
            if L and len(L)>1 and max(q[0] for q in L)-min(q[0] for q in L)>2.4:
                res[key]=[[round(h,1) if h>2.2 else 0,round(u,1)]+[[round(v*5) for p in list(r.coords)[:-1] for v in p] for r in [w.exterior,*w.interiors]] for h,u,w in L]; stat['cut']+=1; stat['pieces']+=len(L)
            else: res[key]=round(z[4],1); stat['one']+=1
    json.dump(res,open('data/roofs.json','w'),separators=(',',':')); print(stat); print('not there in 2017?',len(new)); [print(' ',n) for n in sorted(new,key=lambda n:-n[1])[:40]]
