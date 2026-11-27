(function () {
  'use strict';
  AT.icons.hydrate(document);

  document.getElementById('opt').addEventListener('click', function () {
    chrome.runtime.openOptionsPage();
  });

  AT.AI.getSettings().then(function (s) {
    var st = document.getElementById('status');
    var dot = document.getElementById('dot');
    if (s.apiKey) {
      st.textContent = 'مفتاح الذكاء الاصطناعي محفوظ (' + (AT.AI.PROVIDERS[s.provider] || {}).label + ')';
      st.className = 'txt ok';
      dot.className = 'dot dot--ok';
    } else {
      st.textContent = 'الملخص الفوري يعمل بدون مفتاح. للبطاقات والأسئلة أضف مفتاحاً مجانياً.';
      st.className = 'txt warn';
      dot.className = 'dot dot--warn';
    }
  });
})();
