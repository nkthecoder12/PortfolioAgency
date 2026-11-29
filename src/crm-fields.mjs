import {agency} from './config.mjs';
const serviceNames=Object.values(agency.services);
export const choices = {
  size: ['1–10','11–50','51–200','201+'],
  service: ['Custom software & SaaS','Websites & portals','Business automation','AI agents','API integrations','Maintenance & support','Business audit','Discovery call'],
  budget: ['Still exploring','Under USD 2,500','USD 2,500–10,000','USD 10,000–50,000','USD 50,000+'],
  preference: ['Email','WhatsApp','Phone','Video meeting'],
  timeline: ['Exploring options','Within one month','1–3 months','3–6 months','6+ months']
};
export const arChoices = {
  service:['البرمجيات المخصصة والمنتجات السحابية','المواقع والبوابات','أتمتة الأعمال','وكلاء الذكاء الاصطناعي','تكامل الأنظمة','الصيانة والدعم','مراجعة عمليات الأعمال','اجتماع استكشافي'],
  budget:['لم تتحدد بعد','أقل من ٢٬٥٠٠ دولار أمريكي','٢٬٥٠٠–١٠٬٠٠٠ دولار أمريكي','١٠٬٠٠٠–٥٠٬٠٠٠ دولار أمريكي','أكثر من ٥٠٬٠٠٠ دولار أمريكي'],
  preference:['البريد الإلكتروني','واتساب','الهاتف','اجتماع مرئي'],
  timeline:['نستكشف الخيارات','خلال شهر','من شهر إلى ثلاثة أشهر','من ثلاثة إلى ستة أشهر','بعد ستة أشهر أو أكثر']
};
export const labels={
full_name:['Full name','الاسم الكامل'],company:['Company name','اسم الشركة'],email:['Business email','البريد الإلكتروني للعمل'],phone:['Phone with country code','الهاتف مع رمز الدولة'],country:['Country','الدولة'],industry:['Industry','القطاع'],size:['Company size','حجم الشركة'],service:['Required service','الخدمة المطلوبة'],problem:['Which business problem would you like to solve?','ما المشكلة التي ترغب في حلها؟'],budget:['Estimated budget range','نطاق الميزانية المتوقع'],preference:['Preferred contact method','وسيلة التواصل المفضلة'],timeline:['Expected timeline','الإطار الزمني المتوقع'],additional:['Additional information','معلومات إضافية'],detail:['Which systems or processes are involved?','ما الأنظمة أو العمليات المعنية؟']};
export const prompts=[
['What should the first version do?','ما الوظيفة الأهم للإصدار الأول؟'],
['Who will use the website or portal?','من سيستخدم الموقع أو البوابة؟'],
['Which task do you repeat most often?','ما المهمة التي تتكرر أكثر من غيرها؟'],
['Which questions should the agent handle?','ما الأسئلة التي ينبغي للوكيل التعامل معها؟'],
['Which applications need to share data?','ما التطبيقات التي تحتاج إلى تبادل البيانات؟'],
['Which system needs ongoing support?','أي نظام يحتاج إلى دعم مستمر؟'],
['Which process should we review first?','أي عملية ينبغي أن نراجعها أولاً؟'],
['What would you like to discuss?','ما الموضوع الذي تود مناقشته؟']];
export const stages=['New','Contacted','Interested','Meeting Scheduled','Proposal Sent','Negotiation','Won','Lost'];
export const kinds={Client:['Active','Paused','Closed'],Proposal:['Draft','Sent','Accepted','Declined'],Project:['Planned','In progress','Delivered','Paused'],Payment:['Expected','Invoiced','Received','Overdue']};
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderContact(lang,url){
 const i=Number(lang==='ar'), t=(en,ar)=>i?ar:en, u=new URL(url,'https://local.invalid');
 const requested=u.searchParams.get('service')||'';
 const aliases=['Custom Software & SaaS','Websites & Web Applications','Business Process Automation','AI Agents & Intelligent Systems','API & Software Integrations','Maintenance & Technology Support'];
 const selected=choices.service[aliases.indexOf(requested)]||requested, brief=(u.searchParams.get('brief')||'').slice(0,4000);
 const preferred=({call:'Phone',whatsapp:'WhatsApp'})[u.searchParams.get('method')]||'';
 const field=key=>{
 const optional=['phone','additional','detail'].includes(key);
 const req=optional?'':'required'; const name='name="'+key+'" '+req;
 let control='';
 if(choices[key]) control='<select '+name+'><option value="">'+t('Select an option','اختر من القائمة')+'</option>'+choices[key].map((v,n)=>'<option value="'+esc(v)+'" '+((key==='preference'&&v===preferred)||(key==='service'&&v===selected)?'selected':'')+'>'+esc((key==='service'&&serviceNames[n]?.[i])||(i&&arChoices[key]?arChoices[key][n]:v))+'</option>').join('')+'</select>';
 else if(['problem','additional','detail'].includes(key)) control='<textarea '+name+' rows="'+(key==='problem'?4:2)+'" maxlength="4000" '+(key==='problem'?'minlength="10"':'')+'>'+esc(key==='problem'?brief:'')+'</textarea>';
 else control='<input '+name+' type="'+(key==='email'?'email':key==='phone'?'tel':'text')+'" maxlength="'+(key==='phone'?30:160)+'" autocomplete="'+({full_name:'name',company:'organization',email:'email',phone:'tel',country:'country-name'}[key]||'off')+'" '+(key==='phone'?'placeholder="+1 202 555 0100"':'')+'>';
 return '<label class="'+(['problem','detail','additional'].includes(key)?'crm-wide':'')+'"><span '+(key==='detail'?'data-service-prompt':'')+'>'+esc(labels[key][i])+(optional?' <small>('+t('optional','اختياري')+')</small>':'')+'</span>'+control+'</label>';
 };
 const sections=[
  [t('Your details','بيانات التواصل'),['full_name','company','email','phone','country','industry','size']],
  [t('Project scope','نطاق المشروع'),['service','problem','detail','budget','timeline','preference','additional']]
 ];
 const fields=sections.map(([title,keys])=>'<fieldset class="crm-block"><legend>'+title+'</legend><div class="crm-grid">'+keys.map(field).join('')+'</div></fieldset>').join('');
 return '<div class="crm-public" data-lang="'+lang+'"><noscript>'+t('Enable JavaScript to submit your enquiry securely.','يرجى تفعيل جافاسكربت لإرسال استفسارك بأمان.')+'</noscript><form id="enquiry" method="post" action="/api/leads" data-prompts="'+esc(JSON.stringify(Object.fromEntries(choices.service.map((v,n)=>[v,prompts[n][i]]))))+'">'+fields+'<div class="crm-trap" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div><label class="crm-consent"><input required type="checkbox" name="consent"><span>'+t('I agree that '+esc(agency.fullName)+' may store these details and contact me about this enquiry.','أوافق على تخزين '+esc(agency.fullName)+' لهذه البيانات والتواصل معي بشأن هذا الاستفسار.')+'</span></label><p class="crm-note">'+t('Your project details are available to authorized team members for scoping and follow-up.','تتاح تفاصيل مشروعك لأعضاء الفريق المخولين لتحديد النطاق والمتابعة.')+'</p><p role="alert" class="crm-error"></p><button class="crm-btn" type="submit">'+t('Send project enquiry','إرسال استفسار المشروع')+'</button></form><section id="enquiry-confirmation" hidden tabindex="-1"></section></div>';
}
export function sanitize(input){
 const clean={}; const limits={phone:30,email:160,problem:4000,additional:4000,detail:4000};
 for(const key of Object.keys(labels)){
 const val=input[key]??'';
 if(typeof val!=='string'||val.trim().length>(limits[key]||160)) return {error:key};
 clean[key]=val.trim();
 if(!clean[key]&&!['phone','additional','detail'].includes(key)) return {error:key};
 if(choices[key]&&!choices[key].includes(clean[key])) return {error:key};
 }
 clean.email=clean.email.toLowerCase();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email))return {error:'email'};
 if(clean.phone&&!/^\+[1-9]\d{6,14}$/.test(clean.phone.replace(/[ ()-]/g,'')))return {error:'phone'};
 if(!clean.phone&&['Phone','WhatsApp'].includes(clean.preference))return {error:'phone'};
 if(clean.problem.length<10)return {error:'problem'};
 if(input.consent!==true)return {error:'consent'};
 if(input.website)return {error:'website'};
 clean.locale=input.locale==='ar'?'ar':'en';
 clean.zone=typeof input.zone==='string'?input.zone.slice(0,80):'UTC';
 try{new Intl.DateTimeFormat('en',{timeZone:clean.zone})}catch{clean.zone='UTC'}
 return {clean};
}
