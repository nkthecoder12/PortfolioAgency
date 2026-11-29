import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {mkdirSync,readFileSync,readdirSync} from 'node:fs';
import './build.mjs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const worker=(await import(pathToFileURL(resolve('dist/server/index.js')).href)).default;
mkdirSync('.local',{recursive:true});
const db=new DatabaseSync(process.env.CRM_LOCAL_DB || '.local/agency.sqlite');db.exec('PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS local_migrations(name TEXT PRIMARY KEY)');
for(const file of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort()){if(db.prepare('SELECT name FROM local_migrations WHERE name=?').get(file))continue;db.exec('BEGIN');try{db.exec(readFileSync('drizzle/'+file,'utf8'));db.prepare('INSERT INTO local_migrations VALUES (?)').run(file);db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}}
const DB={prepare(sql){const stmt=db.prepare(sql);const wrapper=(values=[])=>({bind:(...v)=>wrapper(v),first:async()=>stmt.get(...values)??null,all:async()=>({results:stmt.all(...values)}),run:async()=>({meta:stmt.run(...values)})});return wrapper()},async batch(commands){db.exec('BEGIN');try{const result=[];for(const cmd of commands)result.push(await cmd.run());db.exec('COMMIT');return result}catch(e){db.exec('ROLLBACK');throw e}}};
const port=Number(process.env.PORT||4188);
createServer(async(req,res)=>{try{const headers=new Headers();for(const [k,v] of Object.entries(req.headers))if(v)headers.set(k,String(v));headers.set('CF-Connecting-IP',req.socket.remoteAddress||'local');const body=['POST','PUT','PATCH'].includes(req.method)?req:undefined;
const request=new Request('http://127.0.0.1:'+port+req.url,{method:req.method,headers,body,duplex:'half'});
const out=await worker.fetch(request,{...process.env,DB},{waitUntil(p){p.catch(()=>console.error('Background operation failed'))}});res.writeHead(out.status,Object.fromEntries(out.headers));res.end(Buffer.from(await out.arrayBuffer()))}catch(e){console.error(e.message);res.writeHead(500);res.end('Service unavailable')}}).listen(port,'127.0.0.1',()=>console.log('Local: http://127.0.0.1:'+port));

