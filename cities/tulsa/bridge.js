// ---------- the Boston Avenue bridge ----------
// the pedestrian bridge at the Center of the Universe is a floor of its own, six meters up
const DECK=6.33,deckBits=[];function deckUp(D){const p=ring(D.plaza);deckBits.push([p],[dpDeck()]);for(const r of roads)if(r.c===6&&r.z)for(let i=1;i<r.p.length;i++)if(Math.hypot(r.p[i][0]+92,r.p[i][1]-487)<130&&r.z[i]>5)deckBits.push([null,r.p[i-1],r.p[i],r.w/2+.1])}
const onBridge=(x,y)=>deckBits.some(([p,a,b,w])=>{if(p)return inPoly(x,y,p);const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(a[0]+dx*t-x,a[1]+dy*t-y)<w});
card('bridge',{first:1,deck:onBridge,deckZ:DECK,finish:deckUp,stand:(x,y)=>!eye.in&&eg.z>3?onBridge(x,y)&&[DECK,false]:undefined,
 afoot:{'BOK Tower':()=>[-92.5,487,DECK,-20,294,.44],
  'Center of the Universe':()=>[-85.8,489.5,DECK,-103,497,.26]},
});
