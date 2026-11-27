/* Dirassa - background service worker. */
importScripts('../vendor/ai.js', '../vendor/prompts.js', '../vendor/background-ai.js');

chrome.runtime.onInstalled.addListener(function () {
  chrome.contextMenus.create({
    id: 'dirassa-open',
    title: 'دراسة: لخّص واختبر النص المحدد',
    contexts: ['selection']
  });
});

chrome.contextMenus.onClicked.addListener(function (info, tab) {
  if (info.menuItemId === 'dirassa-open' && tab && tab.id != null) {
    chrome.tabs.sendMessage(tab.id, {
      type: 'DIRASSA_OPEN',
      text: info.selectionText || ''
    });
  }
});

chrome.runtime.onMessage.addListener(function (msg) {
  if (msg && msg.type === 'AT_OPEN_OPTIONS') chrome.runtime.openOptionsPage();
});
