
/* V11 graphic: dots travel one way along the line, from Stanley to Stan Store, one after another.
   When it reaches Stan Store, the coin nudges and a few dollar signs rise off it. */
(function(){
  var sec=document.getElementById('eco11');if(!sec)return;
  var line=sec.querySelector('.e11-line'),dot=sec.querySelector('.e11-dot'),stan=sec.querySelector('.e11-stanley .e11-art img'),
      coinArt=sec.querySelector('.e11-store .e11-art'),coin=coinArt.querySelector('img');
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var GO=1900,GAP=260,LAP=GO+GAP,t=0,prev=0,on=false,raf=0,fired=false;
  function ease(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
  function bump(el){el.classList.add('hit');setTimeout(function(){el.classList.remove('hit')},110)}
  var AMT=['+$29','+$149','+$49','+$79','+$19','+$299'],ai=0;
  function money(){
    /* three small pills, each with a sale amount, pop off the top of the coin in a fan (left, middle, right),
       a beat apart, drift up and fade */
    var h=coinArt.offsetHeight;
    [-1,0,1].forEach(function(s,n){
      var b=document.createElement('b');b.textContent=AMT[ai++%AMT.length];coinArt.appendChild(b);
      var jx=(Math.random()-.5)*.08,x0=h*s*.16,y0=-h*(.36-Math.abs(s)*.05),x1=h*(s*.5+jx),y1=-h*((s?.62:.76)+Math.random()*.05);
      var an=b.animate([{transform:'translate(-50%,-50%) translate('+x0+'px,'+y0+'px) scale(.6)',opacity:0},
        {transform:'translate(-50%,-50%) translate('+(x0+(x1-x0)*.45)+'px,'+(y0+(y1-y0)*.45)+'px) scale(1)',opacity:1,offset:.26},
        {transform:'translate(-50%,-50%) translate('+(x0+(x1-x0)*.82)+'px,'+(y0+(y1-y0)*.82)+'px) scale(1)',opacity:.9,offset:.68},
        {transform:'translate(-50%,-50%) translate('+x1+'px,'+y1+'px) scale(.96)',opacity:0}],
        {duration:1750,delay:[90,0,180][n],easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'});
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
  new IntersectionObserver(function(e){on=e[0].isIntersecting;if(on&&!raf){prev=0;raf=requestAnimationFrame(frame)}},{threshold:.15}).observe(sec);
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
