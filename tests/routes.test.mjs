import test from 'node:test';
import assert from 'node:assert/strict';
import {page,paths} from '../src/pages.mjs';
import {existsSync} from 'node:fs';
const origin='https://example.test';
test('Every localized route renders and its internal links resolve',()=>{
 const routes=new Set(paths().flatMap(p=>['en','ar'].map(l=>'/'+l+(p?'/'+p:''))));
 for(const path of routes){
   const [,lang,...segments]=path.split('/');
   const html=page(lang,segments.join('/'),new URL(path,origin));
   assert.ok(html.includes('dir="'+(lang==='ar'?'rtl':'ltr')+'"'));
   assert.ok(html.includes('<h1'),path);
   for(const [,link] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)){
     const destination=new URL(link.replaceAll('&amp;','&'),origin).pathname;
     assert.ok(routes.has(destination)||existsSync('public'+destination),path+' links to '+destination);
   }
 }
});
