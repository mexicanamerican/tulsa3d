"""Take the album's pictures again, from the same spots. tools/shots.json says, for each picture in site/album.json, where the camera stands (`shot`) and which files it shows (`of`).
   npm run pictures               retakes the ones whose files changed since they were taken
   npm run pictures -- cains bok  retakes these
   npm run pictures -- --check    only says which are out of date. npm test starts with this
In a shot: `eye` is a spot from the Go inside list, with `up`, `turn` and `tilt` from there. `air` is the flying camera: [east, north, height, how far back, from which side, how high up]. `wide` is the lens.
`hour` is the time, or `sunset` how many hours after sundown. Look at every new picture before you commit it: they stand on the front page.   pip install playwright pillow"""
import sys,json,io,hashlib,os,re
A=json.load(open('site/album.json')); S=json.load(open('tools/shots.json')); ask=[a for a in sys.argv[1:] if not a.startswith('-')]
PARTS={'kit','folk','fans','speed'}   # in cities/tulsa/rooms/, but not places
def stamp(s):   # comments don't show in a picture, so they don't make it old
    h=hashlib.sha256()
    for f in s['of']: h.update(re.sub(r'(?m)(^|\s)//.*$','',open(f).read()).encode())
    return h.hexdigest()[:12]
bad=[f"{p['img']}: no camera spot in tools/shots.json" for p in A if p['img'] not in S]
seen={f for s in S.values() for f in s['of']}
bad+=[f'{f[:-3]}: a place with no picture in the album' for f in sorted(os.listdir('cities/tulsa/rooms')) if f[:-3] not in PARTS and 'cities/tulsa/rooms/'+f not in seen]
old=[p for p in A if p['img'] in S and S[p['img']].get('taken')!=stamp(S[p['img']])]
if '--check' in sys.argv:
    for m in bad+[f"{p['img']}: changed since its picture was taken" for p in old]: print('  '+m)
    print('The album: '+(f'{len(bad)+len(old)} to fix. Run npm run pictures, and look at them' if bad or old else f'all {len(A)} pictures are up to date')); sys.exit(1 if bad or old else 0)
take=[p for p in A if p['img'] in ask] if ask else old
if not take: print('Every picture is up to date'); sys.exit()
sys.path.insert(0,'tests')
from server import serve,ARGS
from playwright.sync_api import sync_playwright
from PIL import Image
OUT=os.environ.get('OUT','site'); FAST=os.environ.get('FAST')
JS="""s=>{const D=Math.PI/180;let hold;
  if(s.air){const[x,y,z,d,a,p]=s.air;hold=()=>{blend=null;flight=null;Object.assign(cam,{x,y,z,d,a:a*D,p:p*D});Object.assign(goal,cam)}}
  else{const q=spotOf(s.eye);hold=()=>{Object.assign(city.eye,{h:1.68},q,{z:q.z+(s.up||0),a:q.a+(s.turn||0)*D,p:s.tilt===undefined?q.p:s.tilt*D});Object.assign(city.eg,city.eye);blend=null;flight=null;arrive=null}}
  hold();for(let i=0;i<(s.steps||8);i++){city.step(.033);hold()}place();camera.fov=s.wide||55;camera.clearViewOffset();camera.updateProjectionMatrix();camera.updateMatrixWorld();shadowAt=null;shadows();paintSky();city.draw()}"""
U=serve()
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    for k in take:
        s=S[k['img']]['shot']; w,h=k['size']; w,h=(w//2,h//2) if FAST else (w,h)
        g=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1 if FAST else 2); g.on('pageerror',lambda e:print('ERR',str(e)[:300])); g.add_init_script('window.__test=1'); g.goto(U+'/city/'); g.wait_for_function('window.city',timeout=180000)
        g.add_style_tag(content='body>*:not(canvas){display:none!important}'); g.evaluate("s=>{city.setTime(s.sunset===undefined?s.hour:SOL.set+s.sunset);scaleQ=1;resize();s.air?setMode('orbit'):city.inside(s.eye);if(s.storm)stormOn(true)}",s)
        if s.get('storm'): g.evaluate("s=>{for(let i=0;i<(s.rain||700);i++)city.step(.05);run=null;city.setTime(s.hour)}",s)
        for i in range(400):   # the rooms and people this picture needs
            g.evaluate('for(let i=0;i<12;i++)city.step(.04)'); g.wait_for_timeout(40)
            if g.evaluate('n=>n.every(k=>ROOMS[k]&&ROOMS[k].ok)',s.get('needs',[])) and i>8: break
        else: print('  still missing',g.evaluate('n=>n.filter(k=>!ROOMS[k]?.ok)',s['needs']))
        g.evaluate(JS,s); g.wait_for_timeout(300); g.evaluate('city.draw()'); im=Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize(tuple(k['size']),Image.LANCZOS); im.save(f"{OUT}/{k['img']}.jpg",quality=86,optimize=True,progressive=True); g.close()
        if OUT=='site': S[k['img']]['taken']=stamp(S[k['img']])
        print('took',k['img'])
    b.close()
if OUT=='site': open('tools/shots.json','w').write('{\n'+',\n'.join(f' {json.dumps(k)}: {json.dumps(v)}' for k,v in S.items())+'\n}\n'); os.system(sys.executable+' tools/album.py')
