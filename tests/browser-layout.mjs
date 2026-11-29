/** Verify the production Worker in Chromium without opening a listening socket. */
import { chromium, expect } from '@playwright/test';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

async function checkLayout() {
  const { default: worker } = await import('../dist/server/index.js');
  const origin='https://relayform.test';
  const out='.local/layout';
  await mkdir(out, {recursive:true});
  const executablePath=[process.env.QA_BROWSER_PATH,'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(path=>path&&existsSync(path));
  const browser=await chromium.launch({headless:true,executablePath});
  try {
    for(const [width,height] of [[360,800],[390,844],[768,1024],[1024,768],[1440,900],[1920,1080]]) {
      const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
      await context.route('**/*', async route=>{
        const request=route.request();
        if(new URL(request.url()).origin!==origin) return route.abort();
        const result=await worker.fetch(new Request(request.url(),{method:request.method(),headers:request.headers()}),{},{});
        await route.fulfill({status:result.status, headers:Object.fromEntries(result.headers),body:Buffer.from(await result.arrayBuffer())});
      });
      const page=await context.newPage();
      const failures=[];
      page.on('pageerror',error=>failures.push(error.message));
      const response=await page.goto(origin+'/en');
      expect(response.status()).toBe(200);
      await expect(page.getByRole('heading',{level:1})).toBeVisible();
      async function fits() {
        const dimension=await page.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);
        expect(dimension[0]).toBeLessThanOrEqual(dimension[1]+1);
      }
      await fits();
      await page.locator('.motion-toggle').click();
      await expect(page.locator('.system-view')).toHaveClass(/paused/);
      await page.locator('.motion-toggle').click();
      await expect(page.locator('.system-view')).not.toHaveClass(/paused/);
      await page.screenshot({path:out+'/home-'+width+'.png'});
      const menu=page.locator('#menu');
      if(await menu.isVisible()){
        await menu.click();
        await expect(page.locator('#drawer')).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(menu).toBeFocused();
        await expect(page.locator('#drawer')).toBeHidden();
      } else {
        const sec=page.locator('.mega').first();
        await sec.locator('summary').focus();
        await page.keyboard.press('Enter');
        await expect(sec).toHaveAttribute('open','');
        await page.keyboard.press('Escape');
        await expect(sec.locator('summary')).toBeFocused();
      }
      await page.locator('#theme').click();
      await expect(page.locator('html')).toHaveAttribute('data-theme','light');
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('data-theme','light');
      await page.locator('.language').click();
      await expect(page.locator('html')).toHaveAttribute('dir','rtl');
      await fits();
      await page.screenshot({path:out+'/home-ar-light-'+width+'.png'});
      await page.goto(origin+'/ar/work/coolflow');
      await fits();
      await expect(page.locator('.work-visual')).toBeVisible();
      for(const lang of ['en','ar']){
        for(const path of ['services','services/custom-software','industries','industries/healthcare','work','markets','markets/india','about','process','privacy','contact','demo-lab','solution-finder','roi-calculator']){
          const result=await page.goto(origin+'/'+lang+'/'+path);
          expect(result.status()).toBe(200);
          await fits();
        }
      }
      expect(failures).toEqual([]);
      console.log('Verified navigation, theme, RTL, portfolio preview and layout at '+width+'px');
      await context.close();
    }
  } finally {
    await browser.close();
  }
}

if (!process.env.NODE_TEST_CONTEXT && resolve(process.argv[1]||'')===fileURLToPath(import.meta.url)) await checkLayout();

