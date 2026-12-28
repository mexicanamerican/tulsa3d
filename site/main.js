import {city} from './city3d.js';
import {openSend} from './send.js';
import {album} from './album.js';
const $=i=>document.getElementById(i),tag=$('tag'),ln=$('ln'),say=document.querySelector('.say');
let C,at=null,size=null;$('tip').textContent=matchMedia('(pointer:coarse)').matches?'Tap any building':'Click any building';
const slug=n=>n.normalize('NFD').replace(/[\u0300-\u036f'\u2019.]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9]+/gi,' ').trim().toLowerCase().replace(/ /g,'-');
// choose a building: it glows, and a thin line runs up from its roof to its name
function picked(b){at=b;for(const e of[tag,ln])e.classList.remove('on');if(!b){C&&C.clear();return}const ft=Math.round(b.h*3.28084);$('tn').textContent=b.name||'No name on the map yet';
  $('tx').textContent=`About ${ft} ft. `+(b.done?'Photo-matched.':'Plain block so far.');$('ta').hidden=!b.name;$('ta').href='/city/'+slug(b.name||'');$('ts').hidden=b.done;size=null;void tag.offsetWidth;for(const e of[tag,ln])e.classList.add('on')}
// where the name goes: near its building, never on the flag, never on the building itself
const hits=(a,b,g)=>a[0]<b[2]+g&&a[2]>b[0]-g&&a[1]<b[3]+g&&a[3]>b[1]-g;
const line=(p,x,y,w,h)=>{const k=Math.max(x+14,Math.min(x+w-14,p.x));if(Math.abs(k-p.x)<.5)return[[p.x,p.y],[p.x,p.y<y?y:y+h]];const c=Math.max(y+14,Math.min(y+h-14,p.y)),e=p.x<x?x:x+w;return[[p.x,p.y],[p.x,c],[e,c]]};
// how bad a spot is: the flag is off limits, crossing it with the line or covering the building is only a last resort
function cost(p,x,y){const[w,h]=size,L=line(p,x,y,w,h);let c=hits([x,y,x+w,y+h],p.flag,10)?1e5:0;if(hits([x,y,x+w,y+h],[p.x-24,p.y-14,p.x+24,p.y+90],0))c+=900;for(let i=1;i<L.length;i++){const[a,b]=[L[i-1],L[i]];if(hits([Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])],p.flag,3))c+=1500}return c}
function seat(p){const[w,h,top,low]=size,m=14;let best=null;for(let y=top;y<=low;y+=6)for(let x=m;x<=p.W-m-w;x+=6){const c=cost(p,x,y)+Math.abs(x+w/2-p.x)+Math.abs(y-(p.y-46-h))*1.1+(y+h>p.y?90:0)+(y+h>low-10?400:0);if(!best||c<best[0])best=[c,x,y]}return best?[best[1],best[2],best[0]>=900]:[m,top,true]}
// every frame: the line stays on the roof as the city turns. The name holds still until it has to move, then drifts over
let to=null,now=null,from=0;function follow(p){if(!at||!p)return;if(!size){size=[tag.offsetWidth,tag.offsetHeight,document.querySelector('header').offsetHeight,say.querySelector('#tip').getBoundingClientRect().top-$('hero').getBoundingClientRect().top];to=now=null}
  if(!to||cost(p,to[0],to[1])>=(to[2]?1e5:900)||Math.abs(p.x-from)>110){const was=now;to=seat(p);from=p.x;if(!was)now=[...to];else if(Math.hypot(to[0]-was[0],to[1]-was[1])>40){now=[...to];for(const e of[tag,ln])e.classList.remove('on');void tag.offsetWidth;for(const e of[tag,ln])e.classList.add('on')}}for(const i of[0,1])now[i]+=(to[i]-now[i])*.09;if(cost(p,...now)>=1e5)now=[to[0],to[1]];
  const[w,h]=size,[x,y]=now;tag.style.opacity=ln.style.opacity=p.on&&p.x>-8&&p.x<p.W+8?'':0;tag.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  ln.firstElementChild.setAttribute('d','M'+line(p,x,y,w,h).map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L'));ln.lastElementChild.setAttribute('cx',p.x);ln.lastElementChild.setAttribute('cy',p.y)}
try{C=city($('c'),{onPick:picked,onFrame:follow,test:!!window.__test})}catch(e){document.body.classList.add('flat');$('tip').hidden=true}
tag.onclick=e=>{if(!e.target.closest('a,button')&&!$('ta').hidden)$('ta').click()};window.site={C,picked};if(C)site.album=album();addEventListener('resize',()=>size=null);
const flash=(b,t)=>{const o=b.dataset.o||(b.dataset.o=b.textContent);b.textContent=t;setTimeout(()=>b.textContent=o,1800)},copy=async(b,s)=>{try{await navigator.clipboard.writeText(s);flash(b,'Copied')}catch(e){flash(b,'Press and hold to copy it')}};
$('cp').onclick=e=>copy(e.target,$('cmd').innerText.split('\n').slice(1).join('\n'));
$('sh').onclick=async e=>{const u=document.querySelector('link[rel=canonical]')?.href||location.href,d={title:'Tulsa3D',text:'Downtown Tulsa in your browser, with the real time and weather. It\u2019s open source and needs builders.',url:u};if(navigator.share){try{await navigator.share(d);return}catch(x){if(x.name==='AbortError')return}}copy(e.target,u)};
$('ts').onclick=()=>openSend(at?at.name||'Unnamed building, map ID '+at.osm:'',at&&at.osm||'');if(location.hash.startsWith('#send'))try{openSend(decodeURIComponent(location.hash.slice(6)).slice(0,120))}catch(e){openSend()}document.querySelectorAll('[data-send]').forEach(b=>b.onclick=e=>{e.preventDefault();openSend()});
// once this page has settled, quietly fetch the city's files, so "Fly over" opens fast. Not for people saving data
{const get=()=>{const n=document.body.dataset.next;if(!n||navigator.connection?.saveData)return;delete document.body.dataset.next;for(const u of JSON.parse(n))fetch(u,{priority:'low'}).then(r=>r.arrayBuffer()).catch(()=>{})};if(document.readyState==='complete')setTimeout(get,2500);else addEventListener('load',()=>setTimeout(get,2500))}
