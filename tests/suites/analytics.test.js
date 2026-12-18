const BUILD = require("path").join(__dirname, "..", ".build");
const SENT = process.env.SENT_FILE, FAIL_FLAG = process.env.FAIL_FLAG;
require("reflect-metadata");
const {AnalyticsService}=require(BUILD + "/analytics/analytics.service.js");
const {MaintenanceService}=require(BUILD + "/maintenance/maintenance.service.js");
const {secretOk}=require(BUILD + "/common/secret.js");
const {normalize}=require(BUILD + "/common/validate.js");
let pass=0,fail=0;const ok=(n,c,x="")=>{c?pass++:fail++;console.log(c?"ok  ":"FAIL",n,x)};
let events=[];
const match=(e,w)=>Object.entries(w).every(([k,v])=>v&&typeof v==="object"&&!(v instanceof Date)?(("gte" in v)?e[k]>=v.gte:("lt" in v)?e[k]<v.lt:true):e[k]===v);
const db={visitEvent:{count:async({where})=>events.filter(e=>match(e,where)).length,create:async({data})=>events.push({createdAt:new Date(),...data}),
  findMany:async({where})=>events.filter(e=>match(e,where)),deleteMany:async({where})=>{const n=events.length;events=events.filter(e=>!match(e,where));return{count:n-events.length}}},
 contactRequest:{count:async()=>4,deleteMany:async()=>({count:0})},callRequest:{count:async()=>2,deleteMany:async()=>({count:0})},user:{count:async()=>3,deleteMany:async()=>({count:1})},review:{count:async()=>1},
 auditLog:{deleteMany:async()=>({count:5})},emailToken:{deleteMany:async()=>({count:7})}};
const svc=new AnalyticsService({db}),V="3f2b8c1e-5d4a-4e7b-9a10-123456789abc",V2="aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee";
const rec=b=>svc.record({vid:V,path:"/fr/destinations/carthage",country:"FR",device:"mobile",browser:"chrome",source:"google.com",...b});
(async()=>{
 ok("valid pageview stored",await rec({})===true&&events.length===1);
 ok("locale derived from path, source lowercased",events[0].locale==="fr");
 ok("query string REJECTED (tokens must never be stored)",await rec({path:"/fr/verify-email?token=SECRET"})===false);
 ok("?utm in path rejected",await rec({path:"/fr?utm_source=x"})===false);
 ok("hash fragment rejected",await rec({path:"/fr/tours#contact"})===false);
 ok("private page /account not measured",await rec({path:"/fr/account"})===false);
 ok("private page /verify-email not measured",await rec({path:"/en/verify-email"})===false);
 ok("private page /reset-password not measured",await rec({path:"/ar/reset-password"})===false);
 ok("admin path rejected",await rec({path:"/admin"})===false&&await rec({path:"/fr/../admin"})===false);
 ok("unknown language rejected",await rec({path:"/xx/tours"})===false);
 ok("bad visitor id rejected",await rec({vid:"not-a-uuid"})===false&&await rec({vid:"x'; DROP TABLE"})===false);
 ok("no extra personal fields persisted (only whitelisted columns)",!("ip" in events[0])&&Object.keys(events[0]).sort().join()==="browser,country,createdAt,device,locale,path,source,visitorId");
 await rec({vid:V2,country:"fr"});ok("lower-case country code dropped to null",events.at(-1).country===null);
 await rec({vid:V2,source:"<script>x</script>",device:"fridge",browser:"netscape"});
 ok("garbage source/device/browser sanitized",events.at(-1).source==="direct"&&events.at(-1).device===null&&events.at(-1).browser==="other");
 // flood
 const F="ffffffff-ffff-4fff-8fff-ffffffffffff";for(let i=0;i<300;i++)events.push({visitorId:F,createdAt:new Date()});
 ok("flood guard: >300 events/hour from one visitor dropped",await rec({vid:F})===false);

 // summary
 events=[];const d=(n)=>new Date(Date.now()-n*864e5);
 const add=(vid,path,country,device,source,age)=>events.push({visitorId:vid,path,country,device,source,locale:path.slice(1,3),createdAt:d(age)});
 add("a","/fr","FR","mobile","google.com",1);add("a","/fr/tours/x","FR","mobile","google.com",1);add("b","/de","DE","desktop","direct",2);add("c","/de","DE","desktop","instagram",2);add("old","/fr","FR","mobile","direct",60);
 const s=await svc.summary(30);
 ok("summary: counts only the window (old event excluded)",s.pageViews===4&&s.uniqueVisitors===3,`views=${s.pageViews} uniq=${s.uniqueVisitors}`);
 ok("summary: top country / page / source",s.countries.find(x=>x.name==="DE").count===2&&s.countries.find(x=>x.name==="FR").count===2&&s.countries.length===2&&s.pages[0].name==="/de"&&s.pages[0].count===2&&s.sources.find(x=>x.name==="instagram"));
 ok("summary: daily series per UTC day",s.daily.length===2&&s.daily.every(x=>x.views>=1));
 ok("summary: conversions included",s.conversions.contacts===4&&s.conversions.calls===2&&s.conversions.signups===3);

 // secrets
 ok("secretOk: correct",secretOk("abc123","abc123"));
 ok("secretOk: wrong / empty / missing env / non-string all refused",!secretOk("abc124","abc123")&&!secretOk("","abc123")&&!secretOk("x",undefined)&&!secretOk(undefined,"abc123")&&!secretOk("","")&&!secretOk(["abc123"],"abc123"));

 // maintenance
 events=[];add("o","/fr","FR","mobile","direct",400);add("n","/fr","FR","mobile","direct",10);
 const m=new MaintenanceService({db});delete process.env.RETENTION_PURGE_REQUESTS;
 const r=await m.purge();
 ok("purge: analytics older than 13 months deleted, recent kept",r.analytics===1&&events.length===1);
 ok("purge: other tables handled, requests NOT touched by default",r.auditLogs===5&&r.emailTokens===7&&r.unverifiedAccounts===1&&!("contactRequests" in r));
 process.env.RETENTION_PURGE_REQUESTS="true";const r2=await m.purge();ok("purge: request records only when explicitly enabled","contactRequests" in r2&&"callRequests" in r2);

 // legal body can be long
 const long="x".repeat(12000);const n=normalize({title:{fr:"T"},body:{fr:long}},{creating:false});
 ok("legal: 12,000-char body accepted (not cut at 5,000)",n.body.fr.length===12000);
 console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
})();
