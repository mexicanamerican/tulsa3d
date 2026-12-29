"""Songs: every file is there, and the real recording is heard near a stage, and not elsewhere. Sound needs a real tap first, as it does on a phone."""
import sys
from playwright.sync_api import sync_playwright
from server import serve,ARGS
bad=[]
def ok(n,c,x=''): print('PASS' if c else 'FAIL',n,x); c or bad.append(n)
U=serve()
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS+['--autoplay-policy=user-gesture-required']); E=[]; got=[]
    def visit(path):
        got.clear(); pg=b.new_page(viewport={'width':390,'height':700},is_mobile=True,has_touch=True); pg.on('pageerror',lambda e:E.append(str(e))); pg.on('console',lambda m:'music' in m.text and E.append(m.text))
        pg.on('request',lambda r:'/music/' in r.url and got.append(r.url.split('/')[-1])); pg.add_init_script('window.__test=1'); pg.goto(U+path); pg.wait_for_function('window.city',timeout=90000); return pg
    st=lambda n:pg.evaluate(f"for(let i=0;i<{n};i++)city.step(.04)")
    # what comes out of the speaker, averaged over a third of a second
    LVL="()=>{const s=city.snd;if(!s.an){s.an=s.c.createAnalyser();s.an.fftSize=16384;s.last.connect(s.an)}const f=new Float32Array(16384);s.an.getFloatTimeDomainData(f);return Math.sqrt(f.reduce((a,v)=>a+v*v,0)/16384)}"
    def wait(loud):
        for _ in range(40):
            st(4); pg.wait_for_timeout(150); v=pg.evaluate(LVL)
            if (v>.05) if loud else (v<.002): break
        return round(v,4)
    on=lambda k:pg.evaluate("k=>{const o=city.tunes.on[k];return o.src?city.tunes.sets[k][o.i][0]:null}",k)
    pg=visit('/city/cains-ballroom')
    q=pg.evaluate("(async()=>{const r=[];for(const n of new Set(Object.values(city.tunes.sets).flat().map(s=>s[0]))){const f=await fetch('/music/'+n+'.mp3'),b=await f.arrayBuffer(),l=b.byteLength,a=await city.tunes.unpack(b);r.push([n,f.status,l,Math.round(a.duration)])}return r})()")
    ok('every song is there and unpacks',len(q)==5 and all(c==200 and (l>1e6 and d>120 or n=='om' and l>3e5 and d>50) for n,c,l,d in q),q)
    st(330); got.clear(); pg.tap('#pgi'); st(300); ok('nothing plays or downloads before you turn the sound on',pg.evaluate('city.eye.in')=='cains' and not pg.evaluate('!!city.snd.c') and got==[],got)
    pg.tap('#snd'); v=wait(True); ok("Cain's: go inside, turn on the sound, and you hear the band in the foyer",v>.05 and on('cains')=='black-eyed-susie',(v,got))
    pg.evaluate("city.inside('floor')"); st(60); pg.wait_for_timeout(900); w=max(wait(True) for _ in range(3)); ok('and on the dance floor',w>.05,w)
    pk=pg.evaluate("()=>{const f=new Float32Array(16384);city.snd.an.getFloatTimeDomainData(f);return Math.max(...f.map(Math.abs))}"); ok('without distortion',pk<1,round(pk,3))
    pg.evaluate("city.tunes.on.cains.src.stop()"); st(3); pg.wait_for_timeout(300); v=wait(True); ok('the next song follows',v>.05 and on('cains')=='sailors-hornpipe',(v,got))
    pg.tap('#snd'); v=wait(False); ok('the sound button turns it off',v<.004,v); pg.tap('#snd'); v=wait(True); ok('and back on, in the same song',v>.05 and on('cains')=='sailors-hornpipe',v); pg.close()
    # with the sound already on, arriving from somewhere else
    pg=visit('/city/'); pg.tap('#go'); st(120); pg.evaluate("city.setTime(22)"); pg.tap('#snd'); st(30); pg.wait_for_timeout(500); ok('nothing is downloaded until you are close',got==[],got)
    pg.evaluate("city.goPlace(city.PLACES.find(p=>p.n==='Guthrie Green'))"); st(330); v=wait(True); ok('Guthrie Green at night: you hear the rock song',v>.05 and on('green')=='change-my-mind',(v,got))
    pg.evaluate("city.setTime(11)"); v=wait(False); ok('by day the stage is quiet',v<.004,v)
    pg.evaluate("city.setTime(22);city.goPlace(city.PLACES.find(p=>p.n===\"Cain's Ballroom\"))"); st(330); pg.tap('#pgi'); st(300); v=wait(True); ok("Cain's, with the sound already on",v>.05 and on('cains') and not on('green'),(v,got))
    pg.close(); pg=visit('/city/salt-yoga'); st(330); pg.tap('#pgi'); st(300); pg.tap('#snd'); st(20); pg.evaluate("city.inside('sroom')"); st(200)
    def most(n=14):
        m=0
        for _ in range(n): st(4); pg.wait_for_timeout(200); m=max(m,pg.evaluate(LVL))
        return round(m,4)
    most(6); y=most(); ok('Salt: a singing bowl and an om in the yoga room',y>.02 and on('yoga')=='om',(y,got)); G="(()=>{const o=city.tunes.on.yoga;return[o.g.gain.value,o.f.frequency.value]})()"; r=pg.evaluate(G); pg.evaluate("city.inside('slobby')"); st(200); most(8); f=pg.evaluate(G); ok('softer and muffled from the front room',0<f[0]<r[0]*.5 and f[1]<r[1]*.2,(r,f)); pg.evaluate("city.goPlace(city.PLACES.find(p=>p.n==='Philbrook Museum of Art'))"); st(330); most(6); f=most(4); ok('and gone once you leave',f<.004,f)
    ok('no errors',not E,E); b.close()
sys.exit(1 if bad else 0)
