import { agency } from './config.mjs';
import { page, paths, esc } from './pages.mjs';
import { handleCRM, dispatchCRM } from './crm.mjs';
import assets from 'virtual:assets';
const routes=new Set(paths());
const security={'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'DENY','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data: https:; media-src 'self' https:; object-src 'none'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'"};
function respond(body,type,status=200,extra={}){return new Response(body,{status,headers:{...security,'Content-Type':type,...extra}})}
export default {
 async fetch(req,env,ctx){
 const url=new URL(req.url),p=url.pathname.replace(/\/$/,'');
 if(Object.hasOwn(assets,p)&&['HEAD','GET'].includes(req.method)){
 const {type,body,binary}=assets[p];return respond(req.method==='HEAD'?null:binary?Uint8Array.from(atob(body),s=>s.charCodeAt(0)):body,type,200,{'Cache-Control':'public, max-age=300'})
 }
 const crm=await handleCRM(req,env,ctx);if(crm)return crm;
 if(!['GET','HEAD'].includes(req.method))return respond('Method unavailable','text/plain',405);
 const locale=(req.headers.get('cookie')||'').split(';').some(c=>c.trim()==='locale=ar')?'ar':'en';
 if(p==='/robots.txt')return respond('User-agent: *\nDisallow: /admin\nDisallow: /api/\nSitemap: '+url.origin+'/sitemap.xml','text/plain');
 if(p==='/sitemap.xml')return respond('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['en','ar'].flatMap(l=>[...routes].map(r=>'<url><loc>'+esc(url.origin+'/'+l+(r?'/'+r:''))+'</loc></url>')).join('')+'</urlset>','application/xml');
 const [,lang,...parts]=p.split('/'),path=parts.join('/');
 if(['en','ar'].includes(lang)&&['work/ticketrush','work/loopra','work/whatsapp-supermarket'].includes(path))return Response.redirect(url.origin+'/'+lang+'/work',301);
 if(!['en','ar'].includes(lang)&&routes.has(p.slice(1)))return Response.redirect(url.origin+'/'+locale+p+url.search,302);
 if(!['en','ar'].includes(lang)||!routes.has(path))return respond('<!doctype html><meta charset="utf-8"><title>404 | '+esc(agency.name)+'</title><link rel="icon" href="'+esc(agency.mark)+'"><link rel="stylesheet" href="/site.css"><main class="inner"><h1>Page unavailable · 404</h1><a class="btn" href="/en">Return to '+esc(agency.name)+'</a></main>','text/html;charset=utf-8',404);
 return respond(req.method==='HEAD'?null:page(lang,path,url,!env.INTAKE_DISABLED),'text/html;charset=utf-8',200,{'Content-Language':lang,'Cache-Control':'no-store'})
 },
 async scheduled(event,env,ctx){ctx.waitUntil(dispatchCRM(env))}
};

