(function () {
  'use strict';
  function paint(s) {
    var el = document.getElementById('state');
    if (!s.enabled) { el.textContent = 'الحجب متوقف من الإعدادات'; el.className = 'free'; return; }
    if (s.blocked) {
      el.textContent = '⛔ محجوب الآن: ' + (s.label || '') + ' حتى ' + (s.until || '');
      el.className = 'blocked';
    } else {
      el.textContent = '✓ لا حجب الآن (' + (s.siteCount || 0) + ' موقعاً في القائمة)';
      el.className = 'free';
    }
    var next = document.getElementById('next');
    if (s.next) next.textContent = 'الصلاة القادمة: ' + s.next.label + ' ' + s.next.time;
  }
  chrome.runtime.sendMessage({ type: 'SAKINA_STATE' }, function (s) { if (s) paint(s); });
  document.getElementById('focus30').addEventListener('click', function () {
    chrome.runtime.sendMessage({ type: 'SAKINA_FOCUS_NOW', minutes: 30 }, function (r) {
      if (r && r.ok) paint({ enabled: true, blocked: true, label: 'جلسة مذاكرة', until: r.until });
    });
  });
  document.getElementById('opt').addEventListener('click', function () { chrome.runtime.openOptionsPage(); });
})();
