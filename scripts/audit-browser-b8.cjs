const {chromium,webkit}=require('playwright');
const base='http://127.0.0.1:8765/chilterngardenmaintenance-updatedsite/';
const paths=['','portfolio/','portfolio/oxford-garden-renovation-management.html','portfolio/amersham-wool-lawn-trial.html','portfolio/patio-pressure-washing-walkthrough.html','services/','services/fencing.html','services/lawn-recovery.html','services/pressure-washing.html','services/decking-replacement.html','locations/','locations/chinnor.html','locations/oxford.html','tips/','tips/country-garden-design-ideas-chiltern-homes.html','plants/','plants/lavender.html','calculators/','garden-passport/','booking/','login/','about/maintenance.html'];
(async()=>{
const browser=await chromium.launch({headless:true});
for(const width of [390,1440]){
for(const path of paths){
const ctx=await browser.newContext({viewport:{width,height:900},hasTouch:width===390,isMobile:width===390,deviceScaleFactor:1});
const page=await ctx.newPage();const errors=[],bad=new Set();
await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
page.on('pageerror',e=>errors.push(e.message.slice(0,180)));
page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)bad.add(r.url().split('?')[0].replace(base,''));});
try{const resp=await page.goto(base+path,{waitUntil:'load',timeout:20000});await page.waitForTimeout(250);
const d=await page.evaluate(()=>({h1:document.querySelector('h1')?.textContent?.trim(),overflow:document.documentElement.scrollWidth-innerWidth,broken:[...document.images].filter(x=>x.complete&&x.naturalWidth===0&&x.getAttribute('src')).map(x=>x.getAttribute('src')).slice(0,6),navMs:Math.round(performance.getEntriesByType('navigation')[0]?.loadEventEnd||0),resources:performance.getEntriesByType('resource').filter(x=>x.name.startsWith(location.origin)).reduce((s,x)=>s+x.transferSize,0),controls:[...document.querySelectorAll('button,input:not([type=hidden]),select')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.height<24}).length}));
console.log('AUDIT_BROWSER '+JSON.stringify({width,path:path||'home',status:resp?.status(),...d,errors,bad:[...bad]}));
}catch(e){console.log('AUDIT_BROWSER '+JSON.stringify({width,path,error:String(e).slice(0,240)}));}
await ctx.close();
}}
for(const engine of ['chromium','webkit']){
let b;try{b=await (engine==='webkit'?webkit:chromium).launch({headless:true});const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
let submits=0,body='',actualExternal=0;
await p.route('**/*',async r=>{const u=r.request().url();if(u=== 'http://127.0.0.1:8765/api/quote'){submits++;body=r.request().postData()||'';return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({success:true,message:'Synthetic audit only.',nextSteps:'No enquiry sent.'})})}if(u.startsWith(base))return r.continue();actualExternal++;return r.abort()});
await p.goto(base+'booking/',{waitUntil:'domcontentloaded'});await p.evaluate(()=>{document.querySelectorAll('details').forEach(x=>x.open=true)});
await p.locator('#name').fill('Synthetic Audit');await p.locator('#phone').fill('07700900123');await p.locator('#postcode').fill('OX39 4AA');await p.locator('#email').fill('audit@example.invalid');await p.locator('#s-decking').check();await p.locator('#consent').check();const details=p.locator('#details');if(await details.count())await details.fill('Synthetic test; do not send');
const valid=await p.locator('#quoteForm').evaluate(e=>e.checkValidity());await p.locator('#submitBtn').click();await p.waitForTimeout(500);console.log('AUDIT_QUOTE '+JSON.stringify({engine,valid,interceptedSubmissions:submits,servicePayload:body.includes('Decking replacement'),success:await p.locator('#successMessage').isVisible(),externalRequestsBlocked:actualExternal}));
}catch(e){console.log('AUDIT_QUOTE '+JSON.stringify({engine,error:String(e).slice(0,240)}));}finally{if(b)await b.close()}}
await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
