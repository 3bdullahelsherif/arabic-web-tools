/* Qari - content script: floating accessibility toolbar. */
(function () {
  'use strict';
  var bar = null, host = null, shadow = null, reading = false, fontLevel = 0;

  function el(tag, cls) {
    var d = document.createElement(tag);
    if (cls) d.className = cls;
    return d;
  }

  function settings() {
    return new Promise(function (resolve) {
      chrome.storage.local.get('qari_settings', function (r) {
        resolve(Object.assign({ toolbar: true, rate: 1, voice: '' }, r.qari_settings || {}));
      });
    });
  }

  AT.injectFont();

  async function init() {
    var s = await settings();
    if (s.toolbar) showBar();
  }

  function showBar() {
    if (bar) return;
    bar = document.createElement('div');
    bar.id = 'qari-bar';
    bar.innerHTML = '';
    addBtn(AT.icons.get('play', 15) + '<span>اقرأ</span>', toggleRead);
    addBtn(AT.icons.get('stop', 15), stopRead, 'إيقاف القراءة');
    addBtn('A+', function () { bumpFont(1); }, 'تكبير الخط');
    addBtn('A-', function () { bumpFont(-1); }, 'تصغير الخط');
    addBtn(AT.icons.get('textsize', 15), toggleDyslexia, 'تسهيل القراءة');
    addBtn(AT.icons.get('spark', 15) + '<span>بسّطها</span>', simplifyPage);
    document.documentElement.appendChild(bar);
  }

  function addBtn(html, fn, title) {
    var b = document.createElement('button');
    b.innerHTML = html;
    if (title) b.title = title;
    b.addEventListener('click', fn);
    bar.appendChild(b);
  }

  function extracted() { return QariExtract.findMainText(document); }

  async function toggleRead() {
    if (reading) { stopRead(); return; }
    var data = extracted();
    if (!data.text) return;
    var s = await settings();
    var chunks = AT.arabic.splitSentences(data.text);
    if (!chunks.length) chunks = [data.text];
    reading = true;
    bar.querySelector('button').classList.add('playing');
    chrome.runtime.sendMessage({ type: 'QARI_SPEAK', chunks: chunks, rate: s.rate, voice: s.voice }, function () {
      reading = false;
      if (bar) bar.querySelector('button').classList.remove('playing');
    });
  }

  function stopRead() {
    chrome.runtime.sendMessage({ type: 'QARI_STOP' });
    reading = false;
    if (bar) bar.querySelector('button').classList.remove('playing');
  }

  function bumpFont(d) {
    fontLevel = Math.max(0, Math.min(3, fontLevel + d));
    document.documentElement.classList.remove('qari-big-1', 'qari-big-2', 'qari-big-3');
    if (fontLevel) document.documentElement.classList.add('qari-big-' + fontLevel);
  }

  function toggleDyslexia() {
    document.documentElement.classList.toggle('qari-dyslexia');
  }

  /* ---- simplified-reader panel (uses shared AI) ---- */
  function simplifyPage() {
    if (host) { closePanel(); return; }
    var data = extracted();
    host = document.createElement('div');
    shadow = host.attachShadow({ mode: 'open' });
    var st = el('style'); st.textContent = AT.fontCSS() + AT.panelCSS;
    shadow.appendChild(st);
    var panel = el('div', 'at-panel');
    panel.dataset.ext = 'qari';
    var header = el('div', 'at-header');
    var mark = el('span', 'at-mark'); mark.innerHTML = AT.icons.get('textsize', 18);
    var title = el('span', 'at-title'); title.textContent = 'النص المبسط';
    var closeBtn = el('button', 'at-ibtn'); closeBtn.innerHTML = AT.icons.get('close', 16);
    closeBtn.title = 'إغلاق';
    closeBtn.addEventListener('click', closePanel);
    header.appendChild(mark); header.appendChild(title); header.appendChild(closeBtn);
    var body = el('div', 'at-body');
    body.style.fontSize = '17px';
    panel.appendChild(header); panel.appendChild(body);
    shadow.appendChild(panel);
    document.documentElement.appendChild(host);

    var sp = el('div', 'at-spinner'); body.appendChild(sp);
    chrome.runtime.sendMessage(
      { type: 'AT_AI_GENERATE', prompt: AT.prompts.simplify(data.text.slice(0, 6000)) },
      function (res) {
        sp.remove();
        if (res && res.ok) {
          var box = el('div', 'at-result');
          res.text.split('\n').filter(Boolean).forEach(function (line) {
            var p = el('p'); p.textContent = line;
            box.appendChild(p);
          });
          body.appendChild(box);
        } else if (res && res.code === 'NO_API_KEY') {
          var box = el('div', 'at-empty');
          var ic = el('div', 'ic'); ic.innerHTML = AT.icons.get('key', 20);
          var h = el('h3'); h.textContent = 'التبسيط يحتاج مفتاحاً';
          var t = el('p'); t.textContent = 'أضف مفتاحاً مجانياً من الإعدادات مرة واحدة، ثم يعمل التبسيط في أي صفحة.';
          box.appendChild(ic); box.appendChild(h); box.appendChild(t);
          var open = el('button', 'at-btn');
          open.innerHTML = AT.icons.get('settings', 14) + '<span>فتح الإعدادات</span>';
          open.style.marginBlockStart = '14px';
          open.addEventListener('click', function () { chrome.runtime.sendMessage({ type: 'AT_OPEN_OPTIONS' }); });
          box.appendChild(open);
          body.appendChild(box);
        } else {
          var n2 = el('div', 'at-note warn');
          n2.textContent = 'خطأ: ' + ((res && res.error) || 'غير معروف');
          body.appendChild(n2);
        }
      });
  }

  function closePanel() {
    if (host) { host.remove(); host = null; shadow = null; }
  }

  chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
    if (msg && msg.type === 'QARI_TOGGLE_BAR') {
      if (bar) { bar.remove(); bar = null; } else showBar();
      sendResponse({ shown: !!bar });
    }
    if (msg && msg.type === 'QARI_STATE') sendResponse({ toolbar: !!bar, reading: reading });
    return true;
  });

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePanel(); });

  init();
  window.__qari = { showBar: showBar, version: '0.1.0' };
})();
