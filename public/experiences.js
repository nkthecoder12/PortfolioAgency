import { workflows, currencies, questions, industries, problemRows, risk, inputs, rtl, escapeHTML as h } from './experience-data.js';

const tx = (lang,en,ar) => lang === 'ar' ? ar : en;
const number = (value,lang,digits=1)=>new Intl.NumberFormat(lang,{maximumFractionDigits:digits}).format(value);
const group = (title,body)=>`<div class="xp-group"><h3>${h(title)}</h3>${body}</div>`;
const list = values=>`<ul>${values.map(v=>`<li>${h(v)}</li>`).join('')}</ul>`;
const link = (href,label)=>`<a class="xp-action" href="${h(href)}">${h(label)}</a>`;

export function estimate(values) {
  for (const [key,, ,min,max] of inputs) {
    const v=values[key];
    if (typeof v!=='number' || !Number.isFinite(v) || v<min || v>max) return null;
  }
  if (![values.employees,values.days].every(Number.isInteger)) return null;
  const repetitive=values.employees*values.hours*values.days;
  const recovered=repetitive*values.automation/100;
  const gross=recovered*values.cost;
  const net=gross-values.maintenance;
  const year=net*12;
  return { repetitive,recovered,annualHours:recovered*12,gross,net,year,
    payback:net>0 ? values.investment/net : null,
    roi:values.investment>0 ? 100*(year-values.investment)/values.investment : null };
}

function roiResult(values,currency,lang) {
  const r=estimate(values);
  const x=(en,ar)=>tx(lang,en,ar);
  if (!r || !currencies.includes(currency)) return `<p role="status">${x('Enter valid values in every field to see an estimate.','أدخل قيمًا صالحة في جميع الحقول لعرض التقدير.')}</p>`;
  const money=v=>new Intl.NumberFormat(lang,{style:'currency',currency}).format(v);
  const item=(k,v)=>`<div><dt>${k}</dt><dd>${v}</dd></div>`;
  return `<div class="xp-roi-key"><span>${x('Annual value after running costs','القيمة السنوية بعد تكاليف التشغيل')}</span><strong>${money(r.year)}</strong></div>
  <svg class="xp-chart" aria-hidden="true" viewBox="0 0 100 8" preserveAspectRatio="none"><rect width="${r.repetitive?values.automation:0}" height="8"/></svg><div class="xp-legend"><span>${x('Recovered','مستعاد')} · ${number(r.recovered,lang)} ${x('h','س')}</span><span>${x('Remaining','متبقٍّ')} · ${number(r.repetitive-r.recovered,lang)} ${x('h','س')}</span></div>
  <dl class="xp-metrics">${item(x('Repetitive hours / month','ساعات العمل المتكرر شهريًا'),number(r.repetitive,lang))}
  ${item(x('Recovered hours / year','الساعات المستعادة سنويًا'),number(r.annualHours,lang))}
  ${item(x('Recovered time value / month','قيمة الوقت المستعاد شهريًا'),money(r.gross))}
  ${item(x('Estimated payback','مدة استرداد الاستثمار'),r.payback===null?x('No positive monthly return','لا يوجد عائد شهري موجب'):number(r.payback,lang)+' '+x('months','شهر'))}
  ${item(x('First-year ROI on upfront investment','عائد السنة الأولى على الاستثمار الأولي'),r.roi===null?x('No upfront investment','لا يوجد استثمار أولي'):number(r.roi,lang)+'%')}</dl>`;
}

function roiView(lang,currency) {
  const x=(en,ar)=>tx(lang,en,ar);
  const defaults=Object.fromEntries(inputs.map(([key,,value])=>[key,value]));
  return `<div class="xp-grid"><form class="xp-form" data-roi-form><h2>${x('Your working assumptions','افتراضات التقدير')}</h2>
  <div class="xp-fields">${inputs.map(([key,label,value,min,max,step])=>`<label>${label[lang]}<input required type="number" name="${key}" value="${value}" min="${min}" max="${max}" step="${step}"></label>`).join('')}
  <label>${x('Business currency','عملة النشاط')}<select name="currency">${currencies.map(c=>`<option${c===currency?' selected':''}>${c}</option>`).join('')}</select></label></div>
  <small>${x('Currency sets the denomination. Enter all costs in the selected currency.','تحدد العملة وحدة عرض المبالغ. أدخل جميع التكاليف بالعملة المختارة.')}</small></form>
  <section class="xp-result"><div data-roi-result aria-live="polite">${roiResult(defaults,currency,lang)}</div>
  <p>${risk[lang]}</p>${link('/'+lang+'/contact?service=Business%20audit&brief='+encodeURIComponent(x('I would like a personalized business automation audit.','أرغب في تقييم مخصص لأتمتة أعمالي.')),x('Request a business audit','طلب تقييم للأعمال'))}</section></div>`;
}

export function recommend(answers,lang='en') {
  lang=rtl(lang);
  const x=(en,ar)=>tx(lang,en,ar);
  const keys=questions.map(q=>{
    const selection=answers?.[q.key];
    const ids=Array.isArray(selection)?selection:[selection];
    return q.options.filter(o=>ids.includes(o.id));
  });
  if(keys.some((k,i)=>k.length===0 || (!questions[i].multi && k.length!==1))) return null;
  const [sector,size,problems,tools,outcomes]=keys;
  const match=industries.find(i=>i[0]===sector[0].id);
  if(!match) return null;
  const rows=problemRows.filter(row=>problems.some(p=>p.id===row[0]));
  const ar=lang==='ar'?1:0;
  const connected=tools.some(o=>['crm','custom'].includes(o.id));
  const integrate=connected?x('Check the existing system’s API and connect a single source of truth.','مراجعة واجهة النظام الحالي وربط البيانات بمصدر موحد.'):
    x('Clean and import a small sample of current records.','تنظيم عينة صغيرة من السجلات الحالية واستيرادها.');
  const scale=size[0].id==='large'?x('Pilot with one department before a wider rollout.','تجربة الحل في قسم واحد قبل تعميمه.'):x('Pilot with the people who run the daily workflow.','تجربة الحل مع الفريق المسؤول عن سير العمل اليومي.');
  const translated=objs=>objs.map(o=>o.label[lang]);
  const milestones=[integrate,scale,x('Review the selected outcomes with your team before expanding.','مراجعة النتائج المختارة مع الفريق قبل توسيع النطاق.')];
  return [
    [x('Business context','سياق العمل'),[...translated(sector),...translated(size)]],
    [x('Current problems','المشكلات الحالية'),translated(problems)],
    [x('Existing tools','الأدوات الحالية'),translated(tools)],
    [x('Desired outcomes','النتائج المطلوبة'),translated(outcomes)],
    [x('Recommended software','البرنامج المقترح'),[match[3+ar]]],
    [x('Suggested modules','الوحدات المقترحة'),rows.map(r=>r[3+ar])],
    [x('Recommended automations','الأتمتة المقترحة'),rows.map(r=>r[5+ar])],
    [x('Implementation phases','مراحل التنفيذ'),milestones],
    [x('Expected benefits','الفوائد المتوقعة'),rows.map(r=>r[7+ar])],
    [x('Engagement model','نموذج التعاون'),[connected?x('Existing system integration','تكامل النظام الحالي'):rows.length===1?x('Start with a single workflow.','البدء بمسار عمل واحد.'):x('Start with one module and expand after the pilot.','البدء بوحدة واحدة ثم التوسع بعد التجربة.')]]
  ];
}
function finderQuestion(index,answers,lang) {
  const q=questions[index],x=(en,ar)=>tx(lang,en,ar);
  const ids=answers[q.key] || [];
  return `<form data-xp-finder-form><div class="xp-progress" aria-hidden="true">${questions.map((_,i)=>`<i class="${i<=index?'xp-on':''}"></i>`).join('')}</div>
    <span class="xp-meta">${x('Step','الخطوة')} ${number(index+1,lang)} / ${number(questions.length,lang)}</span>
    <fieldset><legend tabindex="-1">${q.name[lang]}</legend><p>${q.multi?x('Select all that apply.','اختر كل ما ينطبق.'):x('Choose one option.','اختر خيارًا واحدًا.')}</p>
    <div class="xp-options">${q.options.map(o=>`<label><input type="${q.multi?'checkbox':'radio'}" name="choice" value="${o.id}"${ids.includes(o.id)?' checked':''}> ${o.label[lang]}</label>`).join('')}</div></fieldset>
    <p role="alert" data-xp-error></p><div class="xp-buttons">${index?`<button type="button" data-prev>${x('Back','السابق')}</button>`:''}<button class="xp-action" type="submit">${index<questions.length-1?x('Continue','متابعة'):x('Generate recommendation','إنشاء التوصية')}</button></div></form>`;
}
function finderResult(result,lang,phone) {
  const x=(en,ar)=>tx(lang,en,ar);
  const summary=result.map(([k,values])=>k+' — '+values.join(', ')).join('\n');
  const dest='/'+lang+'/contact?brief='+encodeURIComponent(summary);
  const wa=/^[1-9]\d{6,14}$/.test(phone||'')?link('https://wa.me/'+phone+'?text='+encodeURIComponent(summary),x('Continue on WhatsApp','المتابعة عبر واتساب')):'';
  return `<div data-xp-summary><h2 tabindex="-1">${x('Your solution brief','موجز الحل المقترح')}</h2><div class="xp-summary">${result.map(([k,v])=>group(k,list(v))).join('')}</div></div>
    <div class="xp-buttons"><button data-edit>${x('Edit selections','تعديل الاختيارات')}</button><button data-print>${x('Print / save PDF','طباعة / حفظ PDF')}</button><button data-download>${x('Download brief','تنزيل الموجز')}</button>
    ${link(dest,x('Send requirements','إرسال المتطلبات'))}${link(dest+'&method=call&service=Discovery%20call',x('Request discovery call','طلب مكالمة استكشافية'))}${wa||link(dest+'&method=whatsapp',x('Request WhatsApp follow-up','طلب متابعة عبر واتساب'))}</div>`;
}
function demoPanel(w,done,lang,running) {
  const x=(en,ar)=>tx(lang,en,ar);
  const status=done===w.steps.length?x('Complete','مكتمل'):running?x('Running','قيد التشغيل'):x('Ready','جاهز');
  return `<div class="xp-console-head"><span>${w.system[lang]}</span><strong>${status}</strong></div>
  <div class="xp-console-body"><div class="xp-record"><span>${x('Sample record','سجل تجريبي')}</span><code>${w.record}</code></div>
  <ol class="xp-steps">${w.steps.map((s,i)=>`<li class="${i<done?'xp-done':i===done&&running?'xp-current':''}"><span aria-hidden="true">${i<done?'✓':number(i+1,lang)}</span>${s.name[lang]}</li>`).join('')}</ol>
  <dl class="xp-live-fields">${w.steps.slice(0,done).map(s=>`<div><dt>${s.field[lang]}</dt><dd>${s.value[lang]}</dd></div>`).join('')}</dl>
  <div class="xp-log"><h3>${x('Execution log','سجل التنفيذ')}</h3>${done?`<ol>${w.steps.slice(0,done).map((s,i)=>`<li><code>+${String(i).padStart(2,'0')}s</code> ${s.detail[lang]}</li>`).join('')}</ol>`:`<p>${x('Waiting for a sample event.','بانتظار حدث تجريبي.')}</p>`}</div></div>`;
}
function demoView(lang,id) {
  const x=(en,ar)=>tx(lang,en,ar);
  const w=workflows.find(w=>w.id===id)||workflows[0];
  return `<div class="xp-demo-grid"><div><label class="xp-picker">${x('Choose a workflow','اختر سير عمل')}<select data-xp-demo>${workflows.map(item=>`<option value="${item.id}"${item===w?' selected':''}>${item.name[lang]}</option>`).join('')}</select></label>
  <p data-benefit>${w.benefit[lang]}</p><div class="xp-buttons"><button class="xp-action" data-start>${x('Start demo','بدء العرض')}</button><button data-reset disabled>${x('Reset','إعادة الضبط')}</button></div>
  <small>${x('Interactive demonstration with mock records. All actions run locally in your browser.','عرض تفاعلي بسجلات تجريبية. تُنفذ جميع الخطوات محليًا في متصفحك.')}</small></div><div class="xp-console" data-console aria-live="polite">${demoPanel(w,0,lang,false)}</div></div>`;
}
const before = [
 ['Customer sends a message','يرسل العميل رسالة'],['Employee copies the request into a sheet','ينسخ الموظف الطلب إلى جدول'],['Manager calls to assign the job','يتصل المدير لتكليف الموظف'],['Employee prepares an invoice by hand','يُعد الموظف الفاتورة يدويًا'],['Owner chases payment updates','يتابع المالك حالة الدفع بنفسه']
];
const after = [
 ['Customer submits a service request','يقدم العميل طلب خدمة'],['System organizes the job record','ينظم النظام سجل المهمة'],['Rules assign an available employee','تُسند المهمة إلى موظف متاح وفق قواعد التوزيع'],['Completed work creates a draft invoice','يؤدي إكمال العمل إلى إنشاء مسودة فاتورة'],['Customer receives payment details','يتلقى العميل تفاصيل الدفع'],['Owner follows progress on one dashboard','يتابع المالك سير العمل من لوحة واحدة']
];
function compareList(mode,lang) {
  return `<ol class="xp-compare-steps">${(mode==='after'?after:before).map(([en,ar])=>`<li>${tx(lang,en,ar)}</li>`).join('')}</ol>`;
}
function compareView(lang) {
  const x=(en,ar)=>tx(lang,en,ar);
  return `<div class="xp-buttons xp-toggle" role="group" aria-label="${x('Compare service workflows','مقارنة سير عمل الخدمة')}"><button data-mode="before" aria-pressed="true">${x('Before','قبل')}</button><button data-mode="after" aria-pressed="false">${x('After','بعد')}</button></div><div data-compare aria-live="polite">${compareList('before',lang)}</div>`;
}
export function renderExperience(key,language='en',options={}) {
  const lang=rtl(language);
  const currency=currencies.includes(options.currency)?options.currency:'USD';
  const content=key==='roi-calculator'?roiView(lang,currency):key==='demo-lab'?demoView(lang,options.workflow):
    key==='solution-finder'?finderQuestion(0,{},lang):key==='before-after'?compareView(lang):'';
  if(!content) return '';
  return `<div class="xp xp-${key}" data-experience="${key}" data-language="${lang}" data-whatsapp="${h(options.whatsapp||'')}" dir="${lang==='ar'?'rtl':'ltr'}">${content}</div>`;
}
function setupFinder(root,lang) {
  const answers={}, x=(en,ar)=>tx(lang,en,ar);
  let index=0, result;
  const draw=()=>{
    root.innerHTML=finderQuestion(index,answers,lang);
    root.querySelector('legend').focus();
  };
  const selection=()=>Array.from(root.querySelectorAll('input:checked'),node=>node.value);
  root.addEventListener('submit',event=>{
    event.preventDefault();
    const values=selection();
    if(!values.length) {
      root.querySelector('[data-xp-error]').textContent=x('Choose at least one option to continue.','اختر خيارًا واحدًا على الأقل للمتابعة.');
      root.querySelector('input').focus();
      return;
    }
    answers[questions[index].key]=values;
    if(index<questions.length-1){index++;draw();return;}
    result=recommend(answers,lang);
    root.innerHTML=finderResult(result,lang,root.dataset.whatsapp);
    root.querySelector('h2').focus();
  });
  root.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    if(btn.hasAttribute('data-prev')){answers[questions[index].key]=selection();index--;draw();}
    if(btn.hasAttribute('data-edit')){index=0;draw();}
    if(btn.hasAttribute('data-print')){window.print();}
    if(btn.hasAttribute('data-download')){
      const text=result.map(([k,v])=>k+'\n'+v.map(s=>'• '+s).join('\n')).join('\n\n');
      const url=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/plain;charset=utf-8'}));
      const a=document.createElement('a');a.href=url;a.download='solution-brief-'+lang+'.txt';a.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
    }
  });
}
function setupDemo(root,lang) {
  const picker=root.querySelector('[data-xp-demo]'),start=root.querySelector('[data-start]'),reset=root.querySelector('[data-reset]');
  let timer=null,done=0;
  const selected=()=>workflows.find(w=>w.id===picker.value)||workflows[0];
  const update=()=>{
    root.querySelector('[data-console]').innerHTML=demoPanel(selected(),done,lang,timer!==null);
    root.querySelector('[data-benefit]').textContent=selected().benefit[lang];
    start.disabled=timer!==null;reset.disabled=!done&&timer===null;
  };
  const stop=()=>{clearInterval(timer);timer=null;};
  const clear=()=>{stop();done=0;update();};
  start.addEventListener('click',()=>{
    clear();done=1;
    timer=setInterval(()=>{done++;if(done>=selected().steps.length)stop();update();},1000);
    update();
  });
  reset.addEventListener('click',clear);
  picker.addEventListener('change',clear);
  window.addEventListener('pagehide',stop,{once:true});
}
export function initializeExperiences(container=document) {
  container.querySelectorAll('[data-experience]:not([data-xp-ready])').forEach(element=>{
    const root=/** @type {HTMLElement} */(element);
    root.dataset.xpReady='true';
    const lang=rtl(root.dataset.language);
    switch(root.dataset.experience) {
      case 'solution-finder':setupFinder(root,lang);break;
      case 'demo-lab':setupDemo(root,lang);break;
      case 'roi-calculator':{
        const form=root.querySelector('form'),result=root.querySelector('[data-roi-result]');
        if(!form||!result) break;
        const currency=form.elements.namedItem('currency');
        if(!(currency instanceof HTMLSelectElement)) break;
        form.addEventListener('submit',e=>e.preventDefault());
        form.addEventListener('input',()=>{
          const values=Object.fromEntries(inputs.map(([key])=>{
            const field=form.elements.namedItem(key);
            return [key,field instanceof HTMLInputElement?field.valueAsNumber:NaN];
          }));
          result.innerHTML=roiResult(values,currency.value,lang);
        });break;
      }
      case 'before-after':
        root.addEventListener('click',e=>{
          if(!(e.target instanceof Element)) return;
          const button=e.target.closest('button[data-mode]');
          const panel=root.querySelector('[data-compare]');
          if(!(button instanceof HTMLButtonElement)||!panel)return;
          root.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
          panel.innerHTML=compareList(button.dataset.mode,lang);
        });break;
    }
  });
}
if(typeof document!=='undefined')initializeExperiences();
