/* Mulakhas - background service worker. */
importScripts('../vendor/ai.js', '../vendor/prompts.js', '../vendor/background-ai.js');

chrome.runtime.onMessage.addListener(function (msg) {
  if (msg && msg.type === 'AT_OPEN_OPTIONS') chrome.runtime.openOptionsPage();
});
