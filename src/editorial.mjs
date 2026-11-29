import {icon} from './diagram.mjs';
import {industries,markets} from './catalog.mjs';

const models=[
 ['panels','Complete platform','منصة متكاملة','Connect your customers, operations and reporting in one workspace.','اجمع العملاء والعمليات والتقارير في مساحة عمل واحدة.'],
 ['db','Individual module','وحدة مستقلة','Add inventory, booking or billing to a system your team already uses.','أضف المخزون أو الحجز أو الفوترة إلى النظام الحالي.'],
 ['flow','Single automation','أتمتة مهمة','Move a repeatable task from a checklist into a reliable workflow.','حوّل مهمة متكررة من قائمة تحقق إلى مسار عمل موثوق.'],
 ['code','Business website','موقع أعمال','Give customers a clear way to discover your services and take the next step.','سهّل اكتشاف خدماتك واتخاذ الخطوة التالية.'],
 ['bolt','Custom AI agent','وكيل ذكاء اصطناعي','Give an assistant the knowledge and tools to handle a defined task.','زوّد المساعد بالمعرفة والأدوات لإنجاز مهمة محددة.'],
 ['flow','System integration','تكامل الأنظمة','Keep information in sync across the applications you already depend on.','حافظ على اتساق المعلومات بين التطبيقات التي تعتمد عليها.']
];
export function flexibility(lang){
 const i=Number(lang==='ar'),t=(en,ar)=>i?ar:en;
 return `<section class="section scope"><div class="scope-intro"><p class="kicker">${t('Engagement options','خيارات التعاون')}</p><h2>${t("Build what you need. <em>Scale when you're ready.</em>",'ابنِ ما تحتاجه. <em>وتوسّع حين تكون مستعداً.</em>')}</h2><p>${t('Bring us the part of your business you want to change. We’ll scope a first release around your team, tools and budget.','شاركنا الجانب الذي ترغب في تغييره. نحدد نطاق الإصدار الأول وفق فريقك وأدواتك وميزانيتك.')}</p><a class="btn secondary" href="/${lang}/solution-finder">${t('Find your solution','اكتشف الحل المناسب')}</a></div><div class="scope-options">${models.map((m,j)=>`<details name="scope-choice" ${j===0?'open':''}><summary>${icon(m[0],21)}<span>${m[1+i]}</span><i aria-hidden="true"></i></summary><p>${m[3+i]}</p></details>`).join('')}</div></section>`;
}
const directoryOrder=['retail','healthcare','education','logistics','manufacturing','real-estate','professional-services','facility-management','startups','hvac','hospitality','construction','other'];
export function industryDirectory(lang,compact=false){
 const i=Number(lang==='ar');
 const entries=directoryOrder.map(k=>industries.find(x=>x.slug===k)).filter(x=>x!==undefined);
 return `<div class="directory">${entries.slice(0,compact?9:entries.length).map((item,j)=>`<a href="/${lang}/industries/${item.slug}"><span class="dir-icon">${icon(['panels','flow','db','flow','panels','db','chart','flow','code'][j%9],20)}</span><span><strong>${item.title[i]}</strong><small>${item.summary[i]}</small></span></a>`).join('')}</div>`;
}
const regions=[
 [['Gulf','الخليج'],['kuwait','bahrain','oman']],
 [['Asia Pacific','آسيا والمحيط الهادئ'],['india','singapore','australia']],
 [['Europe','أوروبا'],['united-kingdom','switzerland','europe']],
 [['North America','أمريكا الشمالية'],['united-states','canada']]
];
export function marketDirectory(lang){
 const i=Number(lang==='ar');
 return `<div class="market-directory">${regions.map(([title,keys])=>`<section><h2>${title[i]}</h2><div>${keys.map(key=>markets.find(x=>x.slug===key)).filter(x=>x!==undefined).map(m=>`<a href="/${lang}/markets/${m.slug}"><strong>${m.title[i]}</strong><span>${m.summary[i]}</span></a>`).join('')}</div></section>`).join('')}</div>`;
}
export const intros={
 services:['From customer-facing products to the systems that run your operations. Explore what we can build around your business.','من المنتجات الموجهة للعملاء إلى الأنظمة التي تدير عملياتك. اكتشف ما يمكننا بناؤه لأعمالك.'],
 industries:['Explore the people, handoffs and decisions that shape software in your industry.','استكشف كيف تُصمَّم البرمجيات وفق فرق العمل والمهام والقرارات في قطاعك.'],
 work:['Explore our studio projects and demonstration concepts.','تعرّف على مشاريع الاستوديو والنماذج التجريبية.'],
 markets:['An independent team in India, working remotely across time zones. Choose a market to explore local workflow examples.','فريق مستقل في الهند يتعاون عن بُعد عبر المناطق الزمنية. اختر سوقاً لاستكشاف أمثلة محلية.'],
 process:['A clear scope, working software at each milestone and direct access to the people building it.','نطاق واضح وبرمجيات قابلة للتجربة في كل مرحلة وتواصل مباشر مع المطورين.'],
 'demo-lab':['Run a sample workflow and follow each decision through to its result.','شغّل مسار عمل تجريبياً وتابع كل قرار حتى نتيجته.'],
 'roi-calculator':['Explore the operational value of automating a recurring task with your own assumptions.','قدّر القيمة التشغيلية لأتمتة مهمة متكررة باستخدام افتراضاتك.'],
 'solution-finder':['Tell us how your team works. Get a scoped recommendation you can edit, save and share.','أخبرنا كيف يعمل فريقك واحصل على توصية محددة النطاق يمكنك تعديلها وحفظها ومشاركتها.']
};
