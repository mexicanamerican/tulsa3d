"""Rooms and storm sounds arrive after the city does. This checks what happens in between, on slow and broken connections too."""
import io,sys,time
from PIL import Image
from playwright.sync_api import sync_playwright
from server import serve,ARGS,ROOT
bad=[]
def ok(n,c,x=''): print('PASS' if c else 'FAIL',n,x); c or bad.append(n)
U=serve(); ROOMS=('bok','cains','phil','phc','pyt','dome','church','mayo','depot','salt','phb')
with sync_playwright() as p:

    b=p.chromium.launch(args=ARGS+['--autoplay-policy=user-gesture-required'])
    E=[]; got=[]; slow={}
    # slow={'phil':seconds or 'fail'}
    def visit(path='/city/',real=False):
        got.clear(); c=b.new_context(viewport={'width':390,'height':700},is_mobile=True,has_touch=True); g=c.new_page(); g.on('pageerror',lambda e:E.append(str(e))); g.on('request',lambda r:got.append(r.url.split('/')[-1]))
        def room(r):
            k=r.request.url.split('/')[-1].split('.')[0]; s=slow.get(k)
            if s=='fail': r.abort()
            elif s=='hold': held.append(r)
            else: r.continue_()
        g.route('**/f/*.js*',room); g.add_init_script('window.__test=1;window.__lazy=1'); g.goto(U+path); g.wait_for_function('window.city',timeout=120000); return g
    held=[]
    def let_go():
        for r in held: r.continue_()
        held.clear()
    st=lambda n:g.evaluate(f"for(let i=0;i<{n};i++)city.step(.04)"); done=lambda *k:g.wait_for_function("k=>k.every(k=>city.rooms[k].ok)",arg=list(k),timeout=60000)
    hint=lambda:g.text_content('#hint')
    # an ordinary visit
    g=visit(); roomsGot=lambda:[x.split('.')[0] for x in got if x.split('.')[0] in ROOMS]
    ok('the city is on screen before any room has arrived',not g.evaluate("Object.values(city.rooms).some(r=>r.ok)") and g.is_visible('#go') and not any(f.endswith('.mp3') for f in got),got)
    st(200); g.wait_for_timeout(600); ok('nobody downloads a building just for opening the page',not roomsGot(),roomsGot()); g.evaluate("for(const k in city.rooms)headFor(k)"); done(*g.evaluate("Object.keys(city.rooms)")); ok('every one of them opens when asked',True)
    n=g.evaluate("city.R.info.programs.length"); g.tap('#go'); st(120)
    for k,r in (('ice','bok'),('floor','cains'),('phall','phil'),('parc','phc'),('yhall','pyt'),('droom','dome'),('cpews','church'),('mlobby','mayo'),('dhall','depot'),('slobby','salt'),('vhall','phb')): g.evaluate(f"city.inside('{k}')"); st(30); g.evaluate('city.draw()'); ok(f'{r}: nothing is left to prepare when you walk in',g.evaluate("city.R.info.programs.length")==n and g.evaluate('city.eye.in')==r); g.evaluate('city.outside()'); st(5)
    g.context.close()
    # in a hurry on a slow connection: straight to a door that has not loaded
    slow.update({k:'hold' for k in ROOMS}); g=visit(); g.tap('#go'); st(20); g.evaluate("city.goPlace(city.PLACES.find(p=>p.n==='Philtower'))"); st(260); g.tap('#pgi'); st(400)
    ok('a room that is still on its way: you wait at the door and are told so',not g.evaluate('city.eye.in') and 'Opening the doors' in hint(),hint())
    q=g.evaluate("(()=>{const d=city.doors.find(d=>d.in==='phil');return Math.hypot(city.eg.x-d.p[0],city.eg.y-d.p[1])})()"); ok('right outside it',q<14,round(q,1))
    slow.clear(); let_go(); g.wait_for_timeout(200); done('phil'); st(260); ok('and walk in as soon as it is ready',g.evaluate('city.eye.in')=='phil' and 'Opening' not in hint(),hint())
    g.context.close()
    slow.update(cains='hold'); g=visit(); g.tap('#go'); g.evaluate("city.inside('floor')"); st(10); a=g.evaluate('city.eye.in'),hint(); slow.clear(); let_go(); done('cains'); st(5); ok('a jump straight to the dance floor waits too, then goes',not a[0] and 'Opening' in a[1] and g.evaluate('city.eye.in')=='cains',a); g.context.close()
    slow.update(cains='hold'); g=visit(); g.tap('#go'); g.evaluate("city.inside('floor')"); st(5); g.evaluate("city.goPlace(city.PLACES.find(p=>p.n==='Guthrie Green'))"); slow.clear(); let_go(); done('cains'); st(200); ok('changing your mind while you wait is respected',not g.evaluate('city.eye.in') and g.inner_text('#nm')=='Guthrie Green'); g.context.close()
    # walking up to the door without pressing anything
    slow.update(phil='hold'); g=visit(); g.tap('#go'); g.evaluate("(()=>{const d=city.doors.find(d=>d.in==='phil');city.setMode('street',[...d.far,d.a+Math.PI]);for(let i=0;i<200;i++)city.step(.04);for(let i=0;i<60;i++)city.wkf(.3)})()"); st(20)
    ok('a doorway you cannot see through yet does not let you walk into nothing',not g.evaluate('city.eye.in')); slow.clear(); let_go(); done('phil'); g.evaluate("for(let i=0;i<60;i++)city.wkf(.3)"); st(20); ok('and lets you in once it is there',g.evaluate('city.eye.in')=='phil'); g.context.close()
    # the file never comes
    slow.update(phil='fail'); g=visit(); g.tap('#go'); st(120); g.evaluate("city.enterBy(city.doors.find(d=>d.in==='phil'))"); st(200); g.wait_for_timeout(400); st(60)
    ok('if a room cannot load, it says so and leaves you free to move',"didn\u2019t load" in hint() and not g.evaluate('city.seq') and not g.evaluate('city.eye.in'),hint())
    slow.clear(); g.evaluate("city.enterBy(city.doors.find(d=>d.in==='phil'))"); done('phil'); st(300); ok('trying again works',g.evaluate('city.eye.in')=='phil'); g.context.close()
    # a link to one place
    g=visit('/city/philtower'); f=[x.split('.')[0] for x in got if x.split('.')[0] in ROOMS]; done('phil'); f=[x.split('.')[0] for x in got if x.split('.')[0] in ROOMS]; ok('a link to the Philtower loads the Philtower first',f[0]=='phil',f); g.context.close()
    # the way a visitor really arrives: no test switches, the page's own clock, first frame included
    for path in ('/city/','/city/bok-center','/city/philtower','/city/the-blue-dome','/city/boston-avenue-church','/city/mayo-hotel','/city/union-depot','/city/salt-yoga'):
        c=b.new_context(viewport={'width':300,'height':520},is_mobile=True,has_touch=True); g=c.new_page(); g.on('pageerror',lambda e:E.append(str(e))); g.goto(U+path); g.wait_for_function('window.city',timeout=120000); g.wait_for_timeout(6000)
        cam=g.evaluate('city.cam3()'); im=Image.open(io.BytesIO(g.screenshot())).convert('L').crop((0,90,300,300)); lo,hi=im.getextrema()
        ok(f'{path} opened for real shows the city, not a black screen',all(isinstance(v,(int,float)) and v==v for v in cam) and hi-lo>60,(cam,lo,hi)); c.close()
    # what you come near is fetched, what you leave behind lets go of the graphics chip, and it is all still there when you come back
    g=visit(); g.tap('#go'); st(150); g.evaluate("(()=>{const d=city.doors.find(d=>d.in==='mayo');city.setMode('street',[...d.far,d.a+Math.PI])})()")
    for i in range(900):   # a slow machine gets through the ones before it slowly
        st(20); g.wait_for_timeout(60)
        if i>40 and 'mayo' in roomsGot(): break
    q=roomsGot(); ok('standing outside the Mayo fetches the Mayo, and nothing across the river or at the church','mayo' in q and not {'church','salt','phb','cains','depot'}&set(q),q); done('mayo')
    PIC="()=>{for(let n=0;n<2;n++){city.outside();for(let i=0;i<4;i++)city.step(.03);city.inside('mlobby');for(let i=0;i<60;i++)city.step(.03)}city.draw();return document.querySelector('canvas').toDataURL()}"; import base64
    for k,r in (('droom','dome'),('cpews','church'),('dhall','depot'),('floor','cains'),('slobby','salt')): g.evaluate(f"city.inside('{k}')"); done(r); st(60)
    st(700); g.wait_for_timeout(300); st(60); q=g.evaluate("Object.keys(city.rooms).filter(k=>city.rooms[k].cold)"); ok('the places left behind let go','mayo' in q and 'salt' not in q,q)
    from PIL import ImageChops,ImageStat; shot=lambda:Image.open(io.BytesIO(base64.b64decode(g.evaluate(PIC).split(',')[1]))).convert('L')
    g.evaluate("city.inside('mlobby')"); st(120); g.wait_for_timeout(900); st(60); a=shot(); g.evaluate("letGo('mayo')"); c0=shot(); e=ImageStat.Stat(ImageChops.difference(a,c0)).mean[0]; ok('and coming back, the lobby looks just the same',e<3 and ImageStat.Stat(c0).stddev[0]>10,round(e,2))
    st(120); g.wait_for_timeout(900); st(60); ok('and it is kept again',not g.evaluate("city.rooms.mayo.cold")); g.context.close()
    # storm sounds
    g=visit(); g.tap('#go'); st(60); g.tap('#snd'); st(60); g.wait_for_timeout(600); ok('sound on, on a calm day: no storm recordings are fetched',not any(x in got for x in ('pour.mp3','roof.mp3','howl.mp3')),[x for x in got if 'mp3' in x])
    g.evaluate('city.stormOn(true)'); L="()=>{const s=city.snd;if(!s.an){s.an=s.c.createAnalyser();s.an.fftSize=16384;s.last.connect(s.an)}const f=new Float32Array(16384);s.an.getFloatTimeDomainData(f);return Math.sqrt(f.reduce((a,v)=>a+v*v,0)/16384)}"; v=0
    for _ in range(80):
        st(10); g.wait_for_timeout(150); v=max(v,g.evaluate(L))
        if v>.02 and 'pour.mp3' in got and g.evaluate('city.snd.th.length'): break
    ok('a storm: the real rain is fetched, and you hear it',v>.02 and 'pour.mp3' in got,(round(v,3),[x for x in got if 'mp3' in x])); ok('and there is thunder ready',g.evaluate('city.snd.th.length')>0); g.context.close()
    # the visitor count: only on the real site, and never the owner
    def counted(path,mine,then=None):
        c=b.new_context(); g=c.new_page(); hits=[]
        def answer(r):
            u=r.request.url
            if 'cloudflareinsights' in u: hits.append(u); return r.fulfill(content_type='text/javascript',body='window.beaconSaw=document.currentScript.dataset.cfBeacon')
            f=ROOT/u.split('tulsa3d.com/')[1].split('?')[0]; f=ROOT/'city' if f.parent==ROOT/'city' and not f.suffix else f; f=f/'index.html' if f.is_dir() else f; r.fulfill(path=f) if f.is_file() else r.fulfill(status=404)
        g.route('**/*',answer); g.add_init_script('window.__test=1;'+("localStorage.setItem('mine','1')" if mine else '')); g.goto('https://tulsa3d.com'+path,wait_until='load'); g.wait_for_timeout(300)
        if then: g.goto('https://tulsa3d.com'+then,wait_until='load'); g.wait_for_timeout(300)
        s=g.evaluate('window.beaconSaw||""'); c.close(); return len(hits),'token' in s
    for path in ('/','/city/'): ok(f'{path}: a visitor is counted once',counted(path,False)==(1,True)); ok(f'{path}: the owner is not',counted(path,True)==(0,False))
    # the owner's own link: never counted, and that browser is remembered afterwards. Other question marks change nothing
    for path in ('/?me','/city/?me','/city/bok-center?me','/?Me','/city/?%20me'): ok(f'{path}: not counted',counted(path,False)==(0,False))
    ok('/city/?menu=1: counted like anyone',counted('/city/?menu=1',False)==(1,True)); ok('the owner link, then the plain address: still not counted',counted('/?me',False,'/city/')==(0,False))
    # the dancers come in once the hall is there, and keep the beat
    g=visit('/city/cains-ballroom'); st(40); g.evaluate("city.inside('floor')"); g.wait_for_timeout(300)
    for i in range(900):
        st(20); g.wait_for_timeout(60)
        if g.evaluate("!!ROOMS.dancers.ok"): break
    st(40); q=g.evaluate("[dancers.list.length,dancers.shown,dancers.set.flat().filter(o=>o.visible).reduce((a,o)=>a+o.count,0),dancersG.visible]"); ok("Cain's fills with dancers after the hall is ready",q[0]>150 and q[1]>60 and q[1]==q[2] and q[3],q)
    q=g.evaluate("dancers.list.every(d=>(d.z===.5||cainsFoot(d.x,d.y,d.z+.1)!==null)&&d.a.every(Number.isFinite)&&d.m.every(Number.isFinite))"); ok('everyone is standing on the floor, apart from the two at the sound desk',q)
    q=g.evaluate("fanRig.map(q=>[q.name,...Object.keys(q.hold)]).flat().join(' ')"); ok('six players are on the stage with their instruments',q=='flattop guitar archtop guitar fiddle fiddle bow bass bass drums stickR stickL steel bar' and g.evaluate("dancersG.children.length")>50,q)
    g=visit('/city/bok-center'); st(40); g.evaluate("city.inside('seats')"); g.wait_for_timeout(300)
    for i in range(1200):
        st(20); g.wait_for_timeout(60)
        if g.evaluate("!!ROOMS.seated.ok"): break
    st(40); q=g.evaluate("[seated.list.length,seated.shown,seated.set.flat().filter(o=>o.visible).reduce((a,o)=>a+o.count,0),seatedG.visible]"); ok('the seats at the BOK Center fill up after the bowl is ready',q[0]>5000 and q[1]>40 and q[2]>40 and q[3],q)
    q=g.evaluate("(()=>{const a=skaters.map(s=>[s.x,s.y,s.ph]);for(let i=0;i<40;i++)city.step(.04);return[ICE.reduce((n,t)=>n+t.ids.length,0),skaters.filter((s,i)=>Math.hypot(s.x-a[i][0],s.y-a[i][1])>1).length,skaters.every(s=>s.m.every(Number.isFinite)&&Math.abs(s.x)<31&&Math.abs(s.y)<14)]})()"); ok('two teams are on the ice, skating',q[0]==12 and q[1]>=8 and q[2],q)
    c=b.new_context(viewport={'width':390,'height':700}); g=c.new_page(); g.goto(U+'/city/bok-center?me'); g.wait_for_timeout(400); q=g.evaluate("[location.pathname+location.search,document.querySelector('#mine')?.textContent,document.querySelector('#mine')?.getBoundingClientRect().right<=innerWidth]"); ok('the owner link says it worked, and comes off the address',q[0]=='/city/bok-center' and 'not counted' in (q[1] or '') and q[2],q); c.close()
    # a computer with no graphics chip can take seconds over one picture, and the speed number skips gaps that long. So here every picture counts as a tenth of a second, however long it took
    TICK='{let t=0;const r=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>r(()=>f(t+=100))}'
    for me in (True,False):   # the speed number is for the owner's browser only
        c=b.new_context(viewport={'width':390,'height':700}); g=c.new_page(); got=[]; g.on('request',lambda r:got.append(r.url)); g.add_init_script(TICK); g.goto(U+'/city/'+('?me' if me else '')); g.wait_for_function("typeof ready!=='undefined'&&ready",timeout=120000)
        if me: g.wait_for_function("document.querySelector('#spd')?.innerText",timeout=240000); q=g.inner_text('#spd'); ok('the owner sees how fast it runs','fps' in q,q)
        else: g.wait_for_timeout(6000); ok('and a visitor never sees it or carries it',not g.query_selector('#spd') and not any('speed' in u for u in got))
        c.close()
    c=b.new_context(viewport={'width':390,'height':700}); g=c.new_page(); g.add_init_script('window.__test=1'); g.goto(U+'/?me',wait_until='load'); N="document.querySelector('#mine')?.textContent||''"; q=[]
    for path in ('/','/city/','/city/union-depot'): g.goto(U+path,wait_until='load'); g.wait_for_timeout(250); q.append(g.evaluate(N))
    ok('after the owner link, every page says it is not counted',q==['Not counted']*3,q); c.close(); c=b.new_context(); g=c.new_page(); g.goto(U+'/',wait_until='load'); g.wait_for_timeout(300); ok('and nobody else ever sees that',g.evaluate(N)==''); c.close()
    ok('and not on a copy running somewhere else',not any('beacon.min' in x for x in got)); ok('no errors',not E,E[:3]); b.close()
sys.exit(1 if bad else 0)
