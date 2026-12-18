const BUILD = require("path").join(__dirname, "..", ".build");
const SENT = process.env.SENT_FILE, FAIL_FLAG = process.env.FAIL_FLAG;
require("reflect-metadata");
const bcrypt=require("bcryptjs"); const {JwtService}=require("@nestjs/jwt"); const {Reflector}=require("@nestjs/core"); const {of,lastValueFrom}=require("rxjs");
const T=require(BUILD + "/common/totp.js");
const {AuthService}=require(BUILD + "/auth/auth.service.js");
const {AdminGuard}=require(BUILD + "/auth/admin.guard.js");
const {AuditInterceptor}=require(BUILD + "/audit/audit.interceptor.js");
process.env.JWT_SECRET="test-secret";
let pass=0,fail=0; const ok=(n,c,x='')=>{c?pass++:fail++;console.log(c?'ok  ':'FAIL',n,x)};
const throwsMsg=async(f)=>{try{await f();return null}catch(e){return {status:e.getStatus?.(),msg:e.message}}};

(async()=>{
// ---------- TOTP primitives
const rfcSecret=Buffer.from("12345678901234567890");
ok("RFC 6238 vector (t=59 -> 287082)",T.hotp(rfcSecret,1)==="287082");
const b32=T.base32Encode(rfcSecret); ok("base32 round-trip",T.base32Decode(b32).equals(rfcSecret));
ok("verify accepts valid code, returns step",T.verifyTotp(b32,"287082",null,59000)===1);
ok("replay of same step refused",T.verifyTotp(b32,"287082",1,59000)===null);
ok("±1 step window accepted (clock drift)",T.verifyTotp(b32,"287082",null,59000+30000)===1);
ok("2 steps away refused",T.verifyTotp(b32,"287082",null,59000+75000)===null);
ok("non-numeric / short code refused",T.verifyTotp(b32,"abc123",null,59000)===null&&T.verifyTotp(b32,"2870",null,59000)===null);
const enc=T.encrypt("JBSWY3DPEHPK3PXP"); ok("secret encrypted at rest & decrypts",enc!=="JBSWY3DPEHPK3PXP"&&T.decrypt(enc)==="JBSWY3DPEHPK3PXP");
const tam=Buffer.from(enc,"base64"); tam[tam.length-1]^=1; ok("tampered ciphertext rejected",(()=>{try{T.decrypt(tam.toString("base64"));return false}catch{return true}})());

// ---------- fake database
const hash=await bcrypt.hash("correct-horse-battery",12);
const users=[{id:"u1",email:"walid@x.tn",name:"W",role:"SUPER_ADMIN",password:hash,tokenVersion:0,failedLogins:0,lockedUntil:null,totpSecret:null,totpEnabled:false,totpLastStep:null},
             {id:"u2",email:"ed@x.tn",name:"E",role:"EDITOR",password:hash,tokenVersion:0,failedLogins:0,lockedUntil:null,totpEnabled:false},
             {id:"u3",email:"visitor@x.tn",name:"V",role:"VISITOR",password:hash,tokenVersion:0,failedLogins:0,lockedUntil:null,totpEnabled:false}];
const logs=[];
const db={user:{
  findUnique:async({where})=>users.find(u=>(where.id&&u.id===where.id)||(where.email&&u.email===where.email))??null,
  update:async({where,data})=>{const u=users.find(x=>x.id===where.id);for(const[k,v]of Object.entries(data)){u[k]=(v&&typeof v==="object"&&"increment" in v)?u[k]+v.increment:v}return u}}};
const prisma={db};
const audit={log:async e=>logs.push(e)};
const jwt=new JwtService({secret:"test-secret"});
const auth=new AuthService(prisma,jwt,audit);
const G="Invalid credentials or account temporarily locked";

// ---------- login: no enumeration, lockout
let r=await throwsMsg(()=>auth.adminLogin("nobody@x.tn","whatever-long","",""));
ok("unknown user -> 401 generic",r?.status===401&&r.msg===G);
r=await throwsMsg(()=>auth.adminLogin("walid@x.tn","wrong","",""));
ok("wrong password -> same 401 message",r?.status===401&&r.msg===G);
r=await throwsMsg(()=>auth.adminLogin("visitor@x.tn","correct-horse-battery","",""));
ok("visitor cannot use admin login (same message)",r?.status===401&&r.msg===G);
for(let i=0;i<3;i++) await throwsMsg(()=>auth.adminLogin("walid@x.tn","wrong","",""));
ok("4 failures so far, not yet locked",users[0].failedLogins===4&&!users[0].lockedUntil);
await throwsMsg(()=>auth.adminLogin("walid@x.tn","wrong","",""));
ok("5th failure locks the account",!!users[0].lockedUntil&&users[0].failedLogins===0);
r=await throwsMsg(()=>auth.adminLogin("walid@x.tn","correct-horse-battery","",""));
ok("CORRECT password while locked -> still generic 401",r?.status===401&&r.msg===G);
users[0].lockedUntil=new Date(Date.now()-1000);
let u=await auth.adminLogin("walid@x.tn","correct-horse-battery","","");
ok("lock expires; login works and counters reset",u.id==="u1"&&users[0].failedLogins===0&&users[0].lockedUntil===null);
ok("failed + successful logins audited",logs.some(l=>l.action==="LOGIN_FAILED"&&l.ok===false)&&logs.some(l=>l.action==="LOGIN"));

// ---------- 2FA lifecycle
const setup=await auth.totpSetup("u1");
ok("setup returns secret + otpauth URI",/^otpauth:\/\/totp\//.test(setup.uri)&&setup.secret.length>=32);
ok("stored secret is encrypted, 2FA not yet on",users[0].totpSecret!==setup.secret&&users[0].totpEnabled===false);
r=await throwsMsg(()=>auth.totpEnable("u1","000000","")); ok("enable with wrong code refused",r?.status===400);
const now=()=>T.hotp(T.base32Decode(setup.secret),Math.floor(Date.now()/30000));
await auth.totpEnable("u1",now(),""); ok("enable with valid code",users[0].totpEnabled===true);
r=await throwsMsg(()=>auth.adminLogin("walid@x.tn","correct-horse-battery","","")); ok("password alone no longer enough -> TOTP_REQUIRED",r?.msg==="TOTP_REQUIRED");
users[0].totpLastStep=Math.floor(Date.now()/30000)-5; // pretend the enable code was used long ago
u=await auth.adminLogin("walid@x.tn","correct-horse-battery",now(),""); ok("password + current code -> logged in",u.id==="u1");
r=await throwsMsg(()=>auth.adminLogin("walid@x.tn","correct-horse-battery",now(),"")); ok("same code again (replay) refused",r?.status===401&&r.msg===G);
r=await throwsMsg(()=>auth.adminLogin("walid@x.tn","correct-horse-battery","123456","")); ok("wrong code refused + counts as failure",r?.status===401&&users[0].failedLogins>=1);
r=await throwsMsg(()=>auth.totpDisable("u1","wrong-password",now(),"")); ok("disable needs the password",r?.status===401);

// ---------- password change & revocation
users[0].failedLogins=0;
r=await throwsMsg(()=>auth.changePassword("u1","correct-horse-battery","short","")); ok("short new password refused",r?.status===400);
r=await throwsMsg(()=>auth.changePassword("u1","bad-current","a-much-longer-password-1","")); ok("wrong current password refused",r?.status===401);
r=await throwsMsg(()=>auth.changePassword("u1","correct-horse-battery","correct-horse-battery","")); ok("same password refused",r?.status===400);

// ---------- guard
const guard=new AdminGuard(jwt,prisma,new Reflector());
const ctxFor=(req,roles)=>{const handler=function(){};if(roles)Reflect.defineMetadata("roles",roles,handler);class C{};return{switchToHttp:()=>({getRequest:()=>req}),getHandler:()=>handler,getClass:()=>C}};
const reqWith=(user,method="GET",csrf=true,extra={})=>({method,headers:{cookie:`gt_admin=${auth.sessionToken(user)}`,...(csrf?{"x-gt-csrf":"1"}:{})},...extra});
const tryG=async(req,roles)=>throwsMsg(()=>guard.canActivate(ctxFor(req,roles)));
users[0].totpEnabled=false;
r=await tryG({method:"GET",headers:{}},["EDITOR"]); ok("guard: no cookie -> 401",r?.status===401);
r=await tryG({method:"GET",headers:{cookie:"gt_admin=garbage"}},["EDITOR"]); ok("guard: garbage token -> 401",r?.status===401);
r=await tryG({method:"GET",headers:{authorization:`Bearer ${auth.sessionToken(users[0])}`}},["EDITOR"]); ok("guard: Bearer header no longer accepted",r?.status===401);
r=await tryG(reqWith(users[0]),["EDITOR"]); ok("guard: valid session passes",r===null);
r=await tryG(reqWith(users[0],"POST",false),["EDITOR"]); ok("guard: POST without CSRF header -> 403",r?.status===403);
r=await tryG(reqWith(users[0],"POST",true),["EDITOR"]); ok("guard: POST with CSRF header passes",r===null);
r=await tryG(reqWith(users[1]),["EDITOR"]); ok("guard: EDITOR on EDITOR route passes",r===null);
r=await tryG(reqWith(users[1]),["MODERATOR"]); ok("guard: EDITOR on MODERATOR route -> 403",r?.status===403);
r=await tryG(reqWith(users[1]),undefined); ok("guard: undecorated route is SUPER_ADMIN-only (deny by default)",r?.status===403);
r=await tryG(reqWith(users[0]),undefined); ok("guard: SUPER_ADMIN always allowed",r===null);
const oldReq=reqWith(users[0]);
await auth.logoutEverywhere("u1","");
r=await tryG(oldReq,["EDITOR"]); ok("logout-everywhere: old cookie dies immediately",r?.status===401);
const stale=reqWith(users[1]); users[1].role="VISITOR"; r=await tryG(stale,["EDITOR"]); ok("demoted user loses access immediately",r?.status===401); users[1].role="EDITOR";
const pw=await auth.changePassword("u1","correct-horse-battery","a-much-longer-password-1","");
ok("password change bumps tokenVersion (other devices out)",pw.tokenVersion===users[0].tokenVersion&&users[0].tokenVersion>=2);
r=await tryG(reqWith(users[0]),["EDITOR"]); ok("fresh cookie after change works",r===null);

// ---------- audit interceptor
logs.length=0; const inter=new AuditInterceptor(audit);
const run=(req)=>lastValueFrom(inter.intercept({switchToHttp:()=>({getRequest:()=>req})},{handle:()=>of("result")}));
await run({method:"GET",user:{sub:"u1",email:"w"},path:"/api/v1/tours/all",headers:{}}); ok("GET not logged",logs.length===0);
await run({method:"PATCH",path:"/x",route:{path:"/api/v1/tours/:id"},params:{id:"t9"},user:{sub:"u1",email:"w@x.tn"},headers:{"x-forwarded-for":"1.2.3.4, 5.6.7.8"}});
ok("PATCH logged with actor, entity, id",logs.length===1&&logs[0].action==="PATCH tours/:id"&&logs[0].entity==="tours"&&logs[0].entityId==="t9"&&logs[0].userEmail==="w@x.tn");
ok("client IP taken from first x-forwarded-for hop",logs[0].ip==="1.2.3.4");
await run({method:"POST",path:"/api/v1/contact",route:{path:"/api/v1/contact"},headers:{}}); ok("public POST (no user) not logged",logs.length===1);

console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail?1:0);
})();
