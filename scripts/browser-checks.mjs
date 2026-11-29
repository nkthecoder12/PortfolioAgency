import {spawnSync} from 'node:child_process';
for(const suite of ['layout','experiences','crm']){
 const result=spawnSync(process.execPath,['tests/browser-'+suite+'.mjs'],{stdio:'inherit',env:{...process.env,QA_WORKER:'1'}});
 if(result.status!==0)process.exit(result.status||1);
}
