// Shared deterministic workflow definitions. Public simulations use in-memory records only.
const t = (en, ar) => ({ en, ar });
const step = (en, ar, detail, detailAr, field, fieldAr, value, valueAr) => ({
  name:t(en,ar), detail:t(detail,detailAr), field:t(field,fieldAr), value:t(value,valueAr)
});
export const workflows = [
  {id:'leads', name:t('Lead management','إدارة الاستفسارات'), system:t('Sales pipeline','مسار المبيعات'), record:'LEAD-216',benefit:t('Sales teams receive a structured enquiry with a named next step.','يتلقى فريق المبيعات استفسارًا منظمًا مع خطوة تالية واضحة.'),steps:[
    step('Enquiry received','استلام الاستفسار','An example company requests help with inventory reporting.','طلبت شركة افتراضية المساعدة في تقارير المخزون.','Interest','الاهتمام','Inventory reporting','تقارير المخزون'),
    step('Lead qualified','تأهيل الفرصة','The rule checks the industry, project scope and timeline.','تحققت القاعدة من القطاع ونطاق المشروع والجدول الزمني.','Timeline','المدة','This quarter','هذا الربع'),
    step('CRM record created','إنشاء سجل العميل','A simulated opportunity stores the brief and contact preference.','حفظت الفرصة الافتراضية موجز المشروع وطريقة التواصل المفضلة.','Pipeline','المسار','Discovery','دراسة الاحتياجات'),
    step('Follow-up queued','جدولة المتابعة','A task reminds the team to arrange an introductory call.','أُنشئت مهمة لتذكير الفريق بترتيب مكالمة تعارف.','Next action','الخطوة التالية','Arrange call','ترتيب مكالمة')
  ]},
  { id:'hvac', name:t('HVAC service','صيانة التكييف'), system:t('CoolFlow dispatch board','لوحة توزيع مهام CoolFlow'), record:'CF-1048', benefit:t('Dispatchers can see who owns the next action from booking through billing.','يتابع مسؤول الجدولة الشخص المكلّف بكل خطوة من الحجز حتى الفوترة.'), steps:[
    step('Booking received','استلام الحجز','A customer requests a filter replacement.','طلب العميل استبدال مرشح الهواء.','Service','الخدمة','Filter replacement','استبدال المرشح'),
    step('Request logged','تسجيل الطلب','A service request links the booking to the equipment record.','رُبط الحجز بسجل الجهاز في طلب صيانة.','Work order','أمر العمل','CF-1048','CF-1048'),
    step('Technician assigned','تعيين الفني','The example rule selects an available technician in the service zone.','اختارت قاعدة التوزيع الفني المتاح في منطقة الخدمة.','Assignment','التكليف','North team · 14:00','فريق الشمال · 14:00'),
    step('Job completed','إنجاز العمل','The technician records a completed visit and one replacement part.','سجّل الفني اكتمال الزيارة واستخدام قطعة غيار واحدة.','Visit','الزيارة','Signed off','مكتملة'),
    step('Invoice prepared','إعداد الفاتورة','A draft invoice includes the visit and replacement part.','تتضمن مسودة الفاتورة الزيارة وقطعة الغيار.','Invoice','الفاتورة','INV-1048 · Draft','INV-1048 · مسودة')
  ]},
  {id:'whatsapp', name:t('WhatsApp orders','طلبات واتساب'), system:t('Order desk','مكتب الطلبات'), record:'ORD-302', benefit:t('Staff can review product availability and order status in one place.','يراجع الموظفون توفر المنتجات وحالة كل طلب في مكان واحد.'), steps:[
    step('Message received','استلام الرسالة','An example shopper asks for two bags of rice.','طلب متسوق افتراضي كيسين من الأرز.','Message','الرسالة','2 × basmati rice','٢ × أرز بسمتي'),
    step('Product matched','تحديد المنتج','The catalogue matches the request to the five-kilogram pack.','طابق الكتالوج الطلب مع عبوة خمسة كيلوغرامات.','Product','المنتج','RICE-5KG','RICE-5KG'),
    step('Stock checked','فحص المخزون','Two of eight available packs are reserved in the simulation.','حُجزت عبوتان من أصل ثماني عبوات في المحاكاة.','Available after hold','المتاح بعد الحجز','6 packs','٦ عبوات'),
    step('Payment link prepared','إعداد رابط الدفع','A disabled sandbox payment reference is attached to the order.','أُضيف مرجع دفع تجريبي غير قابل للتحصيل إلى الطلب.','Payment reference','مرجع الدفع','TEST-PAY-302','TEST-PAY-302'),
    step('Order confirmed','تأكيد الطلب','A simulated payment event marks the order ready for packing.','حدّث حدث دفع افتراضي حالة الطلب إلى جاهز للتجهيز.','Order','الطلب','Ready to pack','جاهز للتجهيز')
  ]},
  {id:'invoice', name:t('Invoice automation','أتمتة الفواتير'), system:t('Billing workspace','مساحة الفوترة'), record:'INV-872',benefit:t('Finance teams can trace each bill back to a completed job and review scheduled reminders.','يمكن للفريق المالي ربط كل فاتورة بعمل مكتمل ومراجعة التذكيرات المجدولة.'),steps:[
    step('Service completed','اكتمال الخدمة','A signed service visit closes the work order.','أُغلق أمر العمل بعد توقيع الزيارة.','Work order','أمر العمل','WO-872','WO-872'),
    step('Invoice generated','إنشاء الفاتورة','The agreed service fee becomes an invoice line.','أُضيفت رسوم الخدمة المتفق عليها إلى بند الفاتورة.','Invoice total','إجمالي الفاتورة','KWD 35.000','٣٥٫٠٠٠ د.ك.'),
    step('Payment details added','إضافة تفاصيل الدفع','The invoice receives a sandbox payment reference and due date.','أُضيف إلى الفاتورة مرجع دفع تجريبي وتاريخ استحقاق.','Terms','الشروط','Due in 14 days','مستحقة خلال ١٤ يومًا'),
    step('Reminder queued','جدولة التذكير','An example reminder is scheduled if the invoice remains open.','جُدول تذكير افتراضي يُستخدم إذا بقيت الفاتورة مفتوحة.','Follow-up','المتابعة','Day 15 · Pending','اليوم ١٥ · قيد الانتظار')
  ]},
  {id:'support', name:t('AI support agent','مساعد دعم العملاء'), system:t('Support inbox','صندوق الدعم'), record:'SUP-415',benefit:t('Routine questions can draw on approved information while exceptions stay with a person.','تستند الإجابات المعتادة إلى معلومات معتمدة ويتولى الموظف معالجة الحالات الاستثنائية.'),steps:[
    step('Question received','استلام السؤال','A customer asks to change a booking outside the stated policy.','طلب عميل تغيير موعد خارج المدة المحددة في السياسة.','Topic','الموضوع','Late rescheduling','تعديل متأخر للموعد'),
    step('Policy retrieved','استرجاع السياسة','The demo retrieves the rescheduling article from its mock knowledge base.','استرجعت المحاكاة سياسة المواعيد من قاعدة المعرفة التجريبية.','Source','المصدر','Booking policy §2','سياسة الحجز، البند ٢'),
    step('Response drafted','صياغة الرد','The suggested response explains the policy and offers a manual review.','يوضح الرد المقترح السياسة ويعرض مراجعة الطلب يدويًا.','Draft','المسودة','Review available','المراجعة متاحة'),
    step('Routed to a person','إحالة إلى موظف','The exception and conversation context move to the service desk.','أُحيل الاستثناء وسياق المحادثة إلى فريق الخدمة.','Queue','قائمة الانتظار','Service desk','فريق الخدمة')
  ]},

];
export const industries = [
  ['retail','Retail & e-commerce','التجزئة والتجارة الإلكترونية','Retail order workspace','مساحة إدارة طلبات التجزئة'],

  ['facilities','Facility management','إدارة المرافق','Facility work-order system','نظام أوامر عمل المرافق'],
  ['education','Education & coaching','التعليم والتدريب','Learner administration portal','بوابة إدارة المتعلمين'],

  ['real-estate','Real estate','العقارات','Property enquiry CRM','نظام استفسارات العقارات'],
  ['logistics','Logistics & transport','الخدمات اللوجستية والنقل','Dispatch and delivery console','لوحة التوزيع والتسليم'],
  ['healthcare','Healthcare administration','الإدارة الصحية','Appointment administration portal','بوابة إدارة المواعيد'],
  ['hospitality','Restaurants & hospitality','المطاعم والضيافة','Booking and guest workspace','مساحة الحجوزات والضيوف'],
  ['construction','Construction','البناء والمقاولات','Site operations dashboard','لوحة عمليات المواقع'],
  ['professional','Professional services','الخدمات المهنية','Client delivery portal','بوابة تقديم الخدمات للعملاء'],
  ['manufacturing','Manufacturing','التصنيع','Production operations workspace','مساحة إدارة عمليات الإنتاج'],
  ['startups','Startups','الشركات الناشئة','Product operations MVP','نسخة أولية لإدارة عمليات المنتج'],
  ['hvac','HVAC & maintenance','التكييف والصيانة','Service dispatch workspace','مساحة توزيع طلبات الصيانة'],
  ['other','Other business','قطاع آخر','Operations workspace','مساحة إدارة العمليات']
];
const shortOptions = (rows) => rows.map(([id,en,ar])=>({id,label:t(en,ar)}));
export const problemRows = [
 ['bookings','Manual bookings','الحجوزات اليدوية','Booking portal','بوابة الحجوزات','Capture and confirm incoming requests','تسجيل الطلبات الواردة وتأكيدها','Fewer requests to re-enter','تقليل إعادة إدخال الطلبات'],
 ['schedule','Scheduling conflicts','تعارض المواعيد','Assignment board','لوحة توزيع المهام','Route work by availability','إسناد العمل حسب التوفر','Clear ownership of each job','وضوح المسؤول عن كل مهمة'],
 ['renewals','Missed renewals','تفويت التجديدات','Contract register','سجل العقود','Queue reminders before expiry','جدولة تذكيرات قبل انتهاء العقد','Earlier visibility of upcoming renewals','متابعة مبكرة للتجديدات القادمة'],
 ['billing','Manual invoices','الفواتير اليدوية','Invoice management','إدارة الفواتير','Prepare draft invoices from completed work','إعداد مسودات الفواتير من الأعمال المكتملة','More consistent billing records','سجلات فوترة أكثر اتساقًا'],
 ['leads','Lost enquiries','ضياع الاستفسارات','Customer CRM','نظام إدارة العملاء','Assign an owner to each enquiry','تعيين مسؤول لكل استفسار','More consistent customer follow-up','متابعة العملاء بانتظام أكبر'],
 ['inventory','Unclear stock levels','غموض مستويات المخزون','Inventory ledger','سجل المخزون','Flag shortages at reorder levels','التنبيه عند بلوغ حد إعادة الطلب','A shared view of available stock','رؤية موحدة للمخزون المتاح'],
 ['reporting','Slow reporting','بطء التقارير','Operations dashboard','لوحة العمليات','Refresh reports from source data','تحديث التقارير من البيانات الأصلية','Less time consolidating data','تقليل وقت تجميع البيانات'],
 ['handoffs','Repeated data entry','إدخال البيانات المتكرر','System connector','موصل الأنظمة','Synchronize approved records','مزامنة السجلات المعتمدة','Fewer duplicate entries','تقليل تكرار إدخال البيانات']
];
export const questions = [
 {key:'industry',name:t('Which industry do you work in?','في أي قطاع تعمل؟'),label:t('Industry','القطاع'),options:shortOptions(industries)},
 {key:'size',name:t('How large is your team?','ما حجم فريقك؟'),label:t('Team size','حجم الفريق'),options:shortOptions([['solo','Just me','أعمل بمفردي'],['small','2–10 people','٢–١٠ أشخاص'],['medium','11–50 people','١١–٥٠ شخصًا'],['large','51+ people','٥١ شخصًا فأكثر']])},
 {key:'problems',multi:true,name:t('What slows the team down?','ما الذي يعطّل عمل الفريق؟'),label:t('Current problems','المشكلات الحالية'),options:shortOptions(problemRows)},
 {key:'tools',multi:true,name:t('What do you use today?','ما الأدوات التي تستخدمها حاليًا؟'),label:t('Existing tools','الأدوات الحالية'),options:shortOptions([['sheets','Spreadsheets','جداول البيانات'],['chat','Messaging apps','تطبيقات المراسلة'],['crm','CRM or ERP','نظام إدارة العملاء أو الموارد'],['custom','Custom software','برنامج مخصص'],['paper','Paper records','سجلات ورقية']])},
 {key:'outcomes',multi:true,name:t('What would you like to improve?','ما الذي ترغب في تحسينه؟'),label:t('Desired outcomes','النتائج المنشودة'),options:shortOptions([['time','Recover staff time','توفير وقت الموظفين'],['response','Respond sooner','تسريع الاستجابة'],['visibility','See the whole operation','متابعة العمليات كاملة'],['quality','Reduce errors','تقليل الأخطاء']])}
];
export const risk = t('Illustrative estimates. Recovered time has value only when it can be put to productive use. Actual savings and revenue depend on implementation and adoption.','هذه تقديرات توضيحية. تتحقق قيمة الوقت المستعاد عند استخدامه في عمل منتج. تعتمد الوفورات والإيرادات الفعلية على التنفيذ ومدى تبني الفريق للحل.');
export const currencies = ['KWD','INR','BHD','OMR','GBP','CHF','EUR','USD','SGD','CAD','AUD'];
/** @type {Array<[string, {en:string, ar:string}, number, number, number, number]>} */
export const inputs = [
 ['employees',t('Employees','عدد الموظفين'),5,1,1000000,1],
 ['hours',t('Repetitive hours per employee / day','ساعات العمل المتكرر لكل موظف يوميًا'),2,0,24,0.1],
 ['days',t('Working days / month','أيام العمل شهريًا'),22,1,31,1],
 ['cost',t('Employee cost / hour','تكلفة ساعة الموظف'),12,0,1e9,0.01],
 ['automation',t('Time automated (%)','نسبة الوقت المؤتمت (%)'),60,0,100,1],
 ['investment',t('Upfront investment','الاستثمار الأولي'),4000,0,1e12,0.01],
 ['maintenance',t('Monthly running costs','تكاليف التشغيل الشهرية'),100,0,1e9,0.01]
];
export const rtl = l=>l==='ar'?'ar':'en';
export const escapeHTML = s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
