import {getSessionFromRequest} from '../_lib/auth.js';

const LIB='https://jjw37.github.io/chilterngardenmaintenance-updatedsite/plants/';
const TAG=/^CGM-[A-Z0-9]{2,12}-[0-9]{3,8}$/;
const MONTHS=['April','May','June','July','August','September','October'];
const slots=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const catalog={
 lavender:{name:'Lavender',typical:slots(5,8),possible:[],path:'lavender',light:['sun'],drainage:['free'],fit:'Suited to full sun and free-draining soil.'},
 alliums:{name:'Ornamental alliums',typical:slots(3,7),possible:[],path:'alliums',light:['sun'],drainage:['free'],fit:'Adds early flower height in a sunny, well-drained bed.'},
 rosemary:{name:'Rosemary',typical:slots(0,3),possible:[],path:'rosemary',light:['sun'],drainage:['free'],fit:'Evergreen structure with a documented spring flowering window.'},
 'verbena-bonariensis':{name:'Verbena bonariensis',typical:slots(8,13),possible:[],path:'verbena-bonariensis',light:['sun'],drainage:['free'],fit:'Its August–October flowering window extends this sunny bed; good winter drainage matters.'},
 nepeta:{name:'Catmint',typical:slots(3,7),possible:[10,11],path:'nepeta',light:['sun','partial'],drainage:['free'],fit:'Suits well-drained beds. A September repeat flush is possible, not assured.'},
 salvia:{name:'Perennial salvia',typical:slots(4,11),possible:[],path:'salvia',light:['sun'],drainage:['free'],fit:'Adds flowers into September in a sunny, well-drained bed.'},
};
const photos={
  "verbena-bonariensis": {
    "colors": [
      "purple"
    ],
    "height": "120–180 cm",
    "maxCm": 180,
    "bloom": "Aug–Oct",
    "photo": "https://jjw37.github.io/chilterngardenmaintenance-updatedsite/images-ppt/responsive/16a92f64580f-480w.webp",
    "path": "verbena-bonariensis"
  },
  "salvia": {
    "colors": [
      "purple",
      "blue"
    ],
    "height": "50–80 cm",
    "maxCm": 80,
    "bloom": "Jun–Sep",
    "photo": "https://jjw37.github.io/chilterngardenmaintenance-updatedsite/images-ppt/responsive/9bc1dd07cd6c-480w.webp",
    "path": "salvia"
  },
  "nepeta": {
    "colors": [
      "purple",
      "blue"
    ],
    "height": "40–60 cm",
    "maxCm": 60,
    "bloom": "Late May–Jul; possible Sep repeat",
    "photo": "https://jjw37.github.io/chilterngardenmaintenance-updatedsite/images-ppt/responsive/7833d08c494b-480w.webp",
    "path": "nepeta"
  },
  "echinacea": {
    "name": "Echinacea",
    "typical": [
      6,
      7,
      8,
      9,
      10,
      11
    ],
    "possible": [],
    "light": [
      "sun"
    ],
    "drainage": [
      "free"
    ],
    "fit": "July to September flowering and a sunny, free-draining position.",
    "colors": [
      "pink",
      "purple"
    ],
    "height": "60–120 cm",
    "maxCm": 120,
    "bloom": "Jul–Sep",
    "photo": "https://jjw37.github.io/chilterngardenmaintenance-updatedsite/images-ppt/responsive/22cd5432125b-480w.webp",
    "path": "echinacea"
  },
  "rudbeckia": {
    "name": "Rudbeckia",
    "typical": [
      8,
      9,
      10,
      11,
      12,
      13
    ],
    "possible": [],
    "light": [
      "sun"
    ],
    "drainage": [
      "free"
    ],
    "fit": "Yellow daisies through the late-summer to autumn gap.",
    "colors": [
      "yellow"
    ],
    "height": "60–100 cm",
    "maxCm": 100,
    "bloom": "Aug–Oct",
    "photo": "https://jjw37.github.io/chilterngardenmaintenance-updatedsite/images-ppt/responsive/e929288d43b4-480w.webp",
    "path": "rudbeckia"
  },
  "dahlia": {
    "name": "Dahlia",
    "typical": [
      6,
      7,
      8,
      9,
      10,
      11
    ],
    "possible": [
      12,
      13
    ],
    "light": [
      "sun"
    ],
    "drainage": [
      "free"
    ],
    "fit": "Flowering peaks in September. Later colour depends on frost, and winter protection may be needed.",
    "colors": [
      "pink",
      "red",
      "orange",
      "yellow",
      "white",
      "purple"
    ],
    "height": "40–150 cm by variety",
    "maxCm": 150,
    "bloom": "Jul–Oct, up to frost",
    "photo": "https://jjw37.github.io/chilterngardenmaintenance-updatedsite/images-ppt/responsive/1f1c201e21db-480w.webp",
    "path": "dahlia"
  },
  "thyme": {
    "name": "Thyme",
    "typical": [
      4,
      5,
      6,
      7
    ],
    "possible": [],
    "light": [
      "sun"
    ],
    "drainage": [
      "free"
    ],
    "fit": "Low growing and an early summer flower; it won’t fill a September gap.",
    "colors": [
      "pink"
    ],
    "height": "20–30 cm",
    "maxCm": 30,
    "bloom": "Jun–Jul",
    "photo": "https://jjw37.github.io/chilterngardenmaintenance-updatedsite/images-ppt/responsive/2d7c3dbb46ba-480w.webp",
    "path": "thyme"
  },
  "oregano": {
    "name": "Oregano",
    "typical": [
      6,
      7,
      8,
      9,
      10,
      11
    ],
    "possible": [],
    "light": [
      "sun"
    ],
    "drainage": [
      "free"
    ],
    "fit": "A low-growing sun lover with pink summer flowers into September.",
    "colors": [
      "pink"
    ],
    "height": "30–60 cm",
    "maxCm": 60,
    "bloom": "Jul–Sep",
    "photo": "https://jjw37.github.io/chilterngardenmaintenance-updatedsite/images-ppt/responsive/773682be84d2-480w.webp",
    "path": "oregano"
  },
  "agapanthus": {
    "name": "Agapanthus",
    "typical": [
      6,
      7,
      8,
      9,
      10,
      11
    ],
    "possible": [],
    "light": [
      "sun"
    ],
    "drainage": [
      "free"
    ],
    "fit": "Summer to early autumn flowers; select a hardy variety and check winter exposure.",
    "colors": [
      "blue",
      "white"
    ],
    "height": "60–100 cm",
    "maxCm": 100,
    "bloom": "Jul–Sep",
    "photo": "https://jjw37.github.io/chilterngardenmaintenance-updatedsite/images-ppt/responsive/55d3c52d51fd-480w.webp",
    "path": "agapanthus"
  },
  "roses": {
    "name": "Repeat-flowering rose",
    "typical": [],
    "possible": [
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11
    ],
    "light": [
      "sun"
    ],
    "drainage": [
      "free"
    ],
    "fit": "September colour depends on choosing a repeat-flowering variety; check its mature size before planting.",
    "colors": [
      "pink",
      "red",
      "yellow",
      "white",
      "orange"
    ],
    "height": "60–300 cm by type",
    "maxCm": 300,
    "bloom": "Jun–Sep, repeat varieties only",
    "photo": "https://jjw37.github.io/chilterngardenmaintenance-updatedsite/images-ppt/responsive/7f2fb4df23a9-480w.webp",
    "path": "roses"
  }
};
for(const [id,entry] of Object.entries(photos)) catalog[id]={...catalog[id],...entry};
// Used only while this isolated dummy preview has no dedicated KV binding.
const demo={
 'CGM-LAV-001':{key:'amersham-demo-sunny',gardenId:91,title:'Amersham sunny border',light:'sun',drainage:'free',plants:['lavender','alliums','rosemary']},
 'CGM-LAV-002':{key:'demo-second-bed',gardenId:92,title:'Second sample border',light:'partial',drainage:'free',plants:['lavender','nepeta']},
};
const period=i=>(i%2?'Late ':'Early ')+MONTHS[Math.floor(i/2)];
export function planBed(bed,gap){
 const keys=[...new Set(bed.plants)];
 const items=keys.map(k=>({id:k,name:Object.hasOwn(catalog,k)?catalog[k].name:k,profile:Object.hasOwn(catalog,k)?LIB+catalog[k].path+'.html':null}));
 const data=keys.filter(k=>Object.hasOwn(catalog,k)).map(k=>catalog[k]);
 const season=slots(0,13).map(i=>({i,label:period(i),count:data.filter(p=>p.typical.includes(i)).length,possible:data.filter(p=>p.possible.includes(i)).length}));
 const gapSlots=season.filter(x=>x.count===0).map(x=>x.i);
 const peakMonths=MONTHS.map((label,i)=>({label,score:season[2*i].count+season[2*i+1].count})).sort((a,b)=>b.score-a.score);
 const validFocus=gapSlots.includes(gap)?gap:gapSlots.includes(11)?11:gapSlots.find(i=>i>=8)??gapSlots[0]??null;
 const cards=Object.entries(catalog)
  .filter(([key,p])=>p.photo&&!keys.includes(key)&&p.light.includes(bed.light)&&p.drainage.includes(bed.drainage))
  .map(([id,p])=>{
    const match=validFocus!==null&&!keys.includes(id)?p.typical.includes(validFocus)?'typical':p.possible.includes(validFocus)?'possible':'browse':'browse';
    return {id,name:p.name,profile:LIB+p.path+'.html',photo:p.photo,colors:p.colors,height:p.height,maxCm:p.maxCm,bloom:p.bloom,reason:p.fit,match,target:validFocus,coverage:p.typical.filter(i=>gapSlots.includes(i)).length};
  })
  .sort((a,b)=>({typical:0,possible:1,browse:2}[a.match]-{typical:0,possible:1,browse:2}[b.match])||b.coverage-a.coverage);
 const suggestions=cards.filter(x=>x.match!=='browse');
 return {items,season,gaps:gapSlots,focus:validFocus,suggestions,cards,peak:peakMonths[0].score?peakMonths[0].label:null,unknownCount:items.length-data.length};
}
const json=(status,x)=>new Response(JSON.stringify(x),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store','Vary':'Cookie','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'}});
const fail=(status,error)=>json(status,{ok:false,error});
async function getBed(env,tag,gardenId){
 if(!env.PLANTAG_BORDERS) {
  const sample=demo[tag];
  return sample?.gardenId===gardenId?{...sample,source:'sample'}:null;
 }
 const alias=await env.PLANTAG_BORDERS.get('tag:'+tag,'json');
 if(!alias||typeof alias.bedKey!=='string'||!/^[a-z0-9-]{1,60}$/.test(alias.bedKey))return null;
 const b=await env.PLANTAG_BORDERS.get('bed:'+alias.bedKey,'json');
 if(!b||b.gardenId!==gardenId||typeof b.title!=='string'||!Array.isArray(b.plants)||b.plants.length>100||!b.plants.every(k=>typeof k==='string'&&/^[a-z0-9-]{1,64}$/.test(k)))return null;
 return {key:alias.bedKey,gardenId,title:b.title.slice(0,80),light:b.light,drainage:b.drainage,plants:b.plants,source:'kv'};
}
const schema="CREATE TABLE IF NOT EXISTS plantag_pilot_border_requests (id INTEGER PRIMARY KEY, garden_id INTEGER NOT NULL REFERENCES plantag_pilot_gardens(id), client_id INTEGER NOT NULL REFERENCES clients(id), bed_key TEXT NOT NULL, plant_key TEXT NOT NULL, gap_slot INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'pending_review', created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')), UNIQUE(garden_id,client_id,bed_key,plant_key))";
const sqlScope='FROM plantag_pilot_plants p JOIN plantag_pilot_gardens g ON g.id=p.garden_id';
export async function onRequest({request,env}){
 if(env.PLANTAG_ISOLATED_PREVIEW!=='1'||env.PLANTAG_OBSERVATIONS_PILOT!=='1'||!env.DB)return fail(404,'not_available');
 const url=new URL(request.url), {method}=request, tag=url.searchParams.get('tag')??'';
 if(!TAG.test(tag))return fail(404,'not_available');
 if(!['GET','POST'].includes(method))return fail(405,'method_not_allowed');
 // The one-tap request needs no body. All parameters are checked and re-derived server-side.
 if(method==='POST'&&request.headers.get('Origin')!==url.origin)return fail(403,'origin_required');
 try{
  const db=env.DB,session=await getSessionFromRequest(db,env,request);
  if(!session)return fail(401,'sign_in_required');
  const client=session.client_id;
  if(session.is_admin!==0||!Number.isSafeInteger(client)||client<1)return fail(404,'not_available');
  const link=await db.prepare('SELECT g.id AS gardenId,g.maintenance_active '+sqlScope+' WHERE p.tag_code=? AND g.client_id=?').bind(tag,client).first();
  if(!link)return fail(404,'not_available');
  const bed=await getBed(env,tag,link.gardenId);if(!bed)return fail(404,'no_bed');
  const input=url.searchParams.get('gap');const gap=input!==null&&/^(?:[0-9]|1[0-3])$/.test(input)?Number(input):null;
  const plan=planBed(bed,gap);
  if(method==='GET'){
   const exists=await db.prepare("SELECT 1 AS ready FROM sqlite_master WHERE type='table' AND name='plantag_pilot_border_requests'").first();
   const requests=exists?(await db.prepare("SELECT plant_key FROM plantag_pilot_border_requests WHERE garden_id=? AND client_id=? AND bed_key=? AND status='pending_review'").bind(link.gardenId,client,bed.key).all()).results??[]:[];
   return json(200,{ok:true,title:bed.title,source:bed.source,canRequest:link.maintenance_active===1,pending:requests.map(x=>x.plant_key),...plan});
  }
  if(link.maintenance_active!==1)return fail(403,'maintenance_inactive');
  const key=url.searchParams.get('plant');
  if(gap===null||gap!==plan.focus||!plan.suggestions.some(x=>x.id===key))return fail(400,'not_suggested');
  await db.prepare(schema).run();
  const write=await db.prepare(
   "INSERT OR IGNORE INTO plantag_pilot_border_requests (garden_id,client_id,bed_key,plant_key,gap_slot) "+
   "SELECT g.id,g.client_id,?,?,? "+sqlScope+
   " JOIN clients c ON c.id=g.client_id JOIN sessions s ON s.session_id=? AND s.client_id=g.client_id AND s.is_admin=0 AND s.expires_at>? "+
   "WHERE p.tag_code=? AND g.id=? AND g.client_id=? AND g.maintenance_active=1 AND c.is_active=1"
  ).bind(bed.key,key,gap,session.session_id,new Date().toISOString(),tag,link.gardenId,client).run();
  if(write.meta?.changes===1)return json(201,{ok:true,status:'pending_review'});
  const prior=await db.prepare("SELECT 1 AS pending FROM plantag_pilot_border_requests WHERE garden_id=? AND client_id=? AND bed_key=? AND plant_key=? AND status='pending_review'").bind(link.gardenId,client,bed.key,key).first();
  return prior?json(200,{ok:true,status:'pending_review'}):fail(403,'request_not_permitted');
 }catch{return fail(503,'border_unavailable');}
}
