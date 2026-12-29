"""Everything public about one patch of Tulsa outside downtown: outlines from OpenStreetMap, heights from the 2017 laser scan, and an aerial photo to check them against.
  python3 tools/area.py OUT X0 Y0 X1 Y1       metres from the corner at 0,0 (x east, y north), the same as everywhere else here
It runs by hand on GitHub (.github/workflows/area.yml) or on your computer. Needs what tools/heights.py needs.
  map.json      ways and areas with their tags, corners in metres   (OpenStreetMap contributors, ODbL)
  surface.npz   top: the highest thing in each half metre, and ground: the ground every 2 metres, both in centimetres above sea level   (USGS 3DEP, public domain)
  photo.jpg     the same patch from above, north up   (USDA NAIP through the USGS, public domain)"""
import sys,os,json
OUT,X0,Y0,X1,Y1=sys.argv[1],*map(float,sys.argv[2:6]); os.environ['FAR']='skip'
import numpy as np, requests, laspy
from scipy import ndimage
from pyproj import Transformer
sys.argv=[sys.argv[0],OUT,'none']; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import heights as H
LAT,LON,KY,KX=H.LAT,H.LON,H.KY,H.KX; m2=lambda lon,lat:((np.asarray(lon)-LON)*KX,(np.asarray(lat)-LAT)*KY); g2=lambda x,y:(LON+x/KX,LAT+y/KY)
W,S=g2(X0,Y0); E,N=g2(X1,Y1); os.makedirs(OUT,exist_ok=True); UA={'User-Agent':'tulsa3d (github.com/mexicanamerican/tulsa3d)'}
# --- outlines
q=f'[out:json][timeout:90];(nwr["building"]({S},{W},{N},{E});nwr["building:part"]({S},{W},{N},{E});way["highway"]({S},{W},{N},{E});way["barrier"]({S},{W},{N},{E});nwr["amenity"]({S},{W},{N},{E});nwr["shop"]({S},{W},{N},{E});nwr["natural"]({S},{W},{N},{E});nwr["waterway"]({S},{W},{N},{E});nwr["water"]({S},{W},{N},{E});nwr["leisure"]({S},{W},{N},{E});nwr["landuse"]({S},{W},{N},{E});nwr["tourism"]({S},{W},{N},{E});nwr["man_made"]({S},{W},{N},{E});nwr["historic"]({S},{W},{N},{E}););out geom;'
for u in('https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter','https://overpass.private.coffee/api/interpreter'):
    try:
        r=requests.post(u,data={'data':q},headers=UA,timeout=120); r.raise_for_status(); D=r.json()['elements']; break
    except Exception as e: print(u,e,flush=True); D=[]
line=lambda g:[round(float(v),2) for p in g if p for v in m2(p['lon'],p['lat'])]; o=[]
for e in D:
    t=e.get('tags',{})
    if e['type']=='node': o.append(dict(k='n',id=e['id'],t=t,g=line([e])))
    elif e['type']=='way': o.append(dict(k='w',id=e['id'],t=t,g=line(e['geometry'])))
    else: o.append(dict(k='r',id=e['id'],t=t,g=[[m['role'],line(m['geometry'])] for m in e['members'] if m.get('geometry')]))
json.dump(o,open(OUT+'/map.json','w'),separators=(',',':')); print(len(o),'things on the map',flush=True)
# --- the photo from above
w=min(4000,int((X1-X0)/.2)); h=int(w*(Y1-Y0)/(X1-X0))
try:
    r=requests.get('https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer/exportImage',params=dict(bbox=f'{W},{S},{E},{N}',bboxSR=4326,imageSR=4326,size=f'{w},{h}',format='jpg',f='image'),headers=UA,timeout=180); r.raise_for_status(); open(OUT+'/photo.jpg','wb').write(r.content); print('photo',len(r.content),flush=True)
except Exception as e: print('photo',e,flush=True)
# --- the scan
R=max(X1-X0,Y1-Y0)/2; H.LON,H.LAT=g2((X0+X1)/2,(Y0+Y1)/2); C=.5; nx,ny=int((X1-X0)/C),int((Y1-Y0)/C); top=np.full((ny,nx),-32000,np.int32); gx,gy=nx//4,ny//4; gs=np.zeros((gy,gx)); gn=np.zeros((gy,gx)); T=Transformer.from_crs('EPSG:3857','EPSG:4326',always_xy=True)
for f in H.tiles(R):
    p=laspy.read(f); lon,lat=T.transform(np.asarray(p.x),np.asarray(p.y)); x,y=m2(lon,lat); z=np.asarray(p.z); c=np.asarray(p.classification); k=(x>X0)&(x<X1)&(y>Y0)&(y<Y1)&(c!=7)&(c!=18); x,y,z,c=x[k],y[k],z[k],c[k]
    j,i=np.minimum(((y-Y0)/C).astype(int),ny-1),np.minimum(((x-X0)/C).astype(int),nx-1); np.maximum.at(top,(j,i),(z*100).astype(np.int32)); g=c==2; b,a=np.minimum(j[g]//4,gy-1),np.minimum(i[g]//4,gx-1); np.add.at(gs,(b,a),z[g]); np.add.at(gn,(b,a),1)
g=np.where(gn>0,gs/np.maximum(gn,1),np.nan); n=ndimage.distance_transform_edt(~np.isfinite(g),return_distances=False,return_indices=True); g=ndimage.median_filter(g[tuple(n)],3)
np.savez_compressed(OUT+'/surface.npz',top=top,ground=(g*100).astype(np.int32),box=np.array([X0,Y0,X1,Y1])); print('seen',(top>-32000).mean(),'ground',g.min(),g.max())
