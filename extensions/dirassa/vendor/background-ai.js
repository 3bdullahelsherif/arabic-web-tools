/*
 * Arabic Web Tools - shared background AI message router.
 * Load AFTER vendor/ai.js (and vendor/prompts.js if used) via importScripts.
 * Handles: AT_AI_GENERATE {prompt} and AT_TEST_AI, using the stored BYOK key.
 */
(function () {
  'use strict';
  chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'AT_AI_GENERATE') {
      (async function () {
        try {
          var s = await AT.AI.getSettings();
          var text = await AT.AI.generate(s, String(msg.prompt || ''));
          sendResponse({ ok: true, text: text });
        } catch (e) {
          sendResponse({ ok: false, code: e.code || 'ERR', error: e.message || String(e) });
        }
      })();
      return true;
    }

    if (msg.type === 'AT_TEST_AI') {
      (async function () {
        try {
          var s = await AT.AI.getSettings();
          var text = await AT.AI.generate(s, 'رد بكلمة واحدة: تم');
          sendResponse({ ok: true, text: text.slice(0, 100) });
        } catch (e) {
          sendResponse({ ok: false, code: e.code || 'ERR', error: e.message || String(e) });
        }
      })();
      return true;
    }
  });
})();
