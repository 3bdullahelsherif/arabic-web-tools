/* Sakina blocked page: live countdown.
   State source: background via SAKINA_STATE (falls back to chrome.storage.session).
   When actually blocked, counts down to the block end; when the page is opened
   directly while nothing is blocked, counts down to the next prayer instead. */
(function () {
  'use strict';

  var countEl = document.getElementById('count');
  var untilEl = document.getElementById('until');
  var labelEl = document.getElementById('label');
  var subEl = document.querySelector('.sub');
  var blockedSub = subEl.textContent;
  var target = null; /* Date we are counting down to */

  function endFromHHMM(hhmm) {
    var m = /(\d{1,2}):(\d{2})/.exec(String(hhmm || ''));
    if (!m) return null;
    var now = new Date();
    var end = new Date(now);
    end.setHours(parseInt(m[1], 10), parseInt(m[2], 10), 0, 0);
    if (end <= now) end.setDate(end.getDate() + 1); /* window crosses midnight */
    return end;
  }

  function paint() {
    if (!target) { countEl.textContent = '--:--'; return; }
    var diff = Math.max(0, Math.round((target - Date.now()) / 1000));
    var h = Math.floor(diff / 3600);
    var m = Math.floor((diff % 3600) / 60);
    var s = diff % 60;
    countEl.textContent =
      (h > 0 ? String(h).padStart(2, '0') + ':' : '') +
      String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function applyState(state) {
    if (state && state.blocked && state.until) {
      labelEl.textContent = state.label || 'وقت الصلاة';
      subEl.textContent = blockedSub;
      untilEl.textContent = 'يفتح الحجب عند ' + state.until;
      target = endFromHHMM(state.until);
    } else if (state && state.next && state.next.time) {
      labelEl.textContent = 'سكينة';
      subEl.textContent = 'لا يوجد حجب الآن. تظهر هذه الصفحة تلقائياً وقت الصلاة وجلسات المذاكرة.';
      untilEl.textContent = 'الصلاة القادمة: ' + state.next.label + ' عند ' + state.next.time;
      target = endFromHHMM(state.next.time);
    }
    paint();
  }

  function fromSession() {
    try {
      chrome.storage.session.get('sakina_state', function (r) {
        applyState((r && r.sakina_state) || {});
      });
    } catch (e) { paint(); }
  }

  function refresh() {
    try {
      chrome.runtime.sendMessage({ type: 'SAKINA_STATE' }, function (state) {
        if (chrome.runtime.lastError || !state) { fromSession(); return; }
        applyState(state);
      });
    } catch (e) { fromSession(); }
  }

  refresh();
  setInterval(refresh, 1000);
})();
