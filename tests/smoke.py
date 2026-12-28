"""Quick check on phone and laptop sizes: both pages load, draw something, fit the screen and throw no errors.
   pip install playwright pillow && playwright install chromium"""
import io,re,sys
from playwright.sync_api import sync_playwright
from server import serve,ARGS,ROOT,SENT
U=serve(); bad=[]
def ok(n,c,x=''):
    print('PASS' if c else 'FAIL',n,x)
    if not c: bad.append(n)
for page in ('index.html','city/index.html','404.html'):
    html=(ROOT/page).read_text()
    gone=[f for f in re.findall(r'(?:href|src|content)="(?:https://tulsa3d\.com)?(/[^"#?]*)"',html) if not (f.startswith('/city/') and f[6:] in __import__('json').load(open('places.json')) or (ROOT/f[1:]).is_file() or (ROOT/f[1:]/'index.html').is_file())]
    ok(page+': every file it points to exists',not gone,gone)
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    for w,h,phone in ((390,720,True),(1280,760,False)):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=phone,is_mobile=phone); E=[]
        for path in ('/','/city/'):
            g=c.new_page(); g.on('pageerror',lambda e:E.append(str(e))); g.add_init_script('window.__test=1'); g.goto(U+path)
            g.wait_for_function('window.city||window.site?.C',timeout=120000)
            g.evaluate("window.city?(city.step(.02),city.draw()):(site.C.done(),site.C.step(.02),site.C.draw())")
            ok(f'{path} at {w}: fits the screen',g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
            n=len(g.screenshot(type='png')); ok(f'{path} at {w}: draws a picture',n>60000,n); g.close()
        ok(f'no errors at {w}',not E,E[:3]); c.close()
    # send a photo from a phone, the way a person would
    from PIL import Image
    im=Image.effect_noise((4032,3024),60).convert('RGB'); ex=Image.Exif(); ex[0x010e]='HIDDEN-NOTE'; ex.get_ifd(0x8825)[1]='N'; f=io.BytesIO(); im.save(f,'JPEG',exif=ex,quality=80)
    c=b.new_context(viewport={'width':390,'height':720},has_touch=True,is_mobile=True); g=c.new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)))
    g.route('https://challenges.cloudflare.com/**',lambda r:r.fulfill(content_type='text/javascript',body="window.turnstile={render:(s,o)=>{document.querySelector(s).textContent='check';setTimeout(()=>o.callback('tok'),50);return 1},reset(){}}"))
    g.goto(U+'/'); g.wait_for_function('window.site?.C'); g.locator('#hero [data-send]').tap(); g.wait_for_selector('#send[open]')
    ok('the first screen opens the form and asks what is in the picture',g.input_value('[name=where]')=='' and 'looking at' in g.inner_text('#send label'))
    ok('opening it does not put a box around the X',g.evaluate("document.activeElement.id")=='sh2')
    g.locator('#send .cl').tap()
    q=g.evaluate("""()=>{const C=site.C,i=C.info.findIndex(q=>q.name==='Philtower');C.done();C.select(i);site.picked({...C.info[i],i});for(let k=0;k<20;k++)C.step(.03);const p=C.spot(),d=document.querySelector('#ln path').getAttribute('d').slice(1).split(/[ L]/).map(Number),r=document.querySelector('#tag').getBoundingClientRect();return[document.querySelector('#tn').textContent,document.querySelector('#ta').getAttribute('href'),Math.hypot(d[0]-p.x,d[1]-p.y)<1,r.left>=0&&r.right<=innerWidth&&r.bottom<p.y,getComputedStyle(document.querySelector('#ts')).display]}""")
    ok('choosing a building on the front page: a line from its roof to its name, and a way to go there',q==['Philtower','/city/philtower',True,True,'none'],q)
    q=g.evaluate("""()=>{const C=site.C,T=document.querySelector('#tag'),L=C.info.map((q,i)=>({...q,i})).filter(q=>q.name&&q.done);let n=0,bad=[];const look=q=>{const s=C.spot();if(!s.on||s.x<0||s.x>s.W)return;n++;const M=new DOMMatrix(getComputedStyle(T).transform),x=M.e,y=M.f,f=s.flag;if(x<f[2]&&x+T.offsetWidth>f[0]&&y<f[3]&&y+T.offsetHeight>f[1]||x<0||x+T.offsetWidth>s.W)bad.push(q.name)};
      for(const q of L){C.cam.ty=C.cam.yaw=q.i%7;C.select(q.i);site.picked(q);for(let k=0;k<50;k++){C.cam.ty+=.12;C.step(.05);look(q)}}return[n,[...new Set(bad)]]}""")
    ok('names on the front page never cover the flag, all the way around',q[0]>500 and not q[1],q)
    ok('every link in the front page pictures goes to a real place',g.evaluate("[...document.querySelectorAll('figcaption a')].map(a=>a.getAttribute('href').split('/').pop())")and all(k in __import__('json').load(open('places.json')) for k in g.evaluate("[...document.querySelectorAll('figcaption a')].map(a=>a.getAttribute('href').split('/').pop())")))
    g.evaluate("site.picked({name:'Test Building',h:20,done:0,osm:123})"); g.tap('#ts'); g.wait_for_selector('#send[open]')
    ok('tapping a building fills in its name',g.input_value('[name=where]')=='Test Building')
    ok('the form fits a phone',g.evaluate("document.querySelector('#send').scrollWidth<=innerWidth&&document.querySelector('#send').getBoundingClientRect().right<=innerWidth"))
    g.set_input_files('#sf',{'name':'IMG_1.jpg','mimeType':'image/jpeg','buffer':f.getvalue()}); g.wait_for_selector('#sth button')
    g.fill('[name=note]','Red brick'); g.tap('.ck'); g.wait_for_timeout(100); g.tap('#sgo'); g.wait_for_selector('#send.done',timeout=20000)
    body=SENT[-1]; i=body.index(b'\xff\xd8'); pic=Image.open(io.BytesIO(body[i:]))
    ok('the photo arrives small, with its location removed',pic.size==(2560,1920) and not pic.getexif() and b'HIDDEN' not in body and len(body)<4e6,(pic.size,len(body)))
    ok('the building and note come with it',b'Test Building' in body and b'Red brick' in body and b'123' in body)
    ok('no errors sending a photo',not E,E[:3])
    # links to one place, and the Share button
    import json
    names=json.loads((ROOT.parent/'places.json').read_text()); st=lambda n:g.evaluate(f"for(let i=0;i<{n};i++)city.step(.04)")
    def visit(path,phone=True,js=''):
        global c,g,E
        c=b.new_context(viewport={'width':390,'height':720} if phone else {'width':1280,'height':760},has_touch=phone,is_mobile=phone,permissions=['clipboard-read','clipboard-write']); g=c.new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)))
        g.add_init_script('window.__test=1;'+js); g.goto(U+path); g.wait_for_function('window.city',timeout=120000); return g
    visit('/city/enso',js="navigator.share=async d=>{window.sent=d}"); st(330)
    q=g.evaluate("[city.land(0,0)-city.land(-420,-50),city.land(100,0)-city.land(-1500,-1300),Math.max(...Object.values(city.PADS).map(p=>Math.abs(p.z-city.U.uLc.value))),city.U.uLc.value-city.land(city.cam3()[0],-city.cam3()[2])]"); ok('downtown stands on its real hill: 10 m above the BOK Center, 25 m or more above the river, and the camera rides on it',8<q[0]<14 and q[1]>25 and abs(q[3])<.01,[round(v,2) for v in q])
    ok('a link opens right at the place, past the opening screen',g.inner_text('#nm')=='Enso' and g.is_visible('#pick') and 'gone' in g.get_attribute('#intro','class'))
    q=g.evaluate("city.PLACES.map(p=>[city.slug(p.n),p.n])"); ok('every place has its own link, and the preview knows its name',len({s for s,_ in q})==len(q) and all(names.get(s)==n for s,n in q),[x for x in q if names.get(x[0])!=x[1]][:9])
    g.tap('#psh'); ok('Share sends that link',g.evaluate('window.sent')=={'title':'Enso in Tulsa3D','url':'https://tulsa3d.com/city/enso'},g.evaluate('window.sent'))
    a,x=g.locator('#psh').bounding_box(),g.locator('#px').bounding_box(); h=g.evaluate("(()=>{const r=document.createRange();r.selectNodeContents(document.querySelector('#nm'));return r.getBoundingClientRect().right})()"); ok('Share, Close and the name do not overlap',a['x']+a['width']<=x['x']+1 and h<=a['x']+1,(a,x,h))
    g.tap('#px'); st(5); ok('closing it tells a newcomer how to get around, and clears the address','Drag to look' in g.text_content('#hint') and g.evaluate('location.pathname')=='/city/')
    g.evaluate("city.goPlace(city.PLACES.find(p=>p.n==='Guthrie Green'))"); st(330); ok('the address follows you',g.evaluate('location.pathname')=='/city/guthrie-green'); ok('no errors on a linked visit',not E,E[:3]); c.close()
    visit('/city/bok-center/',False); st(330); ok('a landmark link works too',g.inner_text('#nm')=='BOK Center' and g.evaluate('city.mode')=='street')
    g.click('#psh'); g.wait_for_timeout(300); ok('on a computer, Share copies the link',g.evaluate('navigator.clipboard.readText()')=='https://tulsa3d.com/city/bok-center' and 'copied' in g.text_content('#hint')); c.close()
    visit('/city/not-a-place'); ok('a link to nowhere shows the opening screen',g.is_visible('#go') and not g.is_visible('#pick')); ok('and no errors',not E,E[:3]); c.close()
    b.close()
sys.exit(1 if bad else 0)
