import {agency} from './config.mjs';
import {esc as h, stages,kinds} from './crm-fields.mjs';
import {integrations} from './crm-integrations.mjs';
const opts=(values,active)=>values.map(v=>'<option '+(v===active?'selected':'')+'>'+h(v)+'</option>').join('');
const stamp=s=>h((s||'').replace('T',' ').slice(0,16));
const link=r=>'<a href="/admin?ref='+encodeURIComponent(r)+'">'+h(r)+'</a>';
const field=(title,control)=>'<label>'+title+control.replace(/^<(input|select|textarea)\b/,'<$1 aria-label="'+h(title)+'"')+'</label>';
const form=(action,fields,button)=>'<form method="post" action="'+action+'" data-action="'+action+'" class="crm-admin-form">'+fields+'<button>'+button+'</button><p role="alert"></p></form>';
const table=(labels,rows)=>'<div class="crm-table"><table><thead><tr>'+labels.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const empty='<p class="crm-empty">No matching records.</p>';
export function frame(title,body){return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+h(title)+' · '+h(agency.fullName)+'</title><link rel="icon" href="'+h(agency.mark)+'"><link rel="stylesheet" href="/crm.css"><script type="module" src="/crm.js"></script></head><body class="crm-admin"><header><a href="/en"><img src="'+h(agency.mark)+'" width="26" height="26" alt="" style="vertical-align:middle"> '+h(agency.name)+'</a><strong>Agency workspace</strong></header><main>'+body+'</main></body></html>'}
export function login(){return frame('Sign in','<article class="crm-login"><h1>Team sign in</h1>'+form('/api/admin/login',field('Team ID','<input name="user" autocomplete="username" required maxlength="80">')+field('Access key','<input name="key" type="password" autocomplete="current-password" required maxlength="256">'),'Sign in')+'</article>')}
export async function adminPage(url,e,actor,users){
 const q=e.DB.prepare.bind(e.DB),view=url.searchParams.get('view')||'Overview',ref=url.searchParams.get('ref'),editable=actor.role!=='viewer';
 const nav=['Overview','Leads','Pipeline','Follow-ups','Clients','Proposals','Projects','Payments','Analytics','Automation logs','Settings'].map(v=>'<a '+(v===view?'aria-current="page"':'')+' href="?view='+encodeURIComponent(v)+'">'+v+'</a>').join('');
 let body='';
 if(ref){
 const x=await q('SELECT * FROM leads WHERE ref=?').bind(ref).first();
 if(!x)return frame('Enquiry','<p>Enquiry not found.</p><a href="/admin">Return to overview</a>');
 const activities=(await q('SELECT * FROM activities WHERE ref=? ORDER BY id DESC LIMIT 250').bind(ref).all()).results;
 const records=(await q('SELECT * FROM records WHERE ref=? ORDER BY id DESC').bind(ref).all()).results;
 body='<h1>'+h(x.company)+'</h1><p>'+h(ref)+' · Received '+stamp(x.created_at)+' UTC</p><div class="crm-summary">'+Object.entries({Contact:x.full_name,Email:x.email,Phone:x.phone,Country:x.country,Industry:x.industry,Size:x.size,Service:x.service,Budget:x.budget,Timeline:x.timeline,Preference:x.preference,'Time zone':x.zone,'Workflow details':x.detail,'Requirements / solution summary':x.problem,'Additional information':x.additional,Stage:x.stage,Assignee:x.assignee,'Next follow-up (UTC)':x.follow_up}).map(([k,v])=>'<div><strong>'+k+'</strong><p>'+h(v||'—')+'</p></div>').join('')+'</div>';
 if(editable){
 const hid='<input type="hidden" name="ref" value="'+h(ref)+'">';
 body+='<h2>Pipeline and follow-up</h2>'+form('/api/admin/update',hid+field('Stage','<select name="stage">'+opts(stages,x.stage)+'</select>')+field('Owner','<select name="assignee"><option value="">Unassigned</option>'+opts(Object.keys(users),x.assignee)+'</select>')+field('Follow-up time (UTC)','<input type="datetime-local" name="follow_up" value="'+h(x.follow_up.slice(0,16))+'">'),'Save changes')+'<h2>Record an interaction</h2>'+form('/api/admin/activity',hid+field('Type','<select name="kind">'+opts(['Internal note','Email','Phone','WhatsApp','Meeting'])+'</select>')+field('Details','<textarea name="body" required maxlength="4000"></textarea>'),'Add entry');
 body+='<h2>Add a business record</h2>'+form('/api/admin/record',hid+field('Type','<select name="kind" data-record-kind>'+opts(Object.keys(kinds))+'</select>')+field('Description','<input name="title" required maxlength="160">')+field('Status','<select name="status" data-record-status data-options="'+h(JSON.stringify(kinds))+'">'+opts(kinds.Client)+'</select>')+field('Amount and currency, if applicable','<input name="value" maxlength="60">'),'Create record');
 }
 body+='<h2>Activity history</h2>'+(activities.length?table(['When (UTC)','Author','Activity','Details'],activities.map(a=>[stamp(a.created_at),h(a.actor),h(a.kind),h(a.body)])):empty)+'<h2>Related records</h2>'+(records.length?table(['Type','Title','Status','Value'],records.map(a=>[h(a.kind),h(a.title),h(a.status),h(a.value)])):empty);
 }else if(view==='Settings'){
 body='<h1>Settings</h1><p>Signed in as '+h(actor.id)+' · '+h(actor.role)+'</p><h2>Configured integrations</h2>'+table(['Adapter','Configuration'],Object.entries(integrations(e)).map(([k,v])=>[h(k),v?'Enabled':'Disabled']))+'<p>Team membership, access roles and secrets are managed in the deployment environment.</p>';
 }else if(view==='Automation logs'){
 const logs=(await q('SELECT * FROM deliveries ORDER BY id DESC LIMIT 200').all()).results;
 body='<h1>Automation logs</h1>'+(editable?form('/api/admin/dispatch','','Process due deliveries'):'')+(logs.length?table(['Enquiry','Adapter','Status','Attempts','Updated (UTC)'],logs.map(v=>[link(v.ref),h(v.kind),h(v.state),h(v.attempts),stamp(v.updated_at)])):empty);
 }else if(['Clients','Projects','Proposals','Payments'].includes(view)){
 const kind=view.slice(0,-1);
 const rows=(await q('SELECT * FROM records WHERE kind=? ORDER BY id DESC LIMIT 250').bind(kind).all()).results;
 body='<h1>'+view+'</h1><p>Add records from the related enquiry.</p>'+(rows.length?table(['Enquiry','Description','Status','Amount / currency'],rows.map(r=>[link(r.ref),h(r.title),editable?form('/api/admin/record-status','<input type="hidden" name="id" value="'+r.id+'"><select name="status" aria-label="Record status">'+opts(kinds[kind],r.status)+'</select>','Update'):h(r.status),h(r.value)])):empty);
 }else if(view==='Analytics'||view==='Overview'||view==='Pipeline'){
 const cols=view==='Analytics'?['country','service']:['stage'];
 body='<h1>'+view+'</h1>';
 for(const col of cols){
 const rows=(await q('SELECT '+col+' AS category,COUNT(*) AS count FROM leads GROUP BY '+col+' ORDER BY count DESC').all()).results;
 if(view==='Overview')body+='<div class="crm-metric"><b>'+rows.reduce((n,r)=>n+r.count,0)+'</b><span>Total enquiries</span></div>';
 body+='<h2>Enquiries by '+col+'</h2>'+(rows.length?table([col,'Enquiries'],rows.map(r=>[col==='stage'?'<a href="?view=Leads&amp;stage='+encodeURIComponent(r.category)+'">'+h(r.category)+'</a>':h(r.category),h(r.count)])):empty);
 }
 }else{
 const term=(url.searchParams.get('q')||'').slice(0,120), stage=url.searchParams.get('stage')||'';
 const page=Math.max(1,Math.min(100000,parseInt(url.searchParams.get('page'))||1));
 const query="SELECT * FROM leads WHERE (?='' OR stage=?) AND (instr(lower(company||' '||full_name||' '||email||' '||ref||' '||country||' '||service),lower(?))>0)"+(view==='Follow-ups'?" AND follow_up<>'' ORDER BY follow_up":" ORDER BY created_at DESC")+" LIMIT 51 OFFSET ?";
 const rows=(await q(query).bind(stage,stage,term,(page-1)*50).all()).results;
 body='<h1>'+h(view==='Follow-ups'?view:'Lead management')+'</h1><form class="crm-admin-form"><input type="hidden" name="view" value="'+h(view)+'">'+field('Search enquiries','<input name="q" value="'+h(term)+'">')+field('Pipeline stage','<select name="stage"><option value="">All stages</option>'+opts(stages,stage)+'</select>')+'<button>Apply filters</button></form>'+(actor.role==='admin'?'<p><a href="/api/admin/export">Download lead CSV</a></p>':'')+(rows.length?table(['Reference','Company','Country','Service','Stage','Follow-up (UTC)'],rows.slice(0,50).map(x=>[link(x.ref),h(x.company),h(x.country),h(x.service),h(x.stage),stamp(x.follow_up)])):empty);
 const pg=n=>{const u=new URL(url);u.searchParams.set('page',n);return h(u.pathname+u.search)};
 if(page>1)body+='<a href="'+pg(page-1)+'">Previous page</a> ';
 if(rows.length>50)body+='<a href="'+pg(page+1)+'">Next page</a>';
 }
 return frame('Agency dashboard','<nav aria-label="Workspace sections">'+nav+'</nav>'+body+form('/api/admin/logout','','Sign out'));
}

