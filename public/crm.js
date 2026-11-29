const root=document.querySelector('.crm-public');
if(root){
 const form=root.querySelector('#enquiry'),confirmation=root.querySelector('#enquiry-confirmation'),err=form.querySelector('[role="alert"]'),ar=root.dataset.lang==='ar';
 const t=(en,arabic)=>ar?arabic:en;
 const fields=form.elements,phone=fields.phone;
 let key=crypto.randomUUID();
 function adapt(){phone.required=['WhatsApp','Phone'].includes(fields.preference.value);const prompt=form.querySelector('[data-service-prompt]');const text=JSON.parse(form.dataset.prompts)[fields.service.value];if(text)prompt.textContent=text+' '+t('(optional)','(اختياري)')}
 function validate(input){
 input.setCustomValidity('');
 if(input.validity.valueMissing)input.setCustomValidity(t('Please complete this field.','يرجى تعبئة هذا الحقل.'));
 else if(input.validity.typeMismatch)input.setCustomValidity(t('Enter a valid email address.','أدخل بريداً إلكترونياً صالحاً.'));
 else if(input===phone&&phone.value&&!/^\+[1-9]\d{6,14}$/.test(phone.value.replace(/[ ()-]/g,'')))input.setCustomValidity(t('Include your country code, for example +96512345678.','أدخل رقمك مع رمز الدولة، مثل ‎+96512345678.'));
 else if(input.name==='problem'&&input.value.trim().length<10)input.setCustomValidity(t('Describe the problem in at least 10 characters.','صف المشكلة بعشرة أحرف على الأقل.'));
 }
 const check=()=>Array.from(fields).filter(x=>x.matches('input,select,textarea')).forEach(validate);
 adapt();form.noValidate=true;
 form.addEventListener('change',()=>{adapt();key=crypto.randomUUID()});
 form.addEventListener('input',e=>{if(e.target.setCustomValidity)e.target.setCustomValidity('');key=crypto.randomUUID()});
 form.addEventListener('submit',async e=>{
 e.preventDefault();check();if(!form.reportValidity())return;
 const button=e.submitter||form.querySelector('button'),label=button.textContent;button.disabled=true;button.textContent=t('Saving enquiry…','جارٍ حفظ الاستفسار…');err.textContent='';
 try{
 const body=Object.fromEntries(new FormData(form));body.consent=fields.consent.checked;body.zone=Intl.DateTimeFormat().resolvedOptions().timeZone;body.locale=ar?'ar':'en';
 const res=await fetch('/api/leads',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':key},body:JSON.stringify(body)});
 const json=await res.json();
 if(!res.ok){if(res.status===422&&fields[json.error]){fields[json.error].setCustomValidity(t('Please check this field.','يرجى التحقق من هذا الحقل.'));fields[json.error].reportValidity();return}throw Error(res.status===429?'rate':'save')}
 if(!json.reference)throw Error('save');
 form.hidden=true;confirmation.hidden=false;confirmation.replaceChildren();
 function add(tag,text){const node=document.createElement(tag);node.textContent=text;confirmation.append(node);return node}
 add('h2',t('Your enquiry has been saved.','تم حفظ استفسارك.'));
 add('p',t('Keep this reference for your conversation with our team.','احتفظ بهذا الرقم عند التواصل مع فريقنا.'));
 add('strong',json.reference);
 for(const [href,title] of [[json.meeting,t('Book a discovery meeting','احجز اجتماعاً استكشافياً')],[json.whatsapp,t('Continue on WhatsApp','تابع عبر واتساب')]])if(href){const a=add('a',title);a.href=href;a.className='crm-btn';a.rel='noopener noreferrer'}
 const back=add('a',t('Back to the homepage','العودة إلى الصفحة الرئيسية'));back.href='/'+(ar?'ar':'en');confirmation.focus();
 }catch(error){err.textContent=error.message==='rate'?t('Too many attempts. Please try again in ten minutes.','محاولات كثيرة. يرجى المحاولة بعد عشر دقائق.'):t('We could not confirm that your enquiry was saved. Your details are still here. Please retry.','تعذر تأكيد حفظ استفسارك. لا تزال بياناتك هنا. يرجى إعادة المحاولة.')}
 finally{button.disabled=false;button.textContent=label}
 });
}
document.querySelectorAll('.crm-admin-form[data-action]').forEach(form=>{
 form.addEventListener('submit',async e=>{e.preventDefault();const button=form.querySelector('button'),alert=form.querySelector('[role="alert"]');button.disabled=true;alert.textContent='';
 try{const response=await fetch(form.dataset.action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});
 if(!response.ok){const data=await response.json();throw Error(({credentials:'Check your team ID and access key.',rate_limit:'Too many attempts. Try again in fifteen minutes.',sign_in:'Your session expired. Reload to sign in.',permission:'Your role does not allow this action.',temporarily_unavailable:'The workspace is temporarily unavailable.'})[data.error]||'Check your entries and try again.')}
 location.reload();
 }catch(error){alert.textContent=error.message;button.disabled=false}
 });
});
const recordType=document.querySelector('[data-record-kind]');
if(recordType)recordType.addEventListener('change',()=>{const status=document.querySelector('[data-record-status]');status.replaceChildren(...JSON.parse(status.dataset.options)[recordType.value].map(v=>new Option(v,v)))});

