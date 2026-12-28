const {list}=require('@vercel/blob'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const day=t=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit'}).format(t);
function summarize(keys,days,signups={}){
 const seen=new Set(),sessions=new Map(),visitors=new Set(),pages=new Set(),clickers=new Set();
 const clicks={},devices={},sources={},actions={},daily={},paths={},depths={25:0,50:0,75:0,90:0};
 const inc=(o,k)=>o[k]=(o[k]||0)+1;
 const today=day(Date.now()),from=day(Date.now()-(days-1)*86400000);
 let count=0;
 for(const key of keys.sort()){
  const [version,date,ms,browser,id,view,page,device,source,action,seq,seconds,depth]=key.split('/');
  if(version!=='v1'||!depth||/^0+$/.test(browser)||seen.has(view+seq))continue;
  const d=day(+ms);if(d<from||d>today)continue;
  seen.add(view+seq);
  const row=daily[d]??={views:0,visitors:new Set(),sessions:new Set(),clicks:0};
  row.visitors.add(browser);row.sessions.add(id);visitors.add(browser);
  if(!pages.has(view)){pages.add(view);row.views++;inc(paths,page)}
  if(!sessions.has(id)){sessions.set(id,{start:+ms,end:+ms,views:{},depth:0});inc(devices,device);inc(sources,source)}
  const s=sessions.get(id);s.end=Math.max(s.end,+ms);s.views[view]=Math.max(s.views[view]||0,+seconds);s.depth=Math.max(s.depth,+depth);
  if(action.startsWith('cta_')){inc(clicks,action.slice(4));clickers.add(id);count++;row.clicks++}
  else if(!['view','hide','time','resume'].includes(action))inc(actions,action);
 }
 let elapsed=0,visible=0,engaged=0;
 for(const [id,s] of sessions){
  const sec=Object.values(s.views).reduce((a,b)=>a+b,0);
  visible+=sec;elapsed+=Math.max((s.end-s.start)/1000,...Object.values(s.views));
  if(sec>=10||clickers.has(id)||Object.keys(s.views).length>1)engaged++;
  for(const n in depths)if(s.depth>=Number(n))depths[n]++;
 }
 const n=sessions.size;
 for(const [d,r] of Object.entries(daily)){r.sessions=r.sessions.size;r.visitors=r.visitors.size;r.signups=signups[d]??null}
 const totals=Object.entries(signups).filter(([d])=>d>=from&&d<=today);
 const complete=totals.length===(Date.parse(today)-Date.parse(from))/86400000+1;
 return {from,today,updated:new Date(),visitors:visitors.size,views:pages.size,sessions:n,count,clickSessions:clickers.size,
 signups:complete?totals.reduce((a,[,x])=>a+x,0):null,elapsed:n?elapsed/n:null,visible:n?visible/n:null,engaged,
 clicks,devices,sources,actions,depths,paths,daily};
}
module.exports=summarize;
if(require.main===module){
 const port=4397,host='127.0.0.1:'+port;
 let cache=null,until=0;
 async function load(){
  let cursor,keys=[];
  const min=new Date(Date.now()-31*86400000).toISOString().slice(0,10);
  do{
   const r=await list({prefix:'v1/',cursor,limit:1000});
   keys.push(...r.blobs.filter(b=>b.pathname.slice(3,13)>=min).map(b=>b.pathname));
   cursor=r.hasMore?r.cursor:undefined;
  }while(cursor);
  const file=path.join(__dirname,'signups.csv'),signups={};
  if(fs.existsSync(file)){
   for(const line of fs.readFileSync(file,'utf8').trim().split(/\r?\n/).slice(1)){
    const [d,v]=line.split(',');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!/^\d+$/.test(v)||d in signups)throw Error('Invalid signup totals');
    signups[d]=Number(v);
   }
  }
  return Object.fromEntries([1,7,14,30].map(n=>[n,summarize(keys,n,signups)]));
 }
 http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Frame-Options','DENY');
  if(req.headers.host!==host||req.method!=='GET'||(req.headers.origin&&req.headers.origin!=='http://'+host)){res.writeHead(403);return res.end()}
  if(req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(fs.readFileSync(path.join(__dirname,'report.html')))}
  if(req.url!=='/report'){res.writeHead(404);return res.end()}
  try{
   if(!cache||Date.now()>until){cache=load();until=Date.now()+60000}
   const data=await cache;res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data))
  }catch{cache=null;res.writeHead(503);res.end('Analytics unavailable')}
 }).listen(port,'127.0.0.1',()=>console.log('http://'+host));
}
