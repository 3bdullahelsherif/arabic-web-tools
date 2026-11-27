/*
 * Arabic Web Tools - Arabic text helpers (shared).
 * Works in content scripts, service workers and Node tests.
 */
(function (root) {
  'use strict';
  var AT = (root.AT = root.AT || {});

  var TASHKEEL = /[ً-ْٰـ]/g;

  function normalizeArabic(text) {
    return String(text || '')
      .replace(TASHKEEL, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* Split Arabic/mixed text into sentences, keeping punctuation. */
  function splitSentences(text) {
    var cleaned = String(text || '').replace(/\s+/g, ' ').trim();
    if (!cleaned) return [];
    var parts = cleaned.split(/(?<=[.!؟?؛:،\n])\s+|(?<=\.)\s+/);
    return parts
      .map(function (s) { return s.trim(); })
      .filter(function (s) { return s.length > 1; });
  }

  var STOPWORDS = ('في من على الى عن ان أن إن كان كانت التي الذي هذا هذه ذلك مع او أولم لم لن لا ما هو هي هم انت انا نحن ثم قد لقد كل بعد قبل عند عندما بين ايضا كما حيث هناك هنا اذا إذا لكن بل حتى منذ خلال عبر ضمن نحو امام وراء فوق تحت امام ام ليس ليست يكون تكون يكن تكن غير بعض اي أي اية اية ذو ذات و')
    .split(' ');

  var STOPSET = {};
  STOPWORDS.forEach(function (w) { STOPSET[w] = true; });

  function wordFrequencies(text) {
    var norm = normalizeArabic(text).toLowerCase();
    var words = norm.split(/[^\p{L}\p{N}]+/u).filter(function (w) {
      return w.length > 2 && !STOPSET[w] && !/^\d+$/.test(w);
    });
    var freq = {};
    words.forEach(function (w) { freq[w] = (freq[w] || 0) + 1; });
    return freq;
  }

  /* Convert "MM:SS" or "HH:MM:SS" to seconds. */
  function timeToSeconds(t) {
    var m = String(t || '').trim().match(/(?:(\d{1,2}):)?(\d{1,2}):(\d{2})/);
    if (!m) return null;
    return (parseInt(m[1] || '0', 10) * 3600) +
      parseInt(m[2], 10) * 60 + parseInt(m[3], 10);
  }

  function secondsToTime(sec) {
    sec = Math.max(0, Math.round(sec));
    var h = Math.floor(sec / 3600);
    var m = Math.floor((sec % 3600) / 60);
    var s = sec % 60;
    var mm = String(m).padStart(2, '0');
    var ss = String(s).padStart(2, '0');
    return h > 0 ? h + ':' + mm + ':' + ss : mm + ':' + ss;
  }

  AT.arabic = {
    normalizeArabic: normalizeArabic,
    splitSentences: splitSentences,
    wordFrequencies: wordFrequencies,
    STOPWORDS: STOPWORDS,
    timeToSeconds: timeToSeconds,
    secondsToTime: secondsToTime
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = AT.arabic;
})(typeof globalThis !== 'undefined' ? globalThis : this);
