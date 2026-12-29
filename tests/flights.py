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
      window.arriveAt=p=>{city.goPlace(p);settle()};
      // how much farther from the place, and higher, the camera gets after a press than it was before
      window.press=(p,f)=>{const o=()=>{const c=city.cam3();return[Math.hypot(c[0]-p.x,-c[2]-p.y),c[1]]},a=o();let far=0,up=0;f();for(let i=0;i<700;i++){city.step(.04);const q=o();far=Math.max(far,q[0]-a[0]);up=Math.max(up,q[1]-a[1])}return[Math.round(far),Math.round(up)]};
      window.shown=()=>['pgi','pwk','pgo'].filter(i=>{const e=$('#'+i);return $('#pick').classList.contains('on')&&!e.hidden&&!$('#pact').hidden})}""")
    n=g.evaluate("city.PLACES.length"); out=[]; walks=0; nocard=[]
    for i in range(0,n,40):
        r=g.evaluate("""([i,j])=>{const out=[];for(const p of city.PLACES.slice(i,j)){city.eye.in&&city.outside();city.mode==='street'&&city.setMode('orbit');arriveAt(p);const c=document.querySelector('#nm').textContent===p.n||p.also===document.querySelector('#nm').textContent,B=shown();const q=B.map(b=>{city.eye.in&&city.outside();if(b!==B[0]){city.mode==='street'&&city.setMode('orbit');arriveAt(p)}return[b,...press(p,()=>document.querySelector('#'+b).click()),city.mode,city.eye.in]});out.push([p.n,c,q])}return out}""",[i,i+40])
        for name,card,q in r:
            if not card: nocard.append(name)
            for b_,far,up,mode,inn in q:   # the man in the flag shirt walks on, and one place sits in a gap between buildings, and the closest spot to stand is a street a little farther off
                walks+=1
                if up>12 or far>15 and name not in('Big Brothers Big Sisters of Oklahoma','Tulsa Flag Guy'): out.append((name,b_,far,up))
    ok('choosing any place ends at its card',not nocard,nocard[:9]); ok(f'no button on any card flies you out and back ({n} places, {walks} buttons)',not out,out[:12])
    D="city.PLACES.find(p=>p.n===%r)"
    for name,inn in (('BOK Center','bok'),("Cain's Ballroom",'cains'),('Philtower','phil'),('Philcade','phc'),('Pythian Building','pyt'),('The Blue Dome','dome'),('Boston Avenue Church','church'),('Mayo Hotel','mayo'),('Union Depot','depot'),('Salt Yoga','salt')):
        for btn in ('pgi','ptr'):
            r=g.evaluate("([n,b])=>{const p=city.PLACES.find(p=>p.n===n);city.tour.on&&city.endTour();city.eye.in&&city.outside();city.mode==='street'&&city.setMode('orbit');arriveAt(p);const r=press(p,()=>document.querySelector('#'+b).click());return[...r,city.eye.in,city.tour.on]}",[name,btn])
            ok(f"{name}, {'Go inside' if btn=='pgi' else 'Guided tour'}: straight in",r[0]<=12 and r[1]<=12 and r[2]==inn and r[3]==(btn=='ptr'),r)
    g.evaluate("city.tour.on&&city.endTour();city.eye.in&&city.outside();city.mode==='street'&&city.setMode('orbit');settle()")
    r=g.evaluate("()=>{const p=city.PLACES.find(p=>p.n==='BOK Center');arriveAt(p);const t=city.labs.find(l=>l.sg==='tag'&&l.v==='bok');return[...press(p,()=>t.b.click()),city.eye.in]}"); ok('the Entrance sign: straight in',r[0]<=12 and r[1]<=12 and r[2]=='bok',r)
    for name in ('BOK Center','BOK Tower','Guthrie Green'):
        r=g.evaluate("n=>{const p=city.PLACES.find(p=>p.n===n);city.eye.in&&city.outside();city.mode==='street'&&city.setMode('orbit');arriveAt(p);const r=press(p,()=>city.goPlace(p));return[...r,document.querySelector('#nm').textContent,document.querySelector('#pick').classList.contains('on')]}",name); ok(f'choosing {name} while standing there: no flight',r[0]<=3 and r[1]<=3 and r[2]==name and r[3],r)
    r=g.evaluate("()=>{const f=n=>city.PLACES.find(p=>p.n===n);city.mode==='street'&&city.setMode('orbit');arriveAt(f('BOK Tower'));const r=press(f('Center of the Universe'),()=>city.goPlace(f('Center of the Universe')));return[...r,document.querySelector('#nm').textContent,city.eg.z]}"); ok('BOK Tower to the Center of the Universe, on the same bridge: you walk',r[0]<=3 and r[1]<=3 and r[2]=='Center of the Universe' and r[3]>6,r)
    # every frame of the flight to every place: smooth, never through a roof, never bobbing up and down
    g.evaluate("""()=>{window.ride=f=>{const o=()=>{const c=city.cam3();return[c[0],-c[2],c[1]]};let q=o(),v=[0,0,0],jolt=0,hit=0,turns=0,s=0,spin=0,n=0,h=city.aim();f();while(n<420){city.step(1/60);n++;const k=o(),w=k.map((x,i)=>(x-q[i])*60),on=city.trip();if(n>1)jolt=Math.max(jolt,Math.hypot(...w.map((x,i)=>x-v[i])));
        if(on&&city.heightAt(k[0],k[1])>k[2]+.5)hit++;if(Math.abs(w[2])>3){const z=Math.sign(w[2]);if(s&&z!==s)turns++;s=z}const a=city.aim(),d=Math.abs((a[0]-h[0]+9.42478)%6.28319-3.14159);spin=Math.max(spin,d*60);h=a;q=k;v=w;if(!on&&n>5)break}return{jolt,hit,turns,spin,n}}}""")
    rough=[];worst=[0,0]
    for i in range(0,n,40):
        for name,start,r in g.evaluate("""([i,j])=>{const out=[];for(const p of city.PLACES.slice(i,j)){for(const from of ['air','street']){city.eye.in&&city.outside();if(from==='air'){city.mode==='street'&&city.setMode('orbit');city.fly({x:20,y:40,z:60,d:820,a:2.2,p:.19},.01)}else{city.mode==='orbit'&&city.setMode('street',[-330,-60,0])}for(let k=0;k<4;k++)city.step(.04);for(let k=0;k<400&&city.trip();k++)city.step(.04);out.push([p.n,from,ride(()=>city.goPlace(p))])}}return out}""",[i,i+40]):
            worst=[max(worst[0],r['jolt']),max(worst[1],r['spin'])]
            if r['jolt']>30 or r['hit'] or r['turns']>1 or r['spin']>5: rough.append((name,start,{k:round(v,1) for k,v in r.items()}))
    ok(f'every flight is smooth and clears every roof ({n} places, from the air and from the street)',not rough,(len(rough),sorted(rough,key=lambda q:-q[2]['spin'])[:7],sorted(rough,key=lambda q:-q[2]['jolt'])[:7],[round(x,1) for x in worst]))
    # lifting off, landing and going places turn you no more than they have to
    q=g.evaluate("""()=>{const D=180/Math.PI,look=()=>{const d=city.camera.getWorldDirection(new city.V3());return Math.atan2(d.x,-d.z)},turned=f=>{let a=look(),s=0,a0=a;f();for(let i=0;i<260;i++){city.step(.03);const b=look();let d=b-a;d-=Math.round(d/6.28319)*6.28319;s+=Math.abs(d);a=b;if(!city.trip()&&i>12)break}let n=a-a0;n-=Math.round(n/6.28319)*6.28319;return Math.round((s-Math.abs(n))*D)};
      const stand=(x,y,a)=>{city.eye.in&&city.outside();city.mode==='street'&&city.setMode('orbit');settle();city.setMode('street',[x,y,a]);settle()},up=document.querySelector('#ud'),out=[];for(const[x,y,a]of[[-29,10,.6],[-29,10,3],[330,-220,5],[-100,480,1.5]]){stand(x,y,a);out.push(turned(()=>up.click()),turned(()=>up.click()))}
      const p=city.PLACES.find(q=>q.n==='The Max'),s=city.SIGNS.find(q=>q.n==='The Max');stand(s.x+s.wall.n[0]*16,s.y+s.wall.n[1]*16,0);const c=city.cam3();city.goPlace(p);const flew=!!city.trip();for(let i=0;i<80;i++)city.step(.03);const e=city.cam3();return{extra:out,flew,moved:Math.hypot(e[0]-c[0],e[2]-c[2]),card:document.querySelector('#nm').textContent}}""")
    ok('flying up and landing never spin you around',max(q['extra'])<40,q); ok('standing right in front of a place, you only turn your head',not q['flew'] and q['moved']<.5 and q['card']=='The Max',q)
    # at every door the view stops over open street, not on the roof across from it
    r=g.evaluate("""()=>DOORS.map(d=>{const v=doorView(d),c=Math.cos(v.p)*v.d,x=v.x+Math.sin(v.a)*c,y=v.y+Math.cos(v.a)*c,z=v.z+Math.sin(v.p)*v.d;let hid=0;for(let t=6;t<c;t+=2)if(heightAt(v.x+Math.sin(v.a)*t,v.y+Math.cos(v.a)*t)>v.z+Math.sin(v.p)*v.d*t/c)hid++;return[d.in,Math.round(heightAt(x,y)),Math.round(z),hid,Math.round(v.d)]})""")
    ok('choosing a place you can go into never sets you on a neighbor',all(h+6<z and not hid and d>=26 for _,h,z,hid,d in r),r)
    # a thumb that slips a little is still a tap, it lights the building up at once, and one touch is enough
    xy=g.evaluate("""()=>{city.eye.in&&city.outside();city.mode==='street'&&city.setMode('orbit');settle();unpick();const q=DOORS.find(d=>d.in==='phil').p;Object.assign(goal,{x:q[0]+15,y:q[1],z:30,d:520,a:.6,p:.62});Object.assign(cam,goal);city.step(.03);const I=info.findIndex(i=>i&&i.name==='Philtower');for(let y=140;y<520;y+=8)for(let x=60;x<330;x+=8)if(ray(x,y)?.id===I&&ray(x+10,y+14)?.id===I)return[x,y]}""")
    c=g.context.new_cdp_session(g); T=lambda t,*q:c.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':q[0],'y':q[1]}] if q else []})
    T('touchStart',*xy); T('touchMove',xy[0]+5,xy[1]+4); T('touchMove',xy[0]+9,xy[1]+5); T('touchEnd'); g.wait_for_timeout(100); q=g.evaluate("(()=>{for(let i=0;i<4;i++)city.step(.03);return[document.querySelector('#nm').textContent,document.querySelector('#pick').classList.contains('on'),U.uPh.value.w>.3,U.uPc.value.z<.5]})()"); ok('one touch from a slipping thumb picks the Philtower, and it lights up gold',q==['Philtower',True,True,True],q)
    q=g.evaluate("settle(),U.uPh.value.w"); ok('and the light goes out by itself',q==0,q)
    ok('no errors',not E,E[:3]); b.close()
sys.exit(1 if bad else 0)
