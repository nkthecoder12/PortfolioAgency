export const agency = {
  name: 'Soluveta',
  fullName: 'Soluveta Technologies',
  tagline: { en: 'Build Smarter. Grow Faster.', ar: 'ابنِ بذكاء. وانمُ أسرع.' },
  description: {
    en: 'A global software development and automation agency building custom SaaS products, websites, business workflows, AI agents and API integrations.',
    ar: 'وكالة عالمية لتطوير البرمجيات والأتمتة، تبني منتجات سحابية مخصصة ومواقع إلكترونية ومسارات عمل ووكلاء ذكاء اصطناعي وتكاملات برمجية.'
  },
  services: {
    'custom-software': ['Custom SaaS Development','تطوير البرمجيات السحابية المخصصة'],
    'web-applications': ['Website Development','تطوير المواقع الإلكترونية'],
    'business-automation': ['Business Process Automation','أتمتة إجراءات الأعمال'],
    'ai-agents': ['AI Agents','وكلاء الذكاء الاصطناعي'],
    integrations: ['API Integrations','تكامل واجهات البرمجة']
  },
  socialImage: '/share.png',
  mark: '/mark.svg',
  social: /** @type {Array<{url:string,label:string}>} */ ([]),
  founders: /** @type {Array<{name:string,photo?:string,role:Record<string,string>,bio:Record<string,string>,expertise:Record<string,string>,linkedin?:string,github?:string}>} */ ([]),
  projectAssets: {},
  contactEmail: '',
  whatsapp: '',
  meetingUrl: '',
  colors: { accent: '#878aff', background: '#080a11' }
};
