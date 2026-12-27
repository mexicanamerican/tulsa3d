"""Quick check on phone and laptop sizes: both pages load, draw something, fit the screen and throw no errors.
   pip install playwright && playwright install chromium"""
import re,sys,pathlib
from playwright.sync_api import sync_playwright
from server import serve,ARGS,ROOT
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
    b.close()
sys.exit(1 if bad else 0)
