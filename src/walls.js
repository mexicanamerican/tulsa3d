// ---------- facade recipes ----------  each row of a small float texture describes one kind of wall; buildings matched by hand have a row of their own
const RC=[],RW=10,lin=h=>[h>>16&255,h>>8&255,h&255].map(v=>Math.pow(v/255,2.2)),desat=h=>{const c=lin(h),l=c[0]*.3+c[1]*.6+c[2]*.1;return c.map(v=>lerp(l,v,.76))};
// bw bay width, fh floor height, ww/wh share of the bay that is window, yc shift, rec depth of the glass in the wall, n windows per bay, gap between them, mx/my panes,
// t glass tint, F mirror strength, fr frame, sp panel between floors (chan: panels sit back with the glass), b base [height,kind,colour,texture], c crown [height,kind,colour], cor corner pier,
// lit share of offices lit, cool share of cold light, tx wall 0 brick 1 stone 2 concrete 3 polished, bl blinds, roof 0 mixed, fl floodlit crown
const RX=o=>{const d={bw:3,fh:3.7,ww:.42,wh:.52,yc:0,rec:.22,n:1,gap:.25,mx:1,my:2,t:[.62,.70,.72],F:.07,fr:0x2b2a29,sp:0x55504a,chan:0,b:[0,0,0x888888,1],c:[1.2,0,0x888888],cor:0,lit:.34,cool:.4,tx:0,bl:.45,roof:0,fl:0,...o};
  const b=desat(d.b[2]),c=desat(d.c[2]),f=desat(d.fr),s=desat(d.sp);RC.push([d.bw,d.fh,d.ww,d.wh, d.rec,d.mx,d.my,d.n, ...d.t,d.F, ...f,d.gap, ...s,d.chan, d.b[0],d.b[1],d.c[0],d.c[1], ...c,d.cor, d.lit,d.cool,d.tx,0, ...b,d.yc, d.bl,d.roof,d.fl,d.b[3]??1]);RC[RC.length-1].d=d;return RC.length-1};
for(let i=0;i<16;i++)RC.push(new Array(40).fill(0));                         // rows 0-15 are the special surfaces
const DK=[.30,.33,.35],BR=[.42,.34,.26],GN=[.50,.72,.66],BL=[.42,.56,.66],CL=[.72,.80,.80];
// ordinary buildings: a few honest types, picked by the building's own seed
const KIND={
 brick:[0x86503c,0x935f45,0xa07850,0x744132,0xb08d66,0x7c5b48,0x9a6a4e,0x6a3d31],stone:[0xcfc3aa,0xbfb096,0xd6cdba,0xc7bba6],conc:[0xb5aea2,0xa39d93,0xc4bdb0,0x99948b],stuc:[0xd2c7b2,0xbfb4a0,0xc9bfae,0xa89a86,0xd9d3c6]};
const G={
 brickLow:c=>[RX({bw:3.6,fh:4.1,ww:.40,wh:.52,n:1,b:[4.4,1,0x3a322c,1],c:[1.3,0,c]}),RX({bw:4.4,fh:4.2,ww:.62,wh:.50,n:2,gap:.4,b:[4.6,1,0xb8ab95,1],c:[1.5,0,c]}),RX({bw:3.2,fh:4.0,ww:.36,wh:.58,yc:-.02,b:[4.6,3,c,0],c:[1.2,0,0xb9ab93]}),RX({bw:5.2,fh:4.4,ww:.70,wh:.56,mx:4,my:3,rec:.15,b:[4.8,1,0x2e2a27,1],c:[1.2,0,c]})],
 mid:c=>[RX({bw:3.5,fh:3.7,ww:.60,wh:.52,n:2,gap:.45,b:[9.5,3,0xcdc1a8,1],c:[5.2,1,0xcdc1a8]}),RX({bw:3.1,fh:3.6,ww:.42,wh:.54,b:[5,1,0xbdb099,1],c:[1.6,0,0xc4b79f]}),RX({bw:2.7,fh:3.7,ww:.56,wh:.55,chan:1,rec:.35,sp:0x6f6558,b:[6,4,0x35322e,1],c:[2.6,0,c],tx:1})],
 band:()=>[RX({bw:1.5,fh:3.8,ww:1,wh:.46,rec:.12,tx:2,t:DK,F:.16,b:[4.6,4,0x4a4640,2],c:[1.8,0,0xa8a195],cool:.6}),RX({bw:3,fh:3.9,ww:.94,wh:.50,rec:.45,tx:2,t:BR,F:.14,mx:2,b:[4.8,4,0x59544c,2],c:[2,0,0xb0a99c],cool:.6})],
 glass:()=>[RX({bw:1.5,fh:3.9,ww:.96,wh:.94,rec:.06,my:2,t:BL,F:.26,fr:0x8a9096,tx:2,b:[5,4,0x33373a,2],c:[.8,0,0x8d9296],cool:.7,bl:.2}),RX({bw:3,fh:3.9,ww:.97,wh:.95,rec:.06,mx:2,my:3,t:GN,F:.22,fr:0xb9bec0,tx:2,b:[5,4,0x2f3436,2],c:[.8,0,0xb0b5b8],cool:.7,bl:.2})],
 apt:c=>[RX({bw:3.6,fh:3.15,ww:.52,wh:.62,yc:-.03,rec:.9,mx:2,my:1,b:[4.6,1,0x3d3a37,1],c:[1,0,c],lit:.42,cool:.12,bl:.6}),RX({bw:4.2,fh:3.2,ww:.40,wh:.50,n:2,gap:.1,b:[0,0,c,0],c:[1,0,0xd5cdbd],lit:.42,cool:.1,bl:.6})],
};
const pool={};const pick_=(k,sd,c)=>{const key=k+c;const p=pool[key]||(pool[key]=G[k](c));return p[sd%p.length]};
const GAR=RX({bw:8.4,fh:3.15,ww:.955,wh:.44,yc:.10,rec:2.2,my:1,mx:1,t:[.9,.9,.8],F:0,fr:0x55534e,tx:2,lit:1,cool:.3,bl:0,c:[.9,0,0xb7b0a3]}),HOUSE=RX({bw:3.6,fh:3,ww:.32,wh:.42,rec:.1,tx:4,lit:.42,cool:.05,c:[.4,0,0xffffff],roof:1,bl:.7}),SHOP=[RX({bw:4.2,fh:4,ww:.5,wh:.5,b:[4.2,1,0x3a332d,1],c:[1.4,0,0x8a7a68]}),RX({bw:5.2,fh:4,ww:.5,wh:.5,b:[4,1,0x9a8d7a,1],c:[1.2,0,0xb9ad9a]}),RX({bw:4.6,fh:4,ww:.5,wh:.5,b:[4.4,1,0x7a4a3a,0],c:[1.6,0,0x7a4a3a]})],BARN=RX({bw:9,fh:7,ww:.10,wh:.14,tx:2,lit:.2,c:[.8,0,0x999999]}),CIV=RX({bw:4.6,fh:6,ww:.26,wh:.64,rec:.5,my:4,mx:2,tx:1,fl:.35,c:[1.6,0,0xd2c8b2]}),DECO=RX({bw:2.5,fh:3.6,ww:.52,wh:.60,chan:1,rec:.4,sp:0xb0a48e,tx:1,b:[9,3,0xd8ceb9,1],c:[4,0,0xded5c2],fl:.5});
// buildings matched by hand, by map ID. A city fills this in
const HERO={};
