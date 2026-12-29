(function(){

  var sec=document.getElementById('eco11');if(!sec)return;
  var line=sec.querySelector('.e11-line'),dot=sec.querySelector('.e11-dot'),stan=sec.querySelector('.e11-stanley .e11-art img'),
      coinArt=sec.querySelector('.e11-store .e11-art'),coin=coinArt.querySelector('img');
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var GO=1900,GAP=1900,LAP=GO+GAP,t=0,prev=0,on=false,raf=0,fired=false;
  function ease(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
  function bump(el){el.classList.add('hit');setTimeout(function(){el.classList.remove('hit')},110)}
  var AMT=['+$29','+$149','+$49','+$79','+$19','+$299'],ai=0;
  var OPT={},IC={mail:'<svg viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="2.6"/><path d="m4 7.5 8 6 8-6"/></svg>',
    cal:'<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2.6"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="m9.3 15 2 2 3.6-3.8"/></svg>',
    usd:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M14.8 9.3c-.5-1-1.5-1.5-2.8-1.5-1.7 0-2.9.8-2.9 2.1 0 3 5.9 1.3 5.9 4.3 0 1.3-1.3 2.1-3 2.1-1.4 0-2.6-.6-3.1-1.7M12 6v1.8M12 16.3V18"/></svg>'},
    SALE=['$149','$299','$79'],land=0;
  var OTHER=[{t:'Email captured',ic:IC.mail},{t:'Client booked',ic:IC.cal}],
      SLOTS=[[0,-1,1],[-1,1,0],[1,0,-1]];   /* 0 = top middle, -1 = left, 1 = right */
  /* what one bubble shows, by option: icon + text (the sale is just its amount), text only, icons only, or dollar amounts */
  function pill(it){
    var m=OPT.pill||'icon';if(m==='money')return AMT[ai++%AMT.length];
    if(m==='text')return it.t;if(m==='icononly')return it.ic||IC.usd;return (it.ic||'')+'<span>'+it.t+'</span>'}
  function money(){
    /* each landing: a sale, then "Email captured", then "Client booked", three quarters of a second apart.
       The sale amount ($149, $299, $79) and where each bubble sits rotate from landing to landing.
       Each bubble fades in, holds so it can be read, and lasts the same 2.7 seconds. */
    var h=coinArt.offsetHeight,L=land++,items=[{t:SALE[L%3],ic:''},OTHER[0],OTHER[1]],slots=SLOTS[L%3];
    items.forEach(function(it,n){
      var s=slots[n],b=document.createElement('b');b.innerHTML=pill(it);coinArt.appendChild(b);
      var jx=(Math.random()-.5)*.08,x0=h*s*.16,y0=-h*(.36-Math.abs(s)*.05),x1=h*(s*(((OPT.pill||'icon')==='text'||(OPT.pill||'icon')==='icon')?.78:.5)+jx),y1=-h*((s?.62:.76)+Math.random()*.05);
      // Keep the three labels in separate lanes within the graphic.
      var bounds=sec.getBoundingClientRect(),art=coinArt.getBoundingClientRect();
      var limit=bounds.right-art.left-art.width/2-b.offsetWidth/2-8;
      if(bounds.width<=760){
        var pitch=Math.min(126,bounds.width*.29);
        x1=bounds.left+bounds.width/2-art.left-art.width/2+s*pitch;
        x0=x1;
        y0=-h*.44-(s===0?24:0);
        y1=y0-22;
      }else{x1=Math.min(x1,limit)}
      var an=b.animate([{transform:'translate(-50%,-50%) translate('+x0+'px,'+y0+'px) scale(.6)',opacity:0},
        {transform:'translate(-50%,-50%) translate('+(x0+(x1-x0)*.45)+'px,'+(y0+(y1-y0)*.45)+'px) scale(1)',opacity:1,offset:.3},
        {transform:'translate(-50%,-50%) translate('+(x0+(x1-x0)*.82)+'px,'+(y0+(y1-y0)*.82)+'px) scale(1)',opacity:1,offset:.8},
        {transform:'translate(-50%,-50%) translate('+x1+'px,'+y1+'px) scale(.96)',opacity:0}],
        {duration:2700,delay:n*750,easing:'cubic-bezier(.25,.6,.3,1)',fill:'both'});
      an.onfinish=function(){b.remove()};
    });
  }
  function frame(ms){

    if(!on){raf=0;return}raf=requestAnimationFrame(frame);
    var dt=prev?Math.min(60,ms-prev):0;prev=ms;t=(t+dt)%LAP;
    /* one direction only: a dot leaves Stanley, crosses to Stan Store, lands, and the next one sets off */
    var u=Math.min(1,t/GO),k=ease(u),o=Math.min(1,u/.14)*Math.min(1,(1-u)/.07+ (t>=GO?0:0));
    if(t>=GO)o=0;
    if(t<dt+1&&dt){fired=false}
    line.style.setProperty('--k',k.toFixed(4));line.style.setProperty('--o',o.toFixed(3));dot.style.setProperty('--s',(1+.3*Math.max(0,(u-.9)/.1)).toFixed(3));
    if(u>=.97&&!fired){fired=true;bump(coin);money()}
  }
  var io=new IntersectionObserver(function(e){on=e[0].isIntersecting;if(on&&!raf){prev=0;raf=requestAnimationFrame(frame)}},{threshold:.15});io.observe(sec);
})();

// Roll once on entry. The HTML milestone is also the accessible, static fallback.
(function () {
  const el = document.getElementById('p11-gmv');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!el || reduced.matches || !window.IntersectionObserver) return;
  const target = el.textContent;
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    if (reduced.matches) return;
    const reels = [];
    const fragment = document.createDocumentFragment();
    for (const ch of target) {
      const cell = document.createElement('span');
      cell.setAttribute('aria-hidden', 'true');
      fragment.append(cell);
      if (!/\d/.test(ch)) {
        cell.className = 'od-s';
        cell.textContent = ch;
        continue;
      }
      cell.className = 'od';
      const strip = document.createElement('span');
      strip.className = 'od-i';
      const steps = 13 + reels.length;
      for (let i = 0; i <= steps; i++) {
        const digit = document.createElement('i');
        digit.textContent = (Number(ch) + i - steps + 30) % 10;
        strip.append(digit);
      }
      cell.append(strip);
      reels.push({ strip, steps });
    }
    el.replaceChildren(fragment);
    const start = performance.now();
    let progress = 0;
    function tick(now) {
      const rect = el.getBoundingClientRect();
      // Reach the final value at viewport center, or finish if scrolling pauses.
      const scroll = (innerHeight - rect.top) / ((innerHeight + rect.height) / 2);
      const elapsed = now - start;
      progress = Math.max(progress, Math.min(scroll, elapsed / 540), elapsed / 1550);
      if (progress >= 1 || reduced.matches || rect.bottom < 0) {
        el.textContent = target;
        return;
      }
      reels.forEach(({ strip, steps }, index) => {
        const t = Math.min(1, progress / (0.72 + index * 0.035));
        const eased = 1 - (1 - t) ** 2;
        strip.style.transform = 'translate3d(0,' + (-steps * eased) + 'em,0)';
      });
      requestAnimationFrame(tick);
    }
    tick(start);
  });
  observer.observe(el);
})();
