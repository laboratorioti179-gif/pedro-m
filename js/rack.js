import './main.js';
import { rackCatalog } from './rack-catalog.js';

const panel=document.querySelector('#collection-rack');
const grid=document.querySelector('#category-grid');
const scroller=document.querySelector('#rack-scroll');
const track=document.querySelector('#rack-track');
const title=document.querySelector('#rack-title');
const prev=document.querySelector('#rack-prev');
const next=document.querySelector('#rack-next');
const close=document.querySelector('.rack-close');
const progress=document.querySelector('.rack-progress');
const count=document.querySelector('#rack-count');
const demo=document.querySelector('#rack-demo');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const config=window.PEDRO_M_CONFIG||{};
let active=null, pieces=[], lastX=0, lastT=0, speed=0, raf=0, drag=null, suppressClick=false;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const currency=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const phone=String(config.whatsapp||'').replace(/\D/g,'');
const validPhone=/^[1-9]\d{9,14}$/.test(phone);
const hanger=(clothing)=>clothing ? `<svg class="rack-hanger" viewBox="0 0 140 104" aria-hidden="true"><path d="M70 42V32C70 25 81 24 81 15C81 3 62 3 62 15" fill="none" stroke="#d8c79d" stroke-width="3" stroke-linecap="round"/><path d="M70 40L11 75Q5 81 16 82H124Q135 81 129 75Z" fill="#87643b" stroke="#c5a36b" stroke-width="3" stroke-linejoin="round"/></svg>` : `<svg class="rack-hanger" viewBox="0 0 140 104" aria-hidden="true"><path d="M70 40V32C70 25 81 24 81 15C81 3 62 3 62 15M70 40V75M46 75H94" fill="none" stroke="#d8c79d" stroke-width="3" stroke-linecap="round"/><path d="M46 75v22m48-22v22" stroke="#ad8950" stroke-width="2"/></svg>`;
const el=(tag,cls,text)=>{const node=document.createElement(tag); if(cls)node.className=cls;if(text!=null)node.textContent=text;return node;};
function makeItem(p,i){
 const card=el('article','rack-item'+(p.clothing===false?'':' rack-clothing'));
 const hanging=el('div','rack-hanging'); hanging.innerHTML=hanger(p.clothing!==false);
 const photo=el('img','rack-product-art'); photo.src=p.photo; photo.alt=p.name; photo.draggable=false; photo.decoding='async';
 hanging.append(photo);
 const info=el('div','rack-info'); info.append(el('h4','',p.name));
 info.append(el('p','rack-detail',[p.color,p.sizes&&`Tamanhos: ${p.sizes}`].filter(Boolean).join(' • ')));
 info.append(el('p','rack-price',p.price!=null&&Number.isFinite(Number(p.price))?currency.format(Number(p.price)):'Sob consulta'));
 const link=el('a','rack-consult','Consultar peça ↗');
 const msg=`Olá! Gostaria de consultar ${p.name} da coleção ${title.textContent} da Pedro M.`;
 link.href=validPhone?`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`:'#contato';
 if(validPhone){link.target='_blank';link.rel='noopener noreferrer';}
 info.append(link); card.append(hanging,info); pieces.push({node:hanging,angle:0,v:0,phase:i}); return card;
}
function updateControls(){
 const max=Math.max(0,scroller.scrollWidth-scroller.clientWidth), x=scroller.scrollLeft;
 prev.disabled=x<=2;next.disabled=x>=max-2;
 const fraction=scroller.scrollWidth?Math.min(1,scroller.clientWidth/scroller.scrollWidth):1;
 progress.style.setProperty('--rack-thumb',`${fraction*100}%`);
 progress.style.setProperty('--rack-offset',`${max?x/max*(1-fraction)*100:0}%`);
}
function show(card,index){
 const cat=config.categories?.[index]; if(!cat)return;
 if(active===card&&!panel.hidden){panel.scrollIntoView({behavior:motion.matches?'auto':'smooth',block:'start'});return;}
 if(active)active.setAttribute('aria-expanded','false');active=card;card.setAttribute('aria-expanded','true');
 if(raf)cancelAnimationFrame(raf);raf=0;speed=0;pieces=[];track.replaceChildren();
 title.textContent=cat.name;
 const products=Array.isArray(cat.products)?cat.products:rackCatalog[cat.name]||[];
 products.forEach((p,i)=>track.append(makeItem(p,i)));
 if(!products.length)track.append(el('p','rack-detail','Coleção em preparação. Consulte nossa loja.'));
 count.textContent=`${products.length} ${products.length===1?'peça':'peças'}`;
 demo.hidden=!products.some(p=>p.demo);
 panel.hidden=false;scroller.scrollLeft=0;lastX=0;lastT=performance.now();updateControls();
 requestAnimationFrame(()=>{updateControls();title.focus({preventScroll:true});panel.scrollIntoView({behavior:motion.matches?'auto':'smooth',block:'start'});});
}
const cards=[...grid.querySelectorAll('.category')];
cards.forEach((card,i)=>{card.href='#collection-rack';card.setAttribute('aria-controls','collection-rack');card.setAttribute('aria-expanded','false');card.setAttribute('aria-label',`Explorar ${config.categories?.[i]?.name||'coleção'}`);card.addEventListener('click',e=>{e.preventDefault();show(card,i);});});
function hide(){if(panel.hidden)return;panel.hidden=true;if(raf)cancelAnimationFrame(raf);raf=0;if(active){active.setAttribute('aria-expanded','false');active.focus({preventScroll:true});active.scrollIntoView({behavior:motion.matches?'auto':'smooth',block:'center'});active=null;}}
close.addEventListener('click',hide);
panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();hide();}});
function advance(direction){const card=track.querySelector('.rack-item');const gap=parseFloat(getComputedStyle(track).gap)||0;const step=(card?.offsetWidth||250)+gap;scroller.scrollBy({left:direction*step,behavior:motion.matches?'instant':'smooth'});}
prev.addEventListener('click',()=>advance(-1)); next.addEventListener('click',()=>advance(1));
scroller.addEventListener('keydown',e=>{if(e.target===scroller&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();advance(e.key==='ArrowLeft'?-1:1);}});
// Native touch scrolling; desktop grab and drag. Vertical wheel remains normal.
scroller.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0||e.target.closest('a,button'))return;drag={id:e.pointerId,x:e.clientX,start:scroller.scrollLeft,moved:false};});
scroller.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>5&&!drag.moved){drag.moved=true;scroller.classList.add('is-dragging');scroller.setPointerCapture(e.pointerId);}if(drag.moved){e.preventDefault();scroller.scrollLeft=drag.start-dx;}});
function endDrag(e){if(!drag||drag.id!==e.pointerId)return;suppressClick=drag.moved;drag=null;scroller.classList.remove('is-dragging');if(scroller.hasPointerCapture(e.pointerId))scroller.releasePointerCapture(e.pointerId);setTimeout(()=>suppressClick=false,0);}
['pointerup','pointercancel','lostpointercapture'].forEach(name=>window.addEventListener(name,endDrag));
scroller.addEventListener('click',e=>{if(suppressClick){e.preventDefault();e.stopPropagation();}},true);
scroller.addEventListener('dragstart',e=>e.preventDefault());
// Spring + damping: products swing opposite the direction of travel and settle naturally.
let lastFrame=0;
function animate(now){
 raf=0;if(panel.hidden||motion.matches)return;
 const dt=clamp((now-(lastFrame||now-16))/16.667,.5,2);lastFrame=now;
 if(now-lastT>45)speed*=Math.pow(.80,dt);
 let moving=Math.abs(speed)>.02;
 for(const p of pieces){const force=clamp(-speed*(7+(p.phase%3)*.7),-14,14);p.v+=(force-p.angle)*.10*dt;p.v*=Math.pow(.83,dt);p.angle=clamp(p.angle+p.v*dt,-16,16);if(Math.abs(p.angle)+Math.abs(p.v)>.06)moving=true;p.node.style.setProperty('--swing',`${p.angle.toFixed(3)}deg`);}
 if(moving)raf=requestAnimationFrame(animate);else{speed=0;lastFrame=0;for(const p of pieces){p.v=p.angle=0;p.node.style.setProperty('--swing','0deg');}}
}
scroller.addEventListener('scroll',()=>{updateControls();const now=performance.now(),x=scroller.scrollLeft;speed=clamp((x-lastX)/Math.max(8,now-lastT),-2.5,2.5);lastX=x;lastT=now;if(!motion.matches&&!raf){lastFrame=0;raf=requestAnimationFrame(animate);}},{passive:true});
window.addEventListener('resize',updateControls,{passive:true});
motion.addEventListener('change',()=>{if(motion.matches){if(raf)cancelAnimationFrame(raf);raf=0;speed=0;pieces.forEach(p=>{p.angle=p.v=0;p.node.style.setProperty('--swing','0deg');});}});
