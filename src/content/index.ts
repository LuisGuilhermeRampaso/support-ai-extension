// ============================================
// SupportAI - Content Script
// ============================================
// Runs on all pages to capture selected text
// and optionally read chat context

import type { ChromeMessage } from '../utils/types';

// Listen for messages from background/popup
chrome.runtime.onMessage.addListener(
  (message: ChromeMessage, _sender, sendResponse) => {
    if (message.type === 'GET_SELECTION') {
      const selectedText = window.getSelection()?.toString()?.trim() || '';
      sendResponse({ text: selectedText });
    }
    return true;
  }
);

// Optional: Add visual indicator when text is captured
function showCaptureToast(text: string) {
  const toast = document.createElement('div');
  toast.setAttribute('id', 'supportai-toast');
  toast.innerHTML = `
    <div style="
      position: fixed;
      bottom: 24px;
      right: 24px;
      background: #1a1a22;
      color: #e2e8f0;
      padding: 12px 20px;
      border-radius: 12px;
      border: 1px solid #6366f1;
      font-family: system-ui, sans-serif;
      font-size: 13px;
      z-index: 999999;
      box-shadow: 0 8px 32px rgba(0,0,0,0.4);
      display: flex;
      align-items: center;
      gap: 8px;
      animation: supportai-slide-in 0.3s ease-out;
    ">
      <span style="font-size: 16px;">✨</span>
      <span>Texto capturado! Abra o SupportAI (Ctrl+Shift+S)</span>
    </div>
  `;

  // Add animation keyframes
  const style = document.createElement('style');
  style.textContent = `
    @keyframes supportai-slide-in {
      from { opacity: 0; transform: translateY(16px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `;
  document.head.appendChild(style);

  // Remove existing toast if any
  const existing = document.getElementById('supportai-toast');
  if (existing) existing.remove();

  document.body.appendChild(toast);

  // Auto-remove after 3 seconds
  setTimeout(() => {
    toast.style.transition = 'opacity 0.3s';
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Listen for the capture shortcut result
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'SHOW_CAPTURE_TOAST') {
    showCaptureToast(message.payload);
    sendResponse({ ok: true });
  }
  return true;
});

console.log('[SupportAI] Content script loaded');
