/*
 * Arabic Web Tools - shared options-page widget for the BYOK AI settings.
 * Expects vendor/ai.js loaded first and these element ids in the page:
 *   #provider #apiKey #model #baseUrl #saveBtn #testBtn #clearBtn #status #keyLink
 */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  var status = $('status');

  if (AT.icons) AT.icons.hydrate(document);

  function say(msg, cls) {
    status.textContent = msg;
    status.className = 'opt__status ' + (cls || '');
  }

  function fillProviders() {
    var sel = $('provider');
    sel.innerHTML = '';
    Object.keys(AT.AI.PROVIDERS).forEach(function (key) {
      var p = AT.AI.PROVIDERS[key];
      var opt = document.createElement('option');
      opt.value = key;
      opt.textContent = p.label;
      sel.appendChild(opt);
    });
  }

  function syncProviderUi() {
    var key = $('provider').value;
    var p = AT.AI.PROVIDERS[key];
    $('keyLink').href = p.keyUrl;
    $('model').placeholder = p.defaultModel;
    var showUrl = !!(p.baseUrl || key === 'openai');
    $('baseUrlRow').style.display = showUrl ? '' : 'none';
    var grid = $('baseUrlRow').parentElement;
    if (grid && grid.classList) grid.classList.toggle('opt__grid--single', !showUrl);
    if (p.baseUrl) $('baseUrl').placeholder = p.baseUrl;
  }

  async function load() {
    var s = await AT.AI.getSettings();
    $('provider').value = s.provider;
    $('apiKey').value = s.apiKey;
    $('model').value = s.model;
    $('baseUrl').value = s.baseUrl;
    syncProviderUi();
  }

  $('provider').addEventListener('change', syncProviderUi);

  $('saveBtn').addEventListener('click', function () {
    var data = {};
    data[AT.AI.STORAGE_KEY] = {
      provider: $('provider').value,
      apiKey: $('apiKey').value.trim(),
      model: $('model').value.trim(),
      baseUrl: $('baseUrl').value.trim()
    };
    chrome.storage.local.set(data, function () { say('تم الحفظ ✓', 'ok'); });
  });

  $('clearBtn').addEventListener('click', function () {
    $('apiKey').value = '';
    $('model').value = '';
    $('baseUrl').value = '';
    say('امسح ثم اضغط حفظ لتأكيد الإزالة.');
  });

  $('testBtn').addEventListener('click', function () {
    say('جارٍ الاختبار...');
    chrome.runtime.sendMessage({ type: 'AT_TEST_AI' }, function (res) {
      if (chrome.runtime.lastError) { say('خطأ: ' + chrome.runtime.lastError.message, 'err'); return; }
      if (res && res.ok) { say('الاتصال يعمل ✓ رد النموذج: ' + res.text, 'ok'); }
      else if (res && res.code === 'NO_API_KEY') { say('لا يوجد مفتاح محفوظ. الصق المفتاح واضغط حفظ أولاً.', 'err'); }
      else { say('فشل الاختبار: ' + (res && res.error || 'خطأ غير معروف'), 'err'); }
    });
  });

  fillProviders();
  load();
})();
