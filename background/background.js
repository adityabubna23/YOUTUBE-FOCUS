/**
 * YouTube Focus – Background Service Worker
 * Checks schedule every minute and notifies content scripts when focus state changes.
 */

const DEFAULT_SETTINGS = {
  focusEnabled: false,
  scheduleEnabled: false,
  startTime: '09:00',
  endTime: '17:00',
  activeDays: [1, 2, 3, 4, 5],
  hideHome: true,
  hideSidebar: true,
  hideEndscreen: true,
  hideShorts: true,
};

// ── Alarm: check schedule every minute ──────────

chrome.alarms.create('youtube-focus-check', { periodInMinutes: 1 });

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'youtube-focus-check') {
    refreshAllYouTubeTabs();
  }
});

// ── Listen for settings updates from popup ──────

chrome.runtime.onMessage.addListener((message) => {
  if (message.type === 'SETTINGS_UPDATED') {
    refreshAllYouTubeTabs();
  }
});

// ── On install, set defaults ────────────────────

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(DEFAULT_SETTINGS, (current) => {
    chrome.storage.sync.set(current);
  });
});

// ── Helpers ─────────────────────────────────────

function refreshAllYouTubeTabs() {
  chrome.tabs.query({ url: '*://*.youtube.com/*' }, (tabs) => {
    tabs.forEach((tab) => {
      chrome.tabs.sendMessage(tab.id, { type: 'REFRESH_FOCUS' }).catch(() => {});
    });
  });
}
