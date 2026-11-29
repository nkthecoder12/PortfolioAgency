import { services, industries, work, markets, process as phases } from './catalog.mjs';
import { flexibility, industryDirectory, marketDirectory, intros } from './editorial.mjs';
import { serviceGallery, serviceVisual } from './service-visuals.mjs';
import { workCard, workGallery } from './work-visual.mjs';
import { problemsView } from './problems.mjs';
import { choices } from './crm-fields.mjs';
import { agency } from './config.mjs';
import { founderProfiles, agencyLinks } from './owner-content.mjs';
import { icon,diagram } from './diagram.mjs';
import { renderTool } from './experiences.mjs';
import { renderContact } from './crm.mjs';
export const groups={services,industries,work,markets};
const names={services:['Services','الخدمات'],industries:['Industries','القطاعات'],work:['Our Work','أعمالنا'],markets:['Markets','الأسواق'],'demo-lab':['Demo Lab','مختبر التجارب'],process:['How We Work','كيف نعمل'],about:['About','عن الفريق'],contact:['Contact','تواصل معنا'],'solution-finder':['Solution Finder','مستكشف الحلول'],'roi-calculator':['ROI Calculator','حاسبة العائد'],privacy:['Privacy','الخصوصية']};

export const paths=()=>['',...Object.keys(names),...Object.entries(groups).flatMap(([k,items])=>items.map(x=>k+'/'+x.slug))];
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function page(lang,path,url){
 const ar=lang==='ar',i=ar?1:0,t=(en,arabic)=>ar?arabic:en,base='/'+lang,href=p=>base+(p?'/'+p:''),label=k=>names[k]?.[i]||k,btn=(p,title,secondary=false)=>`<a class="btn ${secondary?'secondary':''}" href="${href(p)}">${title}</a>`,talk=t('Discuss your project','ناقش مشروعك'),group=path.split('/')[0],slug=path.split('/').slice(1).join('/'),item=groups[group]?.find(x=>x.slug===slug);
 const current=path===''?t('Global software, SaaS & automation agency','وكالة عالمية للبرمجيات والمنتجات السحابية والأتمتة'):item?.title[i]||label(path);
 const tagline=t('Custom software, intelligent automation and connected business systems from an independent engineering team in India.','برمجيات مخصصة وأتمتة ذكية وأنظمة أعمال متصلة من فريق هندسي مستقل في الهند.');
 const nav=(k)=>`<a ${group===k?'aria-current="'+(slug?'location':'page')+'"':''} href="${href(k)}">${label(k)}</a>`;
 const mega=k=>`<details class="mega" ${group===k?'data-current="true"':''}><summary>${label(k)} <small>⌄</small></summary><div><a class="all" href="${href(k)}">${t('Explore all','استكشف الكل')} · ${label(k)}</a>${groups[k].map(x=>`<a href="${href(k+'/'+x.slug)}">${esc(x.title[i])}</a>`).join('')}</div></details>`;
 const brand=`<a class="brand" href="${base}"><img src="${agency.mark}" width="31" height="31" alt="">${esc(agency.name)}</a>`;
 const eyebrow=(a,b)=>`<p class="eyebrow"><span></span>${t(a,b)}</p>`;
 const section=(title,content,intro='')=>`<section class="section"><h2>${title}</h2>${intro?'<p class="intro">'+intro+'</p>':''}${content}</section>`;
 const processView=()=>`<div class="timeline">${phases.map((x,j)=>`<details ${j===0?'open':''}><summary><small>${String(j+1).padStart(2,'0')}</small>${esc(x.title[i])}</summary><p>${esc(x.body[i])}</p></details>`).join('')}</div>`;
 const footerGroup=(title,keys)=>'<div class="foot-group"><strong>'+title+'</strong><nav>'+keys.map(nav).join('')+'</nav></div>';
 const footer=`<footer><div class="footer-brand">${brand}<p>${t('Custom software, SaaS and automation.','برمجيات مخصصة ومنتجات سحابية وأتمتة.')}<br>${t('Built in India. Available worldwide.','من الهند إلى جميع أنحاء العالم.')}</p></div>${footerGroup(t('Studio','الاستوديو'),['about','work','process','contact'])}<div class="foot-group"><strong>${label('services')}</strong><nav>${services.map(x=>'<a href="'+href('services/'+x.slug)+'">'+esc(x.title[i])+'</a>').join('')}</nav></div>${footerGroup(t('Explore','استكشف'),['demo-lab','solution-finder','roi-calculator','markets','privacy'])}</footer>`;
 const closer=()=>`<section class="closer">${eyebrow('Start a conversation','ابدأ الحديث')}<h2>${t('Great software starts with a conversation.','البرمجيات المتميزة تبدأ بمحادثة.')}</h2>${btn('contact',talk)}</section>`;
 let body='';
 if(!path) {
 body=`<section class="hero">${eyebrow('Global software & automation agency','وكالة عالمية للبرمجيات والأتمتة')}<h1>${t('Your business.','أعمالك.')}<br><em>${t('Engineered to grow.','مصممة لتنمو.')}</em></h1><p class="lede">${t('We build custom SaaS products, business software and intelligent workflows for teams around the world.','نبني منتجات سحابية مخصصة وبرمجيات أعمال ومسارات عمل ذكية للفرق حول العالم.')}</p><div class="actions">${btn('contact',talk)}${btn('work',t('Explore our work','استكشف أعمالنا'),true)}</div>${diagram(ar)}<div class="system-foot"><span>${icon('globe',15)} ${t('Built in India. Available worldwide.','من الهند إلى جميع أنحاء العالم.')}</span><a href="${href('demo-lab')}">${icon('play',14)} ${t('Explore Demo Lab','استكشف مختبر التجارب')}</a></div></section>
 ${section(t('What we build','حلولنا'),serviceGallery(lang,services),intros.services[i])}
 ${section(label('work'),workGallery(lang,work),intros.work[i])}
 ${flexibility(lang)}
 ${section(label('industries'),industryDirectory(lang,true)+btn('industries',t('Explore all industries','استكشف جميع القطاعات'),true),intros.industries[i])}
 ${closer()}`;
 } else {
 const crumb=`<div class="crumb"><a href="${base}">${t('Home','الرئيسية')}</a> / ${item?`<a href="${href(group)}">${label(group)}</a> / `:''}${esc(current)}</div>`;
 const heading=`${crumb}<h1 class="page-title">${path==='contact'?t('Great software starts with a conversation.','البرمجيات المتميزة تبدأ بمحادثة.'):esc(current)}</h1>${intros[path]?'<p class="page-deck">'+intros[path][i]+'</p>':''}`;
 let detail='';
 if(group==='work'&&item){detail=workCard(slug,lang)}
 else if(item){detail=`<p class="intro">${esc(item.summary[i])}</p>${item.flow?.length?`<div class="steps">${item.flow.map(s=>'<span>'+esc(s[i])+'</span>').join('')}</div>`:''}<div class="detail-grid">${item.sections.map(s=>`<article><h2>${esc(s.title[i])}</h2><p>${esc(s.body[i])}</p></article>`).join('')}</div>`;
 if(group==='services')detail=serviceVisual(slug,lang)+detail;
 if(slug==='kuwait')detail+=btn('markets/kuwait/hvac',t('HVAC operations in Kuwait','إدارة صيانة التكييف في الكويت'),true);
 if(group==='industries'||slug==='kuwait/hvac'){detail+=section(t('Interactive demonstration','تجربة تفاعلية'),renderTool('demo-lab',lang,{workflow: ({retail:'whatsapp',hvac:'hvac','kuwait/hvac':'hvac',healthcare:'support',education:'support',manufacturing:'invoice',logistics:'invoice'})[slug]||'leads'}))}
 if(group==='markets')detail+=section(label('roi-calculator'),renderTool('roi-calculator',lang,{currency:({'kuwait/hvac':'KWD',kuwait:'KWD',india:'INR',bahrain:'BHD',oman:'OMR','united-kingdom':'GBP',switzerland:'CHF',europe:'EUR',singapore:'SGD',canada:'CAD',australia:'AUD'})[slug]||'USD'}));
 detail+=`<div class="actions">${btn('services',label('services'),true)}${btn('contact?service='+encodeURIComponent(choices.service[services.indexOf(item)]||'')+'&brief='+encodeURIComponent(item.title[i]),talk)}</div>`;
 }else if(path==='services')detail=serviceGallery(lang,services)+section(t('Explore a business problem','استكشف مشكلة عملية'),problemsView(lang));
 else if(path==='industries')detail=industryDirectory(lang);
 else if(path==='markets')detail=marketDirectory(lang);
 else if(path==='work')detail=workGallery(lang,work);
 else if(path==='contact')detail=`<div class="contact-layout"><aside><h2>${t('Tell us about your project','حدثنا عن مشروعك')}</h2><p>${t('A product idea, a repetitive task or a gap in your current system is enough to start. Tell us what works today and what you’d like to change.','يمكن أن تبدأ بفكرة منتج أو مهمة متكررة أو ثغرة في نظامك الحالي. أخبرنا بما يعمل اليوم وما ترغب في تغييره.')}</p><div class="contact-tools">${nav('services')}${nav('solution-finder')}${agencyLinks()}</div></aside>${renderContact(lang,url)}</div>`;
 else if(['demo-lab','roi-calculator','solution-finder'].includes(path))detail=renderTool(path,lang,{whatsapp:agency.whatsapp,workflow:url.searchParams.get('workflow')||'leads'});
 else if(path==='process')detail=processView()+closer();
 else if(path==='about')detail=`<p class="intro">${t('We’re an independent software and automation team based in India, working remotely with businesses worldwide.','نحن فريق مستقل للبرمجيات والأتمتة مقره الهند، ونعمل عن بُعد مع الشركات حول العالم.')}</p>`+section(t('Direct access to the people building your system','تواصل مباشر مع من يبني نظامك'),`<p>${t('We started with a practical question. How much work could a team reclaim if its systems shared information? We map the handoffs, prototype the smallest useful change and test it with the people doing the work.','انطلقنا من سؤال عملي. كم من الوقت يستعيد الفريق عندما تتبادل أنظمته المعلومات؟ نرسم انتقال المهام ونصمم نموذجاً لأصغر تغيير مفيد ونختبره مع مستخدميه.')}</p><p>${t('A shared brief, recorded decisions and milestone reviews keep remote work visible. After delivery, training and maintenance help your team own the system and shape its next release.','تساعد وثيقة المتطلبات والقرارات الموثقة ومراجعات المراحل على متابعة العمل عن بُعد. وبعد التسليم، يدعم التدريب والصيانة فريقك في تشغيل النظام وتطويره.')}</p>`)+closer();
 else if(path==='privacy')detail=`<p class="intro">${t('Your enquiry is stored for project assessment and follow-up. Authorized agency staff can review the contact details and requirements you submit. Avoid including passwords, customer records or sensitive data. To request access or deletion, send an enquiry quoting your reference.','يُحفظ استفسارك لتقييم المشروع ومتابعته. يمكن لأعضاء الفريق المصرّح لهم مراجعة بيانات التواصل والمتطلبات. تجنب إرسال كلمات المرور أو سجلات العملاء أو البيانات الحساسة. لطلب الاطلاع أو الحذف، أرسل استفساراً يتضمن الرقم المرجعي.')}</p>`;
 if(path==='about'&&agency.founders.length)detail+=section(t('Founders','المؤسسون'),'<div class="tiles">'+founderProfiles(lang)+'</div>');

 body='<div class="inner page-'+group+'">'+(group==='work'&&item?crumb:heading)+detail+'</div>';
 }
 const description=item?.summary[i]||current+' · '+tagline, canonical=new URL(href(path),url.origin);
 return `<!doctype html><html lang="${lang}" dir="${ar?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(current)} | ${agency.name}</title><meta name="description" content="${esc(description)}"><meta property="og:title" content="${esc(current)} | ${agency.name}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="website"><meta property="og:image" content="${url.origin}/share.png"><link rel="canonical" href="${esc(canonical)}">${['en','ar'].map(l=>`<link rel="alternate" hreflang="${l}" href="${url.origin}/${l}${path?'/'+path:''}">`).join('')}<link rel="icon" href="/mark.svg"><link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/showcase.css"><link rel="stylesheet" href="/services.css"><link rel="stylesheet" href="/crm.css"><link rel="stylesheet" href="/experiences.css"><script src="/theme.js"></script><script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':group==='services'&&item?'Service':'Organization',name:group==='services'&&item?item.title[i]:agency.name,url:canonical.href})}</script></head><body><a class="skip" href="#main">${t('Skip to content','انتقل إلى المحتوى')}</a><header><div class="navbar">${brand}<nav class="desktop">${mega('services')}${mega('industries')}${['work','demo-lab','process','about','contact'].map(nav).join('')}</nav><div class="utilities"><a class="language" hreflang="${ar?'en':'ar'}" href="/${ar?'en':'ar'}${path?'/'+path:''}${esc(url.search)}">${ar?'EN':'عربي'}</a><button id="theme" aria-label="${t('Switch theme','تبديل المظهر')}">${icon('sun',17)}</button><a class="nav-cta" href="${href('contact')}">${talk}</a><button id="menu" aria-expanded="false" aria-controls="drawer" aria-label="${t('Menu','القائمة')}">${icon('menu')}</button></div></div><nav id="drawer" hidden>${Object.keys(names).filter(k=>k!=='privacy').map(nav).join('')}</nav></header><main id="main">${body}</main>${footer}<script type="module" src="/site.js"></script><script type="module" src="/experiences.js"></script><script type="module" src="/crm.js"></script></body></html>`;
}
