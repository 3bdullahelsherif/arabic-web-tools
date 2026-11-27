/* Sahih - background. */
importScripts('../vendor/ai.js', '../vendor/prompts.js', '../vendor/background-ai.js');

chrome.runtime.onInstalled.addListener(function () {
  chrome.contextMenus.create({
    id: 'sahih-check',
    title: 'صحيح: دقق النص المحدد إملائياً',
    contexts: ['selection', 'editable']
  });
});

chrome.contextMenus.onClicked.addListener(function (info, tab) {
  if (info.menuItemId === 'sahih-check' && tab && tab.id != null) {
    chrome.tabs.sendMessage(tab.id, { type: 'SAHIH_CHECK_ACTIVE' });
  }
});

chrome.runtime.onMessage.addListener(function (msg) {
  if (msg && msg.type === 'AT_OPEN_OPTIONS') chrome.runtime.openOptionsPage();
});
