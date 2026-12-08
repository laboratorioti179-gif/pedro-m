// V12: desktop keeps the original video. Mobile uses 24 fps sprite sheets
// from the same film, decoded in advance and painted on a single canvas.
const film = document.querySelector('#store-film');
const stage = document.querySelector('.cinema-stage');
const frameImage = document.querySelector('#store-frame');
const small = matchMedia('(max-width: 800px), (pointer: coarse)');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
if (film && stage && frameImage) {
  const scenes = [['inicio',0],['colecoes',4.2],['sobre',7.0],['contato',9.25]];
  const FPS=24, PER=12, COLS=4, W=768, H=432, TOTAL=240, SHEETS=20;
  const canvas=document.createElement('canvas');
  canvas.className='store-canvas';canvas.width=W;canvas.height=H;canvas.setAttribute('aria-hidden','true');
  frameImage.after(canvas);
  const ctx=canvas.getContext('2d',{alpha:false});
  const decoded=new Map(), blobs=new Map(), pending=new Map(), fetches=new Map(), failures=new Set();
  let anchors=[],target=0,position=0,lastPaint=-1,frameRAF=0,videoRAF=0,measureRAF=0,lastTick=0;
  let failed=false,ready=false,modeEpoch=0,decodeBusy=false,warmTimer=0,warmBusy=false,active=false,legacyIndex=-1;
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const useFrames=()=>small.matches||motion.matches||failed;
  const frameNo=t=>clamp(Math.round(t*FPS),0,TOTAL-1);
  const sheetNo=i=>Math.floor(i/PER);
  const sheetPath=i=>`/assets/videos/mobile/sheet-${String(i).padStart(2,'0')}.webp`;
  function fetchSheet(i){
    if(blobs.has(i))return Promise.resolve(blobs.get(i));
    if(fetches.has(i))return fetches.get(i);
    const task=fetch(sheetPath(i),{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('sheet '+i);return r.blob();}).then(b=>{blobs.set(i,b);return b;}).finally(()=>fetches.delete(i));
    fetches.set(i,task);return task;
  }
  async function decode(blob){
    // Safari versions without ImageBitmap support use a decoded Image instead.
    if(typeof createImageBitmap==='function'){try{return await createImageBitmap(blob);}catch{}}
    const url=URL.createObjectURL(blob);
    try{const img=new Image();img.src=url;if(img.decode)await img.decode();else await new Promise((res,rej)=>{if(img.complete&&img.naturalWidth)res();else{img.onload=res;img.onerror=rej;}});return img;}finally{URL.revokeObjectURL(url);}
  }
  function wanted(){
    const at=sheetNo(frameNo(position)),goal=sheetNo(frameNo(target));
    const dir=target>=position?1:-1;
    return [...new Set([at,at+dir,goal,at-dir,goal+dir])].filter(i=>i>=0&&i<SHEETS).slice(0,4);
  }
  function trim(){
    const order=wanted();
    const rank=i=>order.includes(i)?order.indexOf(i):100;
    const candidates=[...decoded.keys()].sort((a,b)=>rank(b)-rank(a));
    while(decoded.size>4){const key=candidates.shift(),im=decoded.get(key);decoded.delete(key);im?.close?.();}
  }
  function requestSheet(i){
    if(i<0||i>=SHEETS||decoded.has(i)||pending.has(i)||failures.has(i)||decodeBusy||!active||motion.matches||!ctx)return;
    decodeBusy=true;
    const epoch=modeEpoch;
    const task=fetchSheet(i).then(decode).then(im=>{
      if(epoch!==modeEpoch||!active){im.close?.();return;}
      decoded.set(i,im);trim();
    }).catch(()=>{failures.add(i);}).finally(()=>{pending.delete(i);decodeBusy=false;if(active&&useFrames()){prepare();schedule();}});
    pending.set(i,task);
  }
  function prepare(){
    if(!active||motion.matches||!ctx||decodeBusy)return;
    // Current frame first; then next block in the direction of travel.
    const order=wanted();
    for(const i of order){if(i>=0&&i<SHEETS&&!decoded.has(i)&&!pending.has(i)&&!failures.has(i)){requestSheet(i);break;}}
  }
  function legacy(t){
    const i=clamp(Math.round(t*10),0,99);if(i===legacyIndex)return;
    legacyIndex=i;const epoch=modeEpoch;const img=new Image();img.src=`/assets/videos/frames/${String(i).padStart(3,'0')}.webp`;
    const apply=()=>{if(active&&epoch===modeEpoch&&legacyIndex===i&&(motion.matches||!ctx||failures.has(sheetNo(frameNo(position))))){frameImage.src=img.src;stage.classList.remove('canvas-ready');stage.dataset.sceneFrame=String(i);}};
    if(img.decode)img.decode().then(apply).catch(()=>{});else img.onload=apply;
  }
  function paint(i){
    const im=decoded.get(sheetNo(i));if(!im||!ctx)return false;
    if(i!==lastPaint){const cell=i%PER;ctx.drawImage(im,(cell%COLS)*W,Math.floor(cell/COLS)*H,W,H,0,0,W,H);lastPaint=i;stage.dataset.sceneFrame=String(i);}
    stage.classList.add('canvas-ready');return true;
  }
  function measure(){
    const header=document.querySelector('.header')?.offsetHeight||0;
    const limit=Math.max(0,document.documentElement.scrollHeight-innerHeight);
    anchors=scenes.map(([id,t],i)=>({y:i===0?0:Math.min(limit,Math.max(0,document.getElementById(id).getBoundingClientRect().top+scrollY-header)),t}));
    anchors.push({y:limit,t:9.8});update();
  }
  function requestMeasure(){if(!measureRAF)measureRAF=requestAnimationFrame(()=>{measureRAF=0;measure();});}
  function update(){
    if(!anchors.length)return;const y=Math.max(0,scrollY);let a=anchors[0],b=anchors[1];
    for(let i=1;i<anchors.length;i++){b=anchors[i];if(y<=b.y)break;a=b;}
    const ratio=b.y>a.y?clamp((y-a.y)/(b.y-a.y),0,1):1;
    target=clamp(a.t+(b.t-a.t)*ratio,0,9.8);schedule();
  }
  function schedule(){
    if(document.hidden)return;
    if(useFrames()){if(!frameRAF)frameRAF=requestAnimationFrame(renderFrame);}
    else if(ready&&!film.seeking&&!videoRAF)videoRAF=requestAnimationFrame(renderVideo);
  }
  function renderFrame(now){
    frameRAF=0;if(!active||document.hidden)return;
    if(motion.matches){legacy(scenes.reduce((best,s)=>Math.abs(s[1]-target)<Math.abs(best-target)?s[1]:best,0));return;}
    if(!ctx){legacy(target);return;}
    const dt=clamp(lastTick?now-lastTick:16.7,8,48);lastTick=now;
    const delta=target-position;
    // Responsive, time-based smoothing, independent of 60/120 Hz screens.
    if(Math.abs(delta)<.018)position=target;else position+=delta*(1-Math.exp(-dt/75));
    const desired=frameNo(position),goal=frameNo(target);
    prepare();
    if(!paint(desired)){
      // While a new sheet decodes, keep the last painted frame (never flash black).
      // If an asset is missing, use the existing V9 frames instead.
      if(failures.has(sheetNo(desired)))legacy(position);
      else if(lastPaint<0&&paint(goal))position=target;
    }
    if(Math.abs(target-position)>.018){schedule();}else{lastTick=0;}
  }
  function renderVideo(){
    videoRAF=0;if(useFrames()||!ready||film.seeking||document.hidden)return;
    const goal=Math.min(target,Math.max(0,film.duration-.12)),delta=goal-film.currentTime;
    if(Math.abs(delta)<.045)return;
    const step=Math.abs(delta)<.16?delta:Math.sign(delta)*Math.max(.12,Math.abs(delta)*.28);
    try{film.currentTime=clamp(film.currentTime+step,0,film.duration-.12);}catch{failed=true;switchMode();}
  }
  function warm(){
    warmTimer=0;if(!active||document.hidden||motion.matches||!ctx||warmBusy)return;
    const near=sheetNo(frameNo(target));
    const i=[...Array(SHEETS).keys()].sort((a,b)=>Math.abs(a-near)-Math.abs(b-near)).find(i=>!blobs.has(i)&&!fetches.has(i)&&!failures.has(i));
    if(i===undefined)return;
    // Sequential compressed prefetch; only four sheets are held decoded.
    warmBusy=true;fetchSheet(i).catch(()=>{failures.add(i);}).finally(()=>{warmBusy=false;if(active)warmTimer=setTimeout(warm,180);});
  }
  function switchMode(){
    active=useFrames();modeEpoch++;stage.classList.toggle('use-frames',active);
    clearTimeout(warmTimer);warmTimer=0;
    if(active){
      film.pause();film.preload='none';position=target;lastPaint=-1;lastTick=0;legacyIndex=-1;stage.classList.remove('canvas-ready');
      prepare();schedule();if(!motion.matches)warmTimer=setTimeout(warm,400);
    }else{
      stage.classList.remove('canvas-ready');for(const im of decoded.values())im.close?.();decoded.clear();
      film.preload='auto';if(film.readyState>=1){ready=true;requestMeasure();}if(film.readyState>=2)stage.classList.add('is-ready');schedule();
    }
  }
  film.addEventListener('loadedmetadata',()=>{ready=true;requestMeasure();});
  film.addEventListener('loadeddata',()=>{stage.classList.add('is-ready');schedule();});
  film.addEventListener('seeked',()=>{stage.classList.add('is-ready');schedule();});
  film.addEventListener('error',()=>{failed=true;switchMode();});
  window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',requestMeasure,{passive:true});window.addEventListener('pageshow',requestMeasure);
  // Do not recalculate all anchors on each address-bar animation on mobile.
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){requestMeasure();if(active&&!warmTimer&&!warmBusy)warmTimer=setTimeout(warm,150);}});
  if('ResizeObserver'in window)new ResizeObserver(requestMeasure).observe(document.querySelector('main'));
  small.addEventListener('change',switchMode);motion.addEventListener('change',switchMode);
  film.muted=true;film.pause();measure();switchMode();
}
