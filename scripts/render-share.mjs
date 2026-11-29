import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { agency } from '../src/config.mjs';
import { diagram } from '../src/diagram.mjs';

// Rebuild the social image from the same identity and illustration as the site.
const logo = await readFile(resolve('public', agency.mark.slice(1)), 'utf8');
const browserPath = [
  process.env.QA_BROWSER_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe'
].find(path => path && existsSync(path));
const browser = await chromium.launch({ executablePath: browserPath });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.setContent(`<!doctype html><html lang="en"><meta charset="utf-8">
    <style>
      * { box-sizing:border-box }
      body { margin:0; padding:36px 48px 0; background:#090b13; color:#f6f6fa; font:20px "Segoe UI",sans-serif }
      header { display:flex; align-items:center; justify-content:space-between }
      .brand { display:flex; align-items:center; gap:12px; font-size:30px; font-weight:620; letter-spacing:-1px }
      .brand svg { width:42px; height:42px }
      small { font-size:18px; color:#a3a8bb }
      h1 { margin:26px auto 0; font-size:76px; line-height:1.01; letter-spacing:-.055em; text-align:center; font-weight:620 }
      h1 em { display:block; font-style:normal; color:#a6a2ff }
      .system-view { margin:0 -25px }
      .machine { width:100%; height:310px; display:block }
      .system-caption,.motion-toggle { display:none }
      footer { border-top:1px solid #292d3d; color:#a3a8bb; padding-top:12px; font-size:18px }
    </style>
    <header><div class="brand">${logo}<span></span></div><small></small></header>
    <h1><span></span><em></em></h1>${diagram()}<footer></footer></html>`);
  const [first, ...rest] = agency.tagline.en.split(/(?<=\.)\s+/);
  await page.evaluate(({ name, fullName, first, second }) => {
    document.querySelector('.brand span').textContent = name;
    document.querySelector('header small').textContent = fullName;
    document.querySelector('h1 span').textContent = first;
    document.querySelector('h1 em').textContent = second;
    document.querySelector('footer').textContent = 'Global software development and automation agency';
  }, { name: agency.name, fullName: agency.fullName, first, second: rest.join(' ') });
  await page.screenshot({ path: 'public/share.png' });
} finally {
  await browser.close();
}
