/* V5 site script: header, menu, scroll-driven sections, reveals, questions.
   The hero's own animation is hero.js; the Stanley conversations are stanley.js (both from V3). */
(function(){
  var d=document,root=d.documentElement,motion=root.classList.contains('pm');
  window.__pmReady=true;
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  function cl(v){return v<0?0:v>1?1:v}
  function outExpo(p){return p>=1?1:1-Math.pow(2,-10*p)}
  function $(s,c){return (c||d).querySelector(s)}
  function $$(s,c){return [].slice.call((c||d).querySelectorAll(s))}

  /* ---- Fit: a line marked data-fit is sized to exactly fill its column ---- */
  function fit(){$$('[data-fit]').forEach(function(el){
    var probe=el.firstElementChild;if(!probe)return;
    el.style.fontSize='100px';var w=probe.getBoundingClientRect().width;
    if(w)el.style.fontSize=(100*el.clientWidth/w*.992).toFixed(2)+'px';
  })}

  /* ---- Words: headlines rise word by word; the statement lights word by word ---- */
  var wi=0;
  function split(node,cls){
    [].slice.call(node.childNodes).forEach(function(n){
      if(n.nodeType===3){
        var f=d.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function(p){
          if(!p)return;
          if(/^\s+$/.test(p)){f.appendChild(d.createTextNode(' '));return}
          var s=d.createElement('span');s.textContent=p;
          if(cls){s.className=cls;f.appendChild(s)}
          else{var w=d.createElement('span');w.className='w';s.style.setProperty('--i',wi++);w.appendChild(s);f.appendChild(w)}
        });
        node.replaceChild(f,n);
      }else if(n.nodeType===1&&n.tagName!=='BR')split(n,cls);
    });
  }

  var heads=[],blocks=[],phones=[];
  if(motion){
    heads=$$('.cta h2');
    heads.forEach(function(h){h.setAttribute('aria-label',h.textContent.replace(/\s+/g,' ').trim());wi=0;split(h);h.classList.add('sp')});
    blocks=$$('.cta .acts')
      .filter(function(e){return !e.closest('.hero')});
    blocks.forEach(function(e){e.classList.add('rv')});
  }
  fit();addEventListener('resize',fit);addEventListener('load',fit);
  if(d.fonts&&d.fonts.ready)d.fonts.ready.then(fit);

  /* ---- Numbers count to their value when they arrive ---- */
  var counters=!motion?[]:$$('.stat dd,.count').map(function(el){
    /* 1B+ counts up through millions (0M+ … 999M+) and lands on its own text, since a 0-to-1 count reads as a glitch */
    if(el.hasAttribute('data-millions')){var b={el:el,pre:'',post:'M+',to:1000,from:0,comma:false,end:el.textContent.trim()};paint(b,0);return b}
    var m=el.textContent.trim().match(/^(\D*)([\d,]+)(.*)$/);if(!m)return null;
    var to=parseInt(m[2].replace(/,/g,''),10),c={el:el,pre:m[1],post:m[3],to:to,from:to===0?18:0,comma:m[2].indexOf(',')>-1};
    paint(c,c.from);return c;
  }).filter(Boolean);
  function paint(c,v){v=Math.round(v);if(c.end&&v>=c.to){c.el.textContent=c.end;return}c.el.textContent=c.pre+(c.comma?v.toLocaleString('en-US'):v)+c.post}
  function count(c){var t0=performance.now();
    requestAnimationFrame(function f(now){var p=cl((now-t0)/1100);paint(c,c.from+(c.to-c.from)*outExpo(p));if(p<1)requestAnimationFrame(f)})}

  if(motion){
    var io=new IntersectionObserver(function(es){
      var k=0;
      es.forEach(function(e){
        if(!e.isIntersecting)return;
        var el=e.target;io.unobserve(el);
        if(el.__count){count(el.__count);return}
        if(el.classList.contains('rv')){
          var delay=k++*90;el.style.setProperty('--d',delay+'ms');
          setTimeout(function(){el.classList.remove('rv','rv-ph','in');el.style.removeProperty('--d')},delay+1900);
        }
        el.classList.add('in');
      });
    },{rootMargin:'0px 0px -8% 0px',threshold:.12});
    var pending=heads.concat(blocks,phones);
    pending.forEach(function(e){io.observe(e)});
    /* anything a jump (an anchor link, a restored scroll position) carried past unseen is shown at once */
    setInterval(function(){pending=pending.filter(function(el){
      if(el.classList.contains('in')||!(el.classList.contains('rv')||el.classList.contains('sp')))return false;
      if(el.getBoundingClientRect().bottom<0){io.unobserve(el);el.classList.add('in');return false}
      return true})},400);
    counters.forEach(function(c){c.el.__count=c;io.observe(c.el)});
  }

  /* ---- Smooth scrolling (Lenis) on pointer devices; native everywhere else ---- */
  var lenis=null;
  if(motion&&fine){
    var s=d.createElement('script');s.src='vendor/lenis.min.js';
    s.onload=function(){try{lenis=window.__lenis=new window.Lenis({lerp:.09})}catch(e){lenis=null}};
    d.head.appendChild(s);
  }
  d.addEventListener('click',function(e){
    var a=e.target.closest('a[href^="#"]');if(!a||a.getAttribute('href').length<2)return;
    var t=d.getElementById(a.getAttribute('href').slice(1));if(!t)return;
    e.preventDefault();setMenu(false);
    if(lenis)lenis.scrollTo(t,{offset:t.classList.contains('pinned')?0:-72,duration:1.5});
    else t.scrollIntoView({behavior:motion?'smooth':'auto'});
  });

  /* ---- Header and phone menu ---- */
  var nav=$('.nav'),menu=d.getElementById('menu'),mbtn=d.getElementById('menu-btn');
  function setMenu(open){menu.classList.toggle('open',open);mbtn.setAttribute('aria-expanded',open);mbtn.firstChild.textContent=open?'Close':'Menu';
    if(lenis){open?lenis.stop():lenis.start()}root.style.overflow=open?'hidden':''}
  mbtn.addEventListener('click',function(){setMenu(!menu.classList.contains('open'))});
  menu.addEventListener('click',function(e){if(e.target.closest('a'))setMenu(false)});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);mbtn.focus()}});

  /* ---- Everything that follows the scroll, in one frame loop ---- */
  var store=$('#store'),feats=$$('.store-copy .pick',store),talk=-1;
  var mark=$('.foot-mark'),markSvg=$('svg',mark);
  function playTalk(i){talk=i;if(window.__stanleyPlay)window.__stanleyPlay(i)}
  $$('.stan-copy .pick',store).forEach(function(b,i){b.addEventListener('click',function(){playTalk(i)})});
  feats.forEach(function(b){b.addEventListener('click',function(){setStep(Number(b.dataset.demo))})});
  var demoLayout=matchMedia('(max-width:900px)');
  function orientDemos(){document.getElementById('picks').setAttribute('aria-orientation',demoLayout.matches?'horizontal':'vertical')}
  orientDemos();
  demoLayout.addEventListener('change',orientDemos);
  store.querySelectorAll('.picks').forEach(function(row){
    row.addEventListener('keydown',function(e){
      if(!demoLayout.matches||!['ArrowLeft','ArrowRight'].includes(e.key))return;
      var buttons=Array.from(row.children);
      var next=buttons[(buttons.indexOf(e.target)+(e.key==='ArrowLeft'?-1:1)+buttons.length)%buttons.length];
      e.preventDefault();next.focus();next.click();
    });
  });
  var catalog=$('.st-scroll',store),cards=$$('.st-card',catalog),checkout=$('.sheet',store);
  var storefront=$('.store2',store);
  catalog.addEventListener('scroll',function(){
    storefront.classList.toggle('scrolled',catalog.scrollTop>catalog.clientWidth*.45);
  });
  function setStep(n,open=n===4){
    store.dataset.step=n;
    checkout.inert=!open;
    storefront.classList.toggle('checking-out',open);
    feats.forEach(function(l){
      l.setAttribute('aria-pressed',String(Number(l.dataset.demo)===(n===2 ? 1 : n)));
    });
    var selected = n===4 ? 1 : n-1;
    cards.forEach(function(card,i){
      card.classList.toggle('selected',i===selected);
    });
    var top=n===1?0:cards[selected].offsetTop-catalog.clientWidth*(open ? .62 : .25);
    catalog.scrollTo({top:top,behavior:motion?'smooth':'instant'});
  }
  var buy=$('button.st-cta',catalog);
  buy.onclick=function(){setStep(4)};
  $('.st-close',checkout).onclick=function(){setStep(2);buy.focus({preventScroll:true})};
  setStep(1);

  var chatPhone=$('#stanley .rig'),shopPhone=$('#sell .rig'),path=$('.phone-path',store);
  var dots=Array.from({length:19},function(_,i){
    var dot=document.createElement('i');
    dot.style.top=(100*i/18)+'%';
    path.appendChild(dot);
    return dot;
  });
  var lastLight=-1;
  function alignPath(){
    var bounds=store.getBoundingClientRect(),start=chatPhone.getBoundingClientRect(),end=shopPhone.getBoundingClientRect();
    path.style.left=(start.left+start.width/2-bounds.left)+'px';
    path.style.top=(start.bottom-bounds.top)+'px';
    path.style.height=Math.max(0,end.top-start.bottom)+'px';
  }
  var layoutObserver=new ResizeObserver(alignPath);
  [store,chatPhone,shopPhone,$('#stanley'),$('#sell')].forEach(function(el){layoutObserver.observe(el)});
  alignPath();
  // Only let a new gesture enter the Store when the entire device is visible.
  var bar=$('.bar',nav),pageWheelUntil=0;
  function phoneVisible(){
    var phone=shopPhone.getBoundingClientRect(),view=window.visualViewport;
    var top=view?view.offsetTop:0,left=view?view.offsetLeft:0;
    if(phone.top<top || phone.bottom>top+(view?view.height:innerHeight) ||
       phone.left<left || phone.right>left+(view?view.width:innerWidth))return false;
    var header=bar.getBoundingClientRect();
    return phone.top>=header.bottom || phone.left>=header.right || phone.right<=header.left;
  }
  function allowCatalog(enabled){
    catalog.toggleAttribute('data-lenis-prevent-wheel',enabled);
  }
  // Let the page finish a wheel or trackpad gesture, including its momentum.
  // At either end of the catalog, hand the same gesture back to the page.
  addEventListener('wheel',function(e){
    if(!e.deltaY || e.ctrlKey)return;
    var now=performance.now(),inside=catalog.contains(e.target);
    var page=!inside || now<pageWheelUntil || !phoneVisible() ||
      (e.deltaY<0 ? catalog.scrollTop<=0 : catalog.scrollTop+catalog.clientHeight>=catalog.scrollHeight-1);
    pageWheelUntil=page?now+180:0;
    if(inside)allowCatalog(!page);
  },{capture:true,passive:true});
  function updateDevice(vh){
    var rect=store.getBoundingClientRect();
    var visible=rect.top<=vh && rect.bottom>=0;
    allowCatalog(visible && performance.now()>=pageWheelUntil && phoneVisible());
    if(!visible)return;
    if(talk<0 && chatPhone.getBoundingClientRect().top<vh*.8)playTalk(0);
    if(!motion)return;
    var line=path.getBoundingClientRect();
    // Study 01: a white point leads a wave of light along the phone gap.
    var progress=cl((vh*.72-line.top)/(line.height+vh*.44));
    var light=progress*progress*(3-2*progress);
    if(light===lastLight)return;
    lastLight=light;
    path.style.setProperty('--head',light*100+'%');
    path.style.setProperty('--shine',Math.sin(Math.PI*light));
    dots.forEach(function(dot,i){
      var distance=i/18-light, glow=Math.exp(-distance*distance*120);
      var fade=cl(.6-distance*8);
      dot.style.transform='scale('+(.34+.6*glow)+')';
      dot.style.opacity=.3+.7*fade*fade*(3-2*fade);
      dot.classList.toggle('lit',distance<0);
    });
  }
  function loop(now){
    requestAnimationFrame(loop);
    if(lenis)lenis.raf(now);
    var vh=innerHeight;
    nav.classList.toggle('pill',scrollY>60);
    updateDevice(vh);
    if(motion){var mr=mark.getBoundingClientRect();
      if(mr.top<vh)markSvg.style.transform='translate3d(0,'+((1-outExpo(cl((vh-mr.top)/mr.height)*.7)/outExpo(.7))*55).toFixed(2)+'%,0)'}
  }
  requestAnimationFrame(loop);

  /* ---- Buttons lean toward the pointer ---- */
  if(motion&&fine)$$('.btn:not(.sm)').forEach(function(b){
    b.addEventListener('mousemove',function(e){var r=b.getBoundingClientRect();
      b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.2).toFixed(1)+'px,'+((e.clientY-r.top-r.height/2)*.3).toFixed(1)+'px)'});
    b.addEventListener('mouseleave',function(){b.style.transform=''});
  });

  /* ---- Questions: animate the row's height both ways ---- */
  $$('.faq details').forEach(function(dt){
    var sum=$('summary',dt),anim=null;
    sum.addEventListener('click',function(e){
      if(!motion||!dt.animate)return;
      e.preventDefault();if(anim)anim.cancel();
      var from=dt.offsetHeight,closing=dt.open&&!dt.classList.contains('closing'),to;
      if(closing){dt.classList.add('closing');to=sum.offsetHeight}
      else{dt.classList.remove('closing');dt.open=true;to=dt.scrollHeight}
      anim=dt.animate({height:[from+'px',to+'px']},{duration:closing?520:720,easing:'cubic-bezier(.16,1,.3,1)'});
      anim.onfinish=function(){anim=null;if(closing){dt.open=false;dt.classList.remove('closing')}};
    });
  });
  /* ---- Cards: a soft light follows the pointer; the product stack deals its front card to the back ---- */
  if(fine)$$('.card').forEach(function(c){c.addEventListener('mousemove',function(e){var r=c.getBoundingClientRect();
    c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')})});
  var pcs=$$('.swap .pc');
  if(motion&&pcs.length)setInterval(function(){if(d.hidden)return;var r=pcs[0].parentNode.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
    pcs.forEach(function(c){c.dataset.pos=(+c.dataset.pos+2)%3})},2600);
  /* ---- Phone clock: both screens show the current time in New York (US Eastern), as iOS writes it ---- */
  (function(){var els=$$('.im-statusbar__time');if(!els.length)return;
    var f;try{f=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit',hour12:true})}catch(e){return}
    function tick(){var t=f.format(new Date()).split(' ')[0];els.forEach(function(e){e.textContent=t})}
    tick();setInterval(tick,15000)})();
})();

/* Footer wordmark hot-core spotlight */
(function(){
  var foot=document.querySelector('.foot'),g=document.getElementById('fh');
  if(!foot||!g||!matchMedia('(hover:hover)').matches)return;
  var svg=g.ownerSVGElement,x,y,tx,ty,raf=0;
  function tick(){
    x+=(tx-x)*.16;y+=(ty-y)*.16;
    g.setAttribute('cx',x.toFixed(1));g.setAttribute('cy',y.toFixed(1));
    raf=Math.hypot(tx-x,ty-y)>.05?requestAnimationFrame(tick):0;
  }
  function freeze(){cancelAnimationFrame(raf);raf=0}
  foot.addEventListener('pointermove',function(e){
    var b=svg.getBoundingClientRect();
    if(!b.width||!b.height)return;
    tx=254.54+(e.clientX-b.left)/b.width*501.77;ty=(e.clientY-b.top)/b.height*220;
    if(x===undefined){x=tx;y=ty;tick()}
    else if(!raf)raf=requestAnimationFrame(tick);
  });
  foot.addEventListener('pointerleave',freeze);
  window.addEventListener('blur',freeze);
})();

/* Dec 20 (Charlie): the header's Products menu. Click toggles it (hover opens it too, in CSS); a click
   outside, Escape, or choosing a product closes it. Choosing one also holds it shut until the pointer
   leaves, so it doesn't hang open over the page while the scroll runs. */
(function(){
  var p=document.getElementById('prod');if(!p)return;
  var btn=p.querySelector('.prod-btn');
  function set(on){p.classList.toggle('open',on);btn.setAttribute('aria-expanded',on)}
  btn.addEventListener('click',function(e){e.stopPropagation();set(!p.classList.contains('open'))});
  p.querySelectorAll('.prod-item').forEach(function(a){a.addEventListener('click',function(){set(false);p.classList.add('shut');btn.blur()})});
  p.addEventListener('mouseleave',function(){p.classList.remove('shut')});
  document.addEventListener('click',function(e){if(!p.contains(e.target))set(false)});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&p.classList.contains('open')){set(false);btn.focus()}});
})();
