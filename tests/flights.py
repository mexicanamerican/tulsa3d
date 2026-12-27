"""Choose every place, press every button on its card, and make sure the camera never flies away from it and back again."""
import sys
from playwright.sync_api import sync_playwright
from server import serve,ARGS
bad=[]
def ok(n,c,x=''): print('PASS' if c else 'FAIL',n,x); c or bad.append(n)
U=serve()
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS); g=b.new_page(viewport={'width':390,'height':720},is_mobile=True,has_touch=True); E=[]; g.on('pageerror',lambda e:E.append(str(e)))
    g.add_init_script('window.__test=1'); g.goto(U+'/city/'); g.wait_for_function('window.city',timeout=120000); g.tap('#go')
    g.evaluate("""()=>{const $=s=>document.querySelector(s),S=n=>{for(let i=0;i<n;i++)city.step(.04)};
      window.settle=()=>{let q='',n=0;for(let i=0;i<900&&n<12;i++){city.step(.04);const c=city.cam3(),k=c.map(v=>v.toFixed(1)).join();n=k===q&&!city.seq&&!city.go?n+1:0;q=k}};
      window.go=p=>{city.goPlace(p);settle()};
      // how much farther from the place, and higher, the camera gets after a press than it was before
      window.press=(p,f)=>{const o=()=>{const c=city.cam3();return[Math.hypot(c[0]-p.x,-c[2]-p.y),c[1]]},a=o();let far=0,up=0;f();for(let i=0;i<700;i++){city.step(.04);const q=o();far=Math.max(far,q[0]-a[0]);up=Math.max(up,q[1]-a[1])}return[Math.round(far),Math.round(up)]};
      window.shown=()=>['pgi','pwk','pgo'].filter(i=>{const e=$('#'+i);return $('#pick').classList.contains('on')&&!e.hidden&&!$('#pact').hidden})}""")
    n=g.evaluate("city.PLACES.length"); out=[]; walks=0; nocard=[]
    for i in range(0,n,40):
        r=g.evaluate("""([i,j])=>{const out=[];for(const p of city.PLACES.slice(i,j)){city.eye.in&&city.outside();city.mode==='street'&&city.setMode('orbit');go(p);const c=document.querySelector('#nm').textContent===p.n||p.also===document.querySelector('#nm').textContent,B=shown();const q=B.map(b=>{city.eye.in&&city.outside();if(b!==B[0]){city.mode==='street'&&city.setMode('orbit');go(p)}return[b,...press(p,()=>document.querySelector('#'+b).click()),city.mode,city.eye.in]});out.push([p.n,c,q])}return out}""",[i,i+40])
        for name,card,q in r:
            if not card: nocard.append(name)
            for b_,far,up,mode,inn in q:   # one place sits in a gap between buildings, and the closest spot to stand is a street a little farther off
                walks+=1
                if up>12 or far>12 and name!='Big Brothers Big Sisters of Oklahoma': out.append((name,b_,far,up))
    ok('choosing any place ends at its card',not nocard,nocard[:9]); ok(f'no button on any card flies you out and back ({n} places, {walks} buttons)',not out,out[:12])
    D="city.PLACES.find(p=>p.n===%r)"
    for name,inn in (('BOK Center','bok'),("Cain's Ballroom",'cains'),('Philtower','phil')):
        for btn in ('pgi','ptr'):
            r=g.evaluate("([n,b])=>{const p=city.PLACES.find(p=>p.n===n);city.tour.on&&city.endTour();city.eye.in&&city.outside();city.mode==='street'&&city.setMode('orbit');go(p);const r=press(p,()=>document.querySelector('#'+b).click());return[...r,city.eye.in,city.tour.on]}",[name,btn])
            ok(f"{name}, {'Go inside' if btn=='pgi' else 'Guided tour'}: straight in",r[0]<=12 and r[1]<=12 and r[2]==inn and r[3]==(btn=='ptr'),r)
    g.evaluate("city.tour.on&&city.endTour();city.eye.in&&city.outside();city.mode==='street'&&city.setMode('orbit');settle()")
    r=g.evaluate("()=>{const p=city.PLACES.find(p=>p.n==='BOK Center');go(p);const t=city.labs.find(l=>l.sg==='tag'&&l.v==='bok');return[...press(p,()=>t.b.click()),city.eye.in]}"); ok('the Entrance sign: straight in',r[0]<=12 and r[1]<=12 and r[2]=='bok',r)
    for name in ('BOK Center','BOK Tower','Guthrie Green'):
        r=g.evaluate("n=>{const p=city.PLACES.find(p=>p.n===n);city.eye.in&&city.outside();city.mode==='street'&&city.setMode('orbit');go(p);const r=press(p,()=>city.goPlace(p));return[...r,document.querySelector('#nm').textContent,document.querySelector('#pick').classList.contains('on')]}",name); ok(f'choosing {name} while standing there: no flight',r[0]<=3 and r[1]<=3 and r[2]==name and r[3],r)
    r=g.evaluate("()=>{const f=n=>city.PLACES.find(p=>p.n===n);city.mode==='street'&&city.setMode('orbit');go(f('BOK Tower'));const r=press(f('Center of the Universe'),()=>city.goPlace(f('Center of the Universe')));return[...r,document.querySelector('#nm').textContent,city.eg.z]}"); ok('BOK Tower to the Center of the Universe, on the same bridge: you walk',r[0]<=3 and r[1]<=3 and r[2]=='Center of the Universe' and r[3]>6,r)
    ok('no errors',not E,E[:3]); b.close()
sys.exit(1 if bad else 0)
