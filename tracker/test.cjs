const assert=require('node:assert/strict'),sum=require('./report.cjs');
const now=Date.now()-10000;
function row(t,s,p,a,n,sec,d){return ['v1','test',now+t*1000,'browser',s,p,'home','mobile','social',a,n,sec,d].join('/')}
const keys=[row(0,'s','a','view',1,0,15),row(3,'s','a','cta_hero',2,3,44),row(3,'s','a','cta_hero',2,3,44),row(4,'s','b','view',1,0,22),row(8,'s','b','hide',2,4,89),row(9,'other','c','view',1,0,5)];
const r=sum(keys,7);
assert.deepEqual([r.visitors,r.views,r.sessions,r.count,r.clickSessions,r.elapsed,r.visible,r.engaged,r.depths[75],r.signups],[1,3,2,1,1,4,3.5,1,1,null]);
assert.equal(sum([],1,{[r.today]:2}).signups,2);
console.log('Session aggregation passed');
