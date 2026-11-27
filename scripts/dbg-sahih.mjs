import puppeteer from 'puppeteer-core';
import { spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readdirSync, readFileSync } from 'node:fs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = join('/tmp/cft/chrome', readdirSync('/tmp/cft/chrome').find(d => /^linux-/.test(d)), 'chrome-linux64/chrome');
const key = readFileSync(join(root, '.secrets/groq_key'), 'utf8').trim();
const server = spawn('node', [join(root, 'scripts/serve.mjs')], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await puppeteer.launch({
  executablePath: CHROME, headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage',
    `--disable-extensions-except=${join(root,'extensions/sahih')}`,
    `--load-extension=${join(root,'extensions/sahih')}`, '--window-size=1280,900']
});
try {
  let w = null;
  for (let i = 0; i < 20 && !w; i++) {
    const t = browser.targets().find(t => t.type() === 'service_worker');
    if (t) w = await t.worker();
    else await sleep(500);
  }
  w.on('console', m => console.log('SW:', m.type(), m.text().slice(0, 200)));
  await w.evaluate(async (k) => {
    await chrome.storage.local.set({ at_ai_settings: { provider: 'groq', apiKey: k, model: '', baseUrl: '' } });
  }, key);
  /* ask the worker directly what the AI call returns */
  const direct = await w.evaluate(async () => {
    return new Promise((resolve) => {
      const listener = (msg, sender, sendResponse) => { sendResponse(null); return false; };
      chrome.runtime.onMessage.addListener(listener);
      resolve('listener-ok');
    });
  }).catch(e => 'n/a');
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto('http://127.0.0.1:8765/demo/article.html', { waitUntil: 'networkidle0' });
  await sleep(1200);
  await page.click('textarea');
  await sleep(800);
  await page.click('#sahih-btn');
  await sleep(1200);
  const clickRes = await page.evaluate(() => {
    const host = document.querySelector('#sahih-host');
    const b = [...host.shadowRoot.querySelectorAll('button')].find(b => b.textContent.includes('تدقيق أعمق'));
    b.click(); return 'clicked';
  });
  console.log('click:', clickRes);
  for (let i = 0; i < 45; i++) {
    await sleep(1000);
    const out = await page.evaluate(() => {
      const host = document.querySelector('#sahih-host');
      if (!host) return 'PANEL-GONE';
      const r = host.shadowRoot.querySelector('.at-result');
      if (r && r.textContent.trim().length > 20) return 'RESULT: ' + r.textContent.trim().slice(0, 120);
      const warn = host.shadowRoot.querySelector('.at-note.warn');
      if (warn) return 'WARN: ' + warn.textContent;
      return null;
    });
    if (out) { console.log(out); break; }
    if (i === 44) {
      const html = await page.evaluate(() => document.querySelector('#sahih-host').shadowRoot.innerHTML.slice(-600));
      console.log('TIMEOUT, tail of panel:', html);
    }
  }
} finally { await browser.close(); server.kill(); }
