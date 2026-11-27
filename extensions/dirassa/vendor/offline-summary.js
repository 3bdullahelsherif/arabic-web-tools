/*
 * Arabic Web Tools - offline extractive summarizer (no API key needed).
 * Simple frequency-based sentence ranking; works fully on-device.
 */
(function (root) {
  'use strict';
  var AT = (root.AT = root.AT || {});

  /**
   * Pick the most informative sentences, preserving original order.
   * @param {string} text
   * @param {number} maxSentences
   * @returns {string[]}
   */
  function extractiveSummary(text, maxSentences) {
    var ar = AT.arabic;
    var sentences = ar.splitSentences(text).filter(function (s) {
      return s.split(' ').length >= 4;
    });
    if (!sentences.length) return [];
    var k = Math.min(maxSentences || 3, sentences.length);
    var freq = ar.wordFrequencies(text);
    var scored = sentences.map(function (s, idx) {
      var words = ar.normalizeArabic(s).toLowerCase().split(/[^\p{L}\p{N}]+/u);
      var score = 0, hits = 0;
      words.forEach(function (w) {
        if (freq[w]) { score += freq[w]; hits++; }
      });
      score = score / Math.sqrt(words.length || 1);
      if (idx === 0) score *= 1.15; /* lead sentences usually carry the topic */
      return { s: s, score: score, idx: idx };
    });
    return scored
      .slice()
      .sort(function (a, b) { return b.score - a.score; })
      .slice(0, k)
      .sort(function (a, b) { return a.idx - b.idx; })
      .map(function (x) { return x.s; });
  }

  AT.offlineSummary = { extractiveSummary: extractiveSummary };
  if (typeof module !== 'undefined' && module.exports) module.exports = AT.offlineSummary;
})(typeof globalThis !== 'undefined' ? globalThis : this);
