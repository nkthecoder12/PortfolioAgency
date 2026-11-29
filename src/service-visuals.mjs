import { icon } from './diagram.mjs';

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[char]);

function workspace(t) {
  const rows = [
    [t('Orders','الطلبات'), t('Review','مراجعة')],
    [t('Inventory','المخزون'), t('Synced','متزامن')],
    [t('Accounts','الحسابات'), t('Ready','جاهز')]
  ];
  return `<div class="sv-window sv-workspace">
    <div class="sv-topline">${icon('panels',15)} <b>${t('Operations workspace','مساحة إدارة العمليات')}</b></div>
    <div class="sv-work-body"><div class="sv-sidebar"><b>CRM</b><b>ERP</b><b>${icon('chart',14)}</b></div>
    <div class="sv-work-data">${rows.map(([name,state])=>`<div><span>${name}</span><small>${state}</small></div>`).join('')}</div></div></div>`;
}

function websites(t) {
  return `<div class="sv-devices"><div class="sv-window sv-browser"><div class="sv-topline">${icon('globe',14)} <b>${t('Customer portal','بوابة العملاء')}</b></div>
    <div class="sv-browser-layout"><div><strong>${t('My bookings','حجوزاتي')}</strong><i></i><i></i><i></i></div><div class="sv-calendar">${'<i></i>'.repeat(12)}</div></div></div>
    <div class="sv-window sv-phone"><i></i>${icon('panels',21)}<b>${t('Booking','الحجز')}</b><span></span><span></span></div></div>`;
}

function automation(t) {
  const nodes = [
    ['chat',t('Enquiry','استفسار')], ['flow',t('Route','توجيه')], ['db','CRM']
  ];
  return `<div class="sv-track">${nodes.map(([glyph,label])=>`<div class="sv-stop"><b>${icon(glyph,23)}</b><span>${label}</span></div>`).join('')}</div>`;
}

function agent(t) {
  return `<div class="sv-agent"><div class="sv-query">${icon('chat',15)} ${t('Find the returns policy','ابحث عن سياسة الإرجاع')}</div>
    <div class="sv-retrieval"><b>${icon('bolt',19)}</b><span>${t('Support agent','وكيل الدعم')}</span></div>
    <div class="sv-tools"><span>${icon('db',14)} ${t('Knowledge base','قاعدة المعرفة')}</span><span>${icon('chat',14)} ${t('Draft reply','مسودة الرد')}</span></div></div>`;
}

function integration(t) {
  return `<div class="sv-connect"><div class="sv-endpoints"><span>${icon('db',15)} CRM</span><span>${icon('panels',15)} ERP</span></div><i></i>
    <b class="sv-hub">API</b><i></i><div class="sv-endpoints"><span>${icon('globe',15)} ${t('Store','المتجر')}</span><span>${icon('chat',15)} ${t('Inbox','الوارد')}</span></div></div>`;
}

function support(t) {
  return `<div class="sv-window sv-release"><div class="sv-topline">${icon('code',16)} <b>${t('Release monitor','متابعة الإصدارات')}</b></div>
    <div class="sv-monitor"><svg viewBox="0 0 206 41" preserveAspectRatio="none" aria-hidden="true"><path d="M0 32h25l5-5 7 2 5-4h18l4 3 8-10 8 12 5-5h18l8-5 7 4 5-2 5 2h18l6-16 7 17 6-6 9 4h27" fill="none" stroke="currentColor" stroke-width="2"/></svg>
    <span>${t('Service health','حالة الخدمة')}</span></div></div>`;
}

const previews = {
  'custom-software':workspace, 'web-applications':websites, 'business-automation':automation,
  'ai-agents':agent, integrations:integration, maintenance:support
};
const descriptions = {
  'custom-software':['An operations application with CRM and ERP records','واجهة تشغيل تجمع سجلات العملاء والموارد'],
  'web-applications':['A booking portal on desktop and mobile','بوابة حجز على الحاسوب والهاتف'],
  'business-automation':['An enquiry routed into a CRM record','توجيه استفسار إلى سجل في نظام علاقات العملاء'],
  'ai-agents':['A support agent retrieving a policy to draft a response','وكيل دعم يسترجع سياسة لإعداد مسودة رد'],
  integrations:['An API connects a store and inbox to CRM and ERP','واجهة برمجة تربط المتجر والوارد بنظامي العملاء والموارد'],
  maintenance:['An application release monitor showing service health','شاشة متابعة إصدار تعرض حالة الخدمة']
};

/** An illustrative miniature of the service in use. */
export function serviceVisual(slug,lang) {
  const ar=lang==='ar', render=previews[slug];
  if (!render) return '';
  const t=(en,arabic)=> ar?arabic:en;
  return `<div class="sv-stage sv-${slug}" role="img" aria-label="${escape(descriptions[slug][ar?1:0])}"><div aria-hidden="true" class="sv-surface">${render(t)}</div></div>`;
}

export function serviceGallery(lang,services) {
  const i=lang==='ar'?1:0;
  return `<div class="sv-gallery">${services.map(service=>
    `<a class="sv-card" href="/${lang}/services/${encodeURIComponent(service.slug)}">
      <div aria-hidden="true">${serviceVisual(service.slug,lang)}</div>
      <div class="sv-copy"><h3>${escape(service.title[i])}</h3><p>${escape(service.summary[i])}</p></div></a>`
  ).join('')}</div>`;
}
