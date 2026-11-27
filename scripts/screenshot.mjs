#!/usr/bin/env node
/* Capture per-extension screenshots against the local demo page.
   Uses Chrome for Testing (branded Chrome 137+ ignores --load-extension). */
import puppeteer from 'puppeteer-core';
import { spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readdirSync } from 'node:fs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cftBase = '/tmp/cft/chrome';
const versionDir = readdirSync(cftBase).find(d => /^linux-/.test(d));
const CHROME = join(cftBase, versionDir, 'chrome-linux64/chrome');
const exts = ['dirassa', 'mulakhas', 'qari', 'sakina', 'sahih'].map(e => join(root, 'extensions', e));

const server = spawn('node', [join(root, 'scripts/serve.mjs')], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage',
    `--disable-extensions-except=${exts.join(',')}`,
    `--load-extension=${exts.join(',')}`,
    '--window-size=1280,900']
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function shot(page, name) {
  await page.screenshot({ path: join(root, 'screenshots', name) });
  console.log('saved screenshots/' + name);
}
async function step(label, fn) { try { await fn(); } catch (e) { console.log('FAILED ' + label + ': ' + e.message.slice(0, 120)); } }

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto('http://127.0.0.1:8765/demo/article.html', { waitUntil: 'networkidle0' });
  await sleep(1500);

  await step('qari-toolbar', () => shot(page, 'qari-toolbar.png'));

  await step('dirassa', async () => {
    await page.evaluate(() => {
      const p = document.querySelectorAll('article p')[1];
      const r = document.createRange(); r.selectNodeContents(p);
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
    });
    await page.waitForSelector('#dirassa-chip', { timeout: 6000 });
    await shot(page, 'dirassa-chip.png');
    await page.click('#dirassa-chip');
    await sleep(1200);
    await shot(page, 'dirassa-panel.png');
    await page.keyboard.press('Escape');
  });

  await step('sahih', async () => {
    await page.click('textarea');
    await sleep(800);
    await shot(page, 'sahih-button.png');
    await page.click('#sahih-btn');
    await sleep(1200);
    await shot(page, 'sahih-panel.png');
  });

  await step('extension-pages', async () => {
    const extIdByName = {};
    for (let i = 0; i < 20 && Object.keys(extIdByName).length < 4; i++) {
      for (const t of browser.targets().filter(t => t.type() === 'service_worker')) {
        const m = t.url().match(/^chrome-extension:\/\/([a-z]+)\//);
        if (!m || Object.values(extIdByName).includes(m[1])) continue;
        try {
          const w = await t.worker();
          const name = await w.evaluate(async () => (await (await fetch('/manifest.json')).json()).name);
          extIdByName[name] = m[1];
        } catch { /* retry */ }
      }
      await sleep(500);
    }
    console.log('extensions:', JSON.stringify(extIdByName));
    const byMatch = re => Object.entries(extIdByName).find(([n]) => re.test(n))?.[1];

    const sakinaId = byMatch(/Sakina/);
    if (sakinaId) {
      const bp = await browser.newPage();
      await bp.setViewport({ width: 1280, height: 900 });
      await bp.goto(`chrome-extension://${sakinaId}/blocked/blocked.html`, { waitUntil: 'load' });
      await sleep(900);
      await shot(bp, 'sakina-blocked.png');
      const pp = await browser.newPage();
      await pp.setViewport({ width: 430, height: 560 });
      await pp.goto(`chrome-extension://${sakinaId}/popup/popup.html`, { waitUntil: 'networkidle0' });
      await sleep(1200);
      await shot(pp, 'sakina-popup.png');
    }
    const mulakhasId = byMatch(/Mulakhas/);
    if (mulakhasId) {
      const mp = await browser.newPage();
      await mp.setViewport({ width: 430, height: 560 });
      await mp.goto(`chrome-extension://${mulakhasId}/popup/popup.html`, { waitUntil: 'networkidle0' });
      await sleep(1000);
      await shot(mp, 'mulakhas-popup.png');
    }
    const dirassaId = byMatch(/Dirassa/);
    if (dirassaId) {
      const dp = await browser.newPage();
      await dp.setViewport({ width: 680, height: 720 });
      await dp.goto(`chrome-extension://${dirassaId}/options/options.html`, { waitUntil: 'networkidle0' });
      await sleep(900);
      await shot(dp, 'dirassa-options.png');
    }
  });
} finally {
  await browser.close();
  server.kill();
}
