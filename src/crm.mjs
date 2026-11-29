import {sanitize,stages,kinds} from './crm-fields.mjs';
import {adminPage,login} from './crm-admin.mjs';
import {digest,integrations,meetingLink,whatsappLink,dispatch,verify} from './crm-integrations.mjs';
export {renderContact} from './crm-fields.mjs';
export {dispatch as dispatchCRM} from './crm-integrations.mjs';

const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"};
const reply=(body,status=200,extra={})=>Response.json(body,{status,headers:{...headers,...extra}});
const html=body=>new Response(body,{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
const fail=(status,code)=>reply({error:code},status);
const now=()=>new Date().toISOString();
const cookie='__Host-agency_session';
const sessionKey=r=>(r.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookie+'='))?.slice(cookie.length+1)||'';
const random=()=>crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','');
function members(e){
 try{
 const parsed=JSON.parse(e.CRM_USERS||'{}');
 return Object.fromEntries(Object.entries(parsed).filter(([id,v])=>/^[a-zA-Z0-9_.@-]{1,80}$/.test(id)&&v&&['viewer','manager','admin'].includes(v.role)&&/^[0-9a-f]{64}$/.test(v.keyHash)));
 }catch{return {}}
}
async function limit(e,scope,ip,max,ttl){
 const tick=Date.now(),bucket=scope+':'+await digest(scope+':'+ip)+':'+Math.floor(tick/ttl);
 const row=await e.DB.prepare('INSERT INTO rate_limits (bucket,hits,expires) VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits').bind(bucket,tick+ttl).first();
 if(row.hits===1){
 await e.DB.batch([e.DB.prepare('DELETE FROM rate_limits WHERE expires<?').bind(tick),e.DB.prepare('DELETE FROM sessions WHERE expires<?').bind(tick)]);
 }
 return row.hits<=max;
}
const trusted=r=>r.headers.get('Origin')===new URL(r.url).origin;
const safe=(s,max)=>typeof s==='string'&&s.length<=max;
async function readBody(r){
 if(!r.headers.get('Content-Type')?.toLowerCase().startsWith('application/json'))throw Error('media');
 if(Number(r.headers.get('Content-Length'))>32768)throw Error('size');
 const reader=r.body?.getReader();if(!reader)throw Error('json');
 const parts=[];let size=0;
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>32768){await reader.cancel();throw Error('size')}parts.push(value)}
 const bytes=new Uint8Array(size);let offset=0;for(const p of parts){bytes.set(p,offset);offset+=p.length}
 const raw=new TextDecoder().decode(bytes),data=JSON.parse(raw);
 if(!data||Array.isArray(data)||typeof data!=='object')throw Error('json');
 return {raw,data};
}
async function saveLead(r,e,ctx,p,ip){
 const id=r.headers.get('Idempotency-Key')||'';
 if(!/^[\w-]{16,100}$/.test(id))return fail(400,'request_key');
 const {clean,error}=sanitize(p);if(error)return fail(422,error);
 const q=e.DB.prepare.bind(e.DB),at=now(),fingerprintAt=day=>digest(JSON.stringify(clean)+'|'+day.slice(0,10)),fingerprint=await fingerprintAt(at);
 const confirmation=(ref,code)=>reply({reference:ref,meeting:meetingLink(e),whatsapp:whatsappLink(e)},code);
 if(!await limit(e,'lead',ip,12,600000))return fail(429,'rate_limit');
 const lookup=()=>q('SELECT ref,request_key,fingerprint,created_at FROM leads WHERE request_key=? OR fingerprint=? ORDER BY CASE WHEN request_key=? THEN 0 ELSE 1 END LIMIT 1').bind(id,fingerprint,id).first();
 const prior=await lookup();
 if(prior)return prior.fingerprint===await fingerprintAt(prior.created_at)?confirmation(prior.ref,200):fail(409,'request_key');
 const ref='ENQ-'+crypto.randomUUID().slice(0,8).toUpperCase()+'-'+crypto.randomUUID().slice(0,4).toUpperCase();
 const row={ref,fingerprint,request_key:id,created_at:at,updated_at:at,...clean,consent_at:at,follow_up:new Date(Date.now()+86400000).toISOString()};
 const jobs=Object.entries(integrations(e)).map(([kind,enabled])=>q('INSERT INTO deliveries(ref,kind,state,updated_at) VALUES(?,?,?,?)').bind(ref,kind,enabled?'queued':e.CRM_SIMULATE==='on'?'simulated':'unconfigured',at));
 try{
 await e.DB.batch([q('INSERT INTO leads('+Object.keys(row).join(',')+') VALUES('+Object.keys(row).map(()=>'?').join(',')+')').bind(...Object.values(row)),q('INSERT INTO activities(ref,actor,kind,body,created_at) VALUES(?,?,?,?,?)').bind(ref,'System','Enquiry','Enquiry received. Follow-up scheduled for the next day.',at),...jobs]);
 }catch(err){const collision=await lookup();if(collision&&collision.fingerprint===fingerprint)return confirmation(collision.ref,200);throw err}
 if(Object.values(integrations(e)).some(Boolean)){const task=dispatch(e).catch(()=>{});if(ctx?.waitUntil)ctx.waitUntil(task);else await task}
 return confirmation(ref,201);
}
async function exportCSV(e){
 const fields=['ref','created_at','full_name','company','email','phone','country','industry','size','service','problem','budget','preference','timeline','additional','detail','stage','assignee','follow_up','locale','zone'];
 const quote=value=>{let s=String(value??'');if(/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
 const enc=new TextEncoder();let cursor=0;
 const stream=new ReadableStream({start(c){c.enqueue(enc.encode('\uFEFF'+fields.join(',')+'\r\n'))},async pull(c){
 const {results}=await e.DB.prepare('SELECT rowid AS cursor,* FROM leads WHERE rowid>? ORDER BY rowid LIMIT 100').bind(cursor).all();
 if(results.length)c.enqueue(enc.encode(results.map(x=>fields.map(k=>quote(x[k])).join(',')).join('\r\n')+'\r\n'));
 if(results.length<100)c.close();else cursor=results.at(-1).cursor;
 }});
 return new Response(stream,{headers:{...headers,'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="agency-enquiries.csv"'}});
}
export async function handleCRM(r,e,ctx){
 const url=new URL(r.url),path=url.pathname.replace(/\/$/,'')||'/';
 if(!(path==='/admin'||path.startsWith('/api/admin/')||path==='/api/leads'||path==='/api/integrations/receipt'))return null;
 try{
 if(!['GET','POST'].includes(r.method))return fail(405,'method');
 const internal=path==='/api/integrations/receipt',ip=r.headers.get('CF-Connecting-IP')||'local';
 if(r.method==='POST'&&!internal&&!trusted(r))return fail(403,'origin');
 const users=members(e),token=sessionKey(r);
 if(path==='/admin'&&r.method==='GET'&&!token)return html(login());
 if(!e?.DB)return fail(503,'database_unavailable');
 const q=e.DB.prepare.bind(e.DB);
 let payload={};
 if(r.method==='POST'){try{payload=await readBody(r)}catch{return fail(400,'invalid_request')}}
 const p=payload.data||{};
 if(path==='/api/leads')return r.method==='POST'?saveLead(r,e,ctx,p,ip).catch(()=>fail(503,'temporarily_unavailable')):fail(405,'method');
 if(internal){
 if(r.method!=='POST'||!e.CRM_WEBHOOK_SECRET)return fail(403,'unavailable');
 const ts=r.headers.get('X-Agency-Timestamp')||'';
 if(!/^\d{10}$/.test(ts)||Math.abs(Date.now()/1000-Number(ts))>300||!await verify(e.CRM_WEBHOOK_SECRET,ts+'.'+payload.raw,r.headers.get('X-Agency-Signature')))return fail(403,'signature');
 if(typeof p.id!=='string'||!/^[\w.:-]{1,160}$/.test(p.id))return fail(422,'event_id');
 await q('INSERT OR IGNORE INTO webhook_receipts(event_id,received_at) VALUES(?,?)').bind(p.id,now()).run();
 return reply({received:true});
 }
 if(path==='/api/admin/login'&&r.method==='POST'){
 if(!await limit(e,'login',ip,8,900000))return fail(429,'rate_limit');
 if(!safe(p.user,80)||!safe(p.key,256)||p.key.length<32)return fail(401,'credentials');
 const hash=await digest(p.key);if(!Object.hasOwn(users,p.user)||users[p.user].keyHash!==hash)return fail(401,'credentials');
 const issued=random();
 await q('INSERT INTO sessions(token_hash,user_id,expires) VALUES(?,?,?)').bind(await digest(issued),p.user,Date.now()+28800000).run();
 return reply({saved:true},200,{'Set-Cookie':cookie+'='+issued+'; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800'});
 }
 const session=/^[a-f0-9]{64}$/.test(token)?await q('SELECT user_id FROM sessions WHERE token_hash=? AND expires>?').bind(await digest(token),Date.now()).first():null;
 const actor=session&&Object.hasOwn(users,session.user_id)?{...users[session.user_id],id:session.user_id}:null;
 if(!actor)return path==='/admin'?html(login()):fail(401,'sign_in');
 if(path==='/admin'&&r.method==='GET')return html(await adminPage(url,e,actor,users));
 if(path==='/api/admin/export'&&r.method==='GET')return actor.role==='admin'?exportCSV(e):fail(403,'permission');
 if(r.method!=='POST')return fail(405,'method');
 if(path==='/api/admin/logout'){await q('DELETE FROM sessions WHERE token_hash=?').bind(await digest(token)).run();return reply({saved:true},200,{'Set-Cookie':cookie+'=; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'})}
 if(actor.role==='viewer')return fail(403,'permission');
 if(path==='/api/admin/dispatch'){await dispatch(e);return reply({saved:true})}
 if(path==='/api/admin/record-status'){
 const row=await q('SELECT kind FROM records WHERE id=?').bind(Number(p.id)||0).first();
 if(!row||!kinds[row.kind]?.includes(p.status))return fail(422,'record');
 await q('UPDATE records SET status=? WHERE id=?').bind(p.status,Number(p.id)).run();return reply({saved:true});
 }
 if(!safe(p.ref,50)||!await q('SELECT ref FROM leads WHERE ref=?').bind(p.ref).first())return fail(404,'enquiry');
 const at=now(),entry=(kind,body)=>q('INSERT INTO activities(ref,actor,kind,body,created_at) VALUES(?,?,?,?,?)').bind(p.ref,actor.id,kind,body,at);
 if(path==='/api/admin/update'){
 if(!stages.includes(p.stage)||(p.assignee&&!Object.hasOwn(users,p.assignee)))return fail(422,'stage');
 let follow='';if(p.follow_up){if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(p.follow_up)||Number.isNaN(Date.parse(p.follow_up+'Z')))return fail(422,'follow_up');follow=new Date(p.follow_up+'Z').toISOString()}
 await e.DB.batch([q('UPDATE leads SET stage=?,assignee=?,follow_up=?,updated_at=? WHERE ref=?').bind(p.stage,p.assignee||'',follow,at,p.ref),entry('Pipeline',p.stage+' · '+(p.assignee||'Unassigned')+' · '+(follow||'No follow-up'))]);
 }else if(path==='/api/admin/activity'){
 if(!['Internal note','Email','Phone','WhatsApp','Meeting'].includes(p.kind)||!safe(p.body,4000)||!p.body.trim())return fail(422,'activity');
 await entry(p.kind,p.body.trim()).run();
 }else if(path==='/api/admin/record'){
 if(!Object.hasOwn(kinds,p.kind)||!kinds[p.kind].includes(p.status)||!safe(p.title,160)||!p.title.trim()||!safe(p.value||'',60))return fail(422,'record');
 await e.DB.batch([q('INSERT INTO records(ref,kind,title,status,value,created_at) VALUES(?,?,?,?,?,?)').bind(p.ref,p.kind,p.title,p.status,p.value||'',at),entry(p.kind,p.title+' · '+p.status)]);
 }else return fail(404,'unknown');
 return reply({saved:true});
 }catch{return fail(503,'temporarily_unavailable')}
}
