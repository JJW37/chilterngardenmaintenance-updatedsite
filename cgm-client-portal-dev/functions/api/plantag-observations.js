import { getSessionFromRequest } from '../_lib/auth.js';

const SYMPTOMS = new Set(['Wilting','Yellow leaves','Leaf spots','Pests','Possible disease']);
const TAG = /^CGM-[A-Z0-9]{2,12}-[0-9]{3,8}$/;
const MAX_BODY = 1024;
const headers = {
  'Content-Type':'application/json; charset=utf-8',
  'Cache-Control':'private, no-store',
  'Vary':'Cookie',
  'X-Content-Type-Options':'nosniff',
  'X-Robots-Tag':'noindex, nofollow',
};
const reply = (status, data) => new Response(JSON.stringify(data), {status,headers});
const error = (status,code) => reply(status,{ok:false,error:code});
const scopedPlant = (db,tag,clientId) => db.prepare(
  'SELECT p.id,p.tag_code,p.display_name,g.maintenance_active FROM plantag_pilot_plants p '+
  'JOIN plantag_pilot_gardens g ON g.id=p.garden_id WHERE p.tag_code=? AND g.client_id=?'
).bind(tag,clientId).first();

function decodeSymptoms(raw) {
  try { const x=JSON.parse(raw);return Array.isArray(x)?x.filter(y=>SYMPTOMS.has(y)):[]; } catch {return [];}
}
async function readJson(request) {
  const reader=request.body?.getReader();
  if(!reader)throw Error('invalid');
  const chunks=[];let total=0;
  try {
    while(true){
      const {done,value}=await reader.read();if(done)break;
      total+=value.byteLength;
      if(total>MAX_BODY){await reader.cancel().catch(()=>{});throw Error('too_large');}
      chunks.push(value);
    }
  }finally{reader.releaseLock();}
  const bytes=new Uint8Array(total);let offset=0;
  for(const x of chunks){bytes.set(x,offset);offset+=x.byteLength;}
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
}

export async function onRequest({request,env}) {
  if(env.PLANTAG_OBSERVATIONS_PILOT!=='1')return error(404,'not_available');
  if(!env.DB||!env.SESSION_SECRET)return error(503,'not_available');
  const {method}=request, url=new URL(request.url);
  if(method!=='GET'&&method!=='POST')return error(405,'method_not_allowed');
  const tags=url.searchParams.getAll('tag'), tag=tags[0]??'';
  if(tags.length!==1||!TAG.test(tag))return error(404,'not_available');
  if(method==='POST'){
    if(request.headers.get('Origin')!==url.origin)return error(403,'origin_required');
    if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type')??''))return error(415,'json_required');
  }
  try {
    const {DB:db}=env;
    const session=await getSessionFromRequest(db,env,request);
    if(!session)return error(401,'sign_in_required');
    if(session.is_admin!==0||!Number.isSafeInteger(session.client_id)||session.client_id<1)return error(404,'not_available');
    const client=session.client_id;
    const plant=await scopedPlant(db,tag,client);
    if(!plant)return error(404,'not_available');
    if(method==='GET'){
      const rs=await db.prepare(
        'SELECT o.id,o.health,o.symptoms_json,o.created_at FROM plantag_pilot_observations o '+
        'JOIN plantag_pilot_plants p ON p.id=o.plant_id JOIN plantag_pilot_gardens g ON g.id=p.garden_id '+
        'WHERE o.plant_id=? AND o.author_client_id=? AND g.client_id=? ORDER BY o.id DESC LIMIT 50'
      ).bind(plant.id,client,client).all();
      return reply(200,{ok:true,plant:{tag:plant.tag_code,name:plant.display_name},
        canWrite:plant.maintenance_active===1,history:(rs.results??[]).map(x=>({
          id:x.id,health:x.health,symptoms:decodeSymptoms(x.symptoms_json),createdAt:x.created_at
        }))});
    }
    if(plant.maintenance_active!==1)return error(403,'maintenance_inactive');
    let body;
    try{body=await readJson(request);}catch(e){return error(e?.message==='too_large'?413:400,'invalid_observation');}
    if(!body||!Number.isInteger(body.health)||body.health<1||body.health>10||
      !Array.isArray(body.symptoms)||body.symptoms.length>SYMPTOMS.size||!body.symptoms.every(x=>SYMPTOMS.has(x)))return error(400,'invalid_observation');
    // This statement authorizes and inserts atomically, even if the form or session is old.
    const result=await db.prepare(
      'INSERT INTO plantag_pilot_observations (plant_id,author_client_id,health,symptoms_json) '+
      'SELECT p.id,g.client_id,?,? FROM plantag_pilot_plants p '+
      'JOIN plantag_pilot_gardens g ON g.id=p.garden_id JOIN clients c ON c.id=g.client_id '+
      'JOIN sessions s ON s.client_id=c.id AND s.session_id=? AND s.is_admin=0 AND s.expires_at>? '+
      'WHERE p.tag_code=? AND g.client_id=? AND g.maintenance_active=1 AND c.is_active=1'
    ).bind(body.health,JSON.stringify([...new Set(body.symptoms)]),session.session_id,new Date().toISOString(),tag,client).run();
    if(result.meta?.changes!==1){
      const current=await scopedPlant(db,tag,client);
      return !current?error(404,'not_available'):current.maintenance_active!==1?
        error(403,'maintenance_inactive'):error(401,'sign_in_required');
    }
    return reply(201,{ok:true});
  }catch{
    return error(503,'not_available');
  }
}
