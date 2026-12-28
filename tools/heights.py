"""Measure every building from a laser scan flown over Tulsa: how high the ground is, and how high the roof.
The scan is public: U.S. Geological Survey, 3D Elevation Program, collected January to March 2017, about two points a square metre.
It is several gigabytes, so this runs on GitHub (.github/workflows/heights.yml), not on your computer.
Needs: pip install numpy scipy shapely pyproj 'laspy[lazrs]' requests
Writes, into the folder given:
  heights.json   for each building outline: points, ground (low, middle, high), roof heights at several percentiles, and the levels its roof has
  ground.json    ground height every 20 metres
  surface.npz    the top of everything, every metre, in centimetres above sea level, for a closer look at stepped roofs"""
import json,sys,os,time,tempfile
import numpy as np, shapely
from shapely.geometry import Polygon
from pyproj import Transformer
from scipy import ndimage
LAT,LON,KY,KX=36.1525,-95.9905,110944,89887      # where 0,0 is, and metres in a degree here (the same as finder.js)
R=1500; WORK='OK_Woodward_UTM15_B6_2016'
OUT=sys.argv[1]; LOCAL=sys.argv[2:]              # las files of your own, for a test
os.makedirs(OUT,exist_ok=True)
pts=lambda r:list(zip(r[::2],r[1::2]))
def outlines():
    o=[]
    for k,i,t,g in json.load(open('data/tulsa.json'))['f']:
        if k!='a' or not('building' in t or 'building:part' in t): continue
        for j,rings in enumerate(g):
            P=shapely.make_valid(Polygon(pts(rings[0]),[pts(r) for r in rings[1:] if len(r)>=8]))
            if P.area>=18 and max(abs(P.centroid.x),abs(P.centroid.y))<R-20: o.append((f'{i}.{j}' if j else str(i),P))
    return o
def tiles():
    import requests
    box=','.join(f'{v:.5f}' for v in(LON-R/KX,LAT-R/KY,LON+R/KX,LAT+R/KY)); found={}
    for off in range(0,1000,100):
        for n in range(6):
            r=requests.get('https://tnmaccess.nationalmap.gov/api/v1/products',params=dict(datasets='Lidar Point Cloud (LPC)',bbox=box,max=100,offset=off,outputFormat='JSON'),timeout=120)
            if r.ok: break
            time.sleep(10*(n+1))
        q=r.json(); it=q.get('items',[])
        for p in it: found[p['downloadURL']]=(p.get('sizeInBytes') or 0,p['title'],p.get('publicationDate'))
        if len(it)<100: break
    for u,v in sorted(found.items()): print(v,u)
    mine=[u for u in found if WORK in u]; print(len(found),'tiles over the area,',len(mine),'from',WORK,flush=True)
    for u in sorted(mine):
        f=tempfile.NamedTemporaryFile(suffix='.laz',delete=False); print('get',u.split('/')[-1],flush=True)
        for n in range(5):
            try:
                with requests.get(u,stream=True,timeout=300) as r:
                    r.raise_for_status(); f.seek(0); f.truncate()
                    for c in r.iter_content(1<<20): f.write(c)
                break
            except Exception as e: print('again',e,flush=True); time.sleep(15*(n+1))
        else: raise SystemExit('could not download '+u)
        f.close(); yield f.name; os.unlink(f.name)
def main():
    import laspy
    B=outlines(); print(len(B),'outlines'); C=.5; N=int(2*R/C)
    # which building each half metre belongs to, pulled in from the walls so that no point beside a building counts as roof
    own=np.zeros((N,N),np.int32)
    for n,(k,P) in enumerate(B,1):
        q=P.buffer(-.8); q=q if q.area>P.area*.35 else P.buffer(-.3)
        x0,y0,x1,y1=q.bounds; i0,i1=int((x0+R)/C),int((x1+R)/C)+1; j0,j1=int((y0+R)/C),int((y1+R)/C)+1
        X,Y=np.meshgrid((np.arange(i0,i1)+.5)*C-R,(np.arange(j0,j1)+.5)*C-R); m=shapely.contains_xy(q,X,Y); own[j0:j1,i0:i1][m]=n
    built=ndimage.binary_dilation(own>0,iterations=3)
    M=2*R; top=np.full((M,M),-32000,np.int32); G=600; gs=np.zeros((G,G)); gn=np.zeros((G,G)); ids=[];zs=[];seen=[0,{}]
    for path in(LOCAL or tiles()):
        with laspy.open(path) as f:
            crs=f.header.parse_crs() if not LOCAL else None; T=Transformer.from_crs(crs.sub_crs_list[0] if crs and crs.sub_crs_list else crs or 'EPSG:6344','EPSG:4326',always_xy=True)
            unit=1. if LOCAL else float(getattr(crs.axis_info[0],'unit_conversion_factor',1)); print(path if LOCAL else '',f.header.point_count,'points',crs and crs.name,unit,flush=True)
            for p in f.chunk_iterator(4_000_000):
                lon,lat=T.transform(np.asarray(p.x),np.asarray(p.y)); x=(lon-LON)*KX; y=(lat-LAT)*KY; z=np.asarray(p.z)*unit; c=np.asarray(p.classification)
                k=(np.abs(x)<R-1)&(np.abs(y)<R-1)&(c!=7)&(c!=18)&~np.asarray(p.withheld,bool); x,y,z,c=x[k],y[k],z[k],c[k]; seen[0]+=len(x)
                for a,b in zip(*np.unique(c,return_counts=True)): seen[1][int(a)]=seen[1].get(int(a),0)+int(b)
                np.maximum.at(top,((y+R).astype(int),(x+R).astype(int)),(z*100).astype(np.int32))
                g=c==2; j,i=((y[g]+R)/5).astype(int),((x[g]+R)/5).astype(int); np.add.at(gs,(j,i),z[g]); np.add.at(gn,(j,i),1)
                o=own[((y+R)/C).astype(int),((x+R)/C).astype(int)]; h=(o>0)&~g; ids.append(o[h]); zs.append(z[h].astype(np.float32))
    print(seen,flush=True); ids=np.concatenate(ids); zs=np.concatenate(zs); o=np.argsort(ids,kind='stable'); ids=ids[o]; zs=zs[o]
    # the ground, with what is under the buildings filled in from around them
    grd=np.where(gn>0,gs/np.maximum(gn,1),np.nan); w=np.isfinite(grd); near=ndimage.distance_transform_edt(~w,return_distances=False,return_indices=True); grd=grd[tuple(near)]; grd=ndimage.median_filter(grd,3)
    sharp=ndimage.gaussian_filter(grd,1); at=lambda x,y:ndimage.map_coordinates(sharp,[(np.asarray(y)+R)/5-.5,(np.asarray(x)+R)/5-.5],order=1,mode='nearest')
    res={}; e=np.searchsorted(ids,np.arange(len(B)+2)); P_=[2,5,10,25,50,75,90,95,98,100]
    for n,(k,P) in enumerate(B,1):
        z=zs[e[n]:e[n+1]]; q=P.buffer(2.5).exterior if P.geom_type=='Polygon' else P.convex_hull.buffer(2.5).exterior; s=[q.interpolate(d) for d in np.arange(0,q.length,3)]; a=at([p.x for p in s],[p.y for p in s]); g=float(np.median(a))
        r=dict(n=int(len(z)),a=round(P.area),g=[round(float(v),1) for v in(a.min(),g,a.max())],x=round(P.centroid.x),y=round(P.centroid.y))
        if len(z)>4:
            r['z']=[round(float(v)-g,1) for v in np.percentile(z,P_)]
            # flat levels: heights that many points share
            h=np.histogram(z-g,bins=np.arange(0,230,.5))[0]; h=np.convolve(h,[1,1,1],'same'); L=[]
            while len(L)<6:
                b=int(h.argmax()); 
                if h[b]<max(4,.04*len(z)): break
                m=np.abs(z-g-(b*.5+.25))<.8; L.append([round(float(np.median(z[m])-g),1),round(float(m.mean()),2)]); h[max(0,b-4):b+5]=0
            r['l']=L
        res[k]=r
    json.dump(res,open(OUT+'/heights.json','w'),separators=(',',':'))
    v=np.arange(-R+10,R,20.); X,Y=np.meshgrid(v,v); json.dump(dict(first=-R+10,step=20,n=len(v),dm=[int(round(q*10)) for q in at(X.ravel(),Y.ravel())]),open(OUT+'/ground.json','w'),separators=(',',':'))
    np.savez_compressed(OUT+'/surface.npz',top=top.astype(np.int32)); print('measured',sum('z' in r for r in res.values()),'of',len(res))
main()
