import {work as catalog} from './catalog.mjs';
import {icon} from './diagram.mjs';

const translate = lang => (english,arabic) => lang === 'ar' ? arabic : english;

function planning(t) {
  const tasks = [
    [t('Intake','استقبال'),t('Material request','طلب مواد'),'db'],
    [t('Review','مراجعة'),t('Budget approval','موافقة الميزانية'),'flow'],
    [t('Release','إصدار'),t('Purchase order','أمر شراء'),'panels']
  ];
  return '<div class="wv-map">'+tasks.map(([stage,task,glyph]) =>
    '<div class="wv-station"><span class="wv-node">'+icon(glyph,20)+'</span><strong>'+stage+'</strong><span>'+task+'</span></div>'
  ).join('')+'</div>';
}

function dispatch(t) {
  const visits = [
    ['09:30',t('Equipment inspection','فحص المعدات'),t('Assigned','مسندة')],
    ['11:00',t('Service visit','زيارة صيانة'),t('In progress','قيد التنفيذ')],
    ['13:15',t('Filter replacement','استبدال مرشح'),t('Scheduled','مجدولة')]
  ];
  return '<div class="wv-agenda">'+visits.map(([time,job,status]) =>
    '<div><time dir="ltr">'+time+'</time><strong>'+job+'</strong><span>'+status+'</span></div>'
  ).join('')+'</div>';
}

/** The preview is composed from sample records. It never accesses customer data. */
export function workVisual(slug,lang) {
  const project=catalog.find(item=>item.slug===slug);
  if(!project)return '';
  const t=translate(lang),plan=slug==='flowforge';
  const title=plan?t('Procurement workflow','مسار المشتريات'):t('Visit schedule','جدول الزيارات');
  const label=t('Illustrative interface','واجهة توضيحية')+' · '+title;
  return '<figure class="work-visual '+(plan?'wv-blueprint':'wv-calendar')+'" role="img" aria-label="'+label+'">'+
    '<div class="wv-app" aria-hidden="true"><div class="wv-appbar">'+icon(plan?'flow':'panels',16)+
    '<b dir="ltr">'+project.title[0]+'</b><span class="wv-divider"></span><span>'+t('Workspace','مساحة العمل')+'</span></div>'+
    '<div class="wv-sheet"><div class="wv-sheet-title">'+title+'</div>'+(plan?planning(t):dispatch(t))+'</div></div></figure>';
}

function renderProject(project,lang,linked) {
  const i=lang==='ar'?1:0,t=translate(lang),url='/'+lang+'/work/'+project.slug;
  const heading=linked?'h2':'h1';
  const title=linked?'<a href="'+url+'">'+project.title[i]+'</a>':project.title[i];
  const demo=project.slug==='coolflow'?'<a class="btn secondary wv-demo" href="/'+lang+'/demo-lab?workflow=hvac">'+icon('play',14)+t('View demo','شاهد العرض')+'</a>':'';
  return '<article class="wv-project">'+workVisual(project.slug,lang)+'<div class="wv-info"><p class="wv-category">'+project.category[i]+'</p>'+
    '<'+heading+'>'+title+'</'+heading+'><p class="wv-description">'+project.summary[i]+'</p>'+demo+'</div></article>';
}

/** Detail page. The caller supplies navigation and skips a duplicate page title. */
export function workCard(slug,lang) {
  const project=catalog.find(item=>item.slug===slug);
  if(!project)return '';
  return '<div class="wv-single">'+renderProject(project,lang,false)+'</div>';
}

export function workGallery(lang,projects=catalog) {
  return '<div class="wv-gallery">'+projects.map(project=>renderProject(project,lang,true)).join('')+'</div>';
}
