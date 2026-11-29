import { icon } from './diagram.mjs';

const cases = [
  ['panels','Repetitive tasks','المهام المتكررة','Each completed job needs the same update in three places.','تحتاج كل مهمة مكتملة إلى التحديث نفسه في ثلاثة أماكن.','Use one completion event to update the job, prepare its invoice and queue a review.','استخدم حدث إكمال واحداً لتحديث المهمة وتجهيز فاتورتها وإدراجها للمراجعة.','business-automation'],
  ['chat','Lost enquiries','الاستفسارات الضائعة','An enquiry in the team inbox has no owner or next action.','يبقى استفسار في صندوق الفريق دون مسؤول أو خطوة تالية.','Capture each enquiry in a shared queue and assign a follow-up deadline.','سجّل كل استفسار في قائمة مشتركة وعيّن مسؤولاً وموعداً للمتابعة.','custom-software'],
  ['db','Spreadsheet dependency','الاعتماد على الجداول','Two copies of the same sheet show different stock figures.','تعرض نسختان من الجدول كميات مختلفة للمخزون.','Move the stock record into a shared module with permissions and an edit history.','انقل سجل المخزون إلى وحدة مشتركة لها صلاحيات وسجل للتعديلات.','custom-software'],
  ['bolt','Slow responses','بطء الاستجابة','Staff search old messages for an answer while the customer waits.','يبحث الموظفون في رسائل قديمة عن الإجابة بينما ينتظر العميل.','Retrieve a suggested answer from approved material, with a person reviewing uncertain cases.','استرجع إجابة مقترحة من مواد معتمدة وأحل الحالات غير الواضحة إلى موظف.','ai-agents'],
  ['panels','Manual invoices','الفواتير اليدوية','A technician finishes the work, then finance retypes the charges.','ينتهي الفني من العمل ثم يعيد قسم المالية كتابة الرسوم.','Create a reviewable invoice draft from approved labour and parts.','أنشئ مسودة فاتورة قابلة للمراجعة من ساعات العمل والقطع المعتمدة.','business-automation'],
  ['chart','Missed payments','الدفعات المتأخرة','An overdue balance stays unnoticed until the month closes.','يمر الرصيد المتأخر دون ملاحظة حتى نهاية الشهر.','Track due dates and partial payments, and place overdue invoices in a follow-up queue.','تتبّع تواريخ الاستحقاق والدفعات الجزئية وأدرج الفواتير المتأخرة في قائمة للمتابعة.','business-automation'],
  ['globe','Weak online presence','ضعف الحضور الرقمي','Visitors cannot find service details or request an appointment online.','لا يجد الزوار تفاصيل الخدمات أو وسيلة لطلب موعد عبر الإنترنت.','Publish clear service pages and a booking path that hands the request to your team.','انشر صفحات توضّح الخدمات ومسار حجز يوجّه الطلب إلى فريقك.','web-applications'],
  ['flow','Disconnected applications','الأنظمة المنفصلة','Orders arrive in one system while delivery is planned in another.','تصل الطلبات إلى نظام بينما تُخطط عمليات التسليم في نظام آخر.','Synchronise confirmed order details and keep transfer failures visible for review.','زامن تفاصيل الطلبات المؤكدة وأظهر عمليات النقل المتعثرة كي يراجعها الفريق.','integrations'],
  ['db','Scattered customer records','تشتّت سجلات العملاء','Contact details and service history live in different inboxes.','تتوزّع بيانات التواصل وسجل الخدمة بين صناديق بريد متعددة.','Create a permission-controlled customer record linking conversations, orders and work history.','أنشئ ملف عميل بصلاحيات محددة يربط المحادثات والطلبات وسجل الأعمال.','custom-software'],
  ['chart','Limited visibility','غياب الرؤية التشغيلية','The owner must ask each department for a status update.','يضطر المالك إلى سؤال كل قسم عن مستجدات العمل.','Connect agreed data sources to a dashboard showing outstanding work and its owner.','اربط مصادر البيانات المعتمدة بلوحة تعرض العمل المعلّق والمسؤول عنه.','integrations'],
  ['panels','Scheduling conflicts','تعارض المواعيد','Two jobs compete for the same technician and time slot.','تتطلب مهمتان الفني نفسه في الوقت ذاته.','Check availability before confirming a booking and flag travel or skill constraints.','تحقق من التوافر قبل تأكيد الحجز وأظهر قيود التنقل أو المهارات.','custom-software'],
  ['flow','Growing workload','تزايد عبء العمل','More orders mean more manual handoffs and case-by-case decisions.','تؤدّي زيادة الطلبات إلى مزيد من التسليم اليدوي والقرارات الفردية.','Document routine decisions as rules and reserve human review for exceptions.','حوّل القرارات المعتادة إلى قواعد وخصّص المراجعة البشرية للاستثناءات.','business-automation']
];

/** @param {string} lang */
export function problemsView(lang) {
  const ar = lang === 'ar';
  const langPath = ar ? 'ar' : 'en';
  const cards = cases.map(([glyph,en,arabic,pain,painAr,fix,fixAr,service]) =>
    '<details class="problem-case" name="problem-focus"><summary>'+icon(glyph,22)+
    '<span>'+(ar ? arabic : en)+'</span><span class="case-sign" aria-hidden="true"></span></summary><div class="case-body"><p>'+(ar ? painAr : pain)+'</p><p>'+(ar ? fixAr : fix)+'</p><a href="/'+langPath+'/services/'+service+'">'+(ar ? 'استكشف الخدمة' : 'Explore this service')+'</a></div></details>'
  ).join('');
  return '<div class="problem-grid">'+cards+'</div>';
}

