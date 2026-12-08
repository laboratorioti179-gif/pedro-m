// Um passeio cinematográfico, com vídeo no desktop e quadros do mesmo vídeo no celular.
const film=document.querySelector('#store-film');
const stage=document.querySelector('.cinema-stage');
const frameImage=document.querySelector('#store-frame');
const small=matchMedia('(max-width: 800px), (pointer: coarse)');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
if(film&&stage&&frameImage){
 const scenes=[['inicio',0],['colecoes',4.2],['sobre',7.0],['contato',9.25]];
 const cache=new Map(),pending=new Map();let anchors=[],target=0,shown=-1,frameRAF=0,videoRAF=0,failed=false,ready=false,revision=0;
 const useFrames=()=>small.matches||motion.matches||failed;
 const path=i=>`/assets/videos/frames/${String(i).padStart(3,'0')}.webp`;
 function load(i){i=Math.max(0,Math.min(99,i));if(cache.has(i))return Promise.resolve(cache.get(i));if(pending.has(i))return pending.get(i);const promise=new Promise(resolve=>{const img=new Image();img.onload=()=>{cache.set(i,img.src);resolve(img.src)};img.onerror=()=>resolve(null);img.src=path(i);}).finally(()=>pending.delete(i));pending.set(i,promise);return promise;}
 function measure(){const header=document.querySelector('.header')?.offsetHeight||0;const limit=Math.max(0,document.documentElement.scrollHeight-innerHeight);anchors=scenes.map(([id,t],i)=>({y:i===0?0:Math.min(limit,Math.max(0,document.getElementById(id).getBoundingClientRect().top+scrollY-header)),t}));anchors.push({y:limit,t:9.8});update();}
 function update(){if(!anchors.length)return;const y=Math.max(0,scrollY);let a=anchors[0],b=anchors[1];for(let i=1;i<anchors.length;i++){b=anchors[i];if(y<=b.y)break;a=b;}const ratio=b.y>a.y?Math.max(0,Math.min(1,(y-a.y)/(b.y-a.y))):1;target=Math.max(0,Math.min(9.8,a.t+(b.t-a.t)*ratio));schedule();}
 function schedule(){if(useFrames()){if(!frameRAF)frameRAF=requestAnimationFrame(renderFrame);}else if(ready&&!film.seeking&&!videoRAF)videoRAF=requestAnimationFrame(renderVideo);}
 function renderFrame(){frameRAF=0;const desired=motion.matches?Math.round(scenes.reduce((best,s)=>Math.abs(s[1]-target)<Math.abs(best-target)?s[1]:best,0)*10):Math.round(target*10);if(desired===shown)return;const current=++revision;
  const nearest=[...cache.keys()].sort((a,b)=>Math.abs(a-desired)-Math.abs(b-desired))[0];
  if(nearest!==undefined&&nearest!==shown&&Math.abs(nearest-desired)<=3){frameImage.src=path(nearest);shown=nearest;}
  load(desired).then(img=>{if(img&&current===revision&&useFrames()){frameImage.src=img;shown=desired;stage.dataset.sceneFrame=String(desired);}});
  for(const offset of [-2,-1,1,2])if(pending.size<7&&desired+offset>=0&&desired+offset<=99)load(desired+offset);
 }
 function renderVideo(){videoRAF=0;if(useFrames()||!ready||film.seeking||document.hidden)return;const goal=Math.min(target,Math.max(0,film.duration-.12));const delta=goal-film.currentTime;if(Math.abs(delta)<.045)return;const step=Math.abs(delta)<.16?delta:Math.sign(delta)*Math.max(.12,Math.abs(delta)*.28);try{film.currentTime=Math.max(0,Math.min(film.duration-.12,film.currentTime+step));}catch{failed=true;switchMode();}}
 function switchMode(){stage.classList.toggle('use-frames',useFrames());if(useFrames()){film.pause();film.preload='none';shown=-1;for(const i of [0,42,70,92,98])load(i);schedule();}else{film.preload='auto';if(film.readyState>=1){ready=true;measure();}if(film.readyState>=2)stage.classList.add('is-ready');schedule();}}
 film.addEventListener('loadedmetadata',()=>{ready=true;measure();});film.addEventListener('loadeddata',()=>{stage.classList.add('is-ready');schedule();});film.addEventListener('seeked',()=>{stage.classList.add('is-ready');schedule();});film.addEventListener('error',()=>{failed=true;switchMode();});
 window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',measure,{passive:true});window.addEventListener('pageshow',measure);window.visualViewport?.addEventListener('resize',measure,{passive:true});document.addEventListener('visibilitychange',()=>{if(!document.hidden)measure();});
 if('ResizeObserver'in window)new ResizeObserver(measure).observe(document.querySelector('main'));small.addEventListener('change',switchMode);motion.addEventListener('change',switchMode);
 // Warm the most important scene frames, then gradually fetch neighboring frames while idle.
 let prefetchIndex=0;function warm(){if(!useFrames()||document.hidden)return;while(prefetchIndex<100&&(cache.has(prefetchIndex)||pending.has(prefetchIndex)))prefetchIndex++;if(prefetchIndex<100&&pending.size<4){load(prefetchIndex++);}}
 setInterval(warm,140);film.muted=true;film.pause();switchMode();measure();
}
