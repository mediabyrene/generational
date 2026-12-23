/* app.js starts the first conversation on entry. The feature tabs play or replay a demo. */
(function(){
  var TALKS=[
    [{st:'Hey John, just drafted this carousel for you. What do you think?',at:700,typing:0},
     {carousel:true,at:1950},
     {st:"Send me an audio note with your thoughts, and I'll make the edits and then post this for you.",at:4650,typing:3800}],
    [{voice:'0:42'},{st:'Got it. Here’s a draft in your voice:'},{img:'chat/tweet.webp',alt:'Draft post'},{me:'That sounds like me'},{st:'It should. I learned from your posts.'}],
    [{me:'Can you post about the launch?'},{st:'On it. Here’s a draft for X:'},{img:'chat/tweet.webp',alt:'Draft tweet announcing the launch'},{me:'Ship it 🚀'},{st:'Posted! Climbing fast 🔥',tap:1},{st:'12k views, 340 likes 📈'}]
  ];
  var thread=document.getElementById('thread'),picks=document.getElementById('picks');
  var lines=[].slice.call(picks.children),timers=[],cur=0;
  var motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  function carousel(){
    var album=document.getElementById('stanley-carousel').content.firstElementChild.cloneNode(true);
    var button=album.querySelector('button'),pages=album.querySelectorAll('.im-page');
    var dots=album.querySelectorAll('.im-dots i'),index=0,startX=null;
    function select(n){
      index=(n+pages.length)%pages.length;
      button.style.setProperty('--page',index);
      album.querySelector('.im-count').textContent=(index+1)+'/'+pages.length;
      dots.forEach(function(dot,i){dot.classList.toggle('current',i===index)});
      var text=Array.from(pages[index].children,function(el){return el.textContent}).join('. ');
      button.setAttribute('aria-label','Photo '+(index+1)+' of '+pages.length+'. '+text.replace(/\.$/,'')+'. Show next photo');
      button.classList.remove('preview');
    }
    button.addEventListener('click',function(){select(index+1)});
    button.addEventListener('keydown',function(e){
      if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
      e.preventDefault();select(index+(e.key==='ArrowLeft'?-1:1));
    });
    button.addEventListener('touchstart',function(e){startX=e.touches[0].clientX},{passive:true});
    button.addEventListener('touchend',function(e){
      if(startX===null)return;
      var dx=e.changedTouches[0].clientX-startX;
      startX=null;
      if(Math.abs(dx)<24)return;
      e.preventDefault();select(index+(dx<0?1:-1));
    },{passive:false});
    select(0);
    button.classList.add('preview');
    return album;
  }
  function mine(m){return !!(m.me||m.voice)}
  function row(m,tail){
    var r=document.createElement('div');r.className='im-row im-row--'+(mine(m)?'me':'them');r.setAttribute('data-msg','true');
    if(m.carousel){r.classList.add('im-row--album');r.appendChild(carousel());return r}
    if(m.img){var im=document.createElement('img');im.className='lv4-photo';im.src=m.img;im.alt=m.alt||'';r.appendChild(im);return r}
    var b=document.createElement('div');b.className='im-b im-b--'+(mine(m)?'me':'them')+(tail?' im-b--tail':'');
    if(m.voice){b.className+=' im-b--voice';
      var w='';[.55,.9,1.3,.8,1.45,1.05,.6,1.2,1.5,.85,1.25,.65,1,.5].forEach(function(h){w+='<i style="height:'+h+'em"></i>'});
      b.innerHTML='<span class="im-voice"><span class="im-voice__play"><svg viewBox="0 0 24 24"><path d="M8.500 5.500v13l10.500-6.500z"/></svg></span><span class="im-voice__wave">'+w+'</span><span class="im-voice__time">'+m.voice+'</span></span>';
      b.setAttribute('aria-label','Voice note, '+m.voice)}
    else b.textContent=m.me||m.st;
    if(m.tap){var h=document.createElement('img');h.className='lv4-tap';h.src='chat/heart.webp';h.alt='';b.appendChild(h)}
    r.appendChild(b);return r;
  }
  function play(i){
    timers.forEach(clearTimeout);timers=[];cur=i;thread.replaceChildren();
    thread.getAnimations().forEach(function(a){a.cancel()});
    thread.classList.toggle('im-draft',i===0);
    lines.forEach(function(l,n){l.setAttribute('aria-selected',n===i)});
    var T=TALKS[i],at=0,typing=null;
    if(i===0){
      // Fetch the photos during the opening message, without competing with the homepage hero.
      ['photos/founders.jpg','photos/mission.jpg'].forEach(function(src){new Image().src=src});
      var stamp=document.createElement('div');
      stamp.className='im-sep';
      stamp.innerHTML='<b>Today</b> ';
      stamp.append(new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/New_York'}));
      thread.appendChild(stamp);
    }
    // Move the whole thread by the new row's layout height, independent of the phone's 3D scale.
    function incoming(el){
      var before=thread.offsetHeight;
      if(typing){typing.remove();typing=null}
      el.classList.add('im-row--anim');thread.appendChild(el);
      var rise=thread.offsetHeight-before;
      if(rise>0)thread.animate([{transform:'translateY('+rise+'px)'},{transform:'none'}],
        {duration:el.classList.contains('im-row--album')?520:350,easing:'cubic-bezier(.18,.85,.3,1)'});
    }
    function showTyping(){
      var indicator=document.createElement('div');
      indicator.className='im-row im-row--them im-row--typing';
      indicator.setAttribute('aria-hidden','true');
      indicator.innerHTML='<div class="im-typing"><i></i><i></i><i></i></div>';
      incoming(indicator);typing=indicator;
    }
    T.forEach(function(m,n){
      var next=T[n+1],tail=!next||mine(next)!==mine(m)||next.img||next.carousel;
      if(motion.matches){thread.appendChild(row(m,tail));return}
      if(m.at!=null){
        if(m.typing!=null)timers.push(setTimeout(showTyping,m.typing));
        at=m.at;
      }else if(!mine(m)&&n&&mine(T[n-1])){
        timers.push(setTimeout(showTyping,at+350));at+=1300;
      }else at+=n?700:150;
      timers.push(setTimeout(function(){incoming(row(m,tail))},at));
    });
  }
  motion.addEventListener('change',function(){if(motion.matches&&thread.childElementCount)play(cur)});
  window.__stanleyPlay=play;
})();
