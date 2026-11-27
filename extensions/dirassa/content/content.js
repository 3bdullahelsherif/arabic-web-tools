/* Dirassa - content script: selection chip + shadow-DOM study panel. */
(function () {
  'use strict';
  var MIN_LEN = 30;
  AT.injectFont();
  var chip = null, host = null, shadow = null, currentText = '';

  /* ---------- floating chip ---------- */
  function removeChip() {
    if (chip) { chip.remove(); chip = null; }
  }

  document.addEventListener('mouseup', function (e) {
    setTimeout(function () {
      if (host) return; /* panel open */
      var sel = window.getSelection();
      var text = sel ? sel.toString().trim() : '';
      if (text.length < MIN_LEN) { removeChip(); return; }
      var range = sel.getRangeAt(0).getBoundingClientRect();
      showChip(range, text);
    }, 10);
  });

  document.addEventListener('mousedown', function (e) {
    if (chip && !chip.contains(e.target)) removeChip();
  });

  function showChip(rect, text) {
    removeChip();
    chip = document.createElement('button');
    chip.id = 'dirassa-chip';
    chip.innerHTML = AT.icons.get('spark', 14) + '<span>ادرسها</span>';
    chip.style.top = Math.max(rect.top - 40, 6) + 'px';
    chip.style.left = Math.min(rect.left, window.innerWidth - 110) + 'px';
    chip.addEventListener('click', function () {
      removeChip();
      openPanel(text);
    });
    document.documentElement.appendChild(chip);
  }

  /* ---------- panel ---------- */
  function openPanel(text) {
    currentText = text;
    if (host) closePanel();
    host = document.createElement('div');
    host.id = 'dirassa-host';
    shadow = host.attachShadow({ mode: 'open' });
    var style = document.createElement('style');
    style.textContent = AT.fontCSS() + AT.panelCSS;
    shadow.appendChild(style);

    var panel = el('div', 'at-panel');
    panel.dataset.ext = 'dirassa';
    var header = el('div', 'at-header');
    var mark = el('span', 'at-mark'); mark.innerHTML = AT.icons.get('book', 18);
    var title = el('span', 'at-title'); title.textContent = 'دراسة';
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
    var tabDefs = [
      ['summary', 'الملخص'],
      ['cards', 'البطاقات'],
      ['quiz', 'الأسئلة']
    ];
    tabDefs.forEach(function (td, i) {
      var b = el('button'); b.textContent = td[1];
      if (i === 0) b.className = 'active';
      b.addEventListener('click', function () {
        tabs.querySelectorAll('button').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        renderTab(td[0], body);
      });
      tabs.appendChild(b);
    });

    panel.appendChild(header);
    panel.appendChild(tabs);
    panel.appendChild(body);
    var footer = el('div', 'at-footer');
    footer.textContent = 'Dirassa - مفتوح المصدر، مجاني، مفتاح الذكاء الاصطناعي منك أنت';
    panel.appendChild(footer);
    shadow.appendChild(panel);
    document.documentElement.appendChild(host);
    renderTab('summary', body);
  }

  function closePanel() {
    if (host) { host.remove(); host = null; shadow = null; }
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closePanel();
  });

  function el(tag, cls) {
    var d = document.createElement(tag);
    if (cls) d.className = cls;
    return d;
  }

  function aiCall(prompt, onOk, onErr) {
    chrome.runtime.sendMessage({ type: 'AT_AI_GENERATE', prompt: prompt }, function (res) {
      if (chrome.runtime.lastError) { onErr('ERR', chrome.runtime.lastError.message); return; }
      if (res && res.ok) onOk(res.text);
      else onErr(res && res.code, res && res.error);
    });
  }

  function noKeyNote(container) {
    var note = el('div', 'at-note warn');
    note.innerHTML = 'هذه الميزة تحتاج مفتاح ذكاء اصطناعي مجاني (Gemini أو Groq). ' +
      'افتح <a href="#" id="at-open-opt">الإعدادات</a> والصق مفتاحك - يُحفظ على جهازك فقط.';
    note.querySelector('#at-open-opt').addEventListener('click', function (e) {
      e.preventDefault();
      chrome.runtime.sendMessage({ type: 'AT_OPEN_OPTIONS' });
    });
    container.appendChild(note);
  }

  function spinner(container) {
    var s = el('div', 'at-spinner');
    container.appendChild(s);
    return s;
  }

  /* Render simple "- bullet" text as a list, else paragraphs. */
  function renderText(container, text) {
    var lines = text.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
    var isList = lines.filter(function (l) { return /^[-•*]/.test(l); }).length >= 2;
    var box = el('div', 'at-result');
    if (isList) {
      var ul = el('ul');
      lines.forEach(function (l) {
        var li = el('li'); li.textContent = l.replace(/^[-•*]\s*/, '');
        ul.appendChild(li);
      });
      box.appendChild(ul);
    } else {
      lines.forEach(function (l) {
        var p = el('p'); p.textContent = l; p.style.marginBottom = '8px';
        box.appendChild(p);
      });
    }
    container.appendChild(box);
  }

  /* ---------- tabs ---------- */
  function renderTab(name, body) {
    body.innerHTML = '';
    if (name === 'summary') renderSummary(body);
    if (name === 'cards') renderCards(body);
    if (name === 'quiz') renderQuiz(body);
  }

  function renderSummary(body) {
    var note = el('div', 'at-note');
    note.textContent = 'ملخص فوري على جهازك (بدون مفتاح أو إنترنت):';
    body.appendChild(note);
    var points = AT.offlineSummary.extractiveSummary(currentText, 4);
    if (points.length) renderText(body, points.map(function (p) { return '- ' + p; }).join('\n'));
    else renderText(body, currentText.slice(0, 400));

    var actions = el('div', 'at-actions');
    actions.style.marginTop = '14px';
    var btn = el('button', 'at-btn');
    btn.innerHTML = AT.icons.get('spark', 15) + '<span>ملخص أدق بالذكاء الاصطناعي</span>';
    actions.appendChild(btn);
    body.appendChild(actions);
    btn.addEventListener('click', function () {
      btn.disabled = true;
      var sp = spinner(body);
      aiCall(AT.prompts.summarize(currentText), function (text) {
        sp.remove();
        renderText(body, text);
      }, function (code, err) {
        sp.remove();
        btn.disabled = false;
        if (code === 'NO_API_KEY') noKeyNote(body);
        else { var n = el('div', 'at-note warn'); n.textContent = 'خطأ: ' + err; body.appendChild(n); }
      });
    });
  }

  function renderCards(body) {
    var btn = el('button', 'at-btn');
    btn.innerHTML = AT.icons.get('layers', 15) + '<span>أنشئ بطاقات مراجعة</span>';
    body.appendChild(btn);
    btn.addEventListener('click', function () {
      btn.style.display = 'none';
      var sp = spinner(body);
      aiCall(AT.prompts.flashcards(currentText, 6), function (text) {
        sp.remove();
        var cards;
        try { cards = JSON.parse(extractJsonText(text)); }
        catch (e) { renderText(body, text); return; }
        (Array.isArray(cards) ? cards : []).forEach(function (c) {
          var card = el('div', 'at-card');
          var f = el('div', 'front'); f.textContent = c.front || '';
          var b = el('div', 'back'); b.textContent = c.back || '';
          var hint = el('div', 'flip-hint'); hint.textContent = 'اضغط لقلب البطاقة';
          card.appendChild(f); card.appendChild(b); card.appendChild(hint);
          card.addEventListener('click', function () { card.classList.toggle('flipped'); });
          body.appendChild(card);
        });
      }, function (code, err) {
        sp.remove();
        btn.style.display = '';
        if (code === 'NO_API_KEY') noKeyNote(body);
        else { var n = el('div', 'at-note warn'); n.textContent = 'خطأ: ' + err; body.appendChild(n); }
      });
    });
  }

  function renderQuiz(body) {
    var btn = el('button', 'at-btn');
    btn.innerHTML = AT.icons.get('list', 15) + '<span>أنشئ اختباراً قصيراً</span>';
    body.appendChild(btn);
    btn.addEventListener('click', function () {
      btn.style.display = 'none';
      var sp = spinner(body);
      aiCall(AT.prompts.quiz(currentText, 4), function (text) {
        sp.remove();
        var qs;
        try { qs = JSON.parse(extractJsonText(text)); }
        catch (e) { renderText(body, text); return; }
        var total = 0, done = 0;
        var score = el('div', 'at-note'); score.style.display = 'none';
        body.appendChild(score);
        (Array.isArray(qs) ? qs : []).forEach(function (q) {
          total++;
          var box = el('div', 'at-q');
          var qt = el('div', 'q-text'); qt.textContent = q.question || '';
          box.appendChild(qt);
          (q.options || []).forEach(function (opt, i) {
            var label = el('label');
            label.textContent = opt;
            label.addEventListener('click', function () {
              if (box.classList.contains('done')) return;
              box.classList.add('done');
              box.querySelectorAll('label').forEach(function (l, j) {
                if (j === q.answerIndex) l.classList.add('correct');
              });
              if (label.textContent !== (q.options || [])[q.answerIndex]) label.classList.add('wrong');
              else done++;
              var ex = el('div', 'expl'); ex.textContent = 'التفسير: ' + (q.explanation || '');
              box.appendChild(ex);
              score.style.display = '';
              score.textContent = 'أجبت صحيحاً عن ' + done + ' من ' + total;
            });
            box.appendChild(label);
          });
          body.appendChild(box);
        });
      }, function (code, err) {
        sp.remove();
        btn.style.display = '';
        if (code === 'NO_API_KEY') noKeyNote(body);
        else { var n = el('div', 'at-note warn'); n.textContent = 'خطأ: ' + err; body.appendChild(n); }
      });
    });
  }

  function extractJsonText(text) {
    var m = String(text).match(/```(?:json)?\s*([\s\S]*?)```/i);
    var c = m ? m[1] : text;
    var s = c.indexOf('['), e = c.lastIndexOf(']');
    if (s === -1 || e <= s) throw new Error('no json array');
    return c.slice(s, e + 1);
  }

  /* ---------- messages ---------- */
  chrome.runtime.onMessage.addListener(function (msg) {
    if (msg && msg.type === 'DIRASSA_OPEN' && msg.text) {
      openPanel(String(msg.text));
    }
  });

  /* test hook */
  window.__dirassa = { open: openPanel, version: '0.1.0' };
})();
