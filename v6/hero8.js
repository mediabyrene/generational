(function(){
  var eh=document.getElementById('h8s');
  var ht=document.getElementById('h8-h'),hc=document.getElementById('h8-copy');
  function fitTitle(){if(!ht)return;var W=eh.clientWidth,H=eh.clientHeight,wide=W>900||matchMedia("(max-height:520px) and (orientation:landscape)").matches,cs0=getComputedStyle(ht.parentNode),avail=ht.parentNode.clientWidth-parseFloat(cs0.paddingLeft)-parseFloat(cs0.paddingRight);
    ht.style.fontSize='100px';var mw=1;[].forEach.call(ht.querySelectorAll('.ln'),function(l){mw=Math.max(mw,l.getBoundingClientRect().width)});
    ht.style.fontSize=Math.min(100*avail*(wide?1.13:1)/mw,H*(wide?.205:.098),wide?240:88).toFixed(1)+'px';    if(!wide)eh.style.setProperty('--photo-top',Math.max(H*.32,hc.querySelector('.btn').getBoundingClientRect().bottom-hc.getBoundingClientRect().top-16)+'px')}
  fitTitle();addEventListener('resize',fitTitle);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitTitle);

  const frames = [...eh.querySelectorAll('.h8-ph')];
  const [prev,next] = eh.querySelectorAll('.hero-nav button');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, visible = true, timer;
  function show() {
    frames.forEach((frame,i)=>{
      frame.classList.toggle('active',i===index);
      frame.setAttribute('aria-hidden',String(i!==index));
    });
  }
  function schedule(){
    clearTimeout(timer);
    if(motion.matches || document.hidden || !visible) return;
    timer=setTimeout(()=>step(1),6000);
  }
  function step(direction){
    index=(index+direction+frames.length)%frames.length;
    show();
    schedule();
  }
  prev.onclick=()=>step(-1);
  next.onclick=()=>step(1);
  motion.addEventListener('change',schedule);
  document.addEventListener('visibilitychange',schedule);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    schedule();
  }).observe(eh);
  show();
  schedule();
})();
