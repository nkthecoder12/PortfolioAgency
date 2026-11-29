import {build} from 'esbuild';
import {readdir,readFile,mkdir,cp} from 'node:fs/promises';
const types={js:'text/javascript;charset=utf-8',css:'text/css;charset=utf-8',svg:'image/svg+xml',png:'image/png',woff2:'font/woff2'};
const assets={};
for(const file of await readdir('public')){const ext=file.split('.').at(-1),type=types[ext];if(!type)continue;
 const binary=['png','woff2'].includes(ext);assets['/'+file]={type,binary,body:await readFile('public/'+file,binary?'base64':'utf8')};}
await mkdir('dist/server',{recursive:true});await cp('.openai','dist/.openai',{recursive:true});await cp('drizzle','dist/drizzle',{recursive:true});
await build({entryPoints:['src/worker.mjs'],outfile:'dist/server/index.js',bundle:true,format:'esm',platform:'browser',target:'es2022',plugins:[{name:'public-assets',setup(b){b.onResolve({filter:/^virtual:assets$/},()=>({path:'assets',namespace:'embedded'}));b.onLoad({filter:/.*/,namespace:'embedded'},()=>({contents:'export default '+JSON.stringify(assets)}))}}]});
console.log('Built Worker and '+Object.keys(assets).length+' public assets.');
