// ---------- the speed number ----------
// How smoothly the city runs, for the owner's own phone and nobody else's. No place needs it: the note in build.mjs that knows the owner's browser
// fetches it, so a visitor never sees or carries it. It only watches. Nothing in the city changes because it is there.
(()=>{
  const css=document.createElement('style');css.textContent='#spd{position:fixed;z-index:3;right:calc(env(safe-area-inset-right) + 14px);top:calc(env(safe-area-inset-top) + 66px);min-height:44px;padding:8px 12px;border:0;border-radius:8px;background:#11223be0;color:#f8f0de;font:600 13px/1.5 Archivo,sans-serif;font-variant-numeric:tabular-nums;text-align:right;white-space:pre;cursor:pointer}#spd b{font-size:17px}#spd:focus-visible{outline:2px solid #f2b01e;outline-offset:2px}';
  const box=document.createElement('button');box.id='spd';box.setAttribute('aria-expanded','false');box.setAttribute('aria-label','Speed. Press for more');let more=false;
  box.onclick=()=>{more=!more;box.setAttribute('aria-expanded',more);show()};
  // the time our own code takes is measured around the two halves of every frame. The rest of a frame is the graphics chip, or waiting for the screen
  let own=0;for(const k of['step','draw']){const was=window[k];window[k]=function(...a){const t=performance.now();try{return was.apply(this,a)}finally{own+=performance.now()-t}}}
  let last=0,from=0,gaps=[],calls=0,tris=0,line='';
  const show=()=>{if(line)box.innerHTML=more?line:line.split('\n')[0]};
  requestAnimationFrame(function look_(t){requestAnimationFrame(look_);if(!ready)return;const g=t-last;last=t;
    const c=R.info.render;calls+=c.calls;tris+=c.triangles;R.info.autoReset=false;R.info.reset();   // a frame is several drawings, one after another. This adds them up
    if(document.hidden||g>3000){from=0;return}
    if(!from){from=t;gaps=[];own=calls=tris=0;if(!box.isConnected)document.body.append(css,box);return}
    gaps.push(g);if(t-from<1000)return;
    const n=gaps.length,at=mode==='street'?eye:cam;
    line=`<b>${Math.round(n*1000/(t-from))}</b> fps\nslowest ${Math.round(Math.max(...gaps))} ms\nour code ${(own/n).toFixed(1)} ms\nsharpness ${Math.round(scaleQ*100)}%\n${Math.round(calls/n)} pieces\n${(tris/n/1e6).toFixed(2)}M triangles\nat ${Math.round(at.x)}, ${Math.round(at.y)}`;
    show();from=t;gaps=[];own=calls=tris=0});
})();
