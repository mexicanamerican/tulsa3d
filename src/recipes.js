// ---------- facade recipes ----------  each row of a small float texture describes one kind of wall; downtown towers have a row of their own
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
// downtown, building by building, from photographs: colour, rhythm, glass, base, crown.  k: wall colour, h: corrected height, ex: extra modelling done in landmarks.js
const HERO={
 245142481:{k:0xd9dad8,r:{bw:1.32,fh:3.9,ww:.52,wh:.72,chan:1,rec:.42,my:1,sp:0x4a4d50,t:[.30,.33,.36],F:.20,fr:0x3a3c3e,tx:2,b:[9.5,4,0xc9cac8,2],c:[15.5,2,0xdadbd9],lit:.40,cool:.6,cor:1.6,fl:.7}},
 905691916:{k:0xe2dccd,r:{bw:2.9,fh:3.75,ww:.50,wh:.54,chan:1,rec:.55,my:1,sp:0xb9b1a1,t:BR,F:.16,fr:0x4a4038,tx:1,b:[10,4,0xd8d1c1,1],c:[9.5,0,0xe4decf],cor:2.4,lit:.38,cool:.5,fl:.6}},
 60965501:{k:0xd9d0bd,r:{bw:3.1,fh:3.7,ww:.56,wh:.52,n:2,gap:.3,chan:1,rec:.35,sp:0xc3b9a4,tx:1,b:[11,3,0xcdc3ae,1],c:[5,1,0xddd4c1],fl:.4}},
 60964203:{k:0xe4e0d5,r:{bw:3.05,fh:3.85,ww:.74,wh:.60,chan:1,rec:.6,mx:2,my:1,sp:0x24282b,t:DK,F:.24,fr:0x22262a,tx:1,b:[9,4,0xd6d2c7,1],c:[9,0,0xe6e2d8],cor:2,cool:.6,fl:.5}},
 60964204:{k:0x6d5553,r:{bw:5.4,fh:3.9,ww:.66,wh:.46,n:2,gap:.12,rec:.05,my:1,t:[.40,.36,.36],F:.38,fr:0x3b2f2f,tx:3,b:[7.5,4,0x54403f,3],c:[7.5,0,0x6a5250],cor:3,cool:.55,bl:.1}},
 60964207:{k:0x2f3032,r:{bw:1.55,fh:3.95,ww:.985,wh:.56,rec:.05,my:1,t:[.26,.28,.30],F:.34,fr:0x1b1c1e,tx:3,b:[7,4,0x2a2b2d,3],c:[4,0,0x2c2d2f],cool:.6,bl:.15}},
 60964208:{k:0x2f3032,r:{bw:1.55,fh:3.95,ww:.985,wh:.56,rec:.05,my:1,t:[.26,.28,.30],F:.34,fr:0x1b1c1e,tx:3,b:[7,4,0x2a2b2d,3],c:[4,0,0x2c2d2f],cool:.6,bl:.15}},
 60965490:{k:0xe9e6dd,r:{bw:2.75,fh:3.75,ww:.64,wh:.66,rec:.62,my:1,mx:1,t:DK,F:.18,fr:0x35373a,tx:2,b:[8.5,4,0xe2dfd6,2],c:[9.5,1,0xeceae2],cor:1.4,cool:.5,fl:.5}},
 250496672:{k:0xd8cdb6,r:{bw:3.4,fh:4.1,ww:.60,wh:.56,rec:.5,mx:2,my:1,t:BL,F:.2,fr:0x5b646a,tx:1,b:[9,2,0xcfc3aa,1],c:[8.4,1,0xdfd5c0],cor:3,cool:.6,fl:.4}},
 60964214:{k:0x9fb1b3,r:{bw:1.52,fh:4,ww:.965,wh:.965,rec:.05,my:2,t:[.46,.70,.74],F:.30,fr:0xbfc8ca,tx:2,b:[5,4,0x8fa1a4,2],c:[1,0,0xa9b8ba],cool:.8,bl:.15,lit:.45}},
 60965486:{k:0x84503a,h:72,r:{bw:3.5,fh:3.35,ww:.58,wh:.52,n:2,gap:.55,my:2,rec:.25,fr:0xd8cfbd,tx:0,b:[12.5,2,0xddd2ba,1],c:[11.5,1,0xe0d6c0],cor:1.4,lit:.40,cool:.05,bl:.7,fl:.8},cn:[[72,1.7,2.2,0xe0d6c0],[60.5,.8,1,0xe0d6c0],[12.6,.9,1.1,0xddd2ba]]},
 60965508:{k:0xa9855e,r:{bw:3.3,fh:3.7,ww:.58,wh:.54,n:2,gap:.4,chan:1,rec:.3,my:2,sp:0x96734f,fr:0x6a655c,tx:0,b:[13.5,3,0xd9ccb1,1],c:[8,3,0xcdb48c],cor:2.2,fl:.9},cn:[[92,1.1,1.6,0xdccfb6],[13.6,.7,1,0xd9ccb1]]},
 4251986:{k:0x9e7a55,h:52,r:{bw:3.4,fh:3.65,ww:.56,wh:.54,n:2,gap:.5,my:2,rec:.25,fr:0x5f5a52,tx:0,b:[13,3,0xd6c8ac,1],c:[4.6,1,0xe2d8c3],cor:1.6,fl:.6},cn:[[13,.6,.9,0xd6c8ac]],cr:0xe6ddca},
 107780287:{k:0x5e3d36,h:40,r:{bw:3.6,fh:3.6,ww:.62,wh:.52,n:2,gap:.14,my:2,rec:.25,fr:0x55524c,tx:0,b:[9,3,0xcabd9f,1],c:[4,1,0xd2c6aa],cor:1.4,fl:.4},cn:[[40,1.5,1.6,0xd2c6aa],[9,.6,.8,0xcabd9f]]},
 251657114:{k:0x7a4334,h:41,r:{bw:4.4,fh:3.6,ww:.62,wh:.56,n:2,gap:.35,chan:1,rec:.3,my:2,sp:0xd5c9ae,fr:0xcfc6b2,tx:0,b:[9.4,2,0xd3c5a8,1],c:[4.6,1,0xdccfb4],cor:1.8,fl:.4,lit:.42,cool:.1},cn:[[41,1.6,1.9,0xdccfb4],[9.4,.7,1,0xd3c5a8]]},
 60965485:{k:0xb59a78,h:40,r:{bw:3.3,fh:3.65,ww:.54,wh:.52,n:2,gap:.5,my:2,fr:0x4a463f,tx:0,b:[8.6,1,0xc9bca2,1],c:[4.4,1,0xbda383],cor:1.2,bl:.5},cn:[[40,1.2,1.5,0xcabda5],[35.6,.45,.7,0xcabda5],[8.6,.5,.8,0xc9bca2]]},
 60965487:{k:0x8f4c39,h:36,r:{bw:3.5,fh:3.6,ww:.44,wh:.52,my:2,tx:0,b:[8.4,3,0xcfc2a7,1],c:[1.6,0,0xd7cdb9],cor:1,lit:.42,cool:.1},cn:[[36,.9,1.2,0xe0d8c8]]},
 60965488:{k:0xb8785a,h:49,r:{bw:3,fh:3.5,ww:.56,wh:.55,n:2,gap:.3,chan:1,rec:.3,my:2,sp:0xc99a78,tx:0,b:[8.6,2,0xd8b899,1],c:[5,3,0xd9bb9c],cor:1.4,fl:.6,lit:.42,cool:.1},cn:[[49,.9,1.4,0xdcc0a3]],cr:0xdcc0a3},
 249411725:{k:0x9c6f4c,h:23,r:{bw:3.7,fh:3.7,ww:.60,wh:.54,n:2,gap:.35,my:2,tx:0,b:[5.6,2,0xd2c2a4,1],c:[3.2,1,0xcdbd9f]},cn:[[23,1.8,1.1,0x7a5a42]]},
 250249035:{k:0xa5825f,h:62,r:{bw:3.4,fh:3.7,ww:.58,wh:.54,n:2,gap:.4,my:2,tx:0,b:[9.6,3,0xd4c8ae,1],c:[8,1,0xd9cdb5],cor:1.4,fl:.4},cn:[[62,1.4,1.8,0xdacfb8],[54,.6,.9,0xd9cdb5],[9.6,.6,.9,0xd4c8ae]]},
 60965500:{k:0x8a5a42,h:40,r:{bw:3.2,fh:3.6,ww:.54,wh:.54,n:2,gap:.4,my:2,tx:0,b:[8.6,2,0xd7ccb4,1],c:[4.4,1,0xd9ceb7],cor:1.2,lit:.42,cool:.1,fl:.4},cn:[[40,1.2,1.5,0xdad0ba]]},
 60965502:{k:0xb39a78,h:42,r:{bw:3.2,fh:3.6,ww:.50,wh:.56,chan:1,rec:.35,my:3,sp:0xa38a69,tx:0,b:[9,2,0xcfc3aa,1],c:[6,3,0xc9b896],cor:1.4,lit:.42,cool:.1,fl:.5},cn:[[42,.6,1,0xd3c8b0]]},
 250489633:{k:0xc3b293,h:36,r:{bw:3.4,fh:3.6,ww:.56,wh:.52,n:2,gap:.4,my:2,tx:1,b:[8.4,3,0xcfc2a6,1],c:[4,1,0xd0c3a8],cor:1.2},cn:[[36,1.2,1.4,0xd3c7ae]]},
 107778970:{k:0xa9744f,h:39,r:{bw:3.7,fh:3.6,ww:.62,wh:.54,n:2,gap:.25,my:2,tx:0,b:[8.6,1,0xcbbd9f,1],c:[4.2,1,0xcfc1a5],cor:1.2,lit:.42,cool:.1},cn:[[39,1.5,1.6,0xd2c5aa],[8.6,.5,.8,0xcbbd9f]]},
 251657115:{k:0xd2c3a3,h:39,r:{bw:3.6,fh:3.6,ww:.60,wh:.54,n:2,gap:.3,my:2,tx:1,b:[8.6,2,0xd9ccb0,1],c:[4,1,0xdbcfb5],cor:1,lit:.42,cool:.1},cn:[[39,1.4,1.5,0xddd2b9]]},
 251657110:{k:0x9b7a5a,h:41,r:{bw:3.3,fh:3.6,ww:.54,wh:.52,n:2,gap:.4,my:2,tx:0,b:[8,1,0xbfb39b,1],c:[2,0,0xc2b69f],cor:1}},
 251657109:{k:0xcdbfa3,h:32,r:{bw:3.2,fh:3.7,ww:.60,wh:.52,mx:3,my:2,tx:1,b:[5,1,0x4c453d,1],c:[2,0,0xcdbfa3]}},
 905691915:{k:0xcfc7b6,h:46,r:{bw:3.3,fh:3.6,ww:.62,wh:.5,mx:2,my:1,t:BL,F:.15,tx:2,b:[5,4,0x4a4640,2],c:[2,0,0xcfc7b6],lit:.45,cool:.05}},
 206622508:{k:0xb59e7c,h:62,r:{bw:1.9,fh:3.7,ww:.56,wh:.56,chan:1,rec:.5,my:1,sp:0x4b3f33,t:BR,F:.14,tx:2,b:[6.5,4,0x8f7c62,2],c:[5.5,0,0xb7a07f],cor:2,fl:.3}},
 60965483:{k:0xbcb2a0,h:58,r:{bw:2.9,fh:3.7,ww:.66,wh:.52,chan:1,rec:.35,my:1,sp:0x7f776a,t:BR,F:.14,tx:2,b:[5.5,4,0x6d665b,2],c:[3,0,0xbfb5a4],cor:1.6}},
 60965493:{k:0xc6b99d,h:36,r:{bw:3.5,fh:3.6,ww:.58,wh:.54,n:2,gap:.3,my:2,tx:1,b:[8.4,3,0xcabda1,1],c:[4,1,0xd0c4aa],lit:.42,cool:.1},cn:[[36,1.1,1.4,0xd3c8b0]]},
 250493809:{k:0xd3cbbb,h:52,r:{bw:1.7,fh:3.8,ww:.55,wh:.62,chan:1,rec:.4,my:1,sp:0x5b5a57,t:DK,F:.16,tx:2,b:[5.5,4,0x8b857a,2],c:[5,0,0xd5cdbe],cor:1.4,cool:.6}},
 244095390:{k:0x9a6c4a,h:39,r:{bw:2.7,fh:3.6,ww:.48,wh:.58,chan:1,rec:.4,my:3,sp:0x59706a,tx:0,b:[8.6,3,0xc9b793,1],c:[6,3,0xbf9c6c],cor:2,fl:.7},cn:[[8.6,.5,.8,0xc9b793]],cr:0xc9a878},
 192349601:{k:0xc9bfa9,h:24,r:{bw:3.4,fh:3.7,ww:.66,wh:.46,mx:3,my:1,tx:2,b:[4.6,4,0x5a554c,2],c:[2,0,0xc9bfa9]}},
 251653469:{k:0xd9c49c,h:15.5,r:{bw:3.2,fh:4.6,ww:.54,wh:.66,chan:1,rec:.4,my:3,sp:0x3f7f86,tx:1,b:[5.4,2,0xd2b98c,1],c:[3,3,0xe0cda8],fl:.9},cr:0xe3d2ae},
 107780802:{k:0x8c5a42,h:23,r:{bw:3.9,fh:4.4,ww:.66,wh:.56,n:3,gap:.3,my:2,tx:0,b:[5.6,3,0xd4c8ae,1],c:[4.6,1,0xd6cab1],cor:1.4},cn:[[23,1.2,1.5,0xd9ceb7],[5.6,.5,.7,0xd4c8ae]]},
 60965496:{k:0xa88860,h:25,r:{bw:3.4,fh:3.7,ww:.56,wh:.54,n:2,gap:.4,my:2,tx:0,b:[5,1,0xc9bb9e,1],c:[1.8,0,0xcdc0a5]},cn:[[25,.9,1.1,0xcdc0a5]]},
 60965497:{k:0xb59b78,h:52,r:{bw:5.4,fh:4.3,ww:.80,wh:.13,rec:.35,my:1,tx:2,t:DK,b:[7,0,0xa58c6b,2],c:[7,0,0xb79e7c],lit:.15}},
 60965498:{k:0xcbbda2,h:47,r:{bw:2.9,fh:3.8,ww:.60,wh:.50,mx:2,my:1,tx:2,t:BR,b:[5.5,4,0x6d6457,2],c:[3,0,0xcbbda2],cool:.6}},
 60965491:{k:0xb9b0a0,h:22,r:{bw:2.3,fh:15.5,ww:.30,wh:.86,yc:.02,rec:.8,my:7,tx:2,t:DK,b:[4.6,4,0x4b4a49,2],c:[2.6,0,0xc3bba9],cor:3},cn:[[22,2.4,2.4,0xc3bba9]]},
 250492417:{k:0xc9beaa,h:36,r:{bw:3.2,fh:4,ww:.52,wh:.72,chan:1,rec:.7,my:1,sp:0x6c655a,t:BR,tx:1,b:[6,4,0xb9ae9a,1],c:[4,0,0xcdc3b0],cor:2,cool:.6}},
 250492418:{k:0xcfc7b7,h:15,r:{bw:3.2,fh:5.2,ww:.84,wh:.84,rec:1.6,my:2,t:CL,F:.12,tx:2,b:[5.2,4,0xc9c1b1,2],c:[1.4,0,0xd8d1c3],lit:.7,cool:.3,bl:.05},cn:[[15,3.4,1.1,0xdad3c6]]},
 60964209:{k:0xd4c5a5,h:27,r:{bw:8,fh:9,ww:.52,wh:.60,rec:.5,mx:4,my:3,t:DK,F:.2,tx:2,b:[6.2,4,0xb59f7d,2],c:[7,0,0xd6c8aa],lit:.6,cor:5}},
 316001561:{k:0xd8d3c8,h:46,r:{bw:4.1,fh:3.3,ww:.93,wh:.86,rec:1.5,mx:3,my:1,t:DK,F:.10,fr:0x3a3d40,tx:2,b:[11,0,0xd6d0c4,2],c:[2.2,0,0xdad5ca],cor:4,lit:.5,cool:.03,bl:.75}},
 256986585:{k:0xa9a59c,h:76.8,r:{bw:3.7,fh:3.3,ww:.62,wh:.52,rec:.25,mx:2,my:1,t:BR,F:.14,tx:2,b:[5,4,0x7f7b73,2],c:[4,0,0xaaa69d],cor:2,lit:.5,cool:.04,bl:.75}},
 256520480:{k:0xdedad0,h:66,r:{bw:4.6,fh:3,ww:.74,wh:.80,rec:1.7,mx:3,my:1,t:DK,F:.1,tx:2,b:[4.4,4,0x9c978c,2],c:[1.6,0,0xdedad0],cor:1.4,lit:.45,cool:.05,bl:.6}},
 256520481:{k:0xdedad0,h:68,r:{bw:4.6,fh:3,ww:.74,wh:.80,rec:1.7,mx:3,my:1,t:DK,F:.1,tx:2,b:[4.4,4,0x9c978c,2],c:[1.6,0,0xdedad0],cor:1.4,lit:.45,cool:.05,bl:.6}},
 1324007434:{k:0xc9d0d2,h:47,r:{bw:1.5,fh:4.2,ww:.96,wh:.90,rec:.08,my:2,t:[.55,.72,.78],F:.26,fr:0xdfe3e4,tx:2,b:[6,4,0xd5d9da,2],c:[3,0,0xdfe3e4],lit:.5,cool:.8,bl:.1}},
 1117263306:{k:0x7b4b3b,h:18,r:{bw:3,fh:4.2,ww:.80,wh:.72,mx:2,my:2,t:BL,F:.2,tx:0,b:[5,4,0x3a3836,1],c:[1.4,0,0x4a4642]}},
 60964215:{k:0xcbb893,h:11,r:{bw:9,fh:8,ww:.30,wh:.62,rec:.3,mx:4,my:4,t:DK,F:.2,tx:2,b:[0,0,0xcbb893,2],c:[1.6,0,0xb9a682],lit:.6,cor:6}},
 324093534:{k:0xe3d9c2,h:15,r:{bw:4.4,fh:8.4,ww:.44,wh:.74,rec:.7,my:6,mx:3,tx:1,b:[0,0,0xe3d9c2,1],c:[4.2,0,0xe6dcc6],cor:2,fl:.7,lit:.6},cn:[[15,.3,.6,0xe8dfca]]},
 60965751:{k:0xe4e0d4,h:5.4,r:{bw:9,fh:5.4,ww:.10,wh:.14,tx:0,lit:0}},
 250495287:{k:0x86573f,h:6,n:"Andolini's Sliced",sg:[{t:[['ANDOLINI\u2019S',.42],'SLICED'],side:'e',u:.45,z:4.65,w:5.6,h:1.35,c:0xe9e4d8,lit:.6}],r:{bw:3,fh:3.9,ww:.64,wh:.86,yc:-.03,rec:.3,mx:2,my:2,t:DK,F:.14,fr:0x1e2022,tx:0,c:[2.2,0,0x87563d],lit:.7,cool:.05,bl:0}},
 250495291:{k:0xe4e4e0,h:6.3,sg:[{t:['INHERITANCE',['JUICERY',.45]],side:'e',u:.5,z:5.6,w:6.6,h:2.1,c:0x1b1c1e,bg:0xf2f1ec,edge:0x1b1c1e,lit:.25}],r:{bw:3.8,fh:4.7,ww:.80,wh:.90,yc:-.03,rec:.45,mx:3,my:4,t:DK,F:.14,fr:0x17191b,tx:0,c:[1.6,0,0xe4e4e0],lit:.7,cool:.05,bl:0}},
 250495288:{k:0x6e4a40,h:5.6,n:'Enso',sg:[{t:'Enso',side:'e',u:.3,z:4.45,w:3.3,h:1,c:0xc4c8ca,lit:.6}],r:{bw:5.1,fh:3.7,ww:.82,wh:.90,yc:-.03,rec:.2,mx:3,my:3,t:DK,F:.12,fr:0x34363a,tx:0,c:[1.9,0,0x70483d],lit:.4,cool:.05,bl:0},cn:[[5.6,.12,.25,0xb5b0a6]]},
};
