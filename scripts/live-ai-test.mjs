#!/usr/bin/env node
/* Live AI flow test: seeds each extension's BYOK storage with the Groq key
   from .secrets (never printed), then runs the real AI buttons. */
import puppeteer from 'puppeteer-core';
import { spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readdirSync, readFileSync } from 'node:fs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = join('/tmp/cft/chrome', readdirSync('/tmp/cft/chrome').find(d => /^linux-/.test(d)), 'chrome-linux64/chrome');
const key = readFileSync(join(root, '.secrets/groq_key'), 'utf8').trim();
const exts = ['dirassa', 'sahih'].map(e => join(root, 'extensions', e));

const server = spawn('node', [join(root, 'scripts/serve.mjs')], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const sleep = ms => new Promise(r => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: CHROME, headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage',
    `--disable-extensions-except=${exts.join(',')}`,
    `--load-extension=${exts.join(',')}`, '--window-size=1280,900']
});

async function seedAll() {
  for (let i = 0; i < 20; i++) {
    const workers = browser.targets().filter(t => t.type() === 'service_worker');
    let done = 0;
    for (const t of workers) {
      try {
        const w = await t.worker();
        const name = await w.evaluate(async (k) => {
          await chrome.storage.local.set({ at_ai_settings: { provider: 'groq', apiKey: k, model: '', baseUrl: '' } });
          return (await (await fetch('/manifest.json')).json()).name;
        }, key);
        console.log('seeded:', name.split(' ')[0]);
        done++;
      } catch (e) { console.log('seed retry:', e.message.slice(0, 60)); }
    }
    if (done >= 2) return;
    await sleep(500);
  }
  throw new Error('could not seed both extensions');
}

async function clickShadowButton(page, hostSel, textMatch) {
  return page.evaluate((hostSel, textMatch) => {
    const host = document.querySelector(hostSel);
    if (!host || !host.shadowRoot) return 'no-host';
    const btns = [...host.shadowRoot.querySelectorAll('button')];
    const b = btns.find(b => b.textContent.includes(textMatch));
    if (!b) return 'no-button:' + btns.map(x => x.textContent.slice(0, 20)).join('|');
    b.click();
    return 'clicked';
  }, hostSel, textMatch);
}

async function shadowResultCount(page, hostSel) {
  return page.evaluate((hostSel) => {
    const host = document.querySelector(hostSel);
    if (!host || !host.shadowRoot) return -1;
    return host.shadowRoot.querySelectorAll('.at-result').length;
  }, hostSel);
}

/* Waits for a NEW .at-result beyond the ones already present (the offline
   summary renders one before the AI button is clicked). */
async function waitShadowResult(page, hostSel, minCount = 1, timeout = 60000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    const out = await page.evaluate((hostSel, minCount) => {
      const host = document.querySelector(hostSel);
      if (!host || !host.shadowRoot) return null;
      const rs = [...host.shadowRoot.querySelectorAll('.at-result')];
      if (rs.length >= minCount) {
        const last = rs[rs.length - 1].textContent.trim();
        if (last.length > 20) return last;
      }
      const warn = host.shadowRoot.querySelector('.at-note.warn');
      if (warn) return 'WARN:' + warn.textContent;
      return null;
    }, hostSel, minCount);
    if (out) return out;
    await sleep(1000);
  }
  return null;
}

try {
  await seedAll();
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto('http://127.0.0.1:8765/demo/article.html', { waitUntil: 'networkidle0' });
  await sleep(1500);

  /* Dirassa: select -> chip -> AI summary */
  await page.evaluate(() => {
    const p = document.querySelectorAll('article p')[1];
    const r = document.createRange(); r.selectNodeContents(p);
    const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
    document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
  });
  await page.waitForSelector('#dirassa-chip', { timeout: 6000 });
  await page.click('#dirassa-chip');
  await sleep(1200);
  const dBefore = await shadowResultCount(page, '#dirassa-host');
  console.log('dirassa AI click:', await clickShadowButton(page, '#dirassa-host', 'ملخص أدق'));
  const dOut = await waitShadowResult(page, '#dirassa-host', dBefore + 1);
  console.log('dirassa AI result:', dOut ? dOut.slice(0, 100) : 'TIMEOUT');
  await page.screenshot({ path: join(root, 'screenshots/dirassa-ai-summary.png') });
  await page.keyboard.press('Escape');
  await sleep(400);

  /* Sahih: focus -> panel -> AI pass */
  await page.click('textarea');
  await sleep(800);
  await page.click('#sahih-btn');
  await sleep(1200);
  console.log('sahih AI click:', await clickShadowButton(page, '#sahih-host', 'تدقيق أعمق'));
  const sOut = await waitShadowResult(page, '#sahih-host', 1);
  await page.evaluate(() => {
    const host = document.querySelector('#sahih-host');
    const rs = host.shadowRoot.querySelectorAll('.at-result');
    if (rs.length) rs[rs.length - 1].scrollIntoView({ block: 'center' });
  });
  await sleep(400);
  console.log('sahih AI result:', sOut ? sOut.slice(0, 100) : 'TIMEOUT');
  await page.screenshot({ path: join(root, 'screenshots/sahih-ai-pass.png') });
} finally {
  await browser.close();
  server.kill();
}
