const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{let b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage(),events=[];
await p.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
await p.route('**/*',async r=>{
const url=new URL(r.request().url());
if(url.pathname==='/api/visit'){events.push(JSON.parse(r.request().postData()));return r.fulfill({status:204})}
if(url.hostname!=='www.stan.com')return r.abort();
const file='v6'+(url.pathname==='/'?'/index.html':url.pathname);
return fs.existsSync(file)?r.fulfill({path:file}):r.abort();
});
await p.goto('https://www.stan.com/');
await p.waitForTimeout(1200);
await p.evaluate(()=>document.addEventListener('click',e=>e.preventDefault(),true));
await p.locator('a[href*="utm_content=hero"]').first().click({timeout:4000});
await p.goto('https://www.stan.com/mission.html');
await p.waitForTimeout(300);
console.log(events.map(e=>[e.action,e.page,e.seconds]));
assert.equal(events.filter(e=>e.action==='view').length,2);
assert.equal(events.filter(e=>e.action==='cta_hero').length,1);
assert.equal(new Set(events.map(e=>e.session)).size,1);
assert.equal(new Set(events.map(e=>e.browser)).size,1);
}finally{await b.close()}})()
