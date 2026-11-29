import './build.mjs';
import {copyFile,mkdir,writeFile} from 'node:fs/promises';

const dir='.vercel/output/functions/site.func';
await mkdir(dir,{recursive:true});
await mkdir('.vercel/output/static',{recursive:true});
await copyFile('dist/server/index.js',dir+'/worker.mjs');
await copyFile('scripts/vercel-handler.mjs',dir+'/index.mjs');
await writeFile(dir+'/.vc-config.json',JSON.stringify({runtime:'nodejs24.x',handler:'index.mjs',launcherType:'Nodejs',shouldAddHelpers:false}));
await writeFile('.vercel/output/config.json',JSON.stringify({version:3,routes:[{src:'/(.*)',dest:'/site'}]}));

