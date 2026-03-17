// ============================================
// SupportAI - Background Service Worker
// ============================================

import type { ChromeMessage } from '../utils/types';

// Setup monthly reset alarm
chrome.alarms.create('monthly-reset', {
  periodInMinutes: 60 * 24, // Check daily
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'monthly-reset') {
    // The storage utility handles reset logic on next access
    console.log('[SupportAI] Monthly reset check triggered');
  }
});

// Context menu for right-click → "Gerar resposta com SupportAI"
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'supportai-generate',
    title: 'Gerar resposta com SupportAI',
    contexts: ['selection'],
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'supportai-generate' && info.selectionText) {
    // Store the selected text and open popup
    chrome.storage.session.set({ pendingSelection: info.selectionText });
    // Open the popup programmatically isn't possible in MV3,
    // but we can badge the icon to indicate text is ready
    chrome.action.setBadgeText({ text: '!' });
    chrome.action.setBadgeBackgroundColor({ color: '#6366f1' });
  }
});

// Handle keyboard shortcut for selection capture
chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'capture_selection') {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id) {
      chrome.tabs.sendMessage(tab.id, { type: 'GET_SELECTION' }, (response) => {
        if (response?.text) {
          chrome.storage.session.set({ pendingSelection: response.text });
          chrome.action.setBadgeText({ text: '!' });
          chrome.action.setBadgeBackgroundColor({ color: '#6366f1' });
        }
      });
    }
  }
});

// Message handler for popup ↔ background communication
chrome.runtime.onMessage.addListener((message: ChromeMessage, _sender, sendResponse) => {
  switch (message.type) {
    case 'CHECK_USAGE':
      // Handled directly by popup via storage utils
      sendResponse({ ok: true });
      break;

    case 'CAPTURE_SELECTION':
      // Get selection from active tab
      chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
        const tab = tabs[0];
        if (tab?.id) {
          chrome.tabs.sendMessage(tab.id, { type: 'GET_SELECTION' }, (response) => {
            sendResponse(response);
          });
        } else {
          sendResponse({ text: '' });
        }
      });
      return true; // Keep channel open for async response

    default:
      break;
  }
});

// Clear badge when popup opens
chrome.action.onClicked.addListener(() => {
  chrome.action.setBadgeText({ text: '' });
});

console.log('[SupportAI] Background service worker initialized');
