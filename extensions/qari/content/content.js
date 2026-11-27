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

  async function init() {
    var s = await settings();
    if (s.toolbar) showBar();
  }

  function showBar() {
    if (bar) return;
    bar = document.createElement('div');
    bar.id = 'qari-bar';
    bar.innerHTML = '';
    addBtn('▶ اقرأ', toggleRead);
    addBtn('⏹', stopRead);
    addBtn('A+', function () { bumpFont(1); });
    addBtn('A-', function () { bumpFont(-1); });
    addBtn('Aa', toggleDyslexia);
    addBtn('✦ بسّطها', simplifyPage);
    document.documentElement.appendChild(bar);
  }

  function addBtn(label, fn) {
    var b = document.createElement('button');
    b.textContent = label;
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
    var st = el('style'); st.textContent = AT.panelCSS;
    shadow.appendChild(st);
    var panel = el('div', 'at-panel');
    var header = el('div', 'at-header');
    header.style.background = '#1e40af';
    var title = el('span', 'at-title'); title.textContent = '✦ النص المبسط';
    var closeBtn = el('button'); closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', closePanel);
    header.appendChild(title); header.appendChild(closeBtn);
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
            var p = el('p'); p.textContent = line; p.style.marginBottom = '10px';
            box.appendChild(p);
          });
          body.appendChild(box);
        } else if (res && res.code === 'NO_API_KEY') {
          var n = el('div', 'at-note warn');
          n.textContent = 'التبسيط يحتاج مفتاحاً مجانياً من صفحة الإعدادات.';
          body.appendChild(n);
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
