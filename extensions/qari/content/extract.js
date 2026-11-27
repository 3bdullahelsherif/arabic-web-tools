/*
 * Qari - main-text extraction (simple readability heuristic).
 * Pure logic where possible; exposed as QariExtract, loadable in Node.
 */
(function (root) {
  'use strict';

  /* Score candidate containers by visible paragraph text density. */
  function findMainText(doc) {
    var candidates = doc.querySelectorAll('article, main, [role="main"], .post, .entry-content, .content');
    var best = null, bestScore = 0;
    candidates.forEach(function (c) {
      var score = 0;
      c.querySelectorAll('p').forEach(function (p) {
        var len = (p.textContent || '').trim().length;
        if (len > 40) score += len;
      });
      if (score > bestScore) { bestScore = score; best = c; }
    });
    if (best && bestScore > 200) return collect(best);
    /* fallback: all long paragraphs in body */
    return collect(doc.body || doc);
  }

  function collect(container) {
    var title = '';
    var h = container.querySelector ? container.querySelector('h1') : null;
    if (h) title = (h.textContent || '').trim();
    var parts = [];
    container.querySelectorAll('h1, h2, h3, p, li, blockquote').forEach(function (n) {
      var t = (n.textContent || '').replace(/\s+/g, ' ').trim();
      if (t.length > 40) parts.push(t);
    });
    /* dedupe while preserving order */
    var seen = {}, out = [];
    parts.forEach(function (t) { if (!seen[t]) { seen[t] = 1; out.push(t); } });
    return { title: title, paragraphs: out, text: out.join('\n\n') };
  }

  var api = { findMainText: findMainText };
  root.QariExtract = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
