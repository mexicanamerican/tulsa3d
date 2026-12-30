"""The engine on its own: a city with a map and a name, and no code. If this fails, something in src/ has started to need Tulsa.
   It borrows Tulsa's map, but not one line from cities/tulsa/*.js"""
import functools,http.server,json,pathlib,shutil,subprocess,sys,tempfile,threading
from playwright.sync_api import sync_playwright
import server
bad=[]
def ok(n,c,x=''):
    print('PASS' if c else 'FAIL',n,x if not c else '')
    if not c: bad.append(n)
D=pathlib.Path(tempfile.mkdtemp()); H=D/'home'; H.mkdir(); shutil.copy('cities/tulsa/city.gz',H)
(H/'city.json').write_text(json.dumps(dict(name='Plain City',town='Plain City',site='Plain3D',url='https://example.com/city/',lat=40.7,lon=-74.0,zone='America/New_York',station='KJFK',airport='the airport',grid=.405)))
subprocess.run(['node','--input-type=module','-e',f"import{{makeCity}}from'./city.mjs';makeCity('{H}/','{D}/out/',{{REPO:'https://example.com',BY:'A test'}})"],check=True)
server.ROOT=D/'out'; server.HANDLE=b''
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(server.H,directory=str(server.ROOT))); threading.Thread(target=s.serve_forever,daemon=True).start()
html=(D/'out/city/index.html').read_text(); ok('no Tulsa on the page',not any(w in html for w in('Tulsa','BOK',"Cain")))
with sync_playwright() as p:
    b=p.chromium.launch(args=server.ARGS)
    for w,h,phone in((390,720,True),(1280,760,False)):
        g=b.new_context(viewport={'width':w,'height':h},has_touch=phone,is_mobile=phone).new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)[:300])); g.on('console',lambda m:E.append(m.text[:300]) if m.type=='error' else None)
        g.add_init_script('window.__test=1'); g.goto(f'http://127.0.0.1:{s.server_port}/city/')
        try: g.wait_for_function('ready===true',timeout=120000)
        except Exception: ok(f'it opens at {w}',False,[g.inner_text('#lt'),E]); continue
        q=g.evaluate("()=>[CARDS.length,DOORS.length,info.length,PLACES.length,$('where').textContent,$('tour').hidden,roads.length]"); ok(f'it opens at {w}, with every mapped building and no cards',q[0]==0 and q[1]==0 and q[2]>50 and q[3]>50 and q[4]=='Plain City' and q[5] and q[6]>500,q)
        q=g.evaluate("""()=>{enter();const P=PLACES.find(p=>!p.big);goPlace(P);for(let i=0;i<200;i++)step(.033);const a=mode+'|'+$('nm').textContent;unpick();setMode('street');for(let i=0;i<120;i++)step(.033);const x=eg.x,y=eg.y;let far=0;for(let k=0;k<8&&far<20;k++){eg.a+=.8;for(let i=0;i<60;i++){walk(.15,0);step(.033)}far=Math.max(far,Math.hypot(eg.x-x,eg.y-y))}return[a.endsWith(P.n),mode,far,$('sub').textContent,town.walkers.length,town.cars.length]}""")
        ok(f'fly to a place, land and walk at {w}',q[0] and q[1]=='street' and q[2]>8 and q[3]=='On the street' and q[4]>50 and q[5]>50,q)
        q=g.evaluate("()=>{let n=0;for(const[x,y]of[[.5,.6],[.3,.7],[.7,.75],[.5,.3]]){const h=rayWalk(W*x,Hh*y);if(h)n++}pick(W/2,Hh*.75);for(let i=0;i<60;i++)step(.033);setMode('orbit');for(const h of[3,12,20.2]){setTime(h);step(.033)}stormOn(true);for(let i=0;i<60;i++)step(.05);stormOn(false);return n}"); ok(f'taps, night, day, sunset and a storm at {w}',q>0,q)
        g.evaluate("()=>{setTime(18);fly({x:20,y:40,z:60,d:900,a:2.2,p:.25},.1);for(let i=0;i<90;i++)step(.033);draw()}"); im=g.screenshot(); (D/f'{w}.png').write_bytes(im); ok(f'it draws a picture at {w}',len(im)>150000,len(im)); ok(f'no errors at {w}',not E,E[:4])
        if len(sys.argv)>1: shutil.copy(D/f'{w}.png',sys.argv[1]+f'-{w}.png')
    b.close()
shutil.rmtree(D); sys.exit(1 if bad else 0)
