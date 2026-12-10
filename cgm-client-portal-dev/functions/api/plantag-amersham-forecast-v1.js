// Amersham town-level pilot; never accepts a client address or custom coordinates.
const origin = 'https://jjw37.github.io';
const source = 'https://data.hub.api.metoffice.gov.uk/sitespecific/v0/point/hourly';
const hour = 3600000, maxAge = 3 * hour;
let pending;
const response = (body,status=200,ttl=0) => new Response(JSON.stringify(body), {
  status, headers: {'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':origin,
    'Cache-Control':ttl?'public, max-age='+ttl:'no-store','X-Content-Type-Options':'nosniff'}
});
export function forecast24(input,now=Date.now()){
  const p=input?.features?.[0]?.properties;
  const issued=Date.parse(p?.modelRunDate);
  if(!Number.isFinite(issued)||issued>now+5*60000||now-issued>maxAge||!Array.isArray(p?.timeSeries))return null;
  const until=now+24*hour, byTime=new Map();
  for(const row of p.timeSeries){
    const t=Date.parse(row.time), c=row.screenTemperature;
    if(t>now&&t<=until&&t%hour===0&&typeof c==='number'&&Number.isFinite(c)&&c>=-70&&c<=65)byTime.set(t,c);
  }
  // An incomplete horizon cannot support a negative frost result.
  let low=Infinity, lowAt=0, nearAt=0;
  for(let t=(Math.floor(now/hour)+1)*hour;t<=until;t+=hour){
    const c=byTime.get(t);if(c===undefined)return null;
    if(c<low){low=c;lowAt=t;}
    if(c<=2&&!nearAt)nearAt=t;
  }
  if(!Number.isFinite(low))return null;
  return {source:'Met Office Weather DataHub',location:'Amersham area',checkedAt:new Date(now).toISOString(),
    issuedAt:new Date(issued).toISOString(),horizonHours:24,expiresAt:new Date(now+15*60000).toISOString(),
    minAirC:low,minAt:new Date(lowAt).toISOString(),firstNearFreezingAt:nearAt?new Date(nearAt).toISOString():null,
    risk:low<=0?'air-frost':low<=2?'near-freezing':'no-air-frost-signal'};
}
async function refresh(env){
  const u=new URL(source);u.searchParams.set('latitude','51.67');u.searchParams.set('longitude','-0.61');
  const r=await fetch(u,{headers:{apikey:env.MET_OFFICE_DATAHUB_API_KEY,'Accept':'application/json'},redirect:'error',signal:AbortSignal.timeout(7000)});
  if(!r.ok)throw Error(r.status===401||r.status===403?'datahub_authorization':r.status===429?'datahub_quota':r.status===400||r.status===404?'datahub_request': 'datahub_unavailable');
  const body=forecast24(await r.json());
  if(!body)throw Error('forecast_stale_or_incomplete');
  return body;
}
export async function onRequest({request,env,waitUntil}){
  if(request.method!=='GET')return response({status:'method_not_allowed'},405);
  if(new URL(request.url).search)return response({status:'invalid_request'},400);
  if(!env.MET_OFFICE_DATAHUB_API_KEY || env.PLANTAG_MET_OFFICE_ENABLED!=='1')return response({status:'not_connected'},503);
  // Fixed cache key. No user-controlled location, URL or variable credentials.
  const key=new Request(new URL('/api/plantag-amersham-forecast-v1',request.url));
  const cache=globalThis.caches?.default;
  const hit=cache?await cache.match(key):null;
  if(hit){
    const cached=await hit.clone().json().catch(()=>null);
    if(Date.parse(cached?.expiresAt)>Date.now()&&Date.now()-Date.parse(cached?.issuedAt)<=maxAge)return hit;
  }
  try{
    pending??=refresh(env).finally(()=>{pending=undefined;});
    const result=response(await pending,200,900);
    if(cache)waitUntil(cache.put(key,result.clone()).catch(()=>{}));
    return result;
  }catch(error){const codes=['datahub_authorization','datahub_quota','datahub_request','datahub_unavailable','forecast_stale_or_incomplete'];return response({status:'forecast_unavailable',reason:codes.includes(error?.message)?error.message:'transport_or_format'},503);}
}