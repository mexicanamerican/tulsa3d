"""Turn the OpenStreetMap cut of downtown Tulsa into one small file the page can read.
Units: metres from the corner near 5th and Boston (x east, y north), stored as fifths of a metre."""
import json,re,math,gzip,heapq,hashlib
from collections import defaultdict
import shapely
from shapely.geometry import LineString,Polygon,MultiLineString,box,Point
D=json.load(open('data/tulsa.json')); F=D['f']; Q=5
q=lambda v:int(round(v*Q)); rnd=lambda i,s=0:int(hashlib.md5(f'{i}{s}'.encode()).hexdigest()[:8],16)/2**32
# the map draws this garage over the office beside it, and the two walls flickered: stop it at the office's back wall
for f in F:
    if f[1]==20802516: f[3][0][0]=[436.8,544,456,497.5,506.7,519.4,487.8,565,436.8,544]
pts=lambda r:list(zip(r[::2],r[1::2]))
def enc(p):
    o=[];lx=ly=0
    for x,y in p: X,Y=q(x),q(y); o+=[X-lx,Y-ly]; lx,ly=X,Y
    return o
num=lambda s:float((re.findall(r'[\d.]+',str(s or '')) or [0])[0])
# facade styles: 0 brick 1 pinstripe steel 2 glass 3 garage 4 shop 5 house 6 stone,few windows 7 deco piers 8 bands 9 industrial
# heights measured from the 2017 laser scan (tools/heights.py, then tools/roofs.py). H is for what the scan can't tell: BOK Tower's crown, which is modelled to the published 667 feet,
# buildings that went up later, and Cain's and three shops, built from photos to within half a metre of the scan. A height the map gives comes next, then its floors, and a guess comes last
ROOF=json.load(open('data/roofs.json')); H={245142481:203.3,1324007434:47,1093697769:24,1117263306:18,60965751:5.4,250495287:6,250495291:6.3,250495288:5.6}; how=defaultdict(int)
ST={245142481:1,60965501:1,60965490:8,60964203:7,60964204:8,60964207:2,60964208:2,60964214:2,250496672:2,256986585:8,60965508:7,905691916:7,
    60964215:6,60965504:6,10655301:6,324093534:6,109335269:6,60964209:6,60965491:6,60965751:4,60964202:6,250492418:2,316001561:8,60965497:6,107780802:7,244095390:7,250493809:8}
NAME={int(i):a or b for i,a,b in re.findall(r'''^ (\d+):\{(?:.*?,)?n:(?:'([^']+)'|"([^"]+)")''',open('cities/tulsa/heroes.js').read(),re.M)}   # n:'Name' in a recipe beats the map's name
HERO=set(int(m) for m in re.findall(r'^ (\d+):\{',open('cities/tulsa/heroes.js').read(),re.M))
CUSTOM={60964213,60964211,4127376}            # modelled by hand in the page
SKIP={60965491*0,210309604,239292559}     # the last one is the old outline of a warehouse the map now has as four buildings, the Guthrie and Dylan centers among them
COL={60965508:0xb9a287,60964203:0xd9d4c8,60965490:0x5b4a3c,60965501:0xece9e2,245142481:0xb9bdc2,60964204:0x9c5f45,60965486:0xcdb591,60965504:0xd8cdb4,10655301:0xa4553f,
     324093534:0xd9ceb5,60965751:0x9a5a44,495944559:0x8d4433,4251986:0xb58a62,60964214:0x7f95a3,250496672:0x9db4c4,60964207:0xc9c4b8,60964208:0xc9c4b8,905691916:0xd6cfc0,250249035:0xcfc4ad}
# the Philtower by hand, from the same scan: a 43 metre block with a court open to 5th Street, a shoulder, and the tower. Its tiled roof is in landmarks.js. Metres from the middle, along the street grid
def local(o,*b): c,s=math.cos(.405),math.sin(.405); return lambda u0,u1,v0,v1:Polygon([(o[0]+u*c-v*s,o[1]+u*s+v*c) for u,v in((u0,v0),(u1,v0),(u1,v1),(u0,v1))])
def philtower(P):
    L=local((165.5,-29)); court=L(-5,4.5,-20,-9.6); tower=L(-12,10,-11.4,8.7).difference(court); sh=L(-16.5,14.5,-11.4,9.6).difference(court); base=P.difference(court)
    ring=lambda g:[v for x,y in list(shapely.geometry.polygon.orient(g).exterior.coords)[:-1] for v in(x*5,y*5)]
    parts=lambda g:[w for w in getattr(g,'geoms',[g]) if w.area>4]
    return [[83.2,0,ring(tower)]]+[[57.6,0,ring(w)] for w in parts(sh.difference(tower))]+[[43,0,ring(w)] for w in parts(base.difference(sh))]+[[10.2,0,ring(P.intersection(court))]]
# the Mayo Hotel the same way: a U around a light court that is open to the north, low wings behind, a penthouse and the lift house. The scan puts its front 3 metres closer to 5th Street than the map does
def mayo():
    L=local((-146.23,-183.35)); ring=lambda g:[v for x,y in list(shapely.geometry.polygon.orient(g).exterior.coords)[:-1] for v in(x*5,y*5)]
    return [[h,u,ring(g)] for h,u,g in((67.4,0,shapely.unary_union([L(-21.9,21.9,0,28.7),L(-21.9,-4.4,28.6,48.8)])),(76.7,66.6,L(4.4,17,13,28.5)),(70.3,66.6,L(-6.8,4.3,8,28.5)),(24.3,0,L(5.5,21.9,28.7,38.7)),(18.5,0,L(5.5,21.9,38.7,48.6)),(14.4,0,L(-4.4,5.5,28.7,48.6)))]
# a roof sunk behind its own outer wall, or a pitched one the scan saw as steps, is one plain box: everything above the first number, at the second
BOX={250492415:(40,52.3),60964202:(12.5,13.2)}
# Union Depot: the drawn building is in cities/tulsa/depot.js. These are plain blocks inside its walls that hold up the roofs, away from the hall and the concourse you can walk into.
# The ground beside it is 1.3 metres lower than the scan's middle value, which counts the bridge deck on its west side
def depot():
    L=local((-20,451)); ring=lambda g:[v for x,y in list(shapely.geometry.polygon.orient(g).exterior.coords)[:-1] for v in(x*5,y*5)]
    return [[h,u,ring(g)] for h,u,g in((15.05,0,L(-.5,27.2,-14.3,2.2)),(10.35,0,L(-20.5,26.9,-20.2,-14.3)),(9.5,0,L(2.3,24.0,2.2,17.1)))]
def box_(i,rf):
    lo,h=BOX[i]; g=shapely.unary_union([Polygon(pts(p[2])).buffer(.6,join_style=2) for p in rf if p[0]>lo]).buffer(-.6,join_style=2); g=max(getattr(g,'geoms',[g]),key=lambda w:w.area)
    return [[h,0,[v for x,y in list(shapely.geometry.polygon.orient(Polygon(g.exterior).simplify(1)).exterior.coords)[:-1] for v in(round(x),round(y))]]]+[p for p in rf if p[0]<=lo]
B=[];names={};IDS=[]
for k,i,t,g in F:
    if k=='a' and i in NAME: t['name']=NAME[i]
for k,i,t,g in F:
    if k!='a' or not('building' in t or 'building:part' in t) or i in SKIP or i in CUSTOM: continue
    if t.get('building')=='roof' : continue
    part='building:part' in t and i!=256986585
    if part: continue
    b=t.get('building','yes'); lv=num(t.get('building:levels')); am=t.get('amenity','')
    for j,rings in enumerate(g):
        P=Polygon(pts(rings[0]))
        if P.area<18: continue
        cx,cy=P.centroid.x,P.centroid.y; core=abs(cx)<650 and -900<cy<900
        garage=b in('parking','garages') and P.area>700 or am=='parking'
        rf=ROOF.get(f'{i}.{j}' if j else str(i)); pc=None; rf=philtower(P) if i==60965508 else mayo() if i==60965486 else depot() if i==324093534 else box_(i,rf) if i in BOX else rf; how['measured' if rf and i not in H else 'known' if i in H or 'height' in t else 'floors' if lv else 'guess']+=1
        if i in H: h=H[i]
        elif rf: h=rf if not isinstance(rf,list) else max(p[0] for p in rf if p[1]==0 and Polygon(pts(p[2])).area/25>.12*P.area)
        elif 'height' in t: h=num(t['height'])
        elif lv: h=lv*(3.1 if garage else 3.35 if b in('apartments','hotel','residential') else 3.9)+1.2
        elif garage: h=13+rnd(i)*7
        elif b in('house','detached','residential','garage','shed','carport') or (b=='yes' and P.area<260 and not core): h=4.4+rnd(i)*2.4
        elif b in('church','cathedral','school','university','hospital'): h=11+rnd(i)*6
        elif b in('office','government','apartments','hotel','civic'): h=(9 if P.area<900 else 15)+rnd(i)*9
        elif P.area>2500: h=8+rnd(i)*4
        else: h=5+rnd(i)*(4.5 if core else 2.5)
        if i in ST: s=ST[i]
        elif garage: s=3
        elif h>60: s=7
        elif b in('house','detached','garage','shed','carport') or (P.area<260 and not core and h<7.5): s=5
        elif b in('church','cathedral'): s=6
        elif b in('industrial','warehouse','hangar'): s=9 if not core else 0
        elif h<9.5: s=4
        elif b in('hospital',): s=8
        else: s=[0,0,7,8,0][int(rnd(i,'s')*5)] if h<38 else 7
        # the scan sees the roof; the wall stands a little above it. On a house the wall stops short of it, because the roof slopes
        if rf and i not in H:
            wall=lambda z,a: max(2.4,z-1.3) if s==5 else z+(0 if a<120 or math.hypot(cx,cy)>1150 else 1.3 if z>25 else .85)
            if isinstance(rf,list) and s!=5: pc=[[q(wall(p[0],Polygon(pts(p[2])).area/25)) if p[0] else 0,q(p[1])]+[enc([(x/5,y/5) for x,y in pts(r)]) for r in p[2:]] for p in sorted(rf,key=lambda p:(p[1]>0,p[0]!=h,-p[0]))]
            h=wall(h,P.area); h=pc[0][0]/5 if pc else h
        col=COL.get(i,0)
        if i in(262282795,20044286): s=8
        IDS.append(i); B.append([q(h),s,col,[enc(pts(r)) for r in rings],int(rnd(i,'c')*255),t.get('name','')]+([i if i in HERO else 0]+([pc] if pc else []) if i in HERO or pc else []))
        if 'name' in t and (core or h>25): names[t['name']]=[round(cx),round(cy),round(h)]
# far boxes: cx,cy,w,d,angle,h
far=[]
for x0,y0,x1,y1,x2,y2,lv,ar in D['far']:
    w=math.hypot(x1-x0,y1-y0); d=math.hypot(x2-x1,y2-y1)
    if w<3 or d<3: continue
    n=num(lv); h=n*3.5+1 if n else (4+rnd(x0*7+y0)*2.5 if ar<330 else 6+rnd(x0*7+y0)*4)
    if math.hypot((x0+x2)/2+62,(y0+y2)/2+1682)<17: continue   # University Club Tower is modelled by hand, and it is round
    f=min(1,math.sqrt(ar/(w*d)))
    far.append([round((x0+x2)/2),round((y0+y2)/2),round(w*f),round(d*f),round(math.degrees(math.atan2(y1-y0,x1-x0))),round(h)])
# roads with heights: bridges lifted, ramps fall away along the network
VEH={'motorway':0,'trunk':0,'primary':1,'secondary':1,'tertiary':2,'unclassified':3,'residential':3,'living_street':3,'motorway_link':4,'trunk_link':4,'primary_link':4,'secondary_link':4,'tertiary_link':4,'service':5,'pedestrian':6,'footway':6,'construction':3}
W=[3.6,3.4,3.4,4.2,5.2,5,5]
roads=[];adj=defaultdict(list);top={}
ky=lambda x,y:(round(x,1),round(y,1))
for k,i,t,g in F:
    if k!='w': continue
    h=t.get('highway'); r=t.get('railway')
    if h in VEH: c=VEH[h]
    elif r=='rail': c=7
    else: continue
    if t.get('tunnel') in('yes','building_passage') and c in(5,6): continue
    if c==6 and not t.get('bridge'): continue
    p=[ky(*a) for a in pts(g)]; L=num(t.get('lanes'))
    if c==0: w=(L or 2)*3.7+4.5
    elif c==1: w=(L or 4)*3.4+1
    elif c==2: w=(L or 2)*3.6+3
    elif c==3: w=(L or 2)*3.2+2.4
    elif c==4: w=(L or 1)*4+2.4
    elif c==5: w=5
    elif c==6: w=5 if h=='pedestrian' or 'Boston' in t.get('name','') else 3.4
    else: w=3
    br=t.get('bridge') not in(None,'no'); ly=max(1,min(3,num(t.get('layer')) or 1))
    grade=.045 if c in(0,4) else .02 if c==7 else .075
    roads.append(dict(c=c,w=w,p=p,o=t.get('oneway') in('yes','1'),n=t.get('name',''),br=br,ref=t.get('ref','')))
    for a,b in zip(p,p[1:]):
        l=math.dist(a,b); adj[a].append((b,l*grade)); adj[b].append((a,l*grade))
    if br:
        for a in p: top[a]=max(top.get(a,0),6.2*ly)
heap=[(-h,a) for a,h in top.items()]; heapq.heapify(heap); Z={}
while heap:
    h,a=heapq.heappop(heap); h=-h
    if a in Z: continue
    Z[a]=h
    for b,d in adj[a]:
        if b not in Z and h-d>.25: heapq.heappush(heap,(-(h-d),b))
def dens(p):                       # keep ramps smooth
    o=[p[0]]
    for a,b in zip(p,p[1:]):
        n=max(1,int(math.dist(a,b)//30)) if Z.get(a,0)+Z.get(b,0)>0 else 1
        for j in range(1,n+1): o.append((a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n))
        for j in range(1,n): Z.setdefault(ky(*o[-1-n+j]),Z.get(a,0)+(Z.get(b,0)-Z.get(a,0))*j/n)
    return o
R=[]
for r in roads:
    p=r['p']; m=max(map(lambda a:max(abs(a[0]),abs(a[1])),p))
    if r['c']==5 and m>1300: continue
    near=min(max(abs(a[0]),abs(a[1])) for a in p)
    zs=[Z.get(a,0) for a in p]
    if max(zs)==0:
        ls=LineString(p).simplify(.15 if near<1300 else 1.2); p=list(ls.coords); zs=[]
    else:
        pp=dens(p); zs=[round(Z.get(ky(*a),0)*10) for a in pp]; p=pp
    R.append([r['c'],round(r['w']*10),1 if r['o'] else 0,1 if r['br'] else 0,enc(p),zs])
# junctions: plain asphalt patch plus crosswalk arms
NM=sorted({r['n'] for r in roads if r['n'] and r['c'] in(1,2,3)}); NI={n:i+1 for i,n in enumerate(NM)}
arm=defaultdict(dict)
for r in roads:
    if r['c'] not in(1,2,3): continue
    p=r['p']
    for a,b in zip(p,p[1:]):
        if a==b: continue
        an=math.atan2(b[1]-a[1],b[0]-a[0])
        for n,g in((a,an),(b,an+math.pi)):
            if abs(n[0])<1500 and abs(n[1])<1500: arm[n][round(math.degrees(g))%360]=(r['w'],NI.get(r['n'],0))
J=[]
for n,A in arm.items():
    if len(A)<3 or Z.get(n,0)>0: continue
    J.append([q(n[0]),q(n[1]),round(max(v[0] for v in A.values())*5)]+[v for g,w in A.items() for v in (g,round(w[0]*10),w[1])])
# car routes: long runs of each street, in driving direction
grp=defaultdict(list)
for r in roads:
    if r['c'] in(0,1,2,3) and (r['n'] or r['ref']) and min(max(abs(a[0]),abs(a[1])) for a in r['p'])<1900: grp[(r['n'] or r['ref'],r['c'] if r['c']==0 else 1,r['o'])].append(r)
T=[]
for (n,c,o),l in grp.items():
    m=shapely.line_merge(MultiLineString([r['p'] for r in l]),directed=o)
    for ln in getattr(m,'geoms',[m]):
        if ln.length<320: continue
        p=[ky(*a) for a in ln.coords]; zs=[round(Z.get(a,0)*10) for a in p]
        T.append([c,1 if o else 0,round(sum(r['w'] for r in l)/len(l)*10),enc(p),zs if max(zs) else []])
# ground cover
cat=lambda t:('water' if t.get('natural')=='water' or t.get('waterway')=='riverbank' or t.get('leisure')=='swimming_pool' or t.get('amenity')=='fountain' or t.get('landuse')=='basin' else
 'pitch' if t.get('leisure') in('pitch','track') else 'park' if t.get('leisure') in('park','garden','playground','dog_park','golf_course','common') or t.get('landuse') in('grass','cemetery','recreation_ground','village_green','forest','flowerbed','meadow','greenfield') or t.get('natural') in('wood','grassland','scrub') else
 'lot' if t.get('amenity')=='parking' and t.get('name')!='Williams South Garage' else 'sand' if t.get('natural')=='sand' else 'res' if t.get('landuse')=='residential' else None)
clip=box(-5200,-5200,5200,5200); G=defaultdict(list)
for k,i,t,g in F:
    if k!='a' or 'building' in t: continue
    c=cat(t)
    if not c or i==97318420: continue
    for rings in g:
        P=Polygon(pts(rings[0]),[pts(r) for r in rings[1:]]).buffer(0)
        if P.is_empty or P.area<60: continue
        d=P.distance(Point(0,0))
        if d>1500 and c in('lot','pitch','sand') : continue
        P=P.intersection(clip).simplify(.3 if d<1300 else 3)
        for o in getattr(P,'geoms',[P]):
            if o.geom_type=='Polygon' and o.area>50: G[c].append([enc(o.exterior.coords[:-1])]+[enc(r.coords[:-1]) for r in o.interiors if Polygon(r).area>40])
nodes=lambda f:[v for k,i,t,g in F if k=='n' and f(t) for v in (q(g[0]),q(g[1]))]
plaza=[g for k,i,t,g in F if i==97318420 and k=='a'][0][0][0]
# the lay of the land (tools/ground.py), each number as the step from what its neighbours to the west and south suggest
def slope():
    g=json.load(open('data/ground.json')); o=[]
    for a in(g['near'],g['far']):
        n=round(len(a)**.5); o.append([a[k]-(a[k-1] if k%n else 0)-(a[k-n] if k>=n else 0)+(a[k-n-1] if k%n and k>=n else 0) for k in range(n*n)])
    return o
out=dict(E=slope(),J=J,B=B,far=[v for f in far for v in f],R=R,T=T,G=G,tree=nodes(lambda t:t.get('natural')=='tree'),lamp=nodes(lambda t:t.get('highway')=='street_lamp'),sig=nodes(lambda t:t.get('highway')=='traffic_signals'),plaza=enc(pts(plaza)),names=NM)
s=json.dumps(out,separators=(',',':')); z=gzip.compress(s.encode(),9,mtime=0); open('cities/tulsa/city.gz','wb').write(z)
json.dump(names,open('data/names.json','w'),indent=0); assert len(IDS)==len(B); json.dump(IDS,open('data/ids.json','w'))
print({k:len(v) for k,v in out.items()},{k:len(v) for k,v in G.items()},'json',len(s),'gz',len(z)); print('heights',dict(how)); print('elevated',sum(1 for r in R if r[5]),'of',len(R),'maxz',max(max(r[5] or [0]) for r in R))
import collections; print(collections.Counter(b[1] for b in B))
print('routes',[ (t[0],t[1],len(t[3])//2) for t in T][:12])
