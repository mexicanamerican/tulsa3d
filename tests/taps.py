"""Tapping: in the air a building tells you about itself, on foot a tap only ever walks. And the picture gets sharp again after a slow moment."""
import sys
from playwright.sync_api import sync_playwright
from server import serve,ARGS
bad=[]
def ok(n,c,x=''): print('PASS' if c else 'FAIL',n,x); c or bad.append(n)
U=serve(); E=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS); g=b.new_page(viewport={'width':390,'height':760},is_mobile=True,has_touch=True); g.on('pageerror',lambda e:E.append(str(e)))
    g.add_init_script('window.__test=1'); g.goto(U+'/city/'); g.wait_for_function('window.city',timeout=120000); g.tap('#go'); g.evaluate("for(let i=0;i<150;i++)step(.04)")
    g.evaluate("""()=>{window.stand_=(x,y,a,p=-.02)=>{eye.in&&(mode='street',setMode('orbit'));mode==='orbit'&&setMode('street',[x,y,a]);blend=null;go=null;unpick();Object.assign(eg,{x,y,z:0,a,p});Object.assign(eye,eg);for(let i=0;i<30;i++)step(.03)};
      // tap the middle of the screen and see what became of it
      window.tapAt=(x,y)=>{const f=[eg.x,eg.y],l=labs.length;let lit=0,flew=false,ring=false;touched(x,y);pick(x,y);for(let i=0;i<360;i++){step(.03);lit=Math.max(lit,U.uPh.value.w);flew||=!!(flight||blend||mode!=='street');ring||=ringM.visible}return{card:$('pick').classList.contains('on'),lit:+lit.toFixed(2),flew,ring,went:+Math.hypot(eg.x-f[0],eg.y-f[1]).toFixed(1),open:openGround(eg.x,eg.y),wall:+(()=>{let s=0;while(s<60&&openGround(eg.x+Math.sin(eg.a)*s,eg.y+Math.cos(eg.a)*s))s+=.2;return s})().toFixed(1)}}}""")
    for n,js in (('a building you can go into',"[-39,374,.05]"),('one right in front of you',"(()=>{const d=DOORS.find(d=>d.in==='phil');return[d.far[0]+Math.sin(d.a)*5,d.far[1]+Math.cos(d.a)*5,d.a+Math.PI+.5,-.2]})()"),('a plain one far down the street',"[208,62,(()=>{let b=[0,0];for(let a=0;a<6.28;a+=.1){let s=0;while(s<70&&openGround(208+Math.sin(a)*s,62+Math.cos(a)*s))s+=.5;if(s<70&&s>b[0]&&heightAt(208+Math.sin(a)*(s+2),62+Math.cos(a)*(s+2))>8)b=[s,a]}return b[1]})()]")):
        at=g.evaluate(js)
        g.evaluate("a=>stand_(...a)",at); q=g.evaluate("()=>{let y=360;for(;y>120;y-=8){const h=rayWalk(195,y);if(h&&h.id)break}return{of:info[rayWalk(195,y)?.id]?.name??null,...tapAt(195,y)}}")
        ok('on foot, tapping '+n+' walks you up to it and nothing else',not q['card'] and q['lit']==0 and not q['flew'] and q['ring'] and q['went']>2 and q['open'] and q['wall']<4,q)
    q=g.evaluate("()=>{const f=[eg.x,eg.y];return tapAt(195,360)}"); ok('at the wall already, tapping it leaves you where you are',not q['card'] and not q['flew'] and q['went']<3,q)
    q=g.evaluate("""()=>{setMode('orbit');blend=null;Object.assign(goal,{x:140,y:60,z:40,d:420,a:.6,p:.6});Object.assign(cam,goal);for(let i=0;i<10;i++)step(.03);let y=380;for(;y>150;y-=6){const h=ray(195,y);if(h&&h.id&&!doorOf(info[h.id].name))break}
      touched(195,y);pick(195,y);let lit=0;for(let i=0;i<20;i++){step(.03);lit=Math.max(lit,U.uPh.value.w)}const card=$('pick').classList.contains('on'),n=$('nm').textContent;$('pwk').click();for(let i=0;i<160;i++)step(.03);return{n,card,lit:+lit.toFixed(2),down:mode,left:U.uPh.value.w,cardLeft:$('pick').classList.contains('on')}}""")
    ok('from the air it lights up and tells you about itself, and the light is gone once you have walked there',q['card'] and q['lit']>.5 and q['down']=='street' and q['left']==0 and not q['cardLeft'],q)
    # a made-up phone with a screen that shows 60 a second: how long each picture takes depends on how sharp it is
    q=g.evaluate("""()=>{const real=resize;resize=()=>{};flight=blend=null;const run=(cost,n)=>{let up=0,was=scaleQ;for(let i=0;i<n;i++){const ms=Math.max(1,Math.ceil(cost*scaleQ**2/16.7-.02))*16.7;keepSharp(Array.from({length:45},(_,k)=>ms+(k%5?0:1.4)));if(scaleQ!==was)up++;was=scaleQ}return[+scaleQ.toFixed(2),up]};
      const slow=run(45,12),again=run(14,40),edge=run(20,120),lastly=run(20,120);scaleQ=1;resize=real;resize();return{slow,again,edge,lastly}}""")
    ok('a slow moment makes the picture softer, and it gets all of its sharpness back',q['slow'][0]<.8 and q['again'][0]==1,q); ok('on the edge it settles instead of going back and forth',.7<q['lastly'][0]<=1 and q['lastly'][1]<=8,q)
    ok('no errors',not E,E[:3]); b.close()
sys.exit(1 if bad else 0)
