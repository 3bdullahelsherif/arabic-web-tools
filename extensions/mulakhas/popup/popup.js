(function () {
  'use strict';
  document.getElementById('opt').addEventListener('click', function () {
    chrome.runtime.openOptionsPage();
  });
  AT.AI.getSettings().then(function (s) {
    var st = document.getElementById('status');
    if (s.apiKey) {
      st.textContent = '✓ مفتاح الذكاء الاصطناعي محفوظ';
      st.className = 'ok';
    } else {
      st.textContent = 'التلخيص بالذكاء الاصطناعي يحتاج مفتاحاً مجانياً من الإعدادات. الترجمة تعمل بدون مفتاح.';
      st.className = 'warn';
    }
  });
})();
