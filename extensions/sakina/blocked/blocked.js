(function () {
  'use strict';
  function tick(state) {
    var untilEl = document.getElementById('until');
    if (state && state.until) {
      untilEl.textContent = 'يفتح الحجب عند ' + state.until;
      var m = state.until.match(/(\d{1,2}):(\d{2})/);
      if (m) {
        var now = new Date();
        var end = new Date(now);
        end.setHours(parseInt(m[1], 10), parseInt(m[2], 10), 0, 0);
        var diff = Math.max(0, Math.floor((end - now) / 1000));
        var mm = Math.floor(diff / 60), ss = diff % 60;
        document.getElementById('count').textContent =
          String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
      }
    }
    if (state && state.label) document.getElementById('label').textContent = state.label;
    else if (state && state.reason === 'study') document.getElementById('label').textContent = 'جلسة مذاكرة';
  }
  chrome.storage.session.get('sakina_state', function (r) { tick(r.sakina_state || {}); });
  setInterval(function () {
    chrome.storage.session.get('sakina_state', function (r) { tick(r.sakina_state || {}); });
  }, 1000);
})();
