// Only this feature branch's Preview environment sets the guard variables.
const host='plantag-diary-pilot.chilterngardenmaintenance-updatedsite-portal.pages.dev';
const api = new Set(['/api/auth-login','/api/auth-logout','/api/plantag-observations','/api/plantag-border','/api/plantag-seasonal-care']);
const pages = new Set(['/','/login/','/login/index.html','/plantag/','/plantag/index.html','/portal/plan/','/portal/plan/index.html','/js/portal-shared.js','/js/portal-subpage.js']);
const no = (status, error) => new Response(JSON.stringify({ok:false,error}),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});
export async function onRequest(context) {
  const { request,env,next }=context;
  if(env.PLANTAG_ISOLATED_PREVIEW!=='1')return next();
  const url=new URL(request.url), path=url.pathname;
  if(url.hostname!==host)return no(404,'not_available');
  if(path.startsWith('/css/')||path.startsWith('/images/')||path.startsWith('/fonts/'))return next();
  if(pages.has(path))return next();
  if(!api.has(path))return no(404,'not_available');
  if((path==='/api/auth-login'||path==='/api/auth-logout')&&request.method==='POST'&&request.headers.get('Origin')!==url.origin)return no(403,'origin_required');
  try {
    const row=await env.DB.prepare('SELECT database_marker FROM plantag_pilot_setup WHERE id=1').first();
    if(!row||row.database_marker!==env.PLANTAG_EXPECTED_DB)return no(503,'pilot_database_not_initialized');
  }catch{return no(503,'pilot_database_not_initialized');}
  return next();
}
