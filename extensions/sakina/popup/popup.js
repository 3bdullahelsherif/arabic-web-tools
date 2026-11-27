(function () {
  'use strict';
  AT.icons.hydrate(document);

  function setState(iconName, text, kind) {
    var el = document.getElementById('state');
    el.className = kind;
    el.innerHTML = AT.icons.get(iconName, 17);
    var span = document.createElement('span');
    span.textContent = text;
    el.appendChild(span);
  }

  function paint(s) {
    if (!s.enabled) {
      setState('shield', 'الحجب متوقف من الإعدادات', 'free');
      return;
    }
    if (s.blocked) {
      setState('shield', 'محجوب الآن: ' + (s.label || '') + ' حتى ' + (s.until || ''), 'blocked');
    } else {
      setState('checkCircle', 'لا حجب الآن (' + (s.siteCount || 0) + ' موقعاً في القائمة)', 'free');
    }
    var next = document.getElementById('next');
    if (s.next) next.innerHTML = 'الصلاة القادمة <b>' + s.next.label + '</b> عند ' + s.next.time;
  }

  chrome.runtime.sendMessage({ type: 'SAKINA_STATE' }, function (s) { if (s) paint(s); });

  document.getElementById('focus30').addEventListener('click', function () {
    chrome.runtime.sendMessage({ type: 'SAKINA_FOCUS_NOW', minutes: 30 }, function (r) {
      if (r && r.ok) paint({ enabled: true, blocked: true, label: 'جلسة مذاكرة', until: r.until });
    });
  });
  document.getElementById('opt').addEventListener('click', function () { chrome.runtime.openOptionsPage(); });
})();
