import {city} from './city3d.js';
import {openSend} from './send.js';
const $=i=>document.getElementById(i),tag=$('tag'),ln=$('ln'),say=document.querySelector('.say');
let C,at=null,size=null;$('tip').textContent=matchMedia('(pointer:coarse)').matches?'Tap any building':'Click any building';
const slug=n=>n.normalize('NFD').replace(/[\u0300-\u036f'\u2019.]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9]+/gi,' ').trim().toLowerCase().replace(/ /g,'-');
// choose a building: it glows, and a thin line runs up from its roof to its name
function picked(b){at=b;for(const e of[tag,ln])e.classList.remove('on');if(!b){C&&C.clear();return}const ft=Math.round(b.h*3.28084);$('tn').textContent=b.name||'No name on the map yet';
  $('tx').textContent=`About ${ft} feet tall. `+(b.done?'Matched to photos.':'Still a plain block.');$('ta').hidden=!b.name;$('ta').href='/city/'+slug(b.name||'');$('ts').hidden=b.done;size=null;void tag.offsetWidth;for(const e of[tag,ln])e.classList.add('on')}
// every frame: keep the line on the roof as the city turns, and the name in open sky where there is some
function follow(p){if(!at||!p)return;size=size||[tag.offsetWidth,tag.offsetHeight,document.querySelector('header').offsetHeight,say.querySelector('h1').getBoundingClientRect().top-$('hero').getBoundingClientRect().top];const[w,h,top,low]=size,right=p.x>p.W*.55,m=20,y=Math.max(top+4,Math.min(p.y-54-h,p.H*.30-h,low-h-40)),e=right?-22:22;
  let x=right?p.x+e-w:p.x+e;x=Math.max(m,Math.min(p.W-m-w,x));const base=y+h+2,k=right?x+w:x;tag.className='on'+(right?' r':'');tag.style.opacity=ln.style.opacity=p.on&&p.x>-8&&p.x<p.W+8?'':0;tag.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  ln.firstElementChild.setAttribute('d',`M${p.x.toFixed(1)} ${p.y.toFixed(1)}L${p.x.toFixed(1)} ${(base+Math.abs(p.x-k)*.55).toFixed(1)}L${k.toFixed(1)} ${base.toFixed(1)}L${(right?x:x+w).toFixed(1)} ${base.toFixed(1)}`);ln.lastElementChild.setAttribute('cx',p.x);ln.lastElementChild.setAttribute('cy',p.y)}
try{C=city($('c'),{onPick:picked,onFrame:follow,test:!!window.__test})}catch(e){document.body.classList.add('flat');$('tip').hidden=true}
window.site={C,picked};addEventListener('resize',()=>size=null);
const flash=(b,t)=>{const o=b.dataset.o||(b.dataset.o=b.textContent);b.textContent=t;setTimeout(()=>b.textContent=o,1800)},copy=async(b,s)=>{try{await navigator.clipboard.writeText(s);flash(b,'Copied')}catch(e){flash(b,'Press and hold to copy it')}};
$('cp').onclick=e=>copy(e.target,$('cmd').innerText.split('\n').slice(1).join('\n'));
$('sh').onclick=async e=>{const u=document.querySelector('link[rel=canonical]')?.href||location.href,d={title:'Tulsa3D',text:'Downtown Tulsa in your browser, with the real time and weather. It\u2019s open source and needs builders.',url:u};if(navigator.share){try{await navigator.share(d);return}catch(x){if(x.name==='AbortError')return}}copy(e.target,u)};
$('ts').onclick=()=>openSend(at?at.name||'Unnamed building, map ID '+at.osm:'',at&&at.osm||'');if(location.hash.startsWith('#send'))try{openSend(decodeURIComponent(location.hash.slice(6)).slice(0,120))}catch(e){openSend()}document.querySelectorAll('[data-send]').forEach(b=>b.onclick=e=>{e.preventDefault();openSend()});
