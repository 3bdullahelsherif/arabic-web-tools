/* Mulakhas - content script: summarize button + transcript/chapter panel on YouTube. */
(function () {
  'use strict';
  var btn = null, host = null, shadow = null;
  var segments = null; /* cached transcript for current video */

  function isWatch() { return location.pathname === '/watch'; }

  AT.injectFont();

  function el(tag, cls) {
    var d = document.createElement(tag);
    if (cls) d.className = cls;
    return d;
  }

  function ensureButton() {
    if (!isWatch() || btn) return;
    btn = document.createElement('button');
    btn.id = 'mulakhas-btn';
    btn.innerHTML = AT.icons.get('video', 16) + '<span>لخّص الفيديو</span>';
    btn.addEventListener('click', function () { openPanel(); });
    document.documentElement.appendChild(btn);
  }

  function removeButton() {
    if (btn) { btn.remove(); btn = null; }
    closePanel();
  }

  function closePanel() {
    if (host) { host.remove(); host = null; shadow = null; }
  }

  /* YouTube SPA navigation */
  window.addEventListener('yt-navigate-finish', function () {
    segments = null;
    if (isWatch()) ensureButton(); else removeButton();
  });
  if (isWatch()) ensureButton();

  function playerResponseFromPage() {
    return new Promise(function (resolve) {
      try {
        chrome.runtime.sendMessage({ type: 'MULAKHAS_PLAYER_RESPONSE' }, function (res) {
          if (chrome.runtime.lastError || !res || !res.ok || !res.captions) { resolve(null); return; }
          try { resolve({ captions: JSON.parse(res.captions) }); }
          catch (e) { resolve(null); }
        });
      } catch (e) { resolve(null); }
    });
  }

  async function loadTranscript() {
    if (segments) return segments;
    /* Prefer the page's own player data (works even when re-fetching the
       watch HTML would hit YouTube's bot wall); fall back to fetch+parse. */
    var pr = await playerResponseFromPage();
    if (!pr) {
      var html = await (await fetch(location.href, { credentials: 'include' })).text();
      pr = MT.transcript.findPlayerResponse(html);
    }
    var track = MT.transcript.pickTrack(pr);
    if (track) {
      var xml = await (await fetch(track.baseUrl, { credentials: 'include' })).text();
      segments = MT.transcript.parseTimedText(xml);
    }
    if (!segments || !segments.length) {
      /* WEB timedtext is often po-token-gated (200 + empty body). The iOS
         client player endpoint still serves the classic transcript XML. */
      var vid = MT.transcript.videoIdFromUrl(location.href);
      if (vid) {
        try {
          var req = MT.transcript.iosPlayerRequest(vid);
          var pr2 = JSON.parse(await (await fetch(req.url, req.options)).text());
          var track2 = MT.transcript.pickTrack(pr2);
          if (track2) {
            var xml2 = await (await fetch(track2.baseUrl, { credentials: 'omit' })).text();
            var segs2 = MT.transcript.parseTimedText(xml2);
            if (segs2.length) { segments = segs2; return segments; }
          }
        } catch (e) { /* fall through to the error below */ }
      }
    }
    if (!track && (!segments || !segments.length)) throw new Error('لا توجد ترجمة متاحة لهذا الفيديو');
    if (!segments || !segments.length) throw new Error('تعذر قراءة الترجمة');
    return segments;
  }

  function video() { return document.querySelector('video'); }
  function seek(seconds) {
    var v = video();
    if (v) { v.currentTime = seconds; v.play(); }
  }

  function aiCall(prompt) {
    return new Promise(function (resolve, reject) {
      chrome.runtime.sendMessage({ type: 'AT_AI_GENERATE', prompt: prompt }, function (res) {
        if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
        else if (res && res.ok) resolve(res.text);
        else { var e = new Error(res && res.error || 'خطأ'); e.code = res && res.code; reject(e); }
      });
    });
  }

  function openPanel() {
    if (host) { closePanel(); return; }
    host = document.createElement('div');
    host.id = 'mulakhas-host';
    shadow = host.attachShadow({ mode: 'open' });
    var style = el('style'); style.textContent = AT.fontCSS() + AT.panelCSS;
    shadow.appendChild(style);

    var panel = el('div', 'at-panel');
    panel.dataset.ext = 'mulakhas';
    var header = el('div', 'at-header');
    var mark = el('span', 'at-mark'); mark.innerHTML = AT.icons.get('video', 18);
    var title = el('span', 'at-title'); title.textContent = 'ملخص الفيديو';
    var optBtn = el('button', 'at-ibtn'); optBtn.innerHTML = AT.icons.get('settings', 16);
    optBtn.title = 'الإعدادات';
    optBtn.addEventListener('click', function () { chrome.runtime.sendMessage({ type: 'AT_OPEN_OPTIONS' }); });
    var closeBtn = el('button', 'at-ibtn'); closeBtn.innerHTML = AT.icons.get('close', 16);
    closeBtn.title = 'إغلاق';
    closeBtn.addEventListener('click', closePanel);
    header.appendChild(mark); header.appendChild(title);
    header.appendChild(optBtn); header.appendChild(closeBtn);

    var tabs = el('div', 'at-tabs');
    var body = el('div', 'at-body');
    [['chapters', 'الملخص'], ['transcript', 'الترجمة']].forEach(function (td, i) {
      var b = el('button'); b.textContent = td[1];
      if (i === 0) b.className = 'active';
      b.addEventListener('click', function () {
        tabs.querySelectorAll('button').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        renderTab(td[0], body);
      });
      tabs.appendChild(b);
    });

    panel.appendChild(header); panel.appendChild(tabs); panel.appendChild(body);
    var footer = el('div', 'at-footer');
    footer.textContent = 'Mulakhas - مفتوح المصدر، مجاني';
    panel.appendChild(footer);
    shadow.appendChild(panel);
    document.documentElement.appendChild(host);
    renderTab('chapters', body);
  }

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePanel(); });

  function note(body, text, warn) {
    var n = el('div', 'at-note' + (warn ? ' warn' : '')); n.textContent = text;
    body.appendChild(n); return n;
  }

  function timestampLink(sec) {
    var a = el('a');
    a.textContent = AT.arabic.secondsToTime(sec);
    a.href = '#';
    a.className = 'at-ts';
    a.addEventListener('click', function (e) { e.preventDefault(); seek(sec); });
    return a;
  }

  async function renderTab(name, body) {
    body.innerHTML = '';
    var sp = el('div', 'at-spinner'); body.appendChild(sp);
    try {
      var segs = await loadTranscript();
      sp.remove();
      if (name === 'transcript') renderTranscript(body, segs);
      else renderChapters(body, segs);
    } catch (e) {
      sp.remove();
      var box = el('div', 'at-empty');
      var ic = el('div', 'ic'); ic.innerHTML = AT.icons.get('video', 20);
      var h = el('h3'); h.textContent = 'تعذّر قراءة ترجمة هذا الفيديو';
      var t = el('p'); t.textContent = e.message;
      box.appendChild(ic); box.appendChild(h); box.appendChild(t);
      var again = el('button', 'at-btn secondary');
      again.innerHTML = AT.icons.get('refresh', 14) + '<span>إعادة المحاولة</span>';
      again.style.marginBlockStart = '14px';
      again.addEventListener('click', function () { renderTab(name, body); });
      box.appendChild(again);
      body.appendChild(box);
    }
  }

  function renderTranscript(body, segs) {
    note(body, 'الترجمة الكاملة مجاناً بدون مفتاح. اضغط أي وقت للانتقال إليه.');
    var search = el('input');
    search.placeholder = 'ابحث في الترجمة...';
    search.className = 'at-input';
    body.appendChild(search);
    var list = el('div');
    body.appendChild(list);
    function draw(filter) {
      list.innerHTML = '';
      MT.transcript.groupSegments(segs, 30).forEach(function (g) {
        if (filter && g.text.indexOf(filter) === -1) return;
        var row = el('div');
        row.className = 'at-row';
        row.appendChild(timestampLink(g.seconds));
        var t = el('span'); t.textContent = g.text;
        row.appendChild(t);
        list.appendChild(row);
      });
    }
    search.addEventListener('input', function () { draw(search.value.trim()); });
    draw('');
  }

  function renderChapters(body, segs) {
    note(body, 'الفيديو فيه ' + segs.length + ' مقطع ترجمة. التلخيص بالذكاء الاصطناعي يحتاج مفتاحك المجاني.');
    var btn = el('button', 'at-btn');
    btn.innerHTML = AT.icons.get('spark', 15) + '<span>لخّص بالذكاء الاصطناعي</span>';
    body.appendChild(btn);
    btn.addEventListener('click', async function () {
      btn.disabled = true;
      var sp = el('div', 'at-spinner'); body.appendChild(sp);
      try {
        var text = await aiCall(AT.prompts.youtubeSummary(MT.transcript.toPromptLines(segs)));
        sp.remove();
        var sections;
        try {
          var m = String(text).match(/\[[\s\S]*\]/);
          sections = JSON.parse(m ? m[0] : text);
        } catch (e) {
          note(body, text);
          return;
        }
        body.querySelector('.at-note') && body.querySelector('.at-note').remove();
        btn.remove();
        (Array.isArray(sections) ? sections : []).forEach(function (s) {
          var card = el('div', 'at-card');
          card.style.cursor = 'default';
          var head = el('div');
          head.appendChild(timestampLink(typeof s.seconds === 'number' ? s.seconds : (AT.arabic.timeToSeconds(s.time) || 0)));
          var t = el('strong'); t.textContent = s.title || '';
          head.appendChild(t);
          card.appendChild(head);
          var ul = el('ul');
          ul.className = 'at-list';
          (s.points || []).forEach(function (p) {
            var li = el('li'); li.textContent = p; ul.appendChild(li);
          });
          card.appendChild(ul);
          body.appendChild(card);
        });
      } catch (e) {
        sp.remove();
        btn.disabled = false;
        if (e.code === 'NO_API_KEY') {
          var n = note(body, 'أضف مفتاحاً مجانياً من الإعدادات أولاً.', true);
          var b2 = el('button', 'at-btn secondary');
          b2.innerHTML = AT.icons.get('settings', 15) + '<span>فتح الإعدادات</span>';
          b2.style.marginBlockStart = '8px';
          b2.addEventListener('click', function () { chrome.runtime.sendMessage({ type: 'AT_OPEN_OPTIONS' }); });
          n.appendChild(document.createElement('br'));
          n.appendChild(b2);
        } else note(body, 'خطأ: ' + e.message, true);
      }
    });
  }

  window.__mulakhas = { open: openPanel, loadTranscript: loadTranscript, version: '0.1.0' };
})();
