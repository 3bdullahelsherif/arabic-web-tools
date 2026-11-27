/* Load the git-archive build in a virgin profile and smoke-test each extension. */
import puppeteer from 'puppeteer-core';
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { readdirSync } from 'node:fs';
const root = '/tmp/awt-clean';
const CHROME = join('/tmp/cft/chrome', readdirSync('/tmp/cft/chrome').find(d => /^linux-/.test(d)), 'chrome-linux64/chrome');
const exts = ['dirassa', 'mulakhas', 'qari', 'sakina', 'sahih'].map(e => join(root, 'extensions', e));
const server = spawn('node', [join(root, 'scripts/serve.mjs')], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const results = [];
const browser = await puppeteer.launch({
  executablePath: CHROME, headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--user-data-dir=/tmp/awt-virgin-profile',
    `--disable-extensions-except=${exts.join(',')}`, `--load-extension=${exts.join(',')}`,
    '--window-size=1280,900']
});
try {
  /* 1. all five service workers */
  const names = new Set();
  for (let i = 0; i < 25 && names.size < 5; i++) {
    for (const t of browser.targets().filter(t => t.type() === 'service_worker')) {
      try {
        const w = await t.worker();
        names.add(await w.evaluate(async () => (await (await fetch('/manifest.json')).json()).name));
      } catch { /* retry */ }
    }
    await sleep(500);
  }
  results.push(['5 service workers', names.size === 5, [...names].map(n => n.split(' ')[0]).join(', ')]);

  /* 2. dirassa chip + offline summary on demo page */
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto('http://127.0.0.1:8765/demo/article.html', { waitUntil: 'networkidle0' });
  await sleep(1500);
  await page.evaluate(() => {
    const p = document.querySelectorAll('article p')[1];
    const r = document.createRange(); r.selectNodeContents(p);
    const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
    document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
  });
  let ok = false, detail = '';
  try {
    await page.waitForSelector('#dirassa-chip', { timeout: 6000 });
    await page.click('#dirassa-chip');
    await sleep(1500);
    const bullets = await page.evaluate(() => {
      const h = document.querySelector('#dirassa-host');
      return h && h.shadowRoot ? h.shadowRoot.querySelectorAll('.at-result li').length : 0;
    });
    ok = bullets >= 3; detail = bullets + ' offline bullets';
  } catch (e) { detail = e.message.slice(0, 60); }
  results.push(['dirassa chip+offline summary', ok, detail]);

  /* 3. qari toolbar */
  const qari = await page.evaluate(() => !!document.querySelector('[id^="qari"], .qari-bar') || [...document.querySelectorAll('div')].some(d => d.shadowRoot && d.shadowRoot.querySelector('.at-panel')));
  const qariBar = await page.evaluate(() => {
    return [...document.querySelectorAll('body *')].some(e => e.id === 'qari-bar');
  });
  results.push(['qari toolbar present', qari || qariBar, qari || qariBar ? 'found' : 'missing']);

  /* 4. sahih button + offline rules */
  ok = false; detail = '';
  try {
    await page.click('textarea');
    await sleep(800);
    await page.click('#sahih-btn');
    await sleep(1500);
    const cards = await page.evaluate(() => {
      const h = document.querySelector('#sahih-host');
      return h && h.shadowRoot ? h.shadowRoot.querySelectorAll('.at-card').length : 0;
    });
    ok = cards >= 5; detail = cards + ' mistakes found';
  } catch (e) { detail = e.message.slice(0, 60); }
  results.push(['sahih offline rules', ok, detail]);

  /* 5. sakina live countdown via background state */
  ok = false; detail = '';
  try {
    const sakinaTarget = browser.targets().find(t => t.type() === 'service_worker');
    const w = await (browser.targets().filter(t => t.type() === 'service_worker').slice(-1)[0]).worker();
    const state = await new Promise((resolve) => {
      const dp = browser.newPage().then(async (pg) => {
        const ids = {};
        for (const t of browser.targets().filter(t => t.type() === 'service_worker')) {
          try {
            const ww = await t.worker();
            const n = await ww.evaluate(async () => (await (await fetch('/manifest.json')).json()).name);
            ids[n] = t;
          } catch {}
        }
        const sakinaT = Object.entries(ids).find(([n]) => /Sakina/.test(n));
        if (!sakinaT) { resolve(null); return; }
        const m = sakinaT[1].url().match(/chrome-extension:\/\/([a-z]+)\//);
        await pg.goto(`chrome-extension://${m[1]}/blocked/blocked.html`, { waitUntil: 'load' });
        await sleep(2500);
        resolve(await pg.evaluate(() => document.getElementById('count').textContent + ' | ' + document.getElementById('until').textContent));
      });
    });
    ok = state && !state.startsWith('--:--') && /\d/.test(state);
    detail = state || 'no state';
  } catch (e) { detail = e.message.slice(0, 60); }
  results.push(['sakina live countdown', ok, detail]);
} finally {
  for (const [name, ok, detail] of results) console.log((ok ? 'PASS' : 'FAIL') + '  ' + name + (detail ? '  (' + detail + ')' : ''));
  await browser.close();
  server.kill();
}
