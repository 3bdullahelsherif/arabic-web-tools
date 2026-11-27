/*
 * Sakina - pure blocking-window logic. Loadable in the service worker and in Node tests.
 * All times are local wall-clock "HH:MM" for the same day as `now`.
 */
(function (root) {
  'use strict';

  var PRAYERS = [
    ['fajr', 'الفجر'],
    ['dhuhr', 'الظهر'],
    ['asr', 'العصر'],
    ['maghrib', 'المغرب'],
    ['isha', 'العشاء']
  ];

  function toMin(hhmm) {
    var m = /^(\d{1,2}):(\d{2})/.exec(String(hhmm || '').trim());
    if (!m) return null;
    return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  }

  function minutesOf(date) {
    return date.getHours() * 60 + date.getMinutes();
  }

  function toHHMM(min) {
    var h = Math.floor(min / 60) % 24;
    var m = min % 60;
    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  }

  /**
   * Decide whether `now` is inside a blocking window.
   * @param {Date} now
   * @param {Object} timings map like {Fajr:"05:07", Dhuhr:"11:45", ...}
   * @param {Object} settings {blockMinutes, prayers:{fajr:true,...}, sessions:[{days:[],start,end}]}
   * @returns {{blocked:boolean, reason?:string, label?:string, until?:string}}
   */
  function computeBlocked(now, timings, settings) {
    var t = minutesOf(now);
    var blockMin = settings.blockMinutes || 25;
    var prayers = settings.prayers || {};
    var map = { fajr: 'Fajr', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' };

    for (var i = 0; i < PRAYERS.length; i++) {
      var key = PRAYERS[i][0];
      if (prayers[key] === false) continue;
      var start = toMin(timings && timings[map[key]]);
      if (start == null) continue;
      if (t >= start && t < start + blockMin) {
        return {
          blocked: true,
          reason: 'prayer',
          label: 'حان وقت صلاة ' + PRAYERS[i][1],
          until: toHHMM(start + blockMin)
        };
      }
    }

    var day = now.getDay();
    (settings.sessions || []).forEach(function (s) {
      if (!s.days || s.days.indexOf(day) === -1) return;
      var a = toMin(s.start), b = toMin(s.end);
      if (a == null || b == null) return;
      if (t >= a && t < b) {
        settings.__hit = {
          blocked: true,
          reason: 'study',
          label: 'جلسة مذاكرة',
          until: toHHMM(b)
        };
      }
    });
    if (settings.__hit) {
      var hit = settings.__hit;
      delete settings.__hit;
      return hit;
    }
    return { blocked: false };
  }

  /* Next prayer label+time for display. */
  function nextPrayer(now, timings) {
    var t = minutesOf(now);
    var map = { fajr: 'Fajr', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' };
    for (var i = 0; i < PRAYERS.length; i++) {
      var start = toMin(timings && timings[map[PRAYERS[i][0]]]);
      if (start != null && start > t) {
        return { label: PRAYERS[i][1], time: toHHMM(start) };
      }
    }
    return null;
  }

  var api = { PRAYERS: PRAYERS, computeBlocked: computeBlocked, nextPrayer: nextPrayer, toMin: toMin, toHHMM: toHHMM };
  root.SakinaLogic = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
