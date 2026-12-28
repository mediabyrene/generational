/* app.js starts the first conversation on entry. The feature tabs play or replay a demo. */
(function(){
  var TALKS=[
    [{st:'Hey John, here’s your carousel on leaving your job to build Stan.',at:700,typing:0,withAlbum:true},
     {st:"Want any changes? Send me a voice note.",at:4050,typing:3350},
     {voice:'0:05',transcript:'Cut the last quote. Let’s end on my growth story.',at:6600},
     {st:'Done. I cut the quote and made your growth story the final slide.',typing:8850,at:10400},
     {carousel:true,revised:true,at:11500},
     {st:'Want me to post this now?',typing:12600,at:13400}],
    [{voice:'0:42'},{st:'Got it. Here’s a draft in your voice:'},{img:'chat/tweet.webp',alt:'Draft post'},{me:'That sounds like me'},{st:'It should. I learned from your posts.'}],
    [{me:'Can you post about the launch?'},{st:'On it. Here’s a draft for X:'},{img:'chat/tweet.webp',alt:'Draft tweet announcing the launch'},{me:'Ship it 🚀'},{st:'Posted! Climbing fast 🔥',tap:1},{st:'12k views, 340 likes 📈'}]
  ];
  var thread=document.getElementById('thread'),picks=document.getElementById('picks');
  var lines=[].slice.call(picks.children),timers=[],cur=0;
  var motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  function carousel(revised){
    var album=document.getElementById('stanley-carousel').content.firstElementChild.cloneNode(true);
    if(revised){
      album.querySelector('.im-page:last-child').remove();
      album.querySelector('.im-dots i:last-child').remove();
    }
    var button=album.querySelector('button'),pages=album.querySelectorAll('.im-page');
    var dots=album.querySelectorAll('.im-dots i'),index=0,startX=null;
    function select(n){
      index=(n+pages.length)%pages.length;
      button.style.setProperty('--page',index);
      album.querySelector('.im-count').textContent=(index+1)+'/'+pages.length;
      dots.forEach(function(dot,i){dot.classList.toggle('current',i===index)});
      var text=Array.from(pages[index].children,function(el){return el.alt||el.textContent}).join('. ');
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
    select(revised ? pages.length-1 : 0);
    if(!revised)button.classList.add('preview');
    return album;
  }
  function mine(m){return !!(m.me||m.voice)}
  function row(m,tail){
    var r=document.createElement('div');r.className='im-row im-row--'+(mine(m)?'me':'them');r.setAttribute('data-msg','true');
    if(m.carousel){r.classList.add('im-row--album');r.appendChild(carousel(m.revised));return r}
    if(m.img){var im=document.createElement('img');im.className='lv4-photo';im.src=m.img;im.alt=m.alt||'';r.appendChild(im);return r}
    var b=document.createElement('div');b.className='im-b im-b--'+(mine(m)?'me':'them')+(tail?' im-b--tail':'');
    if(m.voice){b.className+=' im-b--voice';
      var w='';[.23,.45,.7,.41,.58,.24,.18,.66,.88,1.13,.7,.29,.22,.55,.9,1.3,.8,1.45,1.05,.6,1.2,1.5,.85,1.25,.65,1,.5,.31,.22,.5,.66,.42,.19].forEach(function(h){w+='<i style="height:'+h+'em"></i>'});
      b.innerHTML='<span class="im-voice"><span class="im-voice__play"><svg viewBox="0 0 24 24"><path d="M8.500 5.500v13l10.500-6.500z"/></svg></span><span class="im-voice__wave">'+w+'</span><span class="im-voice__time">'+m.voice+'</span></span>';
      b.querySelector('.im-voice').setAttribute('aria-label','Voice note, '+m.voice);
      if(m.transcript){
        var transcript=document.createElement('span');
        transcript.className='im-transcript';
        transcript.textContent=m.transcript;
        b.appendChild(transcript);
      }
    }
    else b.textContent=m.me||m.st;
    if(m.tap){var h=document.createElement('img');h.className='lv4-tap';h.src='chat/heart.webp';h.alt='';b.appendChild(h)}
    r.appendChild(b);return r;
  }
  function play(i,instant=false){
    timers.forEach(clearTimeout);timers=[];cur=i;thread.replaceChildren();
    thread.getAnimations().forEach(function(a){a.cancel()});
    thread.classList.toggle('im-draft',i===0);
    thread.parentNode.classList.toggle('im-history',i===0);
    function latest(){if(i===0)thread.parentNode.scrollTop=thread.parentNode.scrollHeight}
    lines.forEach(function(l,n){l.setAttribute('aria-selected',n===i)});
    var T=TALKS[i],at=0,typing=null;
    if(i===0){
      // Fetch the photos during the opening message, without competing with the homepage hero.
      ['chat/john-1.jpg','chat/john-2.jpg'].forEach(function(src){new Image().src=src});
      var stamp=document.createElement('div');
      stamp.className='im-sep';
      stamp.innerHTML='<b>Today</b> ';
      stamp.append(new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/New_York'}));
      thread.appendChild(stamp);
    }
    // Move the whole thread by the new row's layout height, independent of the phone's 3D scale.
    function incoming(el,album){
      var before=thread.offsetHeight;
      if(typing){typing.remove();typing=null}
      el.classList.add('im-row--anim');thread.appendChild(el);
      if(album){album.classList.add('im-row--anim');thread.appendChild(album)}
      latest();
      var rise=thread.offsetHeight-before;
      if(rise>0)thread.animate([{transform:'translateY('+rise+'px)'},{transform:'none'}],
        {duration:album||el.classList.contains('im-row--album')?520:350,easing:'cubic-bezier(.18,.85,.3,1)'});
    }
    function showTyping(){
      var indicator=document.createElement('div');
      indicator.className='im-row im-row--them im-row--typing';
      indicator.setAttribute('aria-hidden','true');
      indicator.innerHTML='<div class="im-typing"><i></i><i></i><i></i></div>';
      incoming(indicator);typing=indicator;
    }
    T.forEach(function(m,n){
      var next=T[n+1],tail=m.withAlbum||!next||mine(next)!==mine(m)||next.img||next.carousel;
      if(instant||motion.matches){thread.appendChild(row(m,tail));if(m.withAlbum)thread.appendChild(row({carousel:true}));latest();return}
      if(m.at!=null){
        if(m.typing!=null)timers.push(setTimeout(showTyping,m.typing));
        at=m.at;
      }else if(!mine(m)&&n&&mine(T[n-1])){
        timers.push(setTimeout(showTyping,at+350));at+=1300;
      }else at+=n?700:150;
      timers.push(setTimeout(function(){incoming(row(m,tail),m.withAlbum&&row({carousel:true}))},at));
    });
  }
  motion.addEventListener('change',function(){if(motion.matches&&thread.childElementCount)play(cur)});
  window.__stanleyPlay=play;
})();
