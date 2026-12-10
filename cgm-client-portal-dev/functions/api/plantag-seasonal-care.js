import { getSessionFromRequest } from '../_lib/auth.js';

const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store','Vary':'Cookie','X-Robots-Tag':'noindex, nofollow'};
const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers});
const ukMonth=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',month:'numeric'});
const tagPattern=/^CGM-LAV-([0-9]{3,8})$/;
export function lavenderReminders(plants,now=new Date()){
  const month=Number(ukMonth.format(now));
  if(month!==8&&month!==9)return [];
  return plants.flatMap(p=>{
    const match=tagPattern.exec(p.tag_code);
    if(!match)return [];
    const number=Number(match[1]);
    return [{tag:p.tag_code,title:'Lavender · Plant tag '+number,
      timing:month===8?'Next month · September':'This month · September',
      detail:'Check whether flowering has finished before trimming. Remove spent stems and trim lightly into green growth, not old bare wood.'}];
  });
}
export async function onRequestGet({request,env}){
  if(env.PORTAL_ENVIRONMENT!=='preview'||env.PLANTAG_ISOLATED_PREVIEW!=='1'||env.PLANTAG_OBSERVATIONS_PILOT!=='1')
    return reply(404,{ok:false});
  try{
    const scope=await env.DB.prepare('SELECT 1 AS ok FROM plantag_pilot_setup WHERE id=1 AND database_marker=?').bind(env.PLANTAG_EXPECTED_DB).first();
    if(!scope?.ok)return reply(404,{ok:false});
    const session=await getSessionFromRequest(env.DB,env,request);
    if(!session||session.is_admin!==0||!Number.isSafeInteger(session.client_id)||session.client_id<1)
      return reply(401,{ok:false});
    const client=await env.DB.prepare('SELECT household_name,service_area FROM clients WHERE id=? AND is_active=1').bind(session.client_id).first();
    if(!client)return reply(401,{ok:false});
    const rows=await env.DB.prepare(`SELECT p.tag_code FROM plantag_pilot_plants p JOIN plantag_pilot_gardens g ON g.id=p.garden_id
      WHERE g.client_id=? AND g.maintenance_active=1 AND p.tag_code LIKE 'CGM-LAV-%' ORDER BY p.tag_code`).bind(session.client_id).all();
    const plants=rows.results??[];
    return reply(200,{ok:true,client:{householdName:client.household_name,serviceArea:client.service_area},
      reminders:lavenderReminders(plants),augustExample:lavenderReminders(plants,new Date('2026-08-15T12:00:00Z'))});
  }catch{return reply(503,{ok:false});}
}
