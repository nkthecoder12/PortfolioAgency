import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createHash, randomBytes} from 'node:crypto';
import {existsSync} from 'node:fs';
import {chromium} from '@playwright/test';

const port=Number(process.env.CRM_TEST_PORT||4197);
const base='http://127.0.0.1:'+port;
const key=randomBytes(32).toString('base64url');
const team=JSON.stringify({qa:{role:'admin',keyHash:createHash('sha256').update(key).digest('hex')}});
const executablePath=process.env.CHROME_BIN||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const child=spawn(process.execPath,['scripts/dev.mjs'],{env:{...process.env,PORT:String(port),CRM_LOCAL_DB:':memory:',CRM_USERS:team,CRM_SIMULATE:'on',CRM_WEBHOOK_URL:'',RESEND_API_KEY:'',WHATSAPP_ACCESS_TOKEN:''},stdio:['ignore','pipe','pipe'],windowsHide:true});
let browser;
try{
 await new Promise((resolve,reject)=>{
 const timer=setTimeout(()=>reject(Error('Local server start timed out')),30000);
 child.once('exit',code=>{clearTimeout(timer);reject(Error('Local server exited, code '+code))});
 child.stdout.on('data',chunk=>{if(chunk.toString().includes('Local:')){clearTimeout(timer);resolve()}});
 child.stderr.on('data',chunk=>process.stderr.write(chunk));
 });
 browser=await chromium.launch({executablePath,headless:true});
 const page=await browser.newPage();
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto(base+'/en/contact?service=Business%20automation&method=whatsapp&brief=Streamline%20repeat%20bookings',{waitUntil:'networkidle'});
 const form=page.locator('#enquiry');
 assert.equal(await form.locator('[name=preference]').inputValue(),'WhatsApp');
 assert.equal(await form.locator('[name=problem]').inputValue(),'Streamline repeat bookings');
 await form.getByRole('button',{name:'Send project enquiry'}).click();
 assert.equal(await form.locator('[name=full_name]').evaluate(el=>el.validity.valid),false);
 for(const [field,val] of Object.entries({full_name:'QA Operator',company:'Local Test Company',email:'qa@example.invalid',country:'Kuwait',industry:'Maintenance',phone:'+96512345678'}))
 await form.locator('[name='+field+']').fill(val);
 for(const [field,val] of Object.entries({size:'1–10',budget:'Still exploring',timeline:'1–3 months'}))await form.locator('[name='+field+']').selectOption(val);
 await form.locator('[name=consent]').check();
 const submitted=page.waitForResponse(r=>r.url().endsWith('/api/leads'));
 await form.getByRole('button',{name:'Send project enquiry'}).click();
 const saved=await submitted;assert.equal(saved.status(),201);
 const reference=(await saved.json()).reference;
 await page.getByText(reference,{exact:true}).waitFor();
 await page.goto(base+'/admin');
 await page.getByLabel('Team ID').fill('qa');await page.getByLabel('Access key').fill(key);
 await page.getByRole('button',{name:'Sign in'}).click();
 await page.getByRole('heading',{name:'Overview',exact:true}).waitFor();
 await page.getByRole('link',{name:'Leads',exact:true}).click();
 await page.getByLabel('Search enquiries').fill('Local Test Company');
 await page.getByRole('button',{name:'Apply filters'}).click();
 await page.getByRole('link',{name:reference,exact:true}).click();
 await page.getByLabel('Stage',{exact:true}).selectOption('Interested');
 await page.getByLabel('Owner',{exact:true}).selectOption('qa');
 await page.getByLabel('Follow-up time (UTC)').fill('2027-01-10T12:00');
 await Promise.all([page.waitForNavigation(),page.getByRole('button',{name:'Save changes',exact:true}).click()]);
 assert.equal(await page.getByLabel('Stage',{exact:true}).inputValue(),'Interested');
 await page.getByLabel('Details',{exact:true}).fill('Team reviewed booking handoffs.');
 await Promise.all([page.waitForNavigation(),page.getByRole('button',{name:'Add entry'}).click()]);
 await page.getByText('Team reviewed booking handoffs.',{exact:true}).waitFor();
 await page.getByRole('link',{name:'Automation logs',exact:true}).click();
 assert.equal(await page.getByText('simulated',{exact:true}).count(),4);
 await page.getByRole('button',{name:'Sign out'}).click();
 await page.getByRole('heading',{name:'Team sign in'}).waitFor();
 assert.equal((await page.request.get(base+'/api/admin/export')).status(),401);
 await page.goto(base+'/ar/contact');await page.locator('[lang=ar][dir=rtl]').waitFor();
 assert.equal(await page.getByLabel('الاسم الكامل').count(),1);
 assert.deepEqual(errors,[]);
 console.log('Browser CRM passed: bilingual intake, validation, persistence, secure sign-in, lead search, stage, assignment, follow-up, note, simulation log and session logout.');
}finally{if(browser)await browser.close();child.kill()}

