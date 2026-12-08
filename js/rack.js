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
const hanger=(kind)=>kind==='top'? `<svg class="rack-hanger" viewBox="0 0 200 110" aria-hidden="true"><path d="M100 50V34c0-8 13-8 13-19a13 13 0 0 0-26 0" fill="none" stroke="#ddcba7" stroke-width="3.5" stroke-linecap="round"/><path d="M100 45Q95 48 85 54L12 94Q7 99 14 101L24 102 100 66 176 102 186 101Q193 99 188 94L115 54Q105 48 100 45Z" fill="#a57c49" stroke="#d7b477" stroke-width="2" stroke-linejoin="round"/><path d="M17 96L99 55 183 96" stroke="#f2d7a0" opacity=".55" fill="none" stroke-width="1.5"/></svg>` : kind==='bottom'? `<svg class="rack-hanger" viewBox="0 0 200 110" aria-hidden="true"><path d="M100 60V34c0-8 13-8 13-19a13 13 0 0 0-26 0" stroke="#ddcba7" stroke-width="3.5" stroke-linecap="round" fill="none"/><rect x="28" y="58" width="144" height="11" rx="4" fill="#a57c49" stroke="#e1be80" stroke-width="2"/><rect x="43" y="65" width="14" height="29" rx="3" fill="#cfb481" stroke="#694d29"/><rect x="143" y="65" width="14" height="29" rx="3" fill="#cfb481" stroke="#694d29"/></svg>` : '';
const el=(tag,cls,text)=>{const node=document.createElement(tag); if(cls)node.className=cls;if(text!=null)node.textContent=text;return node;};
// Nunca mostra a foto original opaca. Recorta o fundo uniforme e aparas transparentes.
const cutoutCache=new Map();
const allPhotos=[...new Set(Object.values(rackCatalog).flat().map(p=>p.photo))];
async function cutout(url){
 if(cutoutCache.has(url))return cutoutCache.get(url);
 const task=(async()=>{
  const sources=[url]; const idx=allPhotos.indexOf(url);
  if(idx>=0&&/^https:\/\//.test(url))sources.push(`/catalog-photo/${idx}.img`);
  for(const source of sources){try{
   const src=new Image();src.crossOrigin='anonymous';src.src=source;
   await Promise.race([src.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error('timeout')),10000))]);
   const scale=Math.min(1,800/Math.max(src.naturalWidth,src.naturalHeight));
   const w=Math.round(src.naturalWidth*scale),h=Math.round(src.naturalHeight*scale);
   if(w<2||h<2)continue;
   const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(src,0,0,w,h);
   const im=ctx.getImageData(0,0,w,h),d=im.data;
   const border=[];for(let x=0;x<w;x++){border.push(x,(h-1)*w+x);}for(let y=1;y<h-1;y++){border.push(y*w,y*w+w-1);}
   const transparent=border.filter(i=>d[i*4+3]<32).length/border.length;
   if(transparent<.90){
    const samples=border.filter(i=>d[i*4+3]>230);if(!samples.length)continue;
    const bg=[0,1,2].map(j=>{const v=samples.map(i=>d[i*4+j]).sort((a,b)=>a-b);return v[Math.floor(v.length/2)];});
    const distance=i=>Math.max(...bg.map((v,j)=>Math.abs(v-d[i*4+j])));
    if(Math.min(...bg)<175||Math.max(...bg)-Math.min(...bg)>38||samples.filter(i=>distance(i)<35).length/samples.length<.82)continue;
    const seen=new Uint8Array(w*h),q=new Int32Array(w*h);let head=0,tail=0;
    const add=i=>{if(seen[i])return;seen[i]=1;if(d[i*4+3]<32||distance(i)<=35)q[tail++]=i;};
    border.forEach(add);
    while(head<tail){const i=q[head++],x=i%w;d[i*4+3]=0;if(x>0)add(i-1);if(x<w-1)add(i+1);if(i>=w)add(i-w);if(i<w*(h-1))add(i+w);}
   }
   // Valida a transparência antes de expor a fotografia.
   const edge=border.filter(i=>d[i*4+3]<32).length/border.length;
   if(edge<.85)continue;
   let l=w,r=-1,t=h,b=-1,opaque=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>32){opaque++;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
   if(r-l<8||b-t<8||opaque<w*h*.04)continue;
   // Uma área retangular opaca quase inteira não é um recorte de produto.
   if(opaque/((r-l+1)*(b-t+1))>.97)continue;
   ctx.putImageData(im,0,0);const out=document.createElement('canvas');out.width=r-l+1;out.height=b-t+1;out.getContext('2d').drawImage(c,l,t,out.width,out.height,0,0,out.width,out.height);
   return out.toDataURL('image/png');
  }catch{}}
  return null;
 })();cutoutCache.set(url,task);return task;
}
function makeItem(p,i){
 const card=el('article','rack-item'+(p.clothing===false?'':' rack-clothing'));
 if(p.kind)card.classList.add(`rack-kind-${p.kind}`);
 const kind=p.clothing===false?'accessory':p.kind||'top';
 const hanging=el('button','rack-hanging');hanging.type='button';hanging.setAttribute('aria-label',`Movimentar ${p.name}`);
 hanging.innerHTML=hanger(kind);
 const photo=el('img','rack-product-art');photo.alt=p.name;photo.draggable=false;photo.decoding='async';photo.hidden=true;
 const visual=el('span','rack-photo-wrap');const unavailable=el('span','rack-photo-unavailable','Preparando foto…');
 visual.append(photo,unavailable);hanging.append(visual);
 if(p.photo)cutout(p.photo).then(result=>{if(!photo.isConnected)return;if(result){photo.src=result;photo.hidden=false;unavailable.hidden=true;visual.classList.add('is-cutout');}else unavailable.textContent='Foto recortada em preparação';});
 else unavailable.textContent='Foto recortada em preparação';
 const info=el('div','rack-info');info.append(el('h4','',p.name));
 info.append(el('p','rack-detail',p.description||[p.color,p.sizes&&`Tamanhos: ${p.sizes}`].filter(Boolean).join(' • ')||'Consulte os detalhes da peça.'));
 const price=p.price!=null&&Number.isFinite(Number(p.price))?currency.format(Number(p.price)):'Sob consulta';
 info.append(el('p','rack-price',price));
 if(p.demo)info.append(el('small','rack-demo-price','Preço ilustrativo'));
 const link=el('a','rack-consult','Comprar');link.setAttribute('aria-label',`Comprar ${p.name}`);
 const msg=p.demo?`Olá! Vi ${p.name} no catálogo demonstrativo da Pedro M. Gostaria de consultar disponibilidade e preço real.`:`Olá! Gostaria de comprar ${p.name} da coleção ${title.textContent} da Pedro M${p.price!=null?` (${price})`:''}.`;
 link.href=validPhone?`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`:'#contato';
 if(validPhone){link.target='_blank';link.rel='noopener noreferrer';}
 else link.addEventListener('click',()=>{const pending=document.querySelector('#contact-pending');if(pending)pending.textContent=`Canal de compras em preparação. Peça selecionada: ${p.name}.`;});
 info.append(link);card.append(hanging,info);
 const piece={node:hanging,angle:0,v:0,phase:i,direction:1};pieces.push(piece);
 hanging.addEventListener('click',()=>{
  if(motion.matches)return;
  piece.v=clamp(piece.v+piece.direction*5.4,-7,7);piece.direction*=-1;
  if(!raf){lastFrame=0;raf=requestAnimationFrame(animate);}
 });return card;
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
 demo.hidden=!products.some(p=>p.demo);demo.textContent="Fotos de referência · catálogo demonstrativo";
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
scroller.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0||e.target.closest('a,button:not(.rack-hanging)'))return;drag={id:e.pointerId,x:e.clientX,start:scroller.scrollLeft,moved:false};});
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
