// Keep links from the original daily pages working alongside the continuous book.
(() => {
  const chapters = [...document.querySelectorAll('.day')];
  const dayLinks = [...document.querySelectorAll('#days a')];
  const periodLinks = [...document.querySelectorAll('aside nav a')];
  const periods = [...document.querySelectorAll('article')];
  const requested = Number(new URLSearchParams(location.search).get('day'));
  if (!location.hash && requested > 1 && chapters[requested - 1]) {
    location.replace('#day-' + requested);
  }
  const current = (sections, links) => {
    let active = 0;
    for (let i = 1; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top > 142) break;
      active = i;
    }
    links.forEach((a, i) => {
      if (i === active) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  };
  let waiting = false;
  function highlight() {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => {
      current(chapters, dayLinks);
      current(periods, periodLinks);
      waiting = false;
    });
  }
  window.addEventListener('scroll', highlight, {passive: true});
  window.addEventListener('resize', highlight);
  highlight();
})();

// Keep the current expression and its value together. Without motion, all
// explanations stay visible in reading order, including in a printed copy.
(() => {
  if(!('IntersectionObserver' in window))return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const timers=new Map();
  const visible=new Set();
  function follow(el){
    const outputs=el.querySelectorAll('.readouts p');
    const marks=el.querySelectorAll('mark');
    let current=0;
    function tick(){
      outputs.forEach((node,i)=>node.classList.toggle('now',i===current));
      marks.forEach(node=>node.classList.toggle('now',Number(node.dataset.hop)===current));
      current=(current+1)%outputs.length;
    }
    tick();
    el.classList.add('playing');
    timers.set(el,setInterval(tick,3900));
  }
  function sync(){
    const running=!document.hidden&&!reduce.matches;
    timers.forEach((timer,el)=>{
      if(!running||!visible.has(el)){
        clearInterval(timer);timers.delete(el);
        if(reduce.matches)el.classList.remove('playing');
      }
    });
    if(running)visible.forEach(el=>{if(!timers.has(el))follow(el)});
  }
  const io=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.intersectionRatio>=.72)visible.add(entry.target);
      else visible.delete(entry.target);
    }
    sync();
  },{threshold:[0,.4,.72]});
  document.querySelectorAll('.sample').forEach(el=>{
    if(!reduce.matches)el.classList.add('playing');
    io.observe(el);
  });
  document.addEventListener('visibilitychange',sync);
  reduce.addEventListener('change',()=>{
    document.querySelectorAll('.sample').forEach(el=>el.classList.toggle('playing',!reduce.matches));
    sync();
  });
})();
