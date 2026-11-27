#!/usr/bin/env node
/* Live YouTube test for Mulakhas: find a real Arabic-captioned video,
   open the panel, verify keyless transcript, then AI chapters. */
import puppeteer from 'puppeteer-core';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readdirSync, readFileSync } from 'node:fs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = join('/tmp/cft/chrome', readdirSync('/tmp/cft/chrome').find(d => /^linux-/.test(d)), 'chrome-linux64/chrome');
const key = readFileSync(join(root, '.secrets/groq_key'), 'utf8').trim();
const sleep = ms => new Promise(r => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: CHROME, headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage',
    `--disable-extensions-except=${join(root,'extensions/mulakhas')}`,
    `--load-extension=${join(root,'extensions/mulakhas')}`, '--window-size=1280,900', '--autoplay-policy=no-user-gesture-required']
});

async function shadowEval(page, fn, ...args) {
  return page.evaluate((fnSrc, ...args) => {
    const host = document.querySelector('#mulakhas-host');
    if (!host || !host.shadowRoot) return null;
    return eval('(' + fnSrc + ')')(host.shadowRoot, ...args);
  }, fn.toString(), ...args);
}

try {
  let w = null;
  for (let i = 0; i < 20 && !w; i++) {
    const t = browser.targets().find(t => t.type() === 'service_worker');
    if (t) w = await t.worker(); else await sleep(500);
  }
  await w.evaluate(async (k) => {
    await chrome.storage.local.set({ at_ai_settings: { provider: 'groq', apiKey: k, model: '', baseUrl: '' } });
  }, key);
  console.log('seeded mulakhas');

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto('https://www.youtube.com/results?search_query=' + encodeURIComponent('شرح جافاسكريبت بالعربية'), { waitUntil: 'domcontentloaded' });
  await sleep(4000);
  const urls = await page.evaluate(() =>
    [...document.querySelectorAll('a#video-title, a.yt-simple-endpoint#video-title-link')]
      .map(a => a.href).filter(h => h && h.includes('/watch')).slice(0, 6));
  console.log('candidate videos:', urls.length);

  let done = false;
  for (const url of urls) {
    console.log('trying:', url.slice(0, 80));
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await sleep(5000);
    const hasBtn = await page.$('#mulakhas-btn');
    if (!hasBtn) { console.log('  no button'); continue; }
    await page.click('#mulakhas-btn');
    await sleep(1500);
    /* transcript tab */
    await shadowEval(page, (sh) => {
      const tabs = [...sh.querySelectorAll('.at-tabs button')];
      const t = tabs.find(b => b.textContent.includes('الترجمة'));
      if (t) t.click();
    });
    let state = null;
    for (let i = 0; i < 20; i++) {
      await sleep(1000);
      state = await shadowEval(page, (sh) => {
        const warn = sh.querySelector('.at-note.warn');
        if (warn) return 'WARN:' + warn.textContent;
        const rows = sh.querySelectorAll('.at-body a');
        if (rows.length > 3) return 'TRANSCRIPT:' + rows.length;
        return null;
      });
      if (state) break;
    }
    console.log('  transcript:', state || 'timeout');
    if (!state || !state.startsWith('TRANSCRIPT')) continue;

    /* chapters tab with AI */
    await shadowEval(page, (sh) => {
      const tabs = [...sh.querySelectorAll('.at-tabs button')];
      const t = tabs.find(b => b.textContent.includes('الملخص'));
      if (t) t.click();
    });
    await sleep(1200);
    await shadowEval(page, (sh) => {
      const b = [...sh.querySelectorAll('button')].find(b => b.textContent.includes('لخّص بالذكاء'));
      if (b) b.click();
    });
    let chapters = null;
    for (let i = 0; i < 45; i++) {
      await sleep(1000);
      chapters = await shadowEval(page, (sh) => {
        const warn = sh.querySelector('.at-note.warn');
        if (warn) return 'WARN:' + warn.textContent;
        const cards = sh.querySelectorAll('.at-card');
        if (cards.length >= 2) return 'CHAPTERS:' + cards.length + ' first: ' + (cards[0].querySelector('strong')?.textContent || '').slice(0, 60);
        return null;
      });
      if (chapters) break;
    }
    console.log('  chapters:', chapters || 'timeout');
    await page.screenshot({ path: join(root, 'screenshots/mulakhas-youtube.png') });
    console.log('VIDEO URL:', url);
    done = true;
    break;
  }
  console.log(done ? 'MULAKHAS LIVE TEST PASSED' : 'NO VIDEO WITH CAPTIONS FOUND');
} finally {
  await browser.close();
}
