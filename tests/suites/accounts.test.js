const BUILD = require("path").join(__dirname, "..", ".build");
const SENT = process.env.SENT_FILE, FAIL_FLAG = process.env.FAIL_FLAG;
require("reflect-metadata");
const fs=require("fs"),crypto=require("crypto"),bcrypt=require("bcryptjs");
const {JwtService}=require("@nestjs/jwt"),{Reflector}=require("@nestjs/core");
const {AccountService}=require(BUILD + "/account/account.service.js");
const {VisitorGuard}=require(BUILD + "/account/visitor.guard.js");
const {AdminGuard}=require(BUILD + "/auth/admin.guard.js");
const {ReviewsService}=require(BUILD + "/reviews/reviews.service.js");
const {EmailService}=require(BUILD + "/common/email.service.js");
Object.assign(process.env,{JWT_SECRET:"s",EMAIL_API_KEY:"k",EMAIL_FROM:"W <w@x.tn>",EMAIL_API_URL:"http://127.0.0.1:4010/send",NOTIFY_EMAIL:"walid@owner.tn",WEB_URL:"https://site.tn"});
const sent=()=>fs.existsSync(SENT)?fs.readFileSync(SENT,"utf8").trim().split("\n").filter(Boolean).map(JSON.parse).map(x=>x.body):[];
const clear=()=>{try{fs.unlinkSync(SENT)}catch{}};
let pass=0,fail=0;const ok=(n,c,x="")=>{c?pass++:fail++;console.log(c?"ok  ":"FAIL",n,x)};
const err=async f=>{try{await f();return null}catch(e){return{status:e.getStatus?.(),msg:e.message}}};
const tokenFrom=m=>/token=([A-Za-z0-9_-]+)/.exec(m.text)[1];
const sha=s=>crypto.createHash("sha256").update(s).digest("hex");

// ---- in-memory database
let users=[],tokens=[],reviews=[],contacts=[],calls=[],id=0;const nid=()=>"id"+(++id);
const match=(o,w)=>Object.entries(w).every(([k,v])=>v&&typeof v==="object"&&!(v instanceof Date)?("gte" in v?o[k]>=v.gte:true):o[k]===v);
const apply=(o,d)=>{for(const[k,v]of Object.entries(d))o[k]=(v&&typeof v==="object"&&"increment" in v)?o[k]+v.increment:v;return o};
const db={
 user:{findUnique:async({where})=>users.find(u=>(where.id&&u.id===where.id)||(where.email&&u.email===where.email))??null,
  create:async({data})=>{const u={id:nid(),tokenVersion:0,failedLogins:0,lockedUntil:null,verified:false,createdAt:new Date(),phone:null,...data};users.push(u);return u},
  update:async({where,data})=>apply(users.find(u=>u.id===where.id),data),
  count:async({where})=>users.filter(u=>match(u,where)).length,
  delete:async({where})=>{users=users.filter(u=>u.id!==where.id);tokens=tokens.filter(t=>t.userId!==where.id)}},
 emailToken:{count:async({where})=>tokens.filter(t=>match(t,where)).length,
  create:async({data})=>{const t={id:nid(),usedAt:null,createdAt:new Date(),...data};tokens.push(t);return t},
  findUnique:async({where,include})=>{const t=tokens.find(x=>x.tokenHash===where.tokenHash);return t?{...t,...(include?{user:users.find(u=>u.id===t.userId)}:{})}:null},
  update:async({where,data})=>apply(tokens.find(t=>t.id===where.id),data),
  updateMany:async({where,data})=>{tokens.filter(t=>t.userId===where.userId&&t.kind===where.kind&&t.usedAt===null).forEach(t=>apply(t,data))}},
 review:{findMany:async({where})=>reviews.filter(r=>r.userId===where.userId),create:async({data})=>{const r={id:nid(),...data};reviews.push(r);return r},deleteMany:async({where})=>{reviews=reviews.filter(r=>r.userId!==where.userId)}},
 contactRequest:{count:async({where})=>contacts.filter(c=>match(c,where)).length,findMany:async({where})=>contacts.filter(c=>c.email===where.email)},
 callRequest:{count:async({where})=>calls.filter(c=>match(c,where)).length,findMany:async({where})=>calls.filter(c=>c.email===where.email)},
};
const prisma={db},mail=new EmailService(),jwt=new JwtService({secret:"s"});
const reval={revalidate:async()=>{}};
const acc=new AccountService(prisma,jwt,mail,reval),reviewsSvc=new ReviewsService(prisma,reval,mail);
const G="Invalid credentials or account temporarily locked";
const reg=(o={})=>acc.register({name:"Claire Dubois",email:"Claire@Mail.fr",password:"a-good-password-1",locale:"fr",country:"France",...o});

(async()=>{
 // ---------- registration
 let e=await err(()=>reg({password:"short"}));ok("short password -> 400",e?.status===400);
 e=await err(()=>reg({email:"nope"}));ok("bad email -> 400",e?.status===400);
 e=await err(()=>reg({name:"x"}));ok("1-letter name -> 400",e?.status===400);
 clear();await reg({locale:"ar"});
 let m=sent();ok("verification email sent, in Arabic + RTL, links to /ar/verify-email",m.length===1&&/dir="rtl"/.test(m[0].html)&&m[0].text.includes("https://site.tn/ar/verify-email?token="));
 const vtok=tokenFrom(m[0]);const stored=tokens[0];
 ok("only the HASH is stored, never the token",stored.tokenHash===sha(vtok)&&!JSON.stringify(tokens).includes(vtok));
 ok("user stored lower-cased, unverified, VISITOR, password hashed",users[0].email==="claire@mail.fr"&&!users[0].verified&&users[0].role==="VISITOR"&&users[0].password.startsWith("$2"));
 clear();const before=users.length;const r2=await reg();
 ok("re-register unverified: same response, resend allowed",r2.ok===true&&users.length===before&&sent().length===1);
 await reg();await reg();clear();await reg();ok("resend capped at 3/hour (4th sends nothing)",sent().length===0);
 clear();const hp=await reg({website:"spam",email:"bot@x.com"});ok("honeypot: nothing created or sent",hp.ok&&!users.find(u=>u.email==="bot@x.com")&&sent().length===0);

 // ---------- verification
 e=await err(()=>acc.verifyEmail("garbage-token-garbage-token"));ok("bad token -> 400",e?.status===400);
 await acc.verifyEmail(vtok);ok("valid token verifies the user",users[0].verified===true);
 ok("repeat click is idempotent (scanner/double-click safe)",(await acc.verifyEmail(vtok)).ok===true);
 clear();const rr=await reg();ok("re-register VERIFIED address: identical response, no email (no enumeration)",rr.ok&&sent().length===0);
 tokens.push({id:nid(),userId:users[0].id,kind:"VERIFY",tokenHash:sha("expired-token-expired-token"),expiresAt:new Date(Date.now()-1000),usedAt:null,createdAt:new Date(0)});
 users.push({id:"other",email:"o@x.fr",role:"VISITOR",verified:false,name:"O",password:"x",tokenVersion:0,failedLogins:0,createdAt:new Date(0)});
 tokens.at(-1).userId="other";e=await err(()=>acc.verifyEmail("expired-token-expired-token"));ok("expired token -> 400",e?.status===400);

 // ---------- login
 e=await err(()=>acc.login("nobody@x.fr","whatever-whatever"));ok("unknown user -> generic 401",e?.status===401&&e.msg===G);
 users.push({id:"adm",email:"adm@x.tn",role:"SUPER_ADMIN",verified:true,name:"A",password:await bcrypt.hash("admin-password-123",12),tokenVersion:0,failedLogins:0,createdAt:new Date(0)});
 e=await err(()=>acc.login("adm@x.tn","admin-password-123"));ok("staff cannot use visitor login (same generic error)",e?.status===401&&e.msg===G);
 for(let i=0;i<5;i++)await err(()=>acc.login("claire@mail.fr","wrong-password"));
 ok("5 failures lock the account",!!users[0].lockedUntil);
 e=await err(()=>acc.login("claire@mail.fr","a-good-password-1"));ok("correct password while locked -> generic 401",e?.status===401&&e.msg===G);
 users[0].lockedUntil=null;const u=await acc.login("Claire@Mail.fr","a-good-password-1");ok("login OK (case-insensitive email)",u.id===users[0].id);

 // ---------- guards & token separation
 const vguard=new VisitorGuard(jwt,prisma),aguard=new AdminGuard(jwt,prisma,new Reflector());
 const ctx=(req)=>({switchToHttp:()=>({getRequest:()=>req}),getHandler:()=>function(){},getClass:()=>class{}});
 const visitorCookie=acc.sessionToken(u);
 const rq=(cookie,method="GET",csrf=true)=>({method,headers:{cookie,...(csrf?{"x-gt-csrf":"1"}:{})}});
 e=await err(()=>vguard.canActivate(ctx(rq(undefined))));ok("visitor guard: no cookie -> 401",e?.status===401);
 ok("visitor guard: valid session",(await vguard.canActivate(ctx(rq(`gt_visitor=${visitorCookie}`))))===true);
 e=await err(()=>vguard.canActivate(ctx(rq(`gt_visitor=${visitorCookie}`,"POST",false))));ok("visitor guard: POST without CSRF header -> 403",e?.status===403);
 const adminTok=jwt.sign({sub:"adm",v:0,typ:"admin"});
 e=await err(()=>vguard.canActivate(ctx(rq(`gt_visitor=${adminTok}`))));ok("admin token is NOT accepted as a visitor session",e?.status===401);
 e=await err(()=>aguard.canActivate(ctx(rq(`gt_admin=${visitorCookie}`))));ok("visitor token is NOT accepted as an admin session",e?.status===401);

 // ---------- forgot / reset
 clear();const f1=await acc.forgotPassword("ghost@nowhere.fr");ok("forgot: unknown address -> same answer, no email",f1.ok&&sent().length===0);
 await acc.forgotPassword("claire@mail.fr");m=sent();ok("forgot: known address gets a reset link in HER language (account locale = ar)",m.length===1&&(console.log("   link:",m[0].text.match(/https:[^ \n]+/)[0].replace(/token=.*/,"token=…")),m[0].text.includes("/ar/reset-password?token=")));
 const rtok=tokenFrom(m[0]);
 e=await err(()=>acc.resetPassword(rtok,"short"));ok("reset: weak password -> 400",e?.status===400);
 e=await err(()=>acc.resetPassword(vtok,"another-good-password"));ok("reset: a VERIFY token can't reset passwords",e?.status===400);
 const oldCookie=`gt_visitor=${acc.sessionToken(users[0])}`;
 await acc.resetPassword(rtok,"brand-new-password-9");
 e=await err(()=>acc.login("claire@mail.fr","a-good-password-1"));ok("reset: old password stops working",e?.status===401);
 ok("reset: new password works",(await acc.login("claire@mail.fr","brand-new-password-9")).id===users[0].id);
 e=await err(()=>vguard.canActivate(ctx(rq(oldCookie))));ok("reset: existing sessions are revoked",e?.status===401);
 e=await err(()=>acc.resetPassword(rtok,"yet-another-password-1"));ok("reset: link is single-use",e?.status===400);

 // ---------- reviews
 const me=()=>users[0];
 users[0].verified=false;e=await err(()=>reviewsSvc.submit(me(),{rating:5,text:"Wonderful guide, truly."}));ok("review: unverified email -> 403",e?.status===403);
 users[0].verified=true;
 e=await err(()=>reviewsSvc.submit(me(),{rating:9,text:"Wonderful guide, truly."}));ok("review: rating 9 -> 400",e?.status===400);
 e=await err(()=>reviewsSvc.submit(me(),{rating:5,text:"ok"}));ok("review: too short -> 400",e?.status===400);
 clear();const rv=await reviewsSvc.submit(me(),{rating:5,text:"Wonderful guide, truly <b>great</b>.",name:"HACKER",status:"APPROVED",verified:true});
 ok("review: stored PENDING, tied to account, display name 'Claire D.', client-supplied name/status/verified ignored",rv.status==="PENDING"&&rv.userId===me().id&&rv.name==="Claire D."&&rv.verified===false);
 ok("review: Walid is notified",sent().some(x=>x.to[0]==="walid@owner.tn"));
 e=await err(()=>reviewsSvc.submit(me(),{rating:4,text:"Another one while pending."}));ok("review: second while one is pending -> 400",e?.status===400);
 reviews[0].status="APPROVED";calls.push({email:"claire@mail.fr",status:"COMPLETED"});
 const rv2=await reviewsSvc.submit(me(),{rating:5,text:"Went again — even better!"});ok("review: auto 'Verified customer' when a completed request exists for this email",rv2.verified===true);
 calls.length=0;reviews.forEach(r=>r.status="APPROVED");
 for(let i=0;i<4;i++)reviews.push({id:nid(),userId:me().id,status:"APPROVED"});
 e=await err(()=>reviewsSvc.submit(me(),{rating:5,text:"A sixth review attempt."}));ok("review: max 5 per account",e?.status===400);

 // ---------- export & delete
 contacts.push({email:"claire@mail.fr",message:"hi"});
 const ex=await acc.exportData(me());ok("export: account + reviews + requests, no password hash",ex.account.email==="claire@mail.fr"&&ex.reviews.length>0&&ex.contactRequests.length===1&&!JSON.stringify(ex).includes("$2"));
 e=await err(()=>acc.deleteMe(me(),"wrong"));ok("delete: wrong password -> 401",e?.status===401);
 const uid=me().id;await acc.deleteMe(me(),"brand-new-password-9");
 ok("delete: account, tokens and reviews gone; contact requests kept for retention",!users.find(x=>x.id===uid)&&!reviews.some(r=>r.userId===uid)&&!tokens.some(t=>t.userId===uid)&&contacts.length===1);
 console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
})();
