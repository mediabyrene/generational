(() => {
  if (!['www.stan.com','stan.com'].includes(location.hostname) || navigator.globalPrivacyControl ||
      navigator.doNotTrack === '1' || navigator.webdriver || !crypto.randomUUID) return;
  const id = () => crypto.randomUUID().replaceAll('-','');
  const page = location.pathname.includes('mission') ? 'mission' : 'home';
  const device = /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'mobile' : 'desktop';
  const source = (() => {
    if (!document.referrer) return 'direct';
    const host = new URL(document.referrer).hostname;
    if (/^(www\.)?stan\.com$/.test(host)) return 'internal';
    if (/(^|\.)(instagram|tiktok|facebook|youtube|linkedin|twitter|x|t)\.(com|co)$/.test(host)) return 'social';
    if (/(^|\.)(google|bing|duckduckgo)\./.test(host)) return 'search';
    return 'referral';
  })();
  const timeout = 1800000;
  let browser, session, view, last, active, depth, seq, visible=false, activity;
  const read=k=>{try{return JSON.parse(localStorage.getItem('stan.stats.'+k))}catch{return null}};
  const write=(k,v)=>{try{localStorage.setItem('stan.stats.'+k,JSON.stringify(v))}catch{}};
  function start(now){
    const saved=read('browser'), prior=read('session');
    browser=saved?.expires>now?saved.id:id();
    write('browser',{id:browser,expires:now+2592000000});
    session=prior && now-prior.last<timeout?prior.id:id();
    activity=last=now; view=id(); active=seq=depth=0;
    write('session',{id:session,last:now});
    send('view');
  }
  function tick(now){
    if(visible)active+=Math.max(0,Math.min(now,activity+timeout)-last);
    last=now;
    depth=Math.max(depth,Math.min(100,Math.round(100*(scrollY+innerHeight)/document.documentElement.scrollHeight)));
  }
  function send(action){
    tick(Date.now());
    const body=JSON.stringify({browser,session,view,page,device,source,action,seq:++seq,seconds:Math.floor(active/1000),depth});
    const url='/api/visit';
    if(!navigator.sendBeacon?.(url,body))fetch(url,{method:'POST',body,keepalive:true}).catch(()=>{});
  }
  function touch(){
    if(!visible)return;
    const now=Date.now();
    if(now-activity>=timeout){start(now);return}
    tick(now);
    if(now-activity>1000){activity=now;write('session',{id:session,last:now})}
  }
  function show(){
    if(visible || document.hidden)return;
    visible=true; last=Date.now();
    if(!view || last-activity>=timeout)start(last);
    else {touch();send('resume')}
  }
  function hide(){if(visible){send('hide');visible=false}}
  document.addEventListener('visibilitychange',()=>document.hidden?hide():show());
  addEventListener('pagehide',hide);
  addEventListener('pageshow',e=>{if(e.persisted)view=null;show()});
  for(const event of ['pointerdown','scroll','keydown'])addEventListener(event,touch,{passive:true});
  setInterval(()=>{if(visible && Date.now()-activity<timeout+30000)send('time')},30000);
  function click(e){
    if(!visible || e.button>1 || !e.isTrusted)return;
    const a=e.target.closest?.('a[href],button');
    if(!a)return;
    touch();
    if(a.tagName==='BUTTON'){
      if(a.matches('.pick'))send(a.closest('#sell')?'store_demo_interaction':'stanley_demo_interaction');
      return;
    }
    const url=new URL(a.href);
    if(url.origin==='https://admin.stan.store' && url.pathname==='/register'){
      send('cta_'+(url.searchParams.get('utm_content')||'other'));
    }else if(url.hostname==='getstanley.ai')send('stanley_link');
    else if(url.hostname==='stan.store')send('store_link');
    else if(url.pathname.endsWith('mission.html'))send('mission_link');
    else if(url.href==='mailto:friends@stanwith.me')send('contact');
    else if(url.hostname==='admin.stan.store')send('login');
  }
  document.addEventListener('click',click,true);
  document.addEventListener('auxclick',click,true);
  show();
})();
