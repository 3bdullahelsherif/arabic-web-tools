(function () {
  'use strict';
  document.getElementById('opt').addEventListener('click', function () { chrome.runtime.openOptionsPage(); });
  AT.AI.getSettings().then(function (s) {
    var st = document.getElementById('status');
    if (s.apiKey) { st.textContent = '✓ مفتاح AI محفوظ - التدقيق العميق متاح'; st.style.color = '#15803d'; }
    else { st.textContent = 'التدقيق القاعدي يعمل الآن بدون مفتاح. أضف مفتاحاً للتدقيق الأعمق.'; st.style.color = '#b45309'; }
  });
})();
