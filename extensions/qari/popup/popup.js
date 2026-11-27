(function () {
  'use strict';
  AT.icons.hydrate(document);
  var KEY = 'qari_settings';

  function load() {
    return new Promise(function (resolve) {
      chrome.storage.local.get(KEY, function (r) {
        resolve(Object.assign({ toolbar: true, rate: 1, voice: '' }, r[KEY] || {}));
      });
    });
  }
  function save(patch) {
    load().then(function (s) {
      var d = {}; d[KEY] = Object.assign(s, patch);
      chrome.storage.local.set(d);
    });
  }

  chrome.runtime.sendMessage({ type: 'QARI_VOICES' }, function (res) {
    var sel = document.getElementById('voice');
    var auto = document.createElement('option');
    auto.value = ''; auto.textContent = 'تلقائي (أفضل صوت عربي)';
    sel.appendChild(auto);
    (res && res.voices || []).forEach(function (v) {
      var o = document.createElement('option');
      o.value = v.name; o.textContent = v.name + ' (' + v.lang + ')';
      sel.appendChild(o);
    });
    load().then(function (s) {
      sel.value = s.voice;
      document.getElementById('rate').value = s.rate;
      document.getElementById('rateVal').textContent = Number(s.rate).toFixed(1);
    });
  });

  document.getElementById('voice').addEventListener('change', function (e) { save({ voice: e.target.value }); });
  document.getElementById('rate').addEventListener('input', function (e) {
    var v = parseFloat(e.target.value);
    document.getElementById('rateVal').textContent = v.toFixed(1);
    save({ rate: v });
  });
  document.getElementById('toggle').addEventListener('click', function () {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      if (tabs[0]) chrome.tabs.sendMessage(tabs[0].id, { type: 'QARI_TOGGLE_BAR' }, function () {
        void chrome.runtime.lastError;
        window.close();
      });
    });
  });
  document.getElementById('opt').addEventListener('click', function () { chrome.runtime.openOptionsPage(); });
})();
