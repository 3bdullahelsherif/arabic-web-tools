/* Sakina - background: daily prayer timings + DNR blocking rules. */
importScripts('../vendor/sakina-logic.js');

var DEFAULTS = {
  enabled: true,
  city: 'Cairo',
  country: 'Egypt',
  method: 5, /* Egyptian General Authority of Survey */
  blockMinutes: 25,
  prayers: { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true },
  sites: ['youtube.com', 'facebook.com', 'instagram.com', 'tiktok.com', 'x.com', 'twitter.com', 'reddit.com'],
  sessions: []
};

function getSettings() {
  return new Promise(function (resolve) {
    chrome.storage.local.get('sakina_settings', function (r) {
      resolve(Object.assign({}, DEFAULTS, r.sakina_settings || {}));
    });
  });
}

function dateKey() {
  var d = new Date();
  return String(d.getDate()).padStart(2, '0') + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' + d.getFullYear();
}

async function getTimings(settings) {
  var key = 'sakina_timings_' + dateKey() + '_' + settings.city + '_' + settings.country + '_' + settings.method;
  var cached = await chrome.storage.local.get(key);
  if (cached[key]) return cached[key];
  var url = 'https://api.aladhan.com/v1/timingsByCity/' + dateKey() +
    '?city=' + encodeURIComponent(settings.city) +
    '&country=' + encodeURIComponent(settings.country) +
    '&method=' + settings.method;
  try {
    var res = await fetch(url);
    var data = await res.json();
    if (data && data.data && data.data.timings) {
      var t = {};
      ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].forEach(function (k) {
        t[k] = String(data.data.timings[k] || '').replace(/[^\d:].*$/, '').trim();
      });
      var save = {}; save[key] = t;
      await chrome.storage.local.set(save);
      return t;
    }
  } catch (e) { /* offline: fall through */ }
  return cached[key] || null;
}

function siteRules(sites) {
  return (sites || []).map(function (site, i) {
    return {
      id: i + 1,
      priority: 1,
      action: { type: 'redirect', redirect: { extensionPath: '/blocked/blocked.html' } },
      condition: { requestDomains: [site], resourceTypes: ['main_frame'] }
    };
  });
}

async function updateRules() {
  var settings = await getSettings();
  var state = { blocked: false };
  if (settings.enabled) {
    var timings = await getTimings(settings);
    state = SakinaLogic.computeBlocked(new Date(), timings || {}, settings);
    if (timings) state.next = SakinaLogic.nextPrayer(new Date(), timings);
  }
  await chrome.storage.session.set({ sakina_state: state });

  var old = await chrome.declarativeNetRequest.getDynamicRules();
  var removeIds = old.map(function (r) { return r.id; });
  if (state.blocked) {
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: removeIds,
      addRules: siteRules(settings.sites)
    });
  } else if (removeIds.length) {
    await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: removeIds });
  }
}

chrome.runtime.onInstalled.addListener(function () {
  chrome.alarms.create('sakina-tick', { periodInMinutes: 1 });
  updateRules();
});
chrome.runtime.onStartup.addListener(function () {
  chrome.alarms.create('sakina-tick', { periodInMinutes: 1 });
  updateRules();
});
chrome.alarms.onAlarm.addListener(function (a) {
  if (a.name === 'sakina-tick') updateRules();
});
chrome.storage.onChanged.addListener(function (changes, area) {
  if (area === 'local' && changes.sakina_settings) updateRules();
});

chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
  if (msg && msg.type === 'SAKINA_STATE') {
    (async function () {
      var settings = await getSettings();
      var timings = await getTimings(settings);
      var state = settings.enabled
        ? SakinaLogic.computeBlocked(new Date(), timings || {}, settings)
        : { blocked: false };
      if (timings) state.next = SakinaLogic.nextPrayer(new Date(), timings);
      state.enabled = settings.enabled;
      state.siteCount = (settings.sites || []).length;
      sendResponse(state);
    })();
    return true;
  }
  if (msg && msg.type === 'SAKINA_FOCUS_NOW') {
    (async function () {
      var settings = await getSettings();
      var now = new Date();
      var end = new Date(now.getTime() + (msg.minutes || 30) * 60000);
      settings.sessions = (settings.sessions || []).concat([{
        days: [now.getDay()],
        start: SakinaLogic.toHHMM(now.getHours() * 60 + now.getMinutes()),
        end: SakinaLogic.toHHMM(end.getHours() * 60 + end.getMinutes()),
        once: true
      }]);
      await chrome.storage.local.set({ sakina_settings: settings });
      sendResponse({ ok: true, until: SakinaLogic.toHHMM(end.getHours() * 60 + end.getMinutes()) });
    })();
    return true;
  }
});
