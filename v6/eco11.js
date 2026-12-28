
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

/* proof number: an odometer, as in V7. Every two or three seconds it jumps up by a few thousand dollars; the digits
   that change roll together and land together. What it shows is NOT a live figure: it starts a little above $825,000,000
   (the offset depends only on the time of day) and the jumps are for show. Replace with real data before launch. */
(function(){
  var el=document.getElementById('p11-gmv');if(!el)return;
  var STEPS=4,v=Math.floor(825e6+(Date.now()/1000%86400)*10),cols=[],on=false,next=0;   /* always reads $825,xxx,xxx */
  function fmt(n){return String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
  var txt='$'+fmt(v);el.textContent='';
  for(var i=0;i<txt.length;i++){var ch=txt.charAt(i);
    if(ch<'0'||ch>'9'){var sp=document.createElement('span');sp.className='od-s';sp.textContent=ch;el.appendChild(sp);continue}
    var col=document.createElement('span'),strip=document.createElement('span');col.className='od';strip.className='od-i';
    for(var k=0;k<=STEPS;k++){var c=document.createElement('i');c.textContent=ch;strip.appendChild(c)}
    col.appendChild(strip);el.appendChild(col);cols.push({strip:strip,d:+ch})}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!window.IntersectionObserver)return;
  function roll(nv){
    var ds=String(nv),moved=[];if(ds.length!==cols.length)return;
    for(var i=0;i<ds.length;i++){var o=cols[i],n=+ds.charAt(i);if(n===o.d)continue;
      var cells=o.strip.children;cells[0].textContent=o.d;cells[STEPS].textContent=n;
      for(var k=1;k<STEPS;k++)cells[k].textContent=(o.d+k*3+i)%10;
      o.strip.style.transition='none';o.strip.style.transform='translateY(0)';o.d=n;moved.push(o)}
    v=nv;if(!moved.length)return;void el.offsetWidth;
    moved.forEach(function(o){o.strip.style.transition='transform 640ms cubic-bezier(.3,.7,.2,1)';o.strip.style.transform='translateY(-'+STEPS+'em)'});
  }
  new IntersectionObserver(function(e){on=e[0].isIntersecting},{threshold:.2}).observe(el);
  (function loop(){var now=performance.now();
    if(on&&!document.hidden&&now>=next){if(next)roll(v+Math.round(1000+Math.random()*3800));next=now+1500+Math.random()*1300}
    setTimeout(loop,120)})();
})();

