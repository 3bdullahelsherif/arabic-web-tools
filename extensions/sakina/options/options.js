(function () {
  'use strict';
  var KEY = 'sakina_settings';
  var DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var DEFAULTS = {
    enabled: true, city: 'Cairo', country: 'Egypt', method: 5, blockMinutes: 25,
    prayers: { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true },
    sites: ['youtube.com', 'facebook.com', 'instagram.com', 'tiktok.com', 'x.com', 'twitter.com', 'reddit.com'],
    sessions: []
  };
  function $(id) { return document.getElementById(id); }

  if (AT.icons) AT.icons.hydrate(document);

  function load() {
    return new Promise(function (resolve) {
      chrome.storage.local.get(KEY, function (r) {
        resolve(Object.assign({}, DEFAULTS, r[KEY] || {}));
      });
    });
  }

  function syncSessionsEmpty() {
    var empty = $('sessionsEmpty');
    if (!empty) return;
    empty.style.display = document.querySelectorAll('#sessions .srow').length ? 'none' : '';
  }

  function sessionRow(s) {
    var row = document.createElement('div');
    row.className = 'srow';
    var days = document.createElement('span');
    days.className = 'days';
    DAYS.forEach(function (d, i) {
      var l = document.createElement('label');
      var c = document.createElement('input');
      c.type = 'checkbox'; c.dataset.day = i;
      c.checked = (s.days || []).indexOf(i) !== -1;
      l.appendChild(c); l.appendChild(document.createTextNode(d.slice(0, 5)));
      days.appendChild(l);
    });
    var start = document.createElement('input'); start.type = 'time'; start.value = s.start || '16:00';
    var end = document.createElement('input'); end.type = 'time'; end.value = s.end || '18:00';
    var del = document.createElement('button'); del.textContent = 'حذف'; del.type = 'button';
    del.className = 'btn btn--ghost';
    del.addEventListener('click', function () { row.remove(); syncSessionsEmpty(); });
    row.appendChild(days); row.appendChild(start); row.appendChild(end); row.appendChild(del);
    return row;
  }

  load().then(function (s) {
    $('enabled').checked = s.enabled;
    $('city').value = s.city;
    $('country').value = s.country;
    $('method').value = String(s.method);
    $('blockMinutes').value = s.blockMinutes;
    Object.keys(s.prayers).forEach(function (k) { $('p-' + k).checked = s.prayers[k]; });
    $('sites').value = (s.sites || []).join('\n');
    (s.sessions || []).forEach(function (sess) { $('sessions').appendChild(sessionRow(sess)); });
    syncSessionsEmpty();
  });

  $('addSession').addEventListener('click', function () {
    $('sessions').appendChild(sessionRow({ days: [1, 2, 3, 4], start: '16:00', end: '18:00' }));
    syncSessionsEmpty();
  });

  $('saveBtn').addEventListener('click', function () {
    var sessions = [];
    document.querySelectorAll('#sessions .srow').forEach(function (row) {
      var days = [];
      row.querySelectorAll('input[type=checkbox]').forEach(function (c) {
        if (c.checked) days.push(parseInt(c.dataset.day, 10));
      });
      var times = row.querySelectorAll('input[type=time]');
      if (days.length && times[0].value && times[1].value) {
        sessions.push({ days: days, start: times[0].value, end: times[1].value });
      }
    });
    var settings = {
      enabled: $('enabled').checked,
      city: $('city').value.trim() || 'Cairo',
      country: $('country').value.trim() || 'Egypt',
      method: parseInt($('method').value, 10),
      blockMinutes: Math.max(5, parseInt($('blockMinutes').value, 10) || 25),
      prayers: {
        fajr: $('p-fajr').checked, dhuhr: $('p-dhuhr').checked, asr: $('p-asr').checked,
        maghrib: $('p-maghrib').checked, isha: $('p-isha').checked
      },
      sites: $('sites').value.split('\n').map(function (s) { return s.trim().toLowerCase(); }).filter(Boolean),
      sessions: sessions
    };
    var d = {}; d[KEY] = settings;
    chrome.storage.local.set(d, function () {
      var st = $('status');
      st.textContent = 'تم الحفظ'; st.className = 'opt__status ok';
    });
  });
})();
