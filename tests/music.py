"""Songs: every file is there, and the right one plays when you are near a stage and stops when you leave."""
import math,struct,sys
from playwright.sync_api import sync_playwright
from server import serve,ARGS
bad=[]
def ok(n,c,x=''): print('PASS' if c else 'FAIL',n,x); c or bad.append(n)
# the test browser can't play mp3, so it hears a long tone in place of each song
N=8000*40; PCM=b''.join(struct.pack('<h',int(9000*math.sin(i*.35))) for i in range(N))
WAV=b'RIFF'+struct.pack('<I',36+2*N)+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,1,8000,16000,2,16)+b'data'+struct.pack('<I',2*N)+PCM
U=serve()
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS); pg=b.new_page(viewport={'width':390,'height':700},is_mobile=True,has_touch=True); E=[]; got=[]
    pg.on('pageerror',lambda e:E.append(str(e))); pg.add_init_script('window.__test=1'); pg.goto(U+'/city/'); pg.wait_for_function('window.city',timeout=90000)
    q=pg.evaluate("(async()=>{const r=[];for(const n of new Set(Object.values(city.tunes.sets).flat().map(s=>s[0]))){const f=await fetch('/music/'+n+'.mp3'),b=new Uint8Array(await f.arrayBuffer());r.push([n,f.status,b.length,b[0]==73&&b[1]==68&&b[2]==51||b[0]==255&&b[1]>=224])}return r})()")
    ok('every song is there and is an mp3',len(q)==4 and all(c==200 and l>1e6 and h for _,c,l,h in q),q)
    pg.route('**/music/*.mp3',lambda r:(got.append(r.request.url.split('/')[-1]),r.fulfill(body=WAV,content_type='audio/wav')))
    st=lambda n:pg.evaluate(f"for(let i=0;i<{n};i++)city.step(.04)")
    pg.tap('#go'); st(60); pg.evaluate("city.setTime(22)"); pg.tap('#snd'); st(30); pg.wait_for_timeout(600)
    ok('nothing is downloaded until you are close',got==[],got)
    pg.evaluate("for(const k in city.tunes.on){const o=city.tunes.on[k];o.an=city.snd.c.createAnalyser();o.g.connect(o.an)}")
    lvl=lambda k:pg.evaluate("k=>{const a=city.tunes.on[k].an,f=new Float32Array(a.fftSize);a.getFloatTimeDomainData(f);return Math.sqrt(f.reduce((s,v)=>s+v*v,0)/f.length)}",k)
    def wait(k,near):
        for _ in range(40):
            st(3); pg.wait_for_timeout(120); v=lvl(k)
            if (v>.004)==near: break
        return round(v,4)
    pg.evaluate("city.goPlace(city.PLACES.find(p=>p.n==='Guthrie Green'))"); st(330)
    v=wait('green',True); ok('Guthrie Green at night: you hear the rock song',v>.004 and got[-1:]==['change-my-mind.mp3'],(v,got))
    t=pg.evaluate("city.tunes.on.green.a.currentTime"); pg.wait_for_timeout(700); ok('and it keeps playing',pg.evaluate("city.tunes.on.green.a.currentTime")>t)
    pg.evaluate("city.tunes.on.green.a.currentTime=39.7"); pg.wait_for_timeout(900); st(5); v=wait('green',True); ok('the next song follows',v>.004 and got[-1:]==['going-down-the-road.mp3'],(v,got))
    pg.evaluate("city.setTime(11)"); v=wait('green',False); ok('by day the stage is quiet',v<=.004,v)
    pg.evaluate("city.setTime(22);city.inside('floor')"); st(200); v=wait('cains',True); ok("Cain's: you hear the band",v>.004 and 'black-eyed-susie.mp3' in got,(v,got)); ok('and not Guthrie Green',wait('green',False)<=.004)
    pg.tap('#snd'); v=wait('cains',False); ok('the sound button turns it off',v<=.004,v)
    ok('no errors',not E,E); b.close()
sys.exit(1 if bad else 0)
