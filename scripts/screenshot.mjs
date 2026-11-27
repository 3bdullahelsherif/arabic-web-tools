#!/usr/bin/env node
/* Capture design screenshots of every UI surface, in light and dark.
   Uses Chrome for Testing (branded Chrome 137+ ignores --load-extension).
   Output: screenshots/after/<surface>-<theme>.png */
import puppeteer from 'puppeteer-core';
import { spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readdirSync, mkdirSync } from 'node:fs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'screenshots', 'after');
mkdirSync(outDir, { recursive: true });
const cftBase = '/tmp/cft/chrome';
const versionDir = readdirSync(cftBase).find(d => /^linux-/.test(d));
const CHROME = join(cftBase, versionDir, 'chrome-linux64/chrome');
const only = process.argv[2];
const allExts = ['dirassa', 'mulakhas', 'qari', 'sakina', 'sahih'];
const extNames = only ? allExts.filter(e => e === only) : allExts;
const exts = allExts.map(e => join(root, 'extensions', e));

const server = spawn('node', [join(root, 'scripts/serve.mjs')], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none',
    `--disable-extensions-except=${exts.join(',')}`,
    `--load-extension=${exts.join(',')}`,
    '--window-size=1280,900']
});
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function shot(page, name, opts = {}) {
  const path = join(outDir, name + '.png');
  if (opts.element) {
    const el = await page.$(opts.element);
    if (!el) throw new Error('no element ' + opts.element);
    await el.screenshot({ path });
  } else {
    await page.screenshot({ path, fullPage: !!opts.full });
  }
  console.log('saved screenshots/after/' + name + '.png');
}
async function step(label, fn) {
  try { await fn(); } catch (e) { console.log('FAILED ' + label + ': ' + e.message.slice(0, 200)); }
}

/* Resolve extension ids by asking each service worker its manifest name. */
async function mapExtensionIds() {
  const byName = {};
  for (let i = 0; i < 24 && Object.keys(byName).length < extNames.length; i++) {
    for (const t of browser.targets().filter(t => t.type() === 'service_worker')) {
      const m = t.url().match(/^chrome-extension:\/\/([a-z]+)\//);
      if (!m || Object.values(byName).includes(m[1])) continue;
      try {
        const w = await t.worker();
        const name = await w.evaluate(async () => (await (await fetch('/manifest.json')).json()).name);
        byName[name] = m[1];
      } catch { /* worker not ready yet */ }
    }
    await sleep(400);
  }
  const ids = {};
  for (const [n, id] of Object.entries(byName)) {
    const key = extNames.find(e => new RegExp(e, 'i').test(n));
    if (key) ids[key] = id;
  }
  return ids;
}

const ids = await mapExtensionIds();
console.log('extension ids:', JSON.stringify(ids));

const themes = ['light', 'dark'];

try {
  for (const theme of themes) {
    /* ---------- extension pages ---------- */
    for (const ext of extNames) {
      const id = ids[ext];
      if (!id) { console.log('no id for ' + ext); continue; }

      await step(`${ext} popup ${theme}`, async () => {
        const p = await browser.newPage();
        await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }]);
        await p.setViewport({ width: 420, height: 640, deviceScaleFactor: 2 });
        await p.goto(`chrome-extension://${id}/popup/popup.html`, { waitUntil: 'networkidle0' });
        await sleep(900);
        await shot(p, `${ext}-popup-${theme}`, { element: 'body' });
        await p.close();
      });

      await step(`${ext} options ${theme}`, async () => {
        const p = await browser.newPage();
        await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }]);
        await p.setViewport({ width: 760, height: 900, deviceScaleFactor: 2 });
        await p.goto(`chrome-extension://${id}/options/options.html`, { waitUntil: 'networkidle0' });
        await sleep(900);
        await shot(p, `${ext}-options-${theme}`, { full: true });
        await p.close();
      });
    }

    /* ---------- sakina blocked page ---------- */
    await step(`sakina blocked ${theme}`, async () => {
      const p = await browser.newPage();
      await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }]);
      await p.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
      await p.goto(`chrome-extension://${ids.sakina}/blocked/blocked.html`, { waitUntil: 'load' });
      await sleep(1400);
      await shot(p, `sakina-blocked-${theme}`);
      await p.close();
    });

    /* ---------- in-page surfaces ---------- */
    await step(`in-page ${theme}`, async () => {
      const page = await browser.newPage();
      await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }]);
      await page.setViewport({ width: 1180, height: 860, deviceScaleFactor: 1 });
      await page.goto('http://127.0.0.1:8765/demo/article.html', { waitUntil: 'networkidle0' });
      await sleep(1500);

      await shot(page, `qari-toolbar-${theme}`);

      /* dirassa: chip then panel */
      await page.evaluate(() => {
        const p = document.querySelectorAll('article p')[1];
        const r = document.createRange(); r.selectNodeContents(p);
        const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
        document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
      });
      await page.waitForSelector('#dirassa-chip', { timeout: 6000 });
      await sleep(350);
      await shot(page, `dirassa-chip-${theme}`);
      await page.click('#dirassa-chip');
      await sleep(1300);
      await shot(page, `dirassa-panel-${theme}`);
      await page.keyboard.press('Escape');
      await sleep(300);

      /* sahih: button then panel */
      await page.click('textarea');
      await sleep(700);
      await shot(page, `sahih-button-${theme}`);
      await page.click('#sahih-btn');
      await sleep(1100);
      await shot(page, `sahih-panel-${theme}`);
      await page.keyboard.press('Escape');
      await sleep(300);

      /* qari simplified-reader panel (no key -> info state) */
      await page.evaluate(() => { if (window.__qari) window.__qari.showBar(); });
      await sleep(400);
      const simplify = await page.$('#qari-bar button:last-child');
      if (simplify) {
        await simplify.click();
        await sleep(1200);
        await shot(page, `qari-panel-${theme}`);
        await page.keyboard.press('Escape');
      }
      await page.close();
    });

    /* ---------- mulakhas panel on a stubbed watch page ---------- */
    await step(`mulakhas panel ${theme}`, async () => {
      const page = await browser.newPage();
      await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }]);
      await page.setViewport({ width: 1180, height: 860, deviceScaleFactor: 1 });
      await page.setRequestInterception(true);
      page.on('request', req => {
        const u = req.url();
        if (/^https:\/\/www\.youtube\.com\/watch/.test(u)) {
          req.respond({
            status: 200,
            contentType: 'text/html; charset=utf-8',
            body: `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
              <title>محاضرة تجريبية</title>
              <style>body{font-family:system-ui;margin:0;background:#0f0f0f;color:#eee;height:100vh;
              display:grid;place-items:center}</style></head>
              <body><p>صفحة مشاهدة تجريبية لاختبار واجهة ملخص</p></body></html>`
          });
          return;
        }
        req.continue();
      });
      await page.goto('https://www.youtube.com/watch?v=gIGGhFlGgLI', { waitUntil: 'domcontentloaded' });
      await sleep(2600);
      const btn = await page.$('#mulakhas-btn');
      if (btn) {
        await shot(page, `mulakhas-button-${theme}`);
        await btn.click();
        await sleep(6000);
        await shot(page, `mulakhas-panel-${theme}`);
      } else {
        console.log('no mulakhas button on stubbed page');
      }
      await page.close();
    });
  }
} finally {
  await browser.close();
  server.kill();
}
