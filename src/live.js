// ---------- the city's real clock, today's sun, and the weather outside ----------
const LAT=CITY.lat,LON=CITY.lon,TZ=new Intl.DateTimeFormat('en-US',{timeZone:CITY.zone,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'});
const nowMs=()=>window.__now||Date.now();
function cityNow(ms=nowMs()){const o={};for(const p of TZ.formatToParts(ms))o[p.type]=+p.value;const off=(Date.UTC(o.year,o.month-1,o.day,o.hour,o.minute,o.second)-Math.floor(ms/1000)*1000)/36e5;
  return{h:o.hour+o.minute/60+o.second/3600,off,n:(Date.UTC(o.year,o.month-1,o.day)-Date.UTC(o.year,0,1))/864e5+1,d:`${o.year}-${String(o.month).padStart(2,'0')}-${String(o.day).padStart(2,'0')}`}}
// where the sun stands on this date (NOAA's short solar equations): declination, and the clock time of solar noon
const SOL={de:0,noon:12.4,rise:7,set:19,d:''};
function setDate(t){if(SOL.d===t.d)return;const g=2*Math.PI/365*(t.n-1),c=Math.cos,s=Math.sin;SOL.d=t.d;SOL.de=.006918-.399912*c(g)+.070257*s(g)-.006758*c(2*g)+.000907*s(2*g)-.002697*c(3*g)+.00148*s(3*g);
  const eot=229.18*(.000075+.001868*c(g)-.032077*s(g)-.014615*c(2*g)-.040849*s(2*g));SOL.noon=12-LON/15-eot/60+t.off;const la=LAT*Math.PI/180,H=Math.acos((Math.sin(-.833*Math.PI/180)-Math.sin(la)*Math.sin(SOL.de))/(Math.cos(la)*Math.cos(SOL.de)))*12/Math.PI;SOL.rise=SOL.noon-H;SOL.set=SOL.noon+H}
setDate(cityNow());
const sunLook=h=>{const d=sunAt(h).d;return Math.atan2(d.x,-d.z)+Math.PI};      // camera bearing that faces the sun
let live=!window.__test,liveT=0,liveS='';
function goLive(){live=true;run=null;playing=false;tour.clock=false;$('play').textContent='Play';if(ST.on)stormOn(false);liveT=0;liveStep(0)}
function manual(){live=ST.back=false;readout()}
// what the sky is doing: the airport's own hourly report (a METAR), served by worker.js at /api/weather
let WXD=null,WXN=null,wxErr='';
const KTM=1.15078,AMT={CLR:0,SKC:0,NSC:0,NCD:0,FEW:.17,SCT:.40,BKN:.76,OVC:.95,VV:1};
const REPORT_=new RegExp(String.raw`(METAR|SPECI)?\s*(?:COR\s+)?${CITY.station} (\d{2})(\d{2})(\d{2})Z ([^\n"\\=]*)`,'g');
function readMetar(txt,ms=nowMs()){const all=[...String(txt).matchAll(REPORT_)].filter(m=>!/^(AMD |COR )?\d{4}\/\d{4}/.test(m[5]));const m=all.find(q=>q[1])||all[0];if(!m)return null;
  const n=new Date(ms),[dd,hh,mi]=[+m[2],+m[3],+m[4]];let at=null;for(const k of[0,-1,1]){const d=new Date(Date.UTC(n.getUTCFullYear(),n.getUTCMonth()+k,dd,hh,mi));if(d.getUTCDate()===dd&&Math.abs(d-ms)<5*864e5){at=+d;break}}if(at===null)return null;
  const[body,rmk='']=m[5].split(/\bRMK\b/),q={at,wind:0,gust:0,dir:null,temp:null,vis:10,raw:m[0].trim()};let w=body.match(/\b(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?KT\b/);if(w){q.dir=w[1]==='VRB'||w[2]==='00'?null:+w[1];q.wind=w[2]*KTM;q.gust=(w[3]||0)*KTM}
  w=body.match(/(?:^|\s)(M|P)?(?:(\d+)\s)?(\d+)(?:\/(\d+))?SM\b/);if(w)q.vis=w[4]?(+w[2]||0)+w[3]/w[4]:+w[3];
  const t=rmk.match(/\bT([01])(\d{3})[01]\d{3}\b/),u=body.match(/(?:^|\s)(M?)(\d{2})\/(?:M?\d{2})?(?=\s|$)/),c=t?(t[1]==='1'?-1:1)*t[2]/10:u?(u[1]?-1:1)*u[2]:null;if(c!==null)q.temp=c*1.8+32;
  let cl=0;for(const[,k]of body.matchAll(/\b(CLR|SKC|NSC|NCD|FEW|SCT|BKN|OVC|VV)(?:\d{3})?(?:CB|TCU)?\b/g))cl=Math.max(cl,AMT[k]);
  const wx=body.split(/\s+/).filter(x=>/^(\+|-|VC)?(MI|PR|BC|DR|BL|SH|TS|FZ)*(DZ|RA|SN|SG|IC|PL|GR|GS|UP|BR|FG|FU|HZ|DU|SA|SQ|FC)*$/.test(x)&&/[A-Z]{2}/.test(x)&&!/^VC$/.test(x)),near=wx.filter(x=>!x.startsWith('VC')),has=r=>near.find(x=>r.test(x)),f=(x,l,md,h)=>x[0]==='-'?l:x[0]==='+'?h:md,k={cl,fg:0};let x;
  const mist=v=>v>=6?0:Math.min(1,Math.pow((6-v)/5.6,2.2)),sky=cl<.1?'clear':cl<.3?'mostly clear':cl<.6?'partly cloudy':cl<.9?'mostly cloudy':'cloudy';k.n=sky;
  if(x=has(/TS/)){const r=has(/RA|GR|UP/);Object.assign(k,{th:1,R:r?f(r,18,40,70):2,cl:Math.max(cl,.95),n:r&&r[0]==='+'?'strong thunderstorm':'thunderstorm'})}
  else if(x=has(/FZ(RA|DZ)|PL/))Object.assign(k,{R:f(x,5,12,28),cl:Math.max(cl,.95),n:/PL/.test(x)?'sleet':'freezing rain'});
  else if(x=has(/SN|SG|GS/))Object.assign(k,{sn:f(x,.4,.75,1),R:has(/RA/)?4:0,cl:Math.max(cl,.92),n:has(/RA/)?'rain and snow':f(x,'light snow','snow','heavy snow')});
  else if(x=has(/RA|UP/))Object.assign(k,{R:f(x,6,18,50),cl:Math.max(cl,.85),n:f(x,'light rain','rain','heavy rain')});
  else if(x=has(/DZ/))Object.assign(k,{R:4,cl:Math.max(cl,.9),n:'drizzle'});
  else if(x=has(/FG/)){if(!/MI|BC|PR/.test(x))Object.assign(k,{cl:Math.max(cl,.6),n:'fog'})}
  else if(has(/BR|HZ|FU/)&&q.vis<6)k.n=cl>.6?sky+', misty':'hazy';
  k.fg=k.sn||k.R?mist(q.vis)*.35:has(/FG/)&&!has(/(MI|BC|PR)FG/)?Math.max(.55,mist(q.vis)):mist(q.vis)*.6;q.k=k;return q}
const pickWx=()=>{const a=nowMs()-(WXD?WXD.at:0);return WXD&&a<130*6e4&&a>-15*6e4?WXD:null};
const COMP=['north','northeast','east','southeast','south','southwest','west','northwest'],windTxt=q=>{const w=Math.round(q.wind),g=Math.round(q.gust);return w<3?'Calm':`${q.dir===null?'Wind':cap(COMP[Math.round(q.dir/45)%8])+' wind'} ${w} mph${g>w?', gusts '+g:''}`};
const cap=s=>s[0].toUpperCase()+s.slice(1);
function readout(){let t='Sky set to '+clock(hour);if(live){t=clock(hour);if(WXN)t+=`\n${WXN.temp!==null?Math.round(WXN.temp)+'\u00b0F, ':''}${WXN.temp===null?cap(WXN.k.n):WXN.k.n}\n${windTxt(WXN)}`}if((ST.on||ST.k>=.05)&&wxT)return;if(t!==wxT){wxT=t;$('wx').textContent=t;$('wx').classList.toggle('on',!!t)}
  const a=`Sunrise ${clock(SOL.rise)}, sunset ${clock(SOL.set)}`,b=!live?'':WXN?`Weather from ${CITY.airport}, ${clock(cityNow(WXN.at).h)}`:wxErr||'Getting the weather\u2026',s=a+'|'+b;$('wxb').hidden=!live||!!WXN||!wxErr;if(s!==liveS){liveS=s;$('sr').textContent=a;$('lw').textContent=b;if($('sk').classList.contains('on'))sizeUI()}}
function liveStep(dt){if((liveT-=dt)>0)return;liveT=10;const t=cityNow();setDate(t);WXN=pickWx();if(live&&!ST.on)setTime(t.h);readout();weatherFeed()}
// ask at most every ten minutes, and only while Live is on; one quiet retry if the service says that is fine
let feedAt=0,feeding=false;const WX_URL='/api/weather';
async function weatherFeed(now){if(!live||feeding||!ready&&!now||!now&&nowMs()<feedAt||window.__test&&!window.__feed)return;feeding=true;feedAt=nowMs()+10*6e4;
  const ask=async()=>{const r=await fetch(WX_URL,{signal:AbortSignal.timeout(12e3)});if(!r.ok)throw Error('weather '+r.status);const q=readMetar(await r.text());if(!q)throw Error('unreadable report');return q};
  try{try{WXD=await ask()}catch(e){await new Promise(q=>setTimeout(q,2500+Math.random()*1500));WXD=await ask()}wxErr=pickWx()?'':'The airport\u2019s last report is too old to use. Showing a clear sky.'}
  catch(e){wxErr='Couldn\u2019t get the weather. Showing a clear sky.'}
  feeding=false;liveT=0}
// ease the sky toward it: cloud, rain, snow, fog, wind and distant lightning
const WS={cl:0,R:0,sn:0,fg:0,W:0,g:0,wet:0,th:0,next:0,fl:0,big:1,dx:.8,dz:.6};let wsN=0,snowM;
function weatherLook(){const c=WS.cl,c2=c*c,d=1-env.n,g=env.ho[0]*.3+env.ho[1]*.45+env.ho[2]*.25,G=[g*.80,g*.86,g*.95],Z=[g*.50,g*.56,g*.66],nt=[.017,.016,.021];U.uCl.value=c;U.uTwr.value=WS.big;
  const st=mix3(nt,[.088+.13*env.ho[0],.108+.125*env.ho[1],.112+.085*env.ho[2]],d);U.uStC.value.setRGB(...st);if(c<.004&&WS.fg<.004){sun.intensity=env.sk;hemi.color.copy(env.hm);return}
  const k=c2*.92;U.uHor.value.setRGB(...mix3(env.ho,mix3(nt.map(v=>v*1.5),G,d),k));U.uZen.value.setRGB(...mix3(env.z,mix3(nt,Z,d),k));U.uSunC.value.setRGB(...env.sc.map(v=>v*(1-.96*c2)));U.uSet.value=env.set*(1-.93*c2);sun.intensity=env.sk*(1-.90*c2);
  hemi.color.copy(env.hm).lerp(_sc.setRGB(...mix3([.050,.052,.072],[g*2.5,g*2.62,g*2.8],d)),c2*.9);U.uFog.value=lerp(env.fog,.00026,k*.45)+.0052*WS.fg+.00045*Math.min(1,WS.R/45)+.0007*WS.sn}
function weatherStep(dt){const on=live&&WXN?WXN.k:null,T={cl:on?on.cl:0,R:on&&on.R||0,sn:on&&on.sn||0,fg:on&&on.fg||0,th:on&&on.th||0,big:live?(on&&on.th?1:0):1,W:live&&WXN?WXN.wind/2.237:0,g:live&&WXN?Math.max(WXN.gust,WXN.wind)/2.237:0};let ch=0;{const a=live&&WXN&&WXN.dir!==null?WXN.dir*Math.PI/180:null,k=Math.min(1,dt*.8);WS.dx+=((a===null?.8:-Math.sin(a))-WS.dx)*k;WS.dz+=((a===null?.6:Math.cos(a))-WS.dz)*k}
  for(const q in T){const e=T[q]-WS[q];if(Math.abs(e)<.002){WS[q]=T[q];continue}WS[q]+=e*Math.min(1,dt*(calm?20:1.1));if(q!=='W'&&q!=='g')ch=1}
  if(ch&&(++wsN%5===0||calm)||WS.ch&&!ch){const s=shadowAt;setTime(hour);if(ch&&s)shadowAt=s}WS.ch=ch;
  const gu=clamp(.5+.55*Math.sin(ST.gT*.41)*Math.sin(ST.gT*.23+1)+.3*Math.sin(ST.gT*1.13),0,1),w=lerp(WS.W*.85,Math.max(WS.g,WS.W*1.1),gu*gu);U.uWind.value.set(WS.dx*w,WS.dz*w);U.uWd.value.x+=WS.dx*w*dt;U.uWd.value.y+=WS.dz*w*dt;leafM.visible=(!eye.in||mode!=='street')&&w>11&&camera.position.y<40;
  WS.wet=WS.R>1?Math.min(1,WS.wet+dt*.10):Math.max(0,WS.wet-dt/30);U.uWet.value=WS.wet;U.uRain.value=WS.R;const out=!eye.in||mode!=='street';U.uSnG.value=out?WS.sn*.85:0;
  rainM.visible=out&&WS.R>1;if(rainM.visible){rainM.count=mode==='street'?4:2;rainM.material.uniforms.uPI.value.copy(camera.projectionMatrixInverse);rainM.material.uniforms.uHg.value=2*Math.tan(camera.fov*Math.PI/360)/Math.max(300,Hh)}snowM.visible=out&&WS.sn>.05;
  if(WS.th>.6&&ST.gT>WS.next){ST.fr=700;boltM.uniforms.uRes.value.set(W,Hh);strike(camera.position.x,-camera.position.z);WS.next=ST.gT+4-Math.log(1-Math.random()*.97)*9}
  const fl=flashes(),h=fl>.002||WS.fl>.002;WS.fl=fl;if(h){U.uFlA.value.setRGB(.115*fl,.135*fl,.20*fl);weatherLook();hemi.color.r+=.8*fl;hemi.color.g+=.92*fl;hemi.color.b+=1.25*fl;skyAge=1e9}snd.storm(WS.R,WS.R>1||w>5.5?w*1.15:0,fl)}
function snowUp(scene){const n=touch?6000:9000,g=new THREE.PlaneGeometry(1,1);snowM=new THREE.InstancedMesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U},vertexShader:`uniform vec2 uWd;uniform float uT;varying vec2 u;varying float vA;float h(float x){return fract(sin(x*12.99)*43758.5);}void main(){u=uv*2.-1.;float i=float(gl_InstanceID)+1.;vec3 B=vec3(22.,13.,22.),s=vec3(h(i),h(i+50.),h(i+99.)),p=s*B;p.xz+=uWd*(.55+.3*s.y);p.x+=sin(uT*(.5+s.y)+i)*.5;p.z+=cos(uT*(.4+s.x)+i*2.)*.5;p.y-=uT*(.9+.7*s.z);vec3 o=cameraPosition-B*.5;p=mod(p-o,B)+o;vec4 q=viewMatrix*vec4(p,1.);float d=-q.z;vA=smoothstep(.4,1.6,d)*smoothstep(11.,7.,d)*step(.03,p.y);q.xy+=position.xy*max(.040+.030*s.x,d*.0072);gl_Position=projectionMatrix*q;}`,fragmentShader:`uniform vec3 uHor,uGlow;uniform float uDay;varying vec2 u;varying float vA;void main(){float a=smoothstep(1.,.25,length(u))*vA*.85;if(a<.01)discard;gl_FragColor=vec4((uHor*2.1+.12)*uDay+vec3(.16,.155,.16)*(1.-uDay)+vec3(.02),a);}`}),n);snowM.frustumCulled=false;snowM.visible=false;snowM.renderOrder=29;scene.add(snowM)}
