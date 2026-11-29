import {agency} from './config.mjs';
const enc=new TextEncoder();
export const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
export const digest=async s=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
export async function sign(secret,data){const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return hex(await crypto.subtle.sign('HMAC',key,enc.encode(data)))}
export async function verify(secret,data,signature){
 if(!/^[a-f0-9]{64}$/i.test(signature||''))return false;
 const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
 return crypto.subtle.verify('HMAC',key,Uint8Array.from(signature.match(/../g),x=>parseInt(x,16)),enc.encode(data));
}
export function integrations(e){return {
 webhook:!!(e.CRM_WEBHOOK_URL&&e.CRM_WEBHOOK_SECRET),internal_email:!!(e.RESEND_API_KEY&&e.CRM_EMAIL_FROM&&e.CRM_TEAM_EMAIL),
 client_email:!!(e.RESEND_API_KEY&&e.CRM_EMAIL_FROM&&e.CRM_ACKNOWLEDGEMENTS==='on'),
 whatsapp:!!(e.WHATSAPP_ACCESS_TOKEN&&/^\d+$/.test(e.WHATSAPP_PHONE_ID||'')&&/^\d+$/.test(e.CRM_TEAM_WHATSAPP||'')&&e.WHATSAPP_TEMPLATE&&/^v\d+\.\d+$/.test(e.WHATSAPP_GRAPH_VERSION||''))
}}
export function meetingLink(e){try{const url=new URL(e.CRM_MEETING_URL||agency.meetingUrl);return url.protocol==='https:'?url.href:null}catch{return null}}
export function whatsappLink(e){const number=e.CRM_WHATSAPP_NUMBER||agency.whatsapp||'';return /^[1-9]\d{6,14}$/.test(number)?'https://wa.me/'+number:null}
export async function dispatch(e,limit=8){
 const now=Date.now(),q=e.DB.prepare.bind(e.DB);
 const {results}=await q("SELECT * FROM deliveries WHERE state IN ('queued','retry','sending') AND next_run<=? ORDER BY id LIMIT ?").bind(now,limit).all();
 for(const row of results){
 const claim=await q("UPDATE deliveries SET state='sending',attempts=attempts+1,next_run=? WHERE id=? AND attempts=? AND next_run<=? AND state IN ('queued','retry','sending')").bind(now+120000,row.id,row.attempts,now).run();
 if(!claim.meta.changes)continue;
 let state='delivered';
 try{
 if(!integrations(e)[row.kind])throw Error('unconfigured');
 const lead=await q('SELECT * FROM leads WHERE ref=?').bind(row.ref).first();
 const key=row.ref+'-'+row.kind; let url,body,headers={'Content-Type':'application/json','Idempotency-Key':key};
 if(row.kind==='webhook'){
 url=new URL(e.CRM_WEBHOOK_URL);if(url.protocol!=='https:')throw Error('https required');
 const timestamp=String(Math.floor(Date.now()/1000));
 body=JSON.stringify({event:'agency.enquiry.created',id:key,enquiry:{ref:lead.ref,name:lead.full_name,email:lead.email,company:lead.company,service:lead.service,country:lead.country,problem:lead.problem,follow_up:lead.follow_up}});
 headers['X-Agency-Timestamp']=timestamp;headers['X-Agency-Signature']=await sign(e.CRM_WEBHOOK_SECRET,timestamp+'.'+body);
 } else if(row.kind==='whatsapp'){
 url='https://graph.facebook.com/'+e.WHATSAPP_GRAPH_VERSION+'/'+e.WHATSAPP_PHONE_ID+'/messages';
 headers.Authorization='Bearer '+e.WHATSAPP_ACCESS_TOKEN;
 body=JSON.stringify({messaging_product:'whatsapp',to:e.CRM_TEAM_WHATSAPP,type:'template',template:{name:e.WHATSAPP_TEMPLATE,language:{code:e.WHATSAPP_TEMPLATE_LANGUAGE||'en_US'},components:[{type:'body',parameters:[{type:'text',text:row.ref}]}]}});
 }else{
 url='https://api.resend.com/emails';headers.Authorization='Bearer '+e.RESEND_API_KEY;
 const internal=row.kind==='internal_email', ar=lead.locale==='ar';
 body=JSON.stringify({from:e.CRM_EMAIL_FROM,to:[internal?e.CRM_TEAM_EMAIL:lead.email],subject:agency.name+' · '+(internal?'New project enquiry '+row.ref:ar?'تم استلام استفسارك '+row.ref:'Your project enquiry '+row.ref),text:internal?'Review '+row.ref+' in the agency dashboard.':ar?'شكراً لتواصلك. تم حفظ استفسارك برقم '+row.ref+'.':'Thank you for contacting us. Your enquiry was saved under reference '+row.ref+'.'});
 }
 const response=await fetch(url,{method:'POST',headers,body,redirect:'error',signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw Error('provider failure');
 }catch{state=row.attempts>=4?'failed':'retry'}
 await q('UPDATE deliveries SET state=?,next_run=?,updated_at=? WHERE id=? AND attempts=?').bind(state,Date.now()+60000*2**row.attempts,new Date().toISOString(),row.id,row.attempts+1).run();
 }
}

