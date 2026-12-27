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
    gone=[f for f in re.findall(r'(?:href|src|content)="(?:https://tulsa3d\.com)?(/[^"#?]*)"',html) if not ((ROOT/f[1:]).is_file() or (ROOT/f[1:]/'index.html').is_file())]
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
    g.locator('#send .cl').tap(); g.evaluate("site.picked({name:'Test Building',h:20,done:0,osm:123})"); g.tap('#ts'); g.wait_for_selector('#send[open]')
    ok('tapping a building fills in its name',g.input_value('[name=where]')=='Test Building')
    ok('the form fits a phone',g.evaluate("document.querySelector('#send').scrollWidth<=innerWidth&&document.querySelector('#send').getBoundingClientRect().right<=innerWidth"))
    g.set_input_files('#sf',{'name':'IMG_1.jpg','mimeType':'image/jpeg','buffer':f.getvalue()}); g.wait_for_selector('#sth button')
    g.fill('[name=note]','Red brick'); g.tap('.ck'); g.wait_for_timeout(100); g.tap('#sgo'); g.wait_for_selector('#send.done',timeout=20000)
    body=SENT[-1]; i=body.index(b'\xff\xd8'); pic=Image.open(io.BytesIO(body[i:]))
    ok('the photo arrives small, with its location removed',pic.size==(2560,1920) and not pic.getexif() and b'HIDDEN' not in body and len(body)<4e6,(pic.size,len(body)))
    ok('the building and note come with it',b'Test Building' in body and b'Red brick' in body and b'123' in body)
    ok('no errors sending a photo',not E,E[:3])
    b.close()
sys.exit(1 if bad else 0)
