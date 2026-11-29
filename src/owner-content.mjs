import { agency } from './config.mjs';
const h=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function address(value){
  if(typeof value!=='string')return '';
  try {const url=new URL(value);return url.protocol==='https:'?h(url.href):''}catch{return ''}
}
function link(url,label){const href=address(url);return href?'<a class="btn secondary" href="'+href+'">'+h(label)+'</a>':''}
export function projectMedia(slug,lang){
  const media=agency.projectAssets[slug];if(!media)return '';
  const ar=lang==='ar', video=address(media.video), shot=address(media.screenshot);
  return (shot?'<figure><img class="project-shot" loading="lazy" src="'+shot+'" alt="'+h(media.alt?.[lang])+'"></figure>':'')+
    (video?'<video class="project-shot" controls preload="none" src="'+video+'"></video>':'')+
    '<div class="actions">'+link(media.demo,ar?'جرّب المشروع':'Open live demo')+link(media.brochure,ar?'كتيب المشروع':'Project brochure')+'</div>';
}
export function founderProfiles(lang){
  return agency.founders.map(p=>'<article class="tile">'+(address(p.photo)?'<img loading="lazy" width="96" height="96" src="'+address(p.photo)+'" alt="'+h(p.name)+'">':'')+
    '<h3>'+h(p.name)+'</h3><p>'+h(p.role?.[lang])+'</p><p>'+h(p.bio?.[lang])+'</p><p>'+h(p.expertise?.[lang])+'</p>'+link(p.linkedin,'LinkedIn')+link(p.github,'GitHub')+'</article>').join('');
}
export function agencyLinks(){
  return agency.social.map(s=>link(s.url,s.label)).join('')+(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(agency.contactEmail)?'<a href="mailto:'+h(agency.contactEmail)+'">'+h(agency.contactEmail)+'</a>':'');
}
