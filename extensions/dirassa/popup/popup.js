(function () {
  'use strict';
  document.getElementById('opt').addEventListener('click', function () {
    chrome.runtime.openOptionsPage();
  });
  AT.AI.getSettings().then(function (s) {
    var st = document.getElementById('status');
    if (s.apiKey) {
      st.textContent = '✓ مفتاح الذكاء الاصطناعي محفوظ (' + (AT.AI.PROVIDERS[s.provider] || {}).label + ')';
      st.className = 'ok';
    } else {
      st.textContent = 'الملخص الفوري يعمل بدون مفتاح. للبطاقات والأسئلة: أضف مفتاحاً مجانياً من الإعدادات.';
      st.className = 'warn';
    }
  });
})();
