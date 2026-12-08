// A rolagem controla o tempo do vídeo; não há autoplay, loop ou áudio.
const film = document.querySelector('#store-film');
const stage = document.querySelector('.cinema-stage');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
if (film && stage && !motion.matches) {
  const scenes = [['inicio',0],['colecoes',4.2],['sobre',7.0],['contato',9.25]];
  let anchors = [], target = 0, frame = 0, ready = false;
  const maxTime = () => Math.max(0, Math.min(9.6,film.duration - .15));
  function measure() {
    const header = document.querySelector('.header')?.offsetHeight || 0;
    const limit = Math.max(0,document.documentElement.scrollHeight - innerHeight);
    anchors = scenes.map(([id,t],i) => {
      const el = document.getElementById(id);
      return { y: i === 0 ? 0 : Math.min(limit,Math.max(0,el.getBoundingClientRect().top + scrollY - header)), t };
    });
    anchors.push({y:limit,t:9.6});
    update();
  }
  function update() {
    const y = Math.max(0,scrollY);
    if (!anchors.length) return;
    let a=anchors[0], b=anchors[0];
    for(let i=1;i<anchors.length;i++) { b=anchors[i]; if(y<=b.y) break; a=b; }
    const progress = b.y>a.y ? Math.max(0,Math.min(1,(y-a.y)/(b.y-a.y))) : 1;
    target = Math.min(maxTime(), a.t+(b.t-a.t)*progress);
    schedule();
  }
  function schedule() { if(ready && !frame && !film.seeking && !motion.matches) frame=requestAnimationFrame(render); }
  function render() {
    frame=0;
    if(!ready || film.seeking || motion.matches || document.hidden) return;
    const delta=target-film.currentTime;
    if(Math.abs(delta)<.045) return;
    // Uma busca por vez: evita acumular pedidos ao decodificador em celulares.
    const step=Math.abs(delta)<.16 ? delta : Math.sign(delta)*Math.max(.12,Math.abs(delta)*.28);
    try { film.currentTime=Math.max(0,Math.min(maxTime(),film.currentTime+step)); } catch (_) {}
  }
  film.muted=true;
  film.pause();
  film.addEventListener('loadedmetadata',()=>{ ready=true; measure(); });
  film.addEventListener('loadeddata',()=>{ stage.classList.add('is-ready'); schedule(); });
  film.addEventListener('seeked',()=>{ stage.classList.add('is-ready'); schedule(); });
  film.addEventListener('error',()=>{ ready=false; stage.classList.remove('is-ready'); });
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',measure,{passive:true});
  window.addEventListener('pageshow',measure);
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden) update(); });
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.querySelector('main'));
  if(film.readyState>=1) { ready=true; measure(); }
  if(film.readyState>=2) stage.classList.add('is-ready');
  // O pôster continua visível enquanto o navegador prepara os quadros.
  film.preload='auto';
  motion.addEventListener('change',()=>{ if(!motion.matches) update(); });
}
