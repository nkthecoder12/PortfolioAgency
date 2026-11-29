import { icon } from './diagram.mjs';

const localize = (lang) => (en, ar) => lang === 'ar' ? ar : en;
const cell = (value) => '<span>'+value+'</span>';

function dispatch(t) {
  const jobs = [
    ['CF-021',t('North district','المنطقة الشمالية'),t('Assigned','مسندة'),'09:30'],
    ['CF-022',t('Central district','المنطقة الوسطى'),t('In progress','قيد التنفيذ'),'11:00'],
    ['CF-023',t('East district','المنطقة الشرقية'),t('Completed','مكتملة'),'13:15']
  ];
  return '<div class="wv-table"><div class="wv-line wv-head">'+[t('Request','الطلب'),t('Service area','منطقة الخدمة'),t('Status','الحالة'),t('Visit','الموعد')].map(cell).join('')+'</div>'+
    jobs.map(row=>'<div class="wv-line">'+row.map(cell).join('')+'</div>').join('')+'</div>';
}

function seats(t) {
  const occupied = [1,3,6,9,11,17,18,21,22,26,31,33,36,40,43,44,48];
  return '<div class="wv-seating" aria-hidden="true"><div class="wv-stage">'+t('Stage','المنصة')+'</div><div class="wv-seat-grid">'+Array.from({length:50},(_,i)=>'<i class="'+(occupied.includes(i)?'seat-held':'')+'"></i>').join('')+'</div></div><div class="wv-legend"><span><i></i>'+t('Available','متاح')+'</span><span><i class="seat-held"></i>'+t('Held','محجوز مؤقتاً')+'</span></div>';
}

function trip(t) {
  return '<div class="wv-trip"><svg viewBox="0 0 620 155" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><defs><pattern id="street-blocks" width="78" height="48" patternTransform="rotate(-17)" patternUnits="userSpaceOnUse"><rect x="4" y="4" width="69" height="40" rx="4" fill="#293744"/></pattern></defs><rect width="620" height="155" fill="#141f29"/><rect width="620" height="155" fill="url(#street-blocks)"/><path d="M0 134 135 125 178 154M430 -10 426 50 480 87 600 90 620 110" stroke="#344c50" stroke-width="13" fill="none"/><path d="m116 95 91-27 12 34 147-46 24 4 87 36" fill="none" stroke="#9edac7" stroke-width="4" stroke-linejoin="round"/><circle cx="116" cy="95" r="7" fill="#fff" stroke="#55ac95" stroke-width="4"/><circle cx="477" cy="96" r="7" fill="#6379a0" stroke="#d2dfff" stroke-width="4"/></svg><div class="wv-trip-key">'+cell(t('Pickup point','نقطة الالتقاء'))+cell(t('Destination','الوجهة'))+'</div></div>';
}

function order(t) {
  return '<div class="wv-chat"><div>'+t('Do you have two packs of basmati rice?','هل تتوفر عبوتان من أرز بسمتي؟')+'</div><div>'+t('Stock checked · 2 packs available','تم فحص المخزون · تتوفر عبوتان')+'</div><div>'+t('Order prepared for payment review.','جُهّز الطلب لمراجعة الدفع.')+'</div></div>';
}

function scope(t) {
  return '<div class="wv-scope">'+[[t('Material request','طلب مواد'),t('Define required information','تحديد البيانات المطلوبة'),'db'],[t('Budget owner','مسؤول الميزانية'),t('Map the decision','تحديد القرار'),'flow'],[t('Approved request','طلب معتمد'),t('Agree the handoff','الاتفاق على التسليم'),'panels']].map(([a,b,glyph])=>'<div>'+icon(glyph,22)+'<strong>'+a+'</strong><span>'+b+'</span></div>').join('')+'</div>';
}

/** Illustrations contain fictional sample records, never live business data. */
export function workVisual(slug,lang) {
  const t=localize(lang);
  const projects={
    coolflow:[t('Service dispatch','توزيع مهام الصيانة'),'CoolFlow',dispatch],
    flowforge:[t('ERP discovery canvas','مخطط استكشاف نظام الموارد'),'FlowForge',scope],
    loopra:[t('Trip overview','نظرة على الرحلة'),'Loopra',trip],
    ticketrush:[t('Seat hold monitor','مراقبة الحجوزات المؤقتة'),'TicketRush',seats],
    'whatsapp-supermarket':[t('Order desk','مكتب الطلبات'),t('Retail automation','أتمتة المتجر'),order]
  };
  const project=projects[slug];
  if (!project) return '';
  const [title,name,visual]=project;
  return '<figure class="work-visual"><div class="wv-top">'+icon('panels',16)+'<span>'+name+'</span><span>'+t('Illustrative preview','معاينة توضيحية')+'</span></div><div class="wv-content"><h3>'+title+'</h3>'+visual(t)+'</div><figcaption>'+t('Interface illustration using sample data.','رسم توضيحي للواجهة باستخدام بيانات تجريبية.')+'</figcaption></figure>';
}

