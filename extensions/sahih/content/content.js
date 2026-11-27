/* Sahih - content script: "صحح ✓" button on focused text fields + fixes panel. */
(function () {
  'use strict';
  var activeEl = null, btn = null, host = null, shadow = null;

  AT.injectFont();

  function el(tag, cls) {
    var d = document.createElement(tag);
    if (cls) d.className = cls;
    return d;
  }

  function isEditable(n) {
    if (!n || n.nodeType !== 1) return false;
    if (n.tagName === 'TEXTAREA') return true;
    if (n.tagName === 'INPUT') {
      var t = (n.type || 'text').toLowerCase();
      return ['text', 'search', 'email', 'url', 'tel', ''].indexOf(t) !== -1;
    }
    return n.isContentEditable;
  }

  function getText(n) {
    return n.isContentEditable ? n.innerText : (n.value || '');
  }

  function setText(n, text) {
    if (n.isContentEditable) n.innerText = text;
    else n.value = text;
    n.dispatchEvent(new Event('input', { bubbles: true }));
    n.dispatchEvent(new Event('change', { bubbles: true }));
  }

  document.addEventListener('focusin', function (e) {
    if (isEditable(e.target)) {
      activeEl = e.target;
      showBtn(e.target);
    }
  });

  document.addEventListener('focusout', function () {
    setTimeout(function () {
      if (!host && btn && document.activeElement !== btn) hideBtn();
    }, 200);
  });

  function showBtn(target) {
    hideBtn();
    var r = target.getBoundingClientRect();
    btn = document.createElement('button');
    btn.id = 'sahih-btn';
    btn.innerHTML = AT.icons.get('check', 13) + '<span>صحيح</span>';
    btn.style.top = (window.scrollY + r.top - 32) + 'px';
    btn.style.left = (window.scrollX + r.left + 4) + 'px';
    btn.addEventListener('mousedown', function (e) { e.preventDefault(); });
    btn.addEventListener('click', function () { openPanel(); });
    document.documentElement.appendChild(btn);
  }

  function hideBtn() { if (btn) { btn.remove(); btn = null; } }

  /* Arabic plural-correct label for the batch-fix button. */
  function fixCountLabel(n) {
    if (n === 1) return 'خطأ واحد مؤكد';
    if (n === 2) return 'خطأين مؤكدين';
    if (n >= 3 && n <= 10) return n + ' أخطاء مؤكدة';
    return n + ' خطأ مؤكداً';
  }

  function emptyState(container, icon, title, text) {
    var box = el('div', 'at-empty');
    var ic = el('div', 'ic'); ic.innerHTML = AT.icons.get(icon, 20);
    var h = el('h3'); h.textContent = title;
    var p = el('p'); p.textContent = text;
    box.appendChild(ic); box.appendChild(h); box.appendChild(p);
    container.appendChild(box);
  }

  function openPanel() {
    if (!activeEl) return;
    if (host) { closePanel(); return; }
    hideBtn();
    var text = getText(activeEl);
    var issues = SahihRules.analyze(text);

    host = document.createElement('div');
    host.id = 'sahih-host';
    shadow = host.attachShadow({ mode: 'open' });
    var st = el('style'); st.textContent = AT.fontCSS() + AT.panelCSS;
    shadow.appendChild(st);
    var panel = el('div', 'at-panel');
    panel.style.width = '360px';
    panel.dataset.ext = 'sahih';
    var header = el('div', 'at-header');
    var mark = el('span', 'at-mark'); mark.innerHTML = AT.icons.get('checkCircle', 18);
    var title = el('span', 'at-title'); title.textContent = 'صحيح';
    var closeBtn = el('button', 'at-ibtn'); closeBtn.innerHTML = AT.icons.get('close', 16);
    closeBtn.title = 'إغلاق';
    closeBtn.addEventListener('click', closePanel);
    header.appendChild(mark); header.appendChild(title); header.appendChild(closeBtn);
    var body = el('div', 'at-body');
    panel.appendChild(header); panel.appendChild(body);
    shadow.appendChild(panel);
    document.documentElement.appendChild(host);

    if (!text.trim()) {
      emptyState(body, 'list', 'الحقل فارغ', 'اكتب نصاً أولاً ثم اضغط «صحيح» مرة أخرى.');
      return;
    }
    if (!issues.length) {
      emptyState(body, 'checkCircle', 'لا أخطاء شائعة', 'النص سليم حسب قواعد صحيح: الهمزات و ة/ه و ى/ي.');
    } else {
      var count = el('div', 'at-count');
      count.textContent = 'وجدت ' + issues.length + ' ملاحظة:';
      issues.forEach(function (iss) {
        var card = el('div', 'at-card');
        card.style.cursor = 'default';
        var row = el('div');
        row.innerHTML = '';
        var w = el('s', 'at-wrong'); w.textContent = iss.wrong;
        var arrow = el('span'); arrow.textContent = '←';
        arrow.style.cssText = 'margin:0 6px;color:var(--ink-3)';
        var f = el('strong', 'at-fix'); f.textContent = iss.fix;
        row.appendChild(w); row.appendChild(arrow); row.appendChild(f);
        card.appendChild(row);
        var lab = el('div', 'at-label'); lab.textContent = iss.label;
        card.appendChild(lab);
        if (!iss.safe) {
          var sug = el('div', 'at-sug'); sug.textContent = 'اقتراح - راجعه بنفسك قبل التطبيق';
          card.appendChild(sug);
        }
        var apply = el('button', 'at-btn secondary sm');
        apply.textContent = 'طبّق هذا التصحيح';
        apply.style.marginBlockStart = '8px';
        apply.addEventListener('click', function () {
          var current = getText(activeEl);
          var idx = current.indexOf(iss.wrong);
          if (idx !== -1) {
            setText(activeEl, current.slice(0, idx) + iss.fix + current.slice(idx + iss.wrong.length));
            card.style.opacity = '.45';
            apply.disabled = true;
          }
        });
        card.appendChild(apply);
        body.appendChild(card);
      });
      var safeCount = issues.filter(function (i) { return i.safe; }).length;
      if (safeCount) {
        var all = el('button', 'at-btn');
        all.innerHTML = AT.icons.get('check', 15) + '<span>صحح ' + fixCountLabel(safeCount) + ' دفعة واحدة</span>';
        all.style.marginBlockStart = '4px';
        all.addEventListener('click', function () {
          setText(activeEl, SahihRules.applySafeFixes(getText(activeEl)));
          closePanel();
        });
        body.insertBefore(all, body.children[1]);
      }
    }

    var aiBtn = el('button', 'at-btn secondary');
    aiBtn.innerHTML = AT.icons.get('spark', 15) + '<span>تدقيق أعمق بالذكاء الاصطناعي</span>';
    aiBtn.style.marginBlockStart = '12px';
    aiBtn.addEventListener('click', function () {
      aiBtn.disabled = true;
      var sp = el('div', 'at-spinner'); body.appendChild(sp);
      chrome.runtime.sendMessage(
        { type: 'AT_AI_GENERATE', prompt: AT.prompts.grammarCorrect(getText(activeEl).slice(0, 4000)) },
        function (res) {
          sp.remove();
          aiBtn.disabled = false;
          if (res && res.ok) {
            var corrected = null;
            try {
              var m = String(res.text).match(/\{[\s\S]*\}/);
              corrected = JSON.parse(m ? m[0] : res.text);
            } catch (e) {}
            if (corrected && corrected.corrected) {
              var n = el('div', 'at-note');
              n.textContent = 'النص بعد التدقيق:';
              body.appendChild(n);
              var box = el('div', 'at-result');
              box.textContent = corrected.corrected;
              body.appendChild(box);
              (corrected.notes || []).forEach(function (x) {
                var p = el('div', 'at-sub'); p.textContent = '• ' + x;
                body.appendChild(p);
              });
              var applyAi = el('button', 'at-btn');
              applyAi.textContent = 'استبدل النص بالمصحح';
              applyAi.style.marginTop = '10px';
              applyAi.addEventListener('click', function () {
                setText(activeEl, corrected.corrected);
                closePanel();
              });
              body.appendChild(applyAi);
            } else {
              renderPlain(body, res.text);
            }
          } else if (res && res.code === 'NO_API_KEY') {
            note(body, 'التدقيق بالذكاء الاصطناعي يحتاج مفتاحاً مجانياً من الإعدادات.', true);
          } else {
            note(body, 'خطأ: ' + ((res && res.error) || 'غير معروف'), true);
          }
        });
    });
    body.appendChild(aiBtn);
  }

  function note(body, text, warn) {
    var n = el('div', 'at-note' + (warn ? ' warn' : ''));
    n.textContent = text;
    body.appendChild(n);
  }

  function renderPlain(body, text) {
    var box = el('div', 'at-result'); box.textContent = text;
    body.appendChild(box);
  }

  function closePanel() {
    if (host) { host.remove(); host = null; shadow = null; }
  }

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePanel(); });

  chrome.runtime.onMessage.addListener(function (msg) {
    if (msg && msg.type === 'SAHIH_CHECK_ACTIVE' && activeEl) openPanel();
  });

  window.__sahih = { analyze: SahihRules.analyze, version: '0.1.0' };
})();
