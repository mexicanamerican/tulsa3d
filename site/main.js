import {city} from './city3d.js';
import {openSend} from './send.js';
const $=i=>document.getElementById(i),REPO=document.querySelector('footer a[href*="github.com"]').href.replace(/\/$/,''),tip=$('tip');
let C,at=null;const idle=()=>{tip.className='idle';$('tn').textContent=matchMedia('(pointer:coarse)').matches?'Tap any building':'Click any building';$('tx').textContent='';C&&C.clear()};
function picked(b){at=b;if(!b){idle();return}tip.className='';const ft=Math.round(b.h*3.28084),n=b.name||'Unnamed building';$('tn').textContent=n;
  $('tx').textContent=b.done?`About ${ft} feet tall. Built and matched to photos.`:`About ${ft} feet tall on the map. Still a plain block.`;const a=$('ta');a.textContent=b.done?'See how it was built':'Claim it on GitHub';
  a.href=b.done?REPO+'/blob/main/src/recipes.js':REPO+'/issues/new?'+new URLSearchParams({template:'building.yml',title:'Building: '+n,osm:b.osm||''})}
try{C=city($('c'),{onPick:picked,test:!!window.__test})}catch(e){document.body.classList.add('flat');tip.hidden=true}
window.site={C,picked};tip.querySelector('button').onclick=idle;idle();
const flash=(b,t)=>{const o=b.dataset.o||(b.dataset.o=b.textContent);b.textContent=t;setTimeout(()=>b.textContent=o,1800)},copy=async(b,s)=>{try{await navigator.clipboard.writeText(s);flash(b,'Copied')}catch(e){flash(b,'Press and hold to copy it')}};
$('cp').onclick=e=>copy(e.target,$('cmd').innerText.split('\n').slice(1).join('\n'));
$('sh').onclick=async e=>{const u=document.querySelector('link[rel=canonical]')?.href||location.href,d={title:'Tulsa3D',text:'Downtown Tulsa in your browser, with the real time and weather. It\u2019s open source and needs builders.',url:u};if(navigator.share){try{await navigator.share(d);return}catch(x){if(x.name==='AbortError')return}}copy(e.target,u)};
$('ts').onclick=()=>openSend(at?at.name||'Unnamed building, map ID '+at.osm:'',at&&at.osm||'');if(location.hash.startsWith('#send'))try{openSend(decodeURIComponent(location.hash.slice(6)).slice(0,120))}catch(e){openSend()}document.querySelectorAll('[data-send]').forEach(b=>b.onclick=e=>{e.preventDefault();openSend()});
