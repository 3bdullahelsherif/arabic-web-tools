(function () {
  'use strict';
  AT.icons.hydrate(document);

  document.getElementById('opt').addEventListener('click', function () { chrome.runtime.openOptionsPage(); });

  AT.AI.getSettings().then(function (s) {
    var st = document.getElementById('status');
    var dot = document.getElementById('dot');
    if (s.apiKey) {
      st.textContent = 'مفتاح الذكاء الاصطناعي محفوظ - التدقيق العميق متاح';
      st.className = 'txt ok';
      dot.className = 'dot dot--ok';
    } else {
      st.textContent = 'التدقيق القاعدي يعمل الآن بدون مفتاح. أضف مفتاحاً للتدقيق الأعمق.';
      st.className = 'txt warn';
      dot.className = 'dot dot--warn';
    }
  });
})();
