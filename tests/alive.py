"""People and cars: different on every visit, nobody walks in place or through a wall, and cars wait for you."""
import sys
from playwright.sync_api import sync_playwright
from server import serve,ARGS
bad=[]
def ok(n,c,x=''): print('PASS' if c else 'FAIL',n,x); c or bad.append(n)
U=serve(); seen=[]; E=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    for run in (1,2):
        g=b.new_page(viewport={'width':390,'height':720},is_mobile=True,has_touch=True); g.on('pageerror',lambda e:E.append(str(e)))
        g.add_init_script('window.__test=2'); g.goto(U+'/city/bok-center'); g.wait_for_function('window.city',timeout=120000)   # 2: real dice, as for a visitor
        g.evaluate("city.setTime(11);for(let i=0;i<330;i++)city.step(.04)")
        seen.append(g.evaluate("(()=>{const e=city.eye;return[city.walkers.filter(w=>!w.nt&&Math.hypot(w.x-e.x,w.y-e.y)<60).map(w=>[w.x|0,w.y|0]).sort().join(' '),city.cars.map(c=>[c.px|0,c.py|0]).sort().join(' ')]})()"))
        if run==1: g.close()
    ok('the people at the BOK Center are not the same ones as last time',seen[0][0]!=seen[1][0] and len(seen[0][0])>20); ok('nor is the traffic',seen[0][1]!=seen[1][1])
    r=g.evaluate("""()=>{const W=city.walkers.filter(w=>!w.nt),C=city.cars,s0=W.map(w=>[w.x,w.y]);let wall=0,tread=0,slide=0,bump=0;
      for(let i=0;i<3000;i++){const q=i%10?0:W.map(w=>[w.x,w.y]);city.step(.04);if(!q)continue;W.forEach((w,j)=>{const m=Math.hypot(w.x-q[j][0],w.y-q[j][1]);if(m<1e-4&&w.amp>.95)tread++;if(m>.01&&w.amp<.05)slide++;const f=w.in?city.lobbyFloor:city.openGround;if([[0,0],[.35,0],[-.35,0],[0,.35],[0,-.35]].every(([a,b])=>!f(w.x+a,w.y+b)))wall++});
        for(const c of C)for(const o of c.r.on)if(o!==c&&o.o===c.o&&o.dir===c.dir&&Math.abs(o.s-c.s)<4)bump++}
      return{moved:W.filter((w,j)=>Math.hypot(w.x-s0[j][0],w.y-s0[j][1])>3).length/W.length,wall,tread,slide,bump:bump/300,here:W.filter(w=>!w.in).length}}""")
    ok('nobody walks in place',r['tread']==0 and r['slide']==0,r); ok('nobody walks through a wall',r['wall']==0,r['wall']); ok('nearly everyone gets somewhere in two minutes',r['moved']>.7,r['moved']); ok('cars keep apart',r['bump']<2,r['bump'])
    # stand in the road in front of a moving car
    q=g.evaluate("""()=>{const free=c=>(c.dir>0?c.r.L[c.i]-c.s:c.s-c.r.L[c.i-1])>45&&!c.r.z&&c.r.c>0&&c.v>8&&Math.hypot(c.px,c.py)<900&&city.openGround(c.px+c.dx*24,c.py+c.dy*24)&&c.s+c.dir*60>0&&c.s+c.dir*60<c.r.len;let c;for(let i=0;i<4000&&!c;i++){city.step(.04);c=city.cars.find(free)}
      if(!c)return null;const x=c.px+c.dx*24,y=c.py+c.dy*24;city.setMode('orbit');city.setMode('street',[x,y,0]);Object.assign(city.eg,{x,y,z:0});Object.assign(city.eye,city.eg);let near=99;for(let i=0;i<150;i++){city.step(.04);near=Math.min(near,Math.hypot(c.px-x,c.py-y))}const v=c.v;Object.assign(city.eg,{x:x-c.dy*9,y:y+c.dx*9});Object.assign(city.eye,city.eg);let then=0;for(let i=0;i<500&&then<=3;i++){city.step(.04);then=Math.max(then,c.v)}return{near,v,then}}""")
    ok('a car stops for you, and drives on when you step out of the way',q and q['near']>2.6 and q['v']<.3 and q['then']>3,q)
    q=g.evaluate("(()=>{const G=[...carFull,...carNear].map(m=>m.geometry);return{full:carFull.reduce((n,m)=>n+m.count,0),near:carNear.reduce((n,m)=>n+m.count,0),tris:G.map(o=>o.index.count/3),bad:G.some(o=>['position','normal'].some(a=>o.attributes[a].array.some(v=>v!==v)))}})()")
    ok('the few cars beside you are drawn in full and the rest lighter, with no broken corners',q['full']<=8 and q['full']+q['near']>0 and not q['bad'] and max(q['tris'][:3])<18000 and max(q['tris'][3:])<3500,q)
    # the man in the flag shirt: found by name, followed until you leave him
    q=g.evaluate("""()=>{const st=n=>{for(let i=0;i<n;i++)city.step(.04)},w=city.flagGuy;city.setMode('orbit');st(90);const f=city.findPlaces('flag guy')[0];city.goPlace(f);st(200);let far=0,hid=0,went=0,x=w.x,y=w.y;for(let i=0;i<2500;i++){city.step(.04);const c=city.cam;far=Math.max(far,Math.hypot(c.x-w.x,c.y-w.y));went+=Math.hypot(w.x-x,w.y-y);x=w.x;y=w.y;const p=city.cam3();if(city.heightAt(p[0],-p[2])>1)hid++}
      const r={n:f.n,only:city.walkers.filter(q=>q.flag).length,on:city.chasing,far,went,hid,card:document.querySelector('#nm').textContent,says:document.querySelector('#nx2').textContent,drawn:city.folkIM[10].near.count};document.querySelector('#px').click();st(200);r.stays=city.chasing;city.goPlace(city.PLACES.find(p=>p.n==='Philtower'));st(5);r.off=!city.chasing;return r}""")
    ok('you can find the man in the flag shirt and stay with him, and leave him when you like',q['n']=='Tulsa Flag Guy' and q['only']==1 and q['on'] and q['far']<1.5 and q['went']>40 and q['hid']<125 and q['card']==q['n'] and 'near' in q['says'] and q['drawn']==1 and q['stays'] and q['off'],q)
    # wherever you go downtown there are people on your street, and nobody appears or vanishes in front of you
    q=g.evaluate("""()=>{city.setTime(12);city.setMode('street');for(let i=0;i<60;i++)city.step(.04);const few=[];let all=0,on=0,knot=0;for(const[a,b]of[[60,-190],[-60,60],[330,300],[-330,950]]){const[x,y,h]=nearestStreet(a,b,0);Object.assign(eg,{x,y,z:0,a:h,p:.03});Object.assign(eye,eg);for(let i=0;i<30;i++)city.step(.04);few.push(town.walkers.filter(w=>!w.in&&Math.hypot(w.x-x,w.y-y)<100).length);for(let i=0;i<600;i++){city.step(.04);if(i%20)continue;const W=town.walkers.filter(w=>w.e!==undefined&&!w.nt&&Math.hypot(w.x-x,w.y-y)<75).map(w=>[w.px,w.py]);all+=W.length;W.forEach((a,i)=>{let n=0,c=0;W.forEach((b,j)=>{if(i===j)return;const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d<.5)n=1;if(d<2)c++});on+=n;if(c>=4)knot++})}}
      const P=town.walkers.map(w=>[w.x,w.y]);let pop=0,moved=0;for(let i=0;i<900;i++){eg.a+=Math.sin(i*.01)*.02;if(i%50===0)goTo(eg.x+Math.sin(i)*60,eg.y+Math.cos(i*.3)*60,0,1);city.step(.04);const c=camera.position;
        town.walkers.forEach((w,k)=>{const q=P[k];if(Math.hypot(w.x-q[0],w.y-q[1])>3){moved++;for(const[X,Y]of[[w.x,w.y],q]){const a=X-c.x,b=Y+c.z,l=Math.hypot(a,b);if(l<130&&(a*LL.x-b*LL.z)/l>.93){let hid=false;for(let s=3;s<l;s+=3)if(heightAt(c.x+a*s/l,-c.z+b*s/l)>2.2)hid=true;if(!hid)pop++}}}q[0]=w.x;q[1]=w.y})}
      const t=performance.now();for(let i=0;i<60;i++)town.step(.016,whereYouAre(true,false));return{few,overlap:+(on/all*100).toFixed(1),knots:+(knot/all*100).toFixed(1),moved,pop,ms:+((performance.now()-t)/60).toFixed(2)}}""")
    ok('there are people on every street you walk down, spread out, and none of them pops up in front of you',min(q['few'])>=12 and q['overlap']<3 and q['knots']<2 and q['moved']>0 and q['pop']==0,q)
    # there is traffic wherever you stand downtown. It stops for red, moves again, and no car appears or vanishes in front of you
    q=g.evaluate("""()=>{city.setTime(12);const out={near:[],pop:0,wait:0,red:0,ms:0},late=new Set();for(const[a,b]of[[60,-190],[-60,60],[330,300]]){city.setMode('street');for(let i=0;i<60;i++)city.step(.04);const[x,y,h]=nearestStreet(a,b,0);Object.assign(eg,{x:x+9,y:y+9,z:0,a:h,p:.03,h:1.7});Object.assign(eye,eg);for(let i=0;i<20;i++)city.step(.04);
       const P=town.cars.map(c=>[c.px,c.py]),see=(X,Y)=>{const a=X-eye.x,b=Y-eye.y,l=Math.hypot(a,b);if(l>220||(a*LL.x-b*LL.z)/l<.94)return false;for(let s=3;s<l;s+=3)if(heightAt(eye.x+a*s/l,eye.y+b*s/l)>2.2)return false;return true};let n=0;
       for(let i=0;i<1100;i++){eg.a+=.004;city.step(.04);town.cars.forEach((c,k)=>{const q=P[k];if(Math.hypot(c.px-q[0],c.py-q[1])>4&&c.r.c>0&&(see(c.px,c.py)||see(...q)))out.pop++;q[0]=c.px;q[1]=c.py;if(Math.hypot(c.px-x,c.py-y)<200&&c.pz<1){n++;out.wait=Math.max(out.wait,c.wt);
         for(const g of town.stopsOn(c.r)){const d=(g.s-c.s)*c.dir;if(d<g.h-2&&d>g.h-4&&c.v>3&&!c.turn){const p=town.lightFor(c.dx,c.dy);if(p>.55)late.add(c)}}}})}out.near.push(Math.round(n/1100))}
       const t=performance.now();for(let i=0;i<60;i++)town.step(.016,whereYouAre(true,true));out.ms=+((performance.now()-t)/60).toFixed(2);out.wait|=0;out.red=late.size;return out}""")
    ok('there is traffic on every street, it stops for red, and no car vanishes in front of you',min(q['near'])>=12 and q['pop']<=1 and q['wait']<75 and q['red']<=2,q)
    # what is out of view is passed over, and leaving it out changes nothing in the picture
    q=g.evaluate("""()=>{const T=[],gl=R.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,info=R.info,shot=()=>{const p=new Uint8Array(w*h*4);U.uT.value=5;draw();gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,p);return p},out=[];
     scene.traverse(o=>{if(o.isMesh&&Object.hasOwn(o,'intersectsFrustum')&&o.boundingSphere)T.push(o)});city.setMode('street');for(let i=0;i<60;i++)city.step(.04);
     for(const[x,y,a]of[[40,60,0],[40,60,2],[40,60,4.2],[-420,40,1.2],[330,420,3],[-250,-250,.8],[-250,-250,5]]){Object.assign(eg,{x,y,z:0,a,p:.05});Object.assign(eye,eg);for(let i=0;i<20;i++)city.step(.04);draw();
      info.autoReset=false;info.reset();const s=shot(),some=info.render.triangles,f=T.map(t=>t.intersectsFrustum);T.forEach(t=>t.intersectsFrustum=()=>true);info.reset();const v=shot(),all=info.render.triangles;T.forEach((t,i)=>t.intersectsFrustum=f[i]);info.autoReset=true;
      let n=0;for(let i=0;i<s.length;i+=4)if(Math.abs(s[i]-v[i])+Math.abs(s[i+1]-v[i+1])+Math.abs(s[i+2]-v[i+2])>60)n++;out.push([+(some/all).toFixed(2),+(n/w/h*100).toFixed(3)])}return[T.length,out]}""")
    ok('what is out of view is not drawn, and nobody can tell',q[0]>150 and max(r[0] for r in q[1])<.75 and max(r[1] for r in q[1])<.1,q)
    ok('no errors',not E,E[:3]); b.close()
sys.exit(1 if bad else 0)
