const BUILD = require("path").join(__dirname, "..", ".build");
const SENT = process.env.SENT_FILE, FAIL_FLAG = process.env.FAIL_FLAG;
require("reflect-metadata");
const {DestinationsService}=require(BUILD + "/destinations/destinations.service.js");
const {ToursService}=require(BUILD + "/tours/tours.service.js");
const {cleanSlugs,identifiers}=require(BUILD + "/common/slugs.js");
let pass=0,fail=0;const ok=(n,c,x="")=>{c?pass++:fail++;console.log(c?"ok  ":"FAIL",n,x)};
const err=async f=>{try{await f();return null}catch(e){return{status:e.getStatus?.(),msg:e.message}}};

// ---- fake table that understands the filters the services use
const matches=(row,w)=>Object.entries(w).every(([k,v])=>{
  if(k==="OR")return v.some(c=>matches(row,c));
  if(k==="slugs"&&v?.path)return (row.slugs??{})[v.path[0]]===v.equals;
  if(v&&typeof v==="object"&&"not" in v)return row[k]!==v.not;
  return row[k]===v;});
const table=(init=[])=>{let rows=init,n=0;return{rows:()=>rows,
  findFirst:async({where,include})=>{const r=rows.find(x=>matches(x,where));return r?{...r,...(include?.tours?{tours:[]}:{})}:null},
  findUnique:async({where})=>rows.find(x=>x.id===where.id)??null,
  findMany:async()=>rows,
  create:async({data})=>{if(rows.some(r=>r.slug===data.slug)){const e=new Error("dup");e.code="P2002";throw e}const r={id:"id"+(++n),...data};rows.push(r);return r},
  update:async({where,data})=>Object.assign(rows.find(r=>r.id===where.id),data),
  delete:async({where})=>{const r=rows.find(x=>x.id===where.id);rows=rows.filter(x=>x!==r);return r}}};
const dTable=table(),tTable=table();
const tags=[];const reval={revalidate:async t=>tags.push(t)};
const dest=new DestinationsService({db:{destination:dTable}},reval),tour=new ToursService({db:{tour:tTable}},reval);
const L=t=>({fr:t,en:t,de:t,ar:t});

(async()=>{
 // ---------- address rules
 ok("accepts ASCII fr/en/de + Arabic",JSON.stringify(cleanSlugs({fr:"decouvrir-carthage",en:"discover-carthage",de:"karthago-entdecken",ar:"قرطاج-وسيدي-بوسعيد"}))!=="");
 ok("empty entries allowed (fall back to permanent slug)",cleanSlugs({fr:"",en:"x"}).fr===""&&cleanSlugs(null).fr===undefined);
 for(const [name,v] of [["uppercase",{fr:"Carthage"}],["space",{en:"a b"}],["slash (path traversal)",{de:"a/b"}],["dots",{fr:"a.b"}],["accent in fr (must transliterate)",{fr:"médina"}],["umlaut in de",{de:"über-mich"}],["double hyphen",{fr:"a--b"}],["leading hyphen",{fr:"-a"}],["Latin letters in Arabic field",{ar:"carthage"}],["Arabic letters in a Latin field",{fr:"قرطاج"}],["script tag",{en:"<script>"}],["encoded slash",{en:"a%2Fb"}],["too long",{fr:"a".repeat(81)}]])
   { const e=await err(async()=>cleanSlugs(v)); ok("rejects "+name,e?.status===400,e?"":"(accepted!)") }
 ok("rejects non-object",(await err(async()=>cleanSlugs("x")))?.status===400&&(await err(async()=>cleanSlugs(["a"])))?.status===400);
 ok("Arabic normalised to NFC",cleanSlugs({ar:"قرطاج"}).ar==="قرطاج".normalize("NFC"));
 ok("identifiers() = unique set incl. canonical",identifiers("a",{fr:"a",en:"b",de:"",ar:"ج"}).join()==="a,b,ج");

 // ---------- create + lookup in every language
 const carthage=await dest.create({status:"PUBLISHED",slug:"carthage",slugs:{fr:"carthage",en:"carthage",de:"karthago",ar:"قرطاج"},name:L("Carthage"),summary:L("s"),region:"Tunis",image:"https://x.com/a.jpg",fromPrice:50});
 for(const [label,slug] of [["permanent slug","carthage"],["German address","karthago"],["Arabic address","قرطاج"]]){
   const r=await dest.findBySlug(slug).catch(()=>null);ok("lookup by "+label,r?.id===carthage.id)}
 ok("lookup of unknown address -> nothing",(await dest.findBySlug("nope"))===null);
 ok("lookup includes the tours relation",Array.isArray((await dest.findBySlug("carthage")).tours));
 carthage.status="DRAFT";ok("unpublished destination is not served",(await dest.findBySlug("karthago"))===null);carthage.status="PUBLISHED";

 // ---------- uniqueness across rows and languages
 let e=await err(()=>dest.create({slug:"karthago",name:L("X"),summary:L("s"),region:"r",image:"https://x.com/a.jpg",fromPrice:1}));
 ok("new item cannot take another item's German address as its permanent slug",e?.status===409,e?.msg);
 e=await err(()=>dest.create({slug:"kairouan",slugs:{fr:"carthage"},name:L("K"),summary:L("s"),region:"r",image:"https://x.com/a.jpg",fromPrice:1}));
 ok("new item cannot reuse another item's French address",e?.status===409);
 e=await err(()=>dest.create({slug:"kairouan",slugs:{ar:"قرطاج"},name:L("K"),summary:L("s"),region:"r",image:"https://x.com/a.jpg",fromPrice:1}));
 ok("new item cannot reuse another item's ARABIC address",e?.status===409);
 e=await err(()=>dest.create({slug:"carthage",name:L("D"),summary:L("s"),region:"r",image:"https://x.com/a.jpg",fromPrice:1}));
 ok("duplicate permanent slug -> 409 (DB constraint mapped, not a 500)",e?.status===409);
 const kai=await dest.create({slug:"kairouan",slugs:{de:"kairouan"},name:L("K"),summary:L("s"),region:"r",image:"https://x.com/a.jpg",fromPrice:1});
 e=await err(()=>dest.update(kai.id,{slugs:{fr:"carthage"}}));ok("update cannot steal an address",e?.status===409);
 e=await err(()=>dest.update(carthage.id,{slugs:{fr:"carthage",en:"carthage",de:"karthago",ar:"قرطاج"}}));ok("an item may keep / re-save its own addresses",e===null);
 ok("same string in several languages of ONE item is fine",(await err(()=>dest.update(carthage.id,{slugs:{fr:"carthage",en:"carthage",de:"carthage",ar:""}})))===null);
 e=await err(()=>dest.update(kai.id,{slugs:{fr:"Bad Slug"}}));ok("update validates address format",e?.status===400);
 e=await err(()=>dest.update(kai.id,{status:"DRAFT"}));ok("partial update without slugs skips the check",e===null);

 // ---------- tours: relation + addresses
 const t=await tour.create({status:"PUBLISHED",slug:"carthage-sidi-bou-said",slugs:{fr:"carthage-sidi-bou-said",de:"karthago-sidi-bou-said",ar:"قرطاج-وسيدي-بوسعيد"},title:L("T"),summary:L("s"),destinationId:carthage.id.replace(/^id/,"cm0000000000000000000"),duration:"1 day",price:65,image:"https://x.com/a.jpg"});
 ok("tour stores destinationId",/^cm0+/.test(t.destinationId));
 ok("tour lookup by Arabic address",(await tour.findBySlug("قرطاج-وسيدي-بوسعيد"))?.id===t.id);
 ok("tour lookup by German address",(await tour.findBySlug("karthago-sidi-bou-said"))?.id===t.id);
 e=await err(()=>tour.create({slug:"x",title:L("T"),summary:L("s"),destinationId:"not a cuid!",duration:"1",price:1,image:"https://x.com/a.jpg"}));ok("malformed destinationId rejected",e?.status===400);
 await tour.update(t.id,{destinationId:""});ok("empty destination clears the link (null)",tTable.rows()[0].destinationId===null);
 ok("tours and destinations may use the same word (separate URL sections)",(await err(()=>tour.create({slug:"carthage",title:L("T"),summary:L("s"),duration:"1",price:1,image:"https://x.com/a.jpg"})))===null);

 // ---------- cache refresh
 tags.length=0;await dest.update(kai.id,{region:"Centre"});
 ok("renaming a destination refreshes BOTH destination and tour caches",tags.includes("destinations")&&tags.includes("tours"));
 tags.length=0;await tour.update(t.id,{price:70});ok("editing a tour refreshes tours",tags.join()==="tours");
 console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
})();
