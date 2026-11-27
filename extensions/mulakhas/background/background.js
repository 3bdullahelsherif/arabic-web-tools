/* Mulakhas - background service worker. */
importScripts('../vendor/ai.js', '../vendor/prompts.js', '../vendor/background-ai.js');

chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
  if (msg && msg.type === 'AT_OPEN_OPTIONS') chrome.runtime.openOptionsPage();

  /* Read ytInitialPlayerResponse from the page's own main world. The content
     script's isolated world cannot see page JS variables, and re-fetching the
     watch HTML can hit YouTube's bot wall even when the rendered page has a
     real player. Falls back to null when the page has no captions object. */
  if (msg && msg.type === 'MULAKHAS_PLAYER_RESPONSE') {
    if (!sender.tab || sender.tab.id == null) { sendResponse({ ok: false }); return; }
    chrome.scripting.executeScript({
      target: { tabId: sender.tab.id },
      world: 'MAIN',
      func: function () {
        try {
          var pr = window.ytInitialPlayerResponse;
          if (pr && pr.captions) return JSON.stringify(pr.captions);
          var yt = window.ytplayer && window.ytplayer.config;
          if (yt && yt.args && yt.args.player_response) {
            var parsed = JSON.parse(yt.args.player_response);
            if (parsed && parsed.captions) return JSON.stringify(parsed.captions);
          }
          return null;
        } catch (e) { return null; }
      }
    }).then(function (results) {
      var captions = results && results[0] && results[0].result;
      sendResponse({ ok: !!captions, captions: captions || null });
    }).catch(function () { sendResponse({ ok: false }); });
    return true;
  }
});
