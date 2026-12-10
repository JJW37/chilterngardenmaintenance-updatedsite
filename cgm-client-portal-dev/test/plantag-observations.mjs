import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {onRequest} from '../functions/api/plantag-observations.js';
import {onRequestPost as login} from '../functions/api/auth-login.js';
import {hashPassword} from '../functions/_lib/auth.js';

const sql = new DatabaseSync(':memory:');
sql.exec(readFileSync(new URL('../db/schema.sql',import.meta.url),'utf8'));
sql.exec(readFileSync(new URL('../db/plantag-observations-pilot.sql',import.meta.url),'utf8'));
const adapt=(statement,args=[])=>({
 bind:(...next)=>adapt(statement,next),
 first:async()=>statement.get(...args)??null,
 all:async()=>({results:statement.all(...args)}),
 run:async()=>({meta:{changes:statement.run(...args).changes}}),
});
const env = {DB:{prepare:s=>adapt(sql.prepare(s))},SESSION_SECRET:randomBytes(32).toString('hex'),PLANTAG_OBSERVATIONS_PILOT:'1'};
const pass='fixture!'+randomBytes(16).toString('hex');
const hash=await hashPassword(pass);
const add=sql.prepare('INSERT INTO clients (id,username,household_name,email,password_hash) VALUES (?,?,?,?,?)');
add.run(1,'pilot-household-a','Dummy A','a@example.invalid',hash);
add.run(2,'pilot-household-b','Dummy B','b@example.invalid',hash);
sql.exec("INSERT INTO plantag_pilot_gardens VALUES (10,1,1),(20,2,1); INSERT INTO plantag_pilot_plants VALUES (101,'CGM-LAV-001',10,'Lavender'),(201,'CGM-LAV-002',20,'Second lavender');");
const origin='https://portal.example.invalid';
async function signIn(username){
 const r=await login({env,request:new Request(origin+'/api/auth-login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username,password:pass})})});
 assert.equal(r.status,200);
 return r.headers.get('Set-Cookie').split(';')[0];
}
const a=await signIn('pilot-household-a'), a2=await signIn('pilot-household-a'), b=await signIn('pilot-household-b');
assert.notEqual(a,a2);
const call=(tag,cookie,body,originHeader=origin,vars=env)=>onRequest({env:vars,request:new Request(origin+'/api/plantag-observations?tag='+tag,{
 method:body?'POST':'GET',headers:{...(cookie?{Cookie:cookie}:{}),...(body?{Origin:originHeader,'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})
})});
const obs={health:4,symptoms:['Leaf spots']};
const tag='CGM-LAV-001';
assert.equal((await call(tag)).status,401);
assert.equal((await call(tag,a,undefined,origin,{...env,PLANTAG_OBSERVATIONS_PILOT:'0'})).status,404);
assert.equal((await call(tag,b)).status,404);
assert.equal((await call(tag,b,obs)).status,404);
assert.equal((await call('CGM-LAV-002',b)).status,200);
assert.equal((await call(tag,a,obs,'https://different.example.invalid')).status,403);
assert.equal((await call(tag,a,{health:11,symptoms:[]})).status,400);
assert.equal((await call(tag,a,{health:4,symptoms:['a'.repeat(3000)]})).status,413);
assert.equal((await call(tag,a,obs)).status,201);
const second=await call(tag,a2);
assert.match(second.headers.get('Cache-Control'),/no-store/);
const item=(await second.json()).history[0];
assert.equal(item.health,4);assert.deepEqual(item.symptoms,['Leaf spots']);
assert.equal((await (await call(tag,a)).json()).canWrite,true);
// Simulate offboarding after a browser already rendered the form.
sql.exec('UPDATE plantag_pilot_gardens SET maintenance_active=0 WHERE id=10');
const denied=await call(tag,a,obs);
assert.equal(denied.status,403);assert.equal((await denied.json()).error,'maintenance_inactive');
const retained=await (await call(tag,a2)).json();
assert.equal(retained.canWrite,false);assert.equal(retained.history.length,1);
assert.equal((await call(tag,b)).status,404);
// Simulate the agreement ending between the early access read and INSERT.
sql.exec('UPDATE plantag_pilot_gardens SET maintenance_active=1 WHERE id=10');
let race=false;
const raceDb={prepare(q){if(!race&&q.startsWith('INSERT INTO plantag_pilot_observations')){race=true;sql.exec('UPDATE plantag_pilot_gardens SET maintenance_active=0 WHERE id=10');}return env.DB.prepare(q);}};
assert.equal((await call(tag,a,obs,origin,{...env,DB:raceDb})).status,403);
assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM plantag_pilot_observations').get().n,1);
assert.equal(sql.prepare('SELECT author_client_id FROM plantag_pilot_observations').get().author_client_id,1);
console.log('PASS: real portal sign-in, separate sessions, persistence, household isolation, offboarding, atomic write authorization, cache and input/origin guards.');
