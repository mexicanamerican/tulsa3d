"""Cut downtown Tulsa out of the Oklahoma OpenStreetMap extract (ODbL)."""
import osmium, json, sys
from shapely import wkb
from shapely.geometry import mapping
W,S,E,N=-96.030,36.122,-95.952,36.182
fab=osmium.geom.WKBFactory(); out=[]
KEYS=('building','building:part','highway','railway','waterway','natural','leisure','landuse','amenity','man_made','tourism','historic')
fp=osmium.FileProcessor(sys.argv[1]).with_locations().with_areas()
for o in fp:
    t=o.tags
    if not any(k in t for k in KEYS): continue
    try:
        if o.is_node():
            if not o.location.valid(): continue
            if not(W<o.location.lon<E and S<o.location.lat<N): continue
            if not('name' in t or t.get('natural')=='tree' or t.get('highway') in('street_lamp','traffic_signals') ): continue
            g=wkb.loads(fab.create_point(o),hex=True); k='n'
        elif o.is_way():
            if 'building' in t or 'building:part' in t: continue
            a=[n for n in o.nodes if n.location.valid()]
            if not any(W<n.lon<E and S<n.lat<N for n in a): continue
            if not('highway' in t or 'railway' in t or 'waterway' in t): continue
            g=wkb.loads(fab.create_linestring(o),hex=True); k='w'
        elif o.is_area():
            if 'highway' in t and not 'building' in t: 
                if t.get('area')!='yes': continue
            g=wkb.loads(fab.create_multipolygon(o),hex=True); k='a'
            b=g.bounds
            if b[2]<W or b[0]>E or b[3]<S or b[1]>N: continue
        else: continue
    except Exception as e: continue
    out.append({'k':k,'id':o.orig_id() if o.is_area() else o.id,'t':dict((x.k,x.v) for x in t),'g':mapping(g)})
json.dump(out,open(sys.argv[2],'w')); print(len(out))
