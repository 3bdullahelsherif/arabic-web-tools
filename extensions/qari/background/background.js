/* Qari - background: TTS queue + shared AI router. */
importScripts('../vendor/ai.js', '../vendor/prompts.js', '../vendor/background-ai.js');

var queue = [];
var speaking = false;

function speakNext(rate, voice) {
  if (!queue.length) {
    speaking = false;
    return;
  }
  speaking = true;
  var text = queue.shift();
  var opts = {
    utterance: text,
    rate: rate || 1,
    lang: 'ar-SA',
    onEvent: function (e) {
      if (e.type === 'end' || e.type === 'interrupted' || e.type === 'error') {
        speakNext(rate, voice);
      }
    }
  };
  if (voice) opts.voiceName = voice;
  chrome.tts.speak(text, opts);
}

chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
  if (!msg || typeof msg !== 'object') return;

  if (msg.type === 'QARI_SPEAK') {
    chrome.tts.stop();
    queue = (msg.chunks || []).slice(0, 400);
    speakNext(msg.rate, msg.voice);
    /* notify when the queue drains */
    var timer = setInterval(function () {
      if (!speaking) {
        clearInterval(timer);
        if (sendResponse) { try { sendResponse({ done: true }); } catch (e) {} }
      }
    }, 1000);
    setTimeout(function () { clearInterval(timer); }, 10 * 60 * 1000);
    return true;
  }

  if (msg.type === 'QARI_STOP') {
    queue = [];
    speaking = false;
    chrome.tts.stop();
    if (sendResponse) sendResponse({ stopped: true });
    return;
  }

  if (msg.type === 'QARI_VOICES') {
    chrome.tts.getVoices(function (voices) {
      sendResponse({
        voices: (voices || [])
          .filter(function (v) { return /^ar/i.test(v.lang || ''); })
          .map(function (v) { return { name: v.voiceName, lang: v.lang }; })
      });
    });
    return true;
  }
});
