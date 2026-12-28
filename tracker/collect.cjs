const {put}=require('@vercel/blob');
const allowed=new Set(('view time resume hide store_demo_interaction stanley_demo_interaction stanley_link store_link mission_link contact login cta_header cta_mobile_menu cta_hero cta_stanley_demo cta_store_demo cta_closing cta_footer cta_mission_header cta_mission_menu cta_other').split(' '));
module.exports=async function(req,res){
  const finish=status=>{res.statusCode=status;res.end()};
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST')return finish(405);
  if(!['https://www.stan.com','https://stan.com'].includes(req.headers.origin) ||
     req.headers['sec-fetch-site']!=='same-origin' || req.headers['sec-gpc']==='1' || req.headers.dnt==='1' ||
     /bot|crawler|spider|preview|headless/i.test(req.headers['user-agent']||''))return finish(403);
  let raw='';
  for await(const chunk of req){raw+=chunk;if(raw.length>800)return finish(413)}
  let e;
  try{e=JSON.parse(raw)}catch{return finish(400)}
  if(!e || ![e.browser,e.session,e.view].every(x=>typeof x==='string'&&/^[a-f0-9]{32}$/.test(x)) ||
    !allowed.has(e.action)||!['home','mission'].includes(e.page)||!['desktop','mobile'].includes(e.device)||
    !['direct','internal','search','social','referral'].includes(e.source)||
    ![e.seq,e.seconds,e.depth].every(n=>Number.isInteger(n)&&n>=0)||e.seq>100000||e.seconds>604800||e.depth>100)return finish(400);
  // Private object keys contain only validated, bounded fields. A list request reads a whole batch.
  const now=new Date();
  const key=['v1',now.toISOString().slice(0,10),now.getTime(),e.browser,e.session,e.view,e.page,e.device,e.source,e.action,e.seq,e.seconds,e.depth].join('/');
  try{await put(key,'1',{access:'private',addRandomSuffix:false});finish(204)}
  catch{finish(503)}
};
