import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {handleCRM,renderContact} from '../src/crm.mjs';
import {digest,sign,dispatch} from '../src/crm-integrations.mjs';
import {sanitize} from '../src/crm-fields.mjs';
const schema=readFileSync(new URL('../drizzle/0000_agency.sql',import.meta.url),'utf8');
const key='local-test-only-'+crypto.randomUUID(), viewer='local-view-only-'+crypto.randomUUID();
const users=JSON.stringify({owner:{role:'admin',keyHash:await digest(key)},reader:{role:'viewer',keyHash:await digest(viewer)}});
function env(){
 const db=new DatabaseSync(':memory:');db.exec(schema);
 class Stmt{constructor(sql,args=[]){this.sql=sql;this.args=args}bind(...args){return new Stmt(this.sql,args)}first(){return db.prepare(this.sql).get(...this.args)}all(){return {results:db.prepare(this.sql).all(...this.args)}}run(){return {meta:db.prepare(this.sql).run(...this.args)}}}
 return {CRM_USERS:users,DB:{prepare:sql=>new Stmt(sql),batch:st=>{db.exec('BEGIN');try{const all=st.map(s=>s.run());db.exec('COMMIT');return all}catch(e){db.exec('ROLLBACK');throw e}}}};
}
const lead={full_name:'Test Operator',company:'Example',email:'operator@example.invalid',phone:'+96512345678',country:'Kuwait',industry:'Maintenance',size:'1–10',service:'Business automation',problem:'Reduce duplicate manual entry',budget:'Still exploring',preference:'Email',timeline:'Exploring options',consent:true,additional:'',detail:'',zone:'Asia/Kuwait'};
function req(e,path,body,headers={}){
 return handleCRM(new Request('https://agency.test'+path,{method:body?'POST':'GET',headers:{Origin:'https://agency.test','Content-Type':'application/json','Idempotency-Key':crypto.randomUUID(),...headers},body:body?JSON.stringify(body):undefined}),e);
}
async function session(e,user,secret){const res=await req(e,'/api/admin/login',{user,key:secret});assert.equal(res.status,200);const cookie=res.headers.get('set-cookie');assert.match(cookie,/HttpOnly/);return {Cookie:cookie.split(';')[0]}}
test('localized form and validation',()=>{
 assert.match(renderContact('ar','https://agency.test/ar/contact?brief=example'),/الاسم الكامل/);
 assert.match(renderContact('en','https://agency.test/en/contact?brief=custom%20plan'),/custom plan/);
 assert.equal(sanitize({...lead,email:'bad'}).error,'email');assert.equal(sanitize({...lead,phone:'local'}).error,'phone');
 assert.equal(sanitize({...lead,consent:false}).error,'consent');assert.equal(sanitize({...lead,website:'spam'}).error,'website');
});
test('lead, replay, access control, pipeline, records, search, export and logout',async()=>{
 const e=env(),id={'Idempotency-Key':crypto.randomUUID()};
 const first=await req(e,'/api/leads',lead,id);assert.equal(first.status,201);
 const {reference:ref}=await first.json();assert.match(ref,/^ENQ-/);
 const retry=await req(e,'/api/leads',lead,id);assert.equal(retry.status,200);assert.equal((await retry.json()).reference,ref);
 assert.equal((await req(e,'/api/leads',{...lead,company:'Updated'},id)).status,409);
 assert.equal((await req(e,'/api/leads',lead)).status,200);
 assert.equal((await req(e,'/api/leads',{...lead,email:'bad'})).status,422);
 assert.equal((await req(e,'/api/admin/update',{ref})).status,401);
 assert.equal((await req(e,'/api/admin/export')).status,401);
 assert.equal((await req(e,'/api/admin/login',{user:'owner',key:'bad'})).status,401);
 const cookie=await session(e,'owner',key),read=await session(e,'reader',viewer);
 assert.equal((await req(e,'/api/admin/update',{ref,stage:'Won',assignee:'owner',follow_up:''},read)).status,403);
 assert.equal((await req(e,'/api/admin/export',undefined,read)).status,403);
 assert.equal((await req(e,'/api/admin/update',{ref,stage:'Interested',assignee:'owner',follow_up:'2027-06-01T10:00'},cookie)).status,200);
 assert.equal((await req(e,'/api/admin/activity',{ref,kind:'Internal note',body:'Discuss workflow'},cookie)).status,200);
 assert.equal((await req(e,'/api/admin/record',{ref,kind:'Project',status:'Planned',title:'Service portal',value:''},cookie)).status,200);
 assert.equal((await req(e,'/api/admin/record-status',{id:1,status:'Delivered'},cookie)).status,200);
 const details=await (await req(e,'/admin?ref='+ref,undefined,cookie)).text();assert.match(details,/Discuss workflow/);assert.match(details,/Delivered/);
 for(const view of ['Overview','Leads','Pipeline','Follow-ups','Clients','Proposals','Projects','Payments','Analytics','Automation%20logs','Settings']){
 const page=await req(e,'/admin?view='+view,undefined,cookie);assert.equal(page.status,200);assert.match(await page.text(),/Agency workspace/)}
 const matched=await (await req(e,'/admin?view=Leads&q=Example&stage=Interested',undefined,cookie)).text();assert.ok(matched.includes(ref));
 const filtered=await (await req(e,'/admin?view=Leads&q=NoSuchCompany',undefined,cookie)).text();assert.ok(!filtered.includes(ref));
 const csv=await (await req(e,'/api/admin/export',undefined,cookie)).text();assert.ok(csv.includes(ref));assert.match(csv,/Interested/);
 assert.equal((await req(e,'/api/admin/logout',{},cookie)).status,200);assert.equal((await req(e,'/api/admin/export',undefined,cookie)).status,401);
});
test('atomic rate limit and origin guard',async()=>{
 const e=env();assert.equal((await req(e,'/api/leads',lead,{Origin:'https://different.test'})).status,403);
 for(let n=0;n<12;n++)await req(e,'/api/leads',lead);
 assert.equal((await req(e,'/api/leads',lead)).status,429);
});
test('receipt verification, deduplication and integration retry',async()=>{
 const e=env();e.CRM_WEBHOOK_SECRET='test-only-verification-secret';
 const event={id:'test-delivery'},ts=String(Math.floor(Date.now()/1000)),headers={'X-Agency-Timestamp':ts,'X-Agency-Signature':await sign(e.CRM_WEBHOOK_SECRET,ts+'.'+JSON.stringify(event))};
 assert.equal((await req(e,'/api/integrations/receipt',event)).status,403);
 assert.equal((await req(e,'/api/integrations/receipt',event,headers)).status,200);
 assert.equal((await req(e,'/api/integrations/receipt',event,headers)).status,200);
 assert.equal(e.DB.prepare('SELECT count(*) AS n FROM webhook_receipts').first().n,1);
 const saved=await req(e,'/api/leads',lead),{reference}=await saved.json();
 e.CRM_WEBHOOK_URL='https://webhook.invalid';
 e.DB.prepare("UPDATE deliveries SET state='queued' WHERE ref=? AND kind='webhook'").bind(reference).run();
 const original=globalThis.fetch;
 try{globalThis.fetch=async()=>new Response(null,{status:503});await dispatch(e);
 assert.equal(e.DB.prepare("SELECT state FROM deliveries WHERE kind='webhook'").first().state,'retry');
 e.DB.prepare("UPDATE deliveries SET next_run=0 WHERE kind='webhook'").run();
 globalThis.fetch=async()=>new Response(null,{status:202});await dispatch(e);
 assert.equal(e.DB.prepare("SELECT state FROM deliveries WHERE kind='webhook'").first().state,'delivered');
 }finally{globalThis.fetch=original}
});
