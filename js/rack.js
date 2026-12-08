import { rackCatalog } from '/js/rack-catalog.js';
const config = window.PEDRO_M_CONFIG || {};
const grid = document.querySelector('#category-grid');
const panel = document.querySelector('#collection-rack');
if (!grid || !panel) {
  // nothing to bind
} else {
const title = document.querySelector('#rack-title');
const count = document.querySelector('#rack-count');
const demo = document.querySelector('#rack-demo');
const scroller = document.querySelector('#rack-scroll');
const track = document.querySelector('#rack-track');
const close = document.querySelector('.rack-close');
const prev = document.querySelector('#rack-prev');
const next = document.querySelector('#rack-next');
const progress = document.querySelector('.rack-progress i');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const phone = String(config.whatsapp || '').replace(/\D/g,'');
const validPhone = /^[1-9]\d{9,14}$/.test(phone);
const currency = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const clamp = (v,min,max)=>Math.max(min,Math.min(max,v));
const el=(tag,cls,text)=>{const node=document.createElement(tag); if(cls)node.className=cls; if(text!=null)node.textContent=text; return node;};
let active = null, drag = null, suppressClick = false, speed = 0, raf = 0, lastX = 0, lastT = 0;
const pieces = [];
function shirtSvg(){
  return `<svg class="rack-product-art rack-svg-shirt" viewBox="0 0 280 320" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="shirtRed" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0%" stop-color="#c92727"/>
        <stop offset="55%" stop-color="#b41418"/>
        <stop offset="100%" stop-color="#830b11"/>
      </linearGradient>
      <linearGradient id="shine" x1="0" x2="1">
        <stop offset="0%" stop-color="rgba(255,255,255,0)"/>
        <stop offset="50%" stop-color="rgba(255,255,255,.55)"/>
        <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
      </linearGradient>
      <filter id="shadow" x="-20%" y="-20%" width="140%" height="160%">
        <feDropShadow dx="0" dy="12" stdDeviation="14" flood-color="#000" flood-opacity=".34"/>
      </filter>
    </defs>
    <g filter="url(#shadow)">
      <path d="M95 40c11 12 24 18 45 18 21 0 34-6 45-18l36 23-26 46-23-12v163H108V97L85 109 59 63l36-23Z" fill="url(#shirtRed)"/>
      <path d="M118 38c7 7 13 10 22 10 9 0 15-3 22-10" fill="none" stroke="#7f0d12" stroke-width="9" stroke-linecap="round"/>
      <path d="M95 40c11 12 24 18 45 18 21 0 34-6 45-18l20 13-16 30-17-9v176H108V74l-17 9-16-30 20-13Z" fill="none" stroke="#da4f4d" stroke-width="3" opacity=".65"/>
      <path d="M128 68h24v182h-24z" fill="#9d1017" opacity=".15"/>
      <path d="M102 74c14 9 24 12 38 12s24-3 38-12" fill="none" stroke="#f3aaaa" stroke-opacity=".16" stroke-width="2"/>
      <path d="M92 112c10 11 16 16 22 17M188 112c-10 11-16 16-22 17" fill="none" stroke="#f0aaaa" stroke-opacity=".18" stroke-width="2" stroke-linecap="round"/>
      <path d="M150 30c0 11-7 20-10 24-3-4-10-13-10-24" fill="#f4efeb"/>
    </g>
  </svg>`;
}
function updateControls(){
 const max=Math.max(0,scroller.scrollWidth-scroller.clientWidth), x=scroller.scrollLeft;
 prev.disabled=x<=2; next.disabled=x>=max-2;
 const fraction=scroller.scrollWidth?Math.min(1,scroller.clientWidth/scroller.scrollWidth):1;
 progress.style.setProperty('--rack-thumb',`${fraction*100}%`);
 progress.style.setProperty('--rack-offset',`${max?x/max*(1-fraction)*100:0}%`);
}
function makeItem(p,i){
 const card=el('article','rack-item rack-item-simple');
 const piece=el('button','rack-piece'); piece.type='button'; piece.setAttribute('aria-label',`Movimentar ${p.name}`);
 piece.innerHTML = `<span class="rack-piece-glow" aria-hidden="true"></span>${shirtSvg()}`;
 const info=el('div','rack-info');
 info.append(el('h4','',p.name));
 info.append(el('p','rack-detail',p.description||'Peça em destaque da coleção Pedro M.'));
 const price = p.price != null ? currency.format(Number(p.price)) : 'Sob consulta';
 info.append(el('p','rack-price',price));
 const link=el('a','rack-consult','Comprar');
 const msg=`Olá! Gostaria de comprar ${p.name} da coleção ${title.textContent} da Pedro M${p.price!=null?` (${price})`:''}.`;
 link.href = validPhone ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}` : '#contato';
 if(validPhone){ link.target='_blank'; link.rel='noopener noreferrer'; }
 else link.addEventListener('click',()=>{ const pending=document.querySelector('#contact-pending'); if(pending) pending.textContent=`Canal de compras em preparação. Peça selecionada: ${p.name}.`; });
 info.append(link); card.append(piece,info);
 const state={node:piece,angle:0,v:0,direction:1,phase:i}; pieces.push(state);
 piece.addEventListener('click',()=>{
   if(motion.matches)return;
   state.v = clamp(state.v + state.direction * 6.2,-8,8);
   state.direction *= -1;
   if(!raf){ lastT = performance.now(); raf=requestAnimationFrame(animate); }
 });
 return card;
}
function show(card,index){
 const cat=config.categories?.[index]; if(!cat)return;
 if(active===card&&!panel.hidden){panel.scrollIntoView({behavior:motion.matches?'auto':'smooth',block:'start'}); return;}
 if(active)active.setAttribute('aria-expanded','false'); active=card; card.setAttribute('aria-expanded','true');
 if(raf)cancelAnimationFrame(raf); raf=0; speed=0; pieces.length=0; track.replaceChildren();
 title.textContent=cat.name;
 const products=Array.isArray(cat.products)?cat.products:rackCatalog[cat.name]||[];
 products.forEach((p,i)=>track.append(makeItem(p,i)));
 if(!products.length) track.append(el('p','rack-detail','Coleção em preparação.'));
 count.textContent=`${products.length} ${products.length===1?'peça':'peças'}`;
 demo.hidden=false; demo.textContent='Peças demonstrativas';
 panel.hidden=false; scroller.scrollLeft=0; lastX=0; lastT=performance.now(); updateControls();
 requestAnimationFrame(()=>{ updateControls(); title.focus({preventScroll:true}); panel.scrollIntoView({behavior:motion.matches?'auto':'smooth',block:'start'}); });
}
const cards=[...grid.querySelectorAll('.category')];
cards.forEach((card,i)=>{ card.href='#collection-rack'; card.setAttribute('aria-controls','collection-rack'); card.setAttribute('aria-expanded','false'); card.addEventListener('click',e=>{ e.preventDefault(); show(card,i); }); });
function hide(){ if(panel.hidden)return; panel.hidden=true; if(raf)cancelAnimationFrame(raf); raf=0; if(active){ active.setAttribute('aria-expanded','false'); active.focus({preventScroll:true}); active=null; } }
close.addEventListener('click',hide);
panel.addEventListener('keydown',e=>{ if(e.key==='Escape'){ e.preventDefault(); hide(); } });
function advance(direction){ const card=track.querySelector('.rack-item'); const gap=parseFloat(getComputedStyle(track).gap)||0; const step=(card?.offsetWidth||250)+gap; scroller.scrollBy({left:direction*step,behavior:motion.matches?'instant':'smooth'}); }
prev.addEventListener('click',()=>advance(-1)); next.addEventListener('click',()=>advance(1));
scroller.addEventListener('keydown',e=>{ if(e.target===scroller&&['ArrowLeft','ArrowRight'].includes(e.key)){ e.preventDefault(); advance(e.key==='ArrowLeft'?-1:1); } });
scroller.addEventListener('pointerdown',e=>{ if(e.pointerType!=='mouse'||e.button!==0||e.target.closest('a,button:not(.rack-piece)')) return; drag={id:e.pointerId,x:e.clientX,start:scroller.scrollLeft,moved:false}; });
scroller.addEventListener('pointermove',e=>{ if(!drag||drag.id!==e.pointerId) return; const dx=e.clientX-drag.x; if(Math.abs(dx)>5&&!drag.moved){ drag.moved=true; scroller.classList.add('is-dragging'); scroller.setPointerCapture(e.pointerId);} if(drag.moved){ e.preventDefault(); scroller.scrollLeft=drag.start-dx; }});
function endDrag(e){ if(!drag||drag.id!==e.pointerId) return; suppressClick=drag.moved; drag=null; scroller.classList.remove('is-dragging'); if(scroller.hasPointerCapture(e.pointerId)) scroller.releasePointerCapture(e.pointerId); setTimeout(()=>suppressClick=false,0); }
['pointerup','pointercancel','lostpointercapture'].forEach(name=>window.addEventListener(name,endDrag));
scroller.addEventListener('click',e=>{ if(suppressClick){ e.preventDefault(); e.stopPropagation(); } },true);
scroller.addEventListener('dragstart',e=>e.preventDefault());
let lastFrame = 0;
function animate(now){
 raf = 0; if(panel.hidden || motion.matches) return;
 const dt=clamp((now-(lastFrame||now-16))/16.667,.5,2); lastFrame=now;
 if(now-lastT>45) speed*=Math.pow(.81,dt);
 let moving=Math.abs(speed)>.02;
 for(const p of pieces){
   const force=clamp(-speed*(6.5+(p.phase%3)*.7),-12,12);
   p.v += (force-p.angle)*.105*dt;
   p.v *= Math.pow(.84,dt);
   p.angle = clamp(p.angle+p.v*dt,-17,17);
   if(Math.abs(p.angle)+Math.abs(p.v)>.06) moving=true;
   p.node.style.setProperty('--swing',`${p.angle.toFixed(3)}deg`);
 }
 if(moving) raf=requestAnimationFrame(animate);
 else { speed=0; lastFrame=0; for(const p of pieces){ p.v=p.angle=0; p.node.style.setProperty('--swing','0deg'); } }
}
scroller.addEventListener('scroll',()=>{ updateControls(); const now=performance.now(),x=scroller.scrollLeft; speed=clamp((x-lastX)/Math.max(8,now-lastT),-2.5,2.5); lastX=x; lastT=now; if(!motion.matches&&!raf){ lastFrame=0; raf=requestAnimationFrame(animate); } },{passive:true});
window.addEventListener('resize',updateControls,{passive:true});
motion.addEventListener('change',()=>{ if(motion.matches){ if(raf) cancelAnimationFrame(raf); raf=0; speed=0; pieces.forEach(p=>{ p.angle=p.v=0; p.node.style.setProperty('--swing','0deg'); }); }});
}
