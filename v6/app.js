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
  function wide(){return innerWidth>900}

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
  var store=$('#store'),feats=$$('.feat li',store),step=0,talk=-1;
  var scopy=$('.store-copy'),stcopy=$('.stan-copy'),mark=$('.foot-mark'),markSvg=$('svg',mark);
  function indicate(panel,i){
    $$('.steps button',panel).forEach(function(b,k){b.setAttribute('aria-pressed',String(i===k))})
  }
  $$('.steps button',scopy).forEach(function(b,i){b.onclick=function(){setStep(i+1);}});
  $$('.steps button',stcopy).forEach(function(b,i){b.onclick=function(){playTalk(i)}});
  indicate(scopy,0);indicate(stcopy,0);
  function playTalk(i){indicate(stcopy,i);talk=i;if(window.__stanleyPlay)window.__stanleyPlay(i)}
  $$('.pick',store).forEach(function(b,i){b.addEventListener('click',function(){playTalk(i)})});
  feats.forEach(function(l,i){
    l.tabIndex=0;l.setAttribute('role','button');
    function go(){setStep(i+1);}
    l.addEventListener('click',go);
    l.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})});
  function setStep(n){if(n===step)return;step=n;indicate(scopy,n-1);store.dataset.step=n;feats.forEach(function(l,i){l.classList.toggle('on',i===n-1)});}
  setStep(1);

  var jpin=$('.pin',store),jwrap=$('.jwrap',store),rig=$('.rig',store),dark=$('.stan-im',rig),jbg=$('.jbg',store);
  function arrive(el){var r=el.getBoundingClientRect(),p=cl((innerHeight-r.top)/(innerHeight*.78));return 1-Math.pow(1-p,3)}
  (function(){var ph=$('.iphone.real',rig),first=ph.firstChild;
    for(var i=1;i<=13;i++){var e=d.createElement('i');e.className='edge'+(i===13?' back':'');e.style.transform='translateZ('+(-i*2.1).toFixed(1)+'px)';ph.insertBefore(e,first)}})();
  var phoneScale=1;
  function fitPhone(){
    if(wide()){rig.style.removeProperty('top');phoneScale=1;return}
    var side=matchMedia('(max-height:520px) and (orientation:landscape)').matches;
    var h=jpin.clientHeight;
    var start=side?74:Math.max(scopy.offsetTop+scopy.offsetHeight,stcopy.offsetTop+stcopy.offsetHeight)+16;
    var space=Math.max(0,h-start-16);
    rig.style.top=(start+space/2)+'px';
    phoneScale=Math.min(1,space/620,innerWidth/330);
  }
  var phoneSizer=new ResizeObserver(fitPhone);
  [scopy,stcopy,jpin].forEach(function(el){phoneSizer.observe(el)});
  addEventListener('resize',fitPhone);fitPhone();
  function updateDevice(vh){
    var rect=store.getBoundingClientRect();
    if(rect.top>vh||rect.bottom<0)return;
    var w=wide(),progress=cl(-rect.top/Math.max(1,rect.height-jpin.clientHeight));
    var t=cl((progress-.30)/.40),te=t*t*(3-2*t),swing=Math.sin(Math.PI*t),sp=cl(progress/.30);
    var t1=motion?1-arrive(jpin):0,dx=w?(.27-.54*te)*jwrap.clientWidth:0;
    var ry=motion?(1-te)*(.5-sp)*-24+swing*-44+te*8:0;
    rig.style.setProperty('--gl',ry.toFixed(2));
    rig.style.transform='translate(-50%,-50%) translate3d('+dx.toFixed(1)+'px,'+(t1*14).toFixed(2)+'vh,0) rotateX('+(t1*44).toFixed(2)+'deg) rotateZ('+(t1*-13).toFixed(2)+'deg) rotateY('+ry.toFixed(2)+'deg) scale('+((1+t1*.2-swing*.07)*phoneScale).toFixed(4)+')';
    jbg.style.opacity=te;
    scopy.style.opacity=cl(1-t*2.6);
    stcopy.style.opacity=cl((t-.6)/.4);
    dark.style.opacity=cl((t-.46)/.08);
    scopy.inert=t>.5;stcopy.inert=dark.inert=t<=.5;
    store.classList.toggle('is-b',t>.5);
    if(talk===0&&t<.35)talk=-1;
    if(talk<0&&t>.55)playTalk(0);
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
