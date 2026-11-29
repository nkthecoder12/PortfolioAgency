/** Run against a local development server with: node tests/browser-experiences.mjs */
import { chromium, expect } from '@playwright/test';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const localURL=process.env.QA_ORIGIN || 'http://127.0.0.1:4188';
const screenshotDir=process.env.QA_SCREENSHOTS;
const viewportSizes=[
  {width:1440,height:900},
  {width:820,height:1180},
  {width:390,height:844}
];

async function run(){
  if (!['localhost','127.0.0.1','[::1]'].includes(new URL(localURL).hostname)) {
    throw new Error('Use a loopback development server for the browser checks.');
  }
  const candidates=[
    process.env.QA_BROWSER_PATH,
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe'
  ];
  const browser=await chromium.launch({executablePath:candidates.find(p=>p && existsSync(p)),headless:true});
  const issues=[];
  try {
    if (screenshotDir) await mkdir(screenshotDir,{recursive:true});
    for (const viewport of viewportSizes) {
      const context=await browser.newContext({baseURL:localURL,viewport,reducedMotion:'reduce'});
      if(process.env.QA_WORKER==='1'){
        const worker=(await import('../dist/server/index.js')).default;
        await context.route(localURL+'/**',async route=>{
          const req=route.request();
          const response=await worker.fetch(new Request(req.url(),{method:req.method(),headers:await req.allHeaders()}),{},{});
          await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
        });
      }
      const page=await context.newPage();
      page.setDefaultTimeout(6500);
      page.on('pageerror',e=>issues.push(e.message));
      page.on('console',msg=>{if(msg.type()==='error') issues.push(msg.text());});
      async function visit(path){
        const response=await page.goto(path);
        expect(response?.status(),path).toBe(200);
        await page.locator('main').waitFor();
      }
      async function noOverflow(){
        const sizes=await page.evaluate(()=>({document:document.documentElement.scrollWidth,view:window.innerWidth}));
        expect(sizes.document,page.url()+' at '+viewport.width+'px').toBeLessThanOrEqual(sizes.view+1);
      }
      await visit('/en');
      await noOverflow();
      await expect(page.getByRole('heading',{level:1})).toBeVisible();
      if(screenshotDir)await page.screenshot({path:join(screenshotDir,'home-'+viewport.width+'.png')});
      const theme=page.getByRole('button',{name:'Switch theme'});
      await theme.focus();
      await page.keyboard.press('Enter');
      await expect(page.locator('html')).toHaveAttribute('data-theme','light');
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('data-theme','light');
      await theme.click();
      const menu=page.getByRole('button',{name:'Menu',exact:true});
      if(await menu.isVisible()){
        await menu.click();
        await expect(page.locator('#drawer')).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(menu).toBeFocused();
        await expect(page.locator('#drawer')).toBeHidden();
      }else{
        const summary=page.locator('.mega summary').first();
        await summary.focus();await page.keyboard.press('Enter');
        await expect(page.locator('.mega').first()).toHaveAttribute('open','');
        await page.keyboard.press('Escape');await expect(summary).toBeFocused();
      }
      await page.getByRole('button',{name:'After',exact:true}).click();
      await expect(page.locator('[data-compare] li')).toHaveCount(6);
      await page.getByRole('button',{name:'Before',exact:true}).click();
      await expect(page.locator('[data-compare] li')).toHaveCount(5);
      await visit('/en/demo-lab');
      const picker=page.getByLabel('Choose a workflow');
      await picker.selectOption('whatsapp');
      await page.getByRole('button',{name:'Start demo'}).click();
      await expect(page.locator('.xp-console-head strong')).toHaveText('Running');
      await page.getByRole('button',{name:'Reset'}).click();
      await expect(page.locator('.xp-console-head strong')).toHaveText('Ready');
      await picker.selectOption('invoice');
      await page.getByRole('button',{name:'Start demo'}).click();
      await expect(page.locator('.xp-console-head strong')).toHaveText('Complete',{timeout:6000});
      await expect(page.locator('.xp-log li')).toHaveCount(4);
      await noOverflow();
      await visit('/en/roi-calculator');
      await page.getByLabel('Employees',{exact:true}).fill('10');
      await page.getByLabel('Business currency').selectOption('KWD');
      await expect(page.locator('.xp-roi-key strong')).toHaveText(new Intl.NumberFormat('en',{style:'currency',currency:'KWD'}).format(36816));
      await page.getByLabel('Employees',{exact:true}).fill('');
      await expect(page.locator('[data-roi-result]')).toContainText('Enter valid values');
      await page.getByLabel('Employees',{exact:true}).fill('10');
      await noOverflow();
      await visit('/en/solution-finder');
      await page.getByRole('button',{name:'Continue',exact:true}).click();
      await expect(page.locator('[data-xp-error]')).toContainText('Choose at least one');
      const check=label=>page.getByLabel(label,{exact:true}).check();
      const next=()=>page.getByRole('button',{name:'Continue',exact:true}).click();
      await check('HVAC & maintenance');await next();await check('2–10 people');await next();
      await check('Manual bookings');await check('Manual invoices');await next();
      await check('Spreadsheets');await next();await check('Reduce errors');
      await page.getByRole('button',{name:'Generate recommendation'}).click();
      await expect(page.locator('[data-xp-summary]')).toContainText('Booking portal');
      await expect(page.locator('[data-xp-summary]')).toContainText('Invoice management');
      const download=page.waitForEvent('download');
      await page.getByRole('button',{name:'Download brief'}).click();
      expect((await download).suggestedFilename()).toBe('solution-brief-en.txt');
      await noOverflow();
      await page.getByRole('link',{name:'Request discovery call',exact:true}).click();
      await expect(page.locator('textarea[name=problem]')).toHaveValue(/Booking portal/);
      await expect(page.locator('select[name=service]')).toHaveValue('Discovery call');
      await page.locator('.language').click();
      await expect(page.locator('html')).toHaveAttribute('lang','ar');
      await expect(page.locator('html')).toHaveAttribute('dir','rtl');
      await noOverflow();
      await visit('/ar/solution-finder');
      await expect(page.getByRole('group',{name:'في أي قطاع تعمل؟'})).toBeVisible();
      await page.getByLabel('التكييف والصيانة',{exact:true}).check();
      await page.getByRole('button',{name:'متابعة'}).click();
      await expect(page.locator('legend')).toHaveText('ما حجم فريقك؟');
      await noOverflow();
      await visit('/ar/roi-calculator');
      await page.getByLabel('عملة النشاط').selectOption('OMR');
      await expect(page.locator('.xp-roi-key strong')).toHaveText(new Intl.NumberFormat('ar',{style:'currency',currency:'OMR'}).format(17808));
      await noOverflow();
      if(screenshotDir)await page.screenshot({path:join(screenshotDir,'roi-ar-'+viewport.width+'.png')});
      await context.close();
      console.log('Passed home, navigation, theme, demos, ROI, finder, download, enquiry handoff and Arabic layouts at '+viewport.width+'px.');
    }
    expect(issues,'Browser runtime and console errors').toEqual([]);
  }finally{await browser.close();}
}
if(!process.env.NODE_TEST_CONTEXT && resolve(process.argv[1]||'')===fileURLToPath(import.meta.url))await run();
