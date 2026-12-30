// ---------- the speed number ----------
// How smoothly the city runs, for the owner's own phone and nobody else's. No place needs it: the note in build.mjs that knows the owner's browser
// fetches it, so a visitor never sees or carries it. It only watches. Nothing in the city changes because it is there.
(()=>{
  const css=document.createElement('style');css.textContent='#spd{position:fixed;z-index:3;right:calc(env(safe-area-inset-right) + 14px);top:calc(env(safe-area-inset-top) + 66px);min-height:44px;padding:8px 12px;border:0;border-radius:8px;background:#11223be0;color:#f8f0de;font:600 13px/1.5 Archivo,sans-serif;font-variant-numeric:tabular-nums;text-align:right;white-space:pre;cursor:pointer}#spt{position:fixed;z-index:3;right:calc(env(safe-area-inset-right) + 14px);top:calc(env(safe-area-inset-top) + 236px);min-height:44px;padding:0 16px;border:0;border-radius:8px;background:#f2b01e;color:#11223b;font:700 14px Archivo,sans-serif;cursor:pointer}#spr{position:fixed;z-index:20;inset:0;margin:0;padding:calc(env(safe-area-inset-top) + 20px) 18px 20px;overflow:auto;background:#11223bf5;color:#f8f0de;font:600 14px/1.55 Archivo,sans-serif;font-variant-numeric:tabular-nums;white-space:pre-wrap;cursor:pointer}#spr b{color:#f2b01e}#spd b{font-size:17px}#spd:focus-visible{outline:2px solid #f2b01e;outline-offset:2px}';
  const box=document.createElement('button');box.id='spd';box.setAttribute('aria-expanded','false');box.setAttribute('aria-label','Speed. Press for more');let more=false;
  box.onclick=()=>{more=!more;box.setAttribute('aria-expanded',more);tb.hidden=!more;show()};
  // a test of about a minute, to find out what makes this phone slow. It times single pictures, which the 60 a second of the screen would hide, then flies the start of the tour twice:
  // once while its rooms load, and once with them loaded
  const tb=document.createElement('button');tb.id='spt';tb.textContent='Test';tb.hidden=true;
  const wait=ms=>new Promise(r=>setTimeout(r,ms)),frame=()=>new Promise(r=>requestAnimationFrame(r)),px=new Uint8Array(4);
  const shot=()=>{const gl=R.getContext(),done=()=>{R.setRenderTarget(null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)};done();const t=performance.now();draw();done();return performance.now()-t};   // reading one dot back makes the graphics chip finish first
  const time=async()=>{const a=[];for(let i=0;i<14;i++){await frame();const t=shot();if(i>3)a.push(t)}return a.sort((x,y)=>x-y)[5].toFixed(1)};
  const VIEWS=[['Skyline',()=>({x:20,y:40,z:60,d:820*fit(),a:128*D2,p:11*D2})],...[0,1].map(i=>['Tour stop '+(i+1),()=>{const s=STOPS[i];return{x:s.t[0],y:s.t[1],z:s.t[2],d:s.d*fit(),a:s.a*D2,p:s.p*D2}}])];
  const look_at=v=>{if(mode!=='orbit')setMode('orbit');blend=flight=null;Object.assign(goal,v());Object.assign(cam,goal)};
  const fly2=async say=>{say();const a=[];startTour(null,'now');let l=performance.now();const t0=l;let next=false;while(l-t0<22000){await frame();const t=performance.now();a.push(t-l);l=t;if(!next&&l-t0>11000){next=true;goStop(1)}}endTour();return`${Math.round(a.length/22)} fps, ${a.filter(x=>x>40).length} stutters, longest ${Math.round(Math.max(...a))} ms`};
  tb.onclick=async()=>{const out=document.createElement('pre'),L=[],say=t=>{out.innerHTML='<b>'+t+'</b>'},was=[keepSharp,scaleQ,U.uRQ.value],loaded=ROOMS.bok.ok&&ROOMS.cains.ok;
    out.id='spr';out.style.cssText='background:none;pointer-events:none;text-shadow:0 1px 3px #000;padding-top:calc(env(safe-area-inset-top) + 150px)';box.hidden=tb.hidden=true;document.body.append(out);closePanels();unpick();
    try{keepSharp=()=>{};scaleQ=1;U.uRQ.value=1;resize();
      const pics=async n=>{L.push('',`<b>${n}</b>`);for(const[k,v]of VIEWS){look_at(v);say('Timing pictures. Leave it be.');await wait(600);look_at(v);L.push(`${k}: ${await time()} ms`)}};
      await pics('One picture, before');
      L.push('','<b>Tour, '+(loaded?'rooms were loaded already':'rooms loading')+'</b>',await fly2(()=>say('Flying the tour, 1 of 2.')));
      say('Letting the rooms finish.');for(let i=0;i<60&&(roomBusy||roomLine.length);i++)await wait(500);await wait(1500);
      L.push('','<b>Tour, rooms loaded</b>',await fly2(()=>say('Flying the tour, 2 of 2.')));
      await pics('One picture, after');
      look_at(VIEWS[2][1]);await wait(600);L.push('','<b>Tour stop 2, one thing off at a time</b>');say('Almost done.');
      U.uRQ.value=0;L.push(`No reflections: ${await time()} ms`);U.uRQ.value=1;
      const sh=R.shadowMap.enabled,au=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=true;L.push(`Shadows redrawn every time: ${await time()} ms`);R.shadowMap.autoUpdate=au;
      folkG&&(folkG.visible=false);L.push(`No people: ${await time()} ms`);folkG&&(folkG.visible=true);
      scaleQ=.5;resize();L.push(`Half sharpness: ${await time()} ms`)
    }catch(e){L.push('Stopped: '+e.message)}
    [keepSharp,scaleQ,U.uRQ.value]=was;resize();L.push('',`${Math.round(innerWidth)} by ${Math.round(innerHeight)}, ${devicePixelRatio}x`);
    out.style.cssText='';out.innerHTML='<b style="font-size:20px">Send me this</b>\n'+L.join('\n')+'\n\n<b>Tap to close</b>';out.onclick=()=>{out.remove();box.hidden=false;tb.hidden=!more}};
  // the time our own code takes is measured around the two halves of every frame. The rest of a frame is the graphics chip, or waiting for the screen
  let own=0;for(const k of['step','draw']){const was=window[k];window[k]=function(...a){const t=performance.now();try{return was.apply(this,a)}finally{own+=performance.now()-t}}}
  let last=0,from=0,gaps=[],calls=0,tris=0,line='';
  const show=()=>{if(line)box.innerHTML=more?line:line.split('\n')[0]};
  requestAnimationFrame(function look_(t){requestAnimationFrame(look_);if(!ready)return;const g=t-last;last=t;
    const c=R.info.render;calls+=c.calls;tris+=c.triangles;R.info.autoReset=false;R.info.reset();   // a frame is several drawings, one after another. This adds them up
    if(document.hidden||g>3000){from=0;return}
    if(!from){from=t;gaps=[];own=calls=tris=0;if(!box.isConnected)document.body.append(css,box,tb);return}
    gaps.push(g);if(t-from<1000)return;
    const n=gaps.length,at=mode==='street'?eye:cam;
    line=`<b>${Math.round(n*1000/(t-from))}</b> fps\nslowest ${Math.round(Math.max(...gaps))} ms\nour code ${(own/n).toFixed(1)} ms\nsharpness ${Math.round(scaleQ*100)}%\n${Math.round(calls/n)} pieces\n${(tris/n/1e6).toFixed(2)}M triangles\nat ${Math.round(at.x)}, ${Math.round(at.y)}`;
    show();from=t;gaps=[];own=calls=tris=0});
})();
