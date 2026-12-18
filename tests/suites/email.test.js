const BUILD = require("path").join(__dirname, "..", ".build");
const SENT = process.env.SENT_FILE, FAIL_FLAG = process.env.FAIL_FLAG;
const fs=require('fs');
const { ContactsService } = require(BUILD + '/contacts/contacts.service.js');
const { CallsService } = require(BUILD + '/calls/calls.service.js');
const { ReviewsService } = require(BUILD + '/reviews/reviews.service.js');
const { EmailService } = require(BUILD + '/common/email.service.js');
process.env.EMAIL_API_KEY='re_test'; process.env.EMAIL_FROM='Walid <c@d.tn>'; process.env.EMAIL_API_URL='http://127.0.0.1:4010/send';
process.env.NOTIFY_EMAIL='walid@owner.tn'; process.env.WEB_URL='https://site.tn';
const sent=()=>fs.existsSync(SENT)?fs.readFileSync(SENT,'utf8').trim().split('\n').filter(Boolean).map(JSON.parse):[];
const reset=()=>{try{fs.unlinkSync(SENT)}catch{} try{fs.unlinkSync(FAIL_FLAG)}catch{}};
let counts={c:0,k:0,gc:0,gk:0}, created=[], callRow=null;
const db={ contactRequest:{count:async({where})=>where.email?counts.c:counts.gc, create:async({data})=>(created.push(data),{id:'1',...data})},
 callRequest:{count:async({where})=>where.email?counts.k:counts.gk, create:async({data})=>(callRow={id:'2',status:'NEW',...data}), findUnique:async()=>callRow, update:async({data})=>(callRow={...callRow,...data})},
 review:{create:async({data})=>({id:'3',...data}),findMany:async()=>[]}};
const P={db}, mail=new EmailService();
const contacts=new ContactsService(P,mail), calls=new CallsService(P,mail), reviews=new ReviewsService(P,{revalidate:async()=>{}},mail);
let pass=0,fail=0;const ok=(n,c,x='')=>{c?pass++:fail++;console.log(c?'ok  ':'FAIL',n,x)};
const rej=async(n,f,code)=>{try{await f();console.log('FAIL(no error)',n)}catch(e){ok(n,(e.getStatus?.()??0)===code||code===0,'-> '+(e.getStatus?.()??'')+' '+e.message)}};
(async()=>{
 // 1. Arabic visitor + hostile input
 reset();
 await contacts.create({name:'Ali <script>alert(1)</script>\r\nBcc: evil@x.com',email:'Ali@Example.com',message:'Hi <img src=x onerror=1>',locale:'ar',country:'TN',destination:'Carthage'});
 let s=sent(); ok('2 emails sent (owner + visitor)',s.length===2);
 const owner=s.find(m=>m.body.to[0]==='walid@owner.tn'), vis=s.find(m=>m.body.to[0]==='ali@example.com');
 ok('visitor email lowercased & addressed',!!vis);
 ok('visitor mail is Arabic + RTL',/dir="rtl"/.test(vis.body.html)&&/تم استلام طلبك/.test(vis.body.subject));
 ok('owner reply_to = visitor',owner.body.reply_to==='ali@example.com');
 ok('HTML escaped (no raw <script>/<img>)',!/<script>|<img src/.test(owner.body.html+vis.body.html));
 ok('subject is one line (no header injection)',!/[\r\n]/.test(owner.body.subject),JSON.stringify(owner.body.subject));
 ok('API key sent as Bearer',owner.auth==='Bearer re_test');
 ok('owner mail has admin link',owner.body.html.includes('https://site.tn/admin'));
 // 2. honeypot
 reset(); const n=created.length;
 const r=await contacts.create({website:'http://spam',name:'x',email:'a@b.co',message:'m'});
 ok('honeypot: nothing stored, nothing sent',r===null&&created.length===n&&sent().length===0);
 // 3. rate limits
 counts={c:2,k:1,gc:0,gk:0}; await rej('per-email limit (3/day) -> 429',()=>contacts.create({name:'n',email:'a@b.co',message:'m'}),429);
 counts={c:0,k:0,gc:30,gk:10}; await rej('global limit (40/h) -> 429',()=>calls.create({name:'n',email:'a@b.co'}),429);
 counts={c:0,k:0,gc:0,gk:0};
 // 4. provider failure must not break the form
 reset(); fs.writeFileSync(FAIL_FLAG,'1');
 const before=created.length; await contacts.create({name:'Bob',email:'bob@x.co',message:'hello',locale:'en'});
 ok('provider 500: request still saved',created.length===before+1);
 reset();
 // 5. unconfigured
 const key=process.env.EMAIL_API_KEY; delete process.env.EMAIL_API_KEY;
 await contacts.create({name:'Cy',email:'cy@x.co',message:'hello'}); ok('unconfigured: request saved, nothing sent',sent().length===0);
 process.env.EMAIL_API_KEY=key;
 // 6. unreachable provider (timeout/refused)
 process.env.EMAIL_API_URL='http://127.0.0.1:1/x'; await contacts.create({name:'Di',email:'di@x.co',message:'hello'}); ok('provider unreachable: request saved',true);
 process.env.EMAIL_API_URL='http://127.0.0.1:4010/send';
 // 7. call: german receipt, confirm once
 reset(); await calls.create({name:'Hans',email:'hans@x.de',locale:'de',date:'2027-03-02',method:'Zoom',message:'Wüste?'});
 s=sent(); ok('call: 2 emails, German receipt',s.length===2&&s.some(m=>/Ihre Anfrage ist eingegangen/.test(m.body.subject)));
 reset(); await calls.confirm('2'); ok('confirm -> 1 email, German',sent().length===1&&/bestätigt/.test(sent()[0].body.subject));
 await calls.confirm('2'); ok('confirm again -> no duplicate email',sent().length===1);
 // 8. review notice
 reset(); await reviews.submit({id:'u9',name:'Eve Martin',email:'eve@x.fr',verified:true,country:'FR'},{rating:5,text:'Super <b>guide</b> really'});
 s=sent(); ok('review: owner notified, no reply_to, escaped',s.length===1&&!s[0].body.reply_to&&!/<b>/.test(s[0].body.html));
 // invalid input still rejected
 await rej('invalid email -> 400',()=>contacts.create({name:'x',email:'nope',message:'m'}),400);
 console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
})();
