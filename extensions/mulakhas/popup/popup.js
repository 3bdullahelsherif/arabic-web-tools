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
      st.textContent = 'مفتاح الذكاء الاصطناعي محفوظ';
      st.className = 'txt ok';
      dot.className = 'dot dot--ok';
    } else {
      st.textContent = 'التلخيص بالذكاء الاصطناعي يحتاج مفتاحاً مجانياً. الترجمة تعمل بدون مفتاح.';
      st.className = 'txt warn';
      dot.className = 'dot dot--warn';
    }
  });
})();
