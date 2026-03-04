/**
 * YouTube Focus – Content Script
 * Reads settings from storage, determines focus state, and toggles CSS classes on <html>.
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

const CSS_CLASSES = {
  hideHome: 'ytf-hide-home',
  hideSidebar: 'ytf-hide-sidebar',
  hideEndscreen: 'ytf-hide-endscreen',
  hideShorts: 'ytf-hide-shorts',
};

// ── Init ────────────────────────────────────────

applyFocusState();

// ── React instantly to storage changes (popup / background) ─

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync') {
    applyFocusState();
  }
});

// ── Listen for messages from popup / background ─

chrome.runtime.onMessage.addListener((message) => {
  if (message.type === 'REFRESH_FOCUS') {
    applyFocusState();
  }
});

// ── Handle YouTube SPA navigation ───────────────

// YouTube fires this custom event on every client-side navigation
window.addEventListener('yt-navigate-finish', () => {
  applyFocusState();
});

// Fallback: watch for URL changes via MutationObserver on <body>
// (body may not exist at document_start, so wait for it)
let lastUrl = location.href;

function observeUrlChanges() {
  const target = document.body || document.documentElement;
  new MutationObserver(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      applyFocusState();
    }
  }).observe(target, { childList: true, subtree: true });
}

if (document.body) {
  observeUrlChanges();
} else {
  // Wait for the body element to appear
  const docObserver = new MutationObserver(() => {
    if (document.body) {
      docObserver.disconnect();
      observeUrlChanges();
    }
  });
  docObserver.observe(document.documentElement, { childList: true });
}

// ── Core Logic ──────────────────────────────────

function applyFocusState() {
  chrome.storage.sync.get(DEFAULT_SETTINGS, (settings) => {
    const active = isCurrentlyFocused(settings);
    const html = document.documentElement;

    Object.entries(CSS_CLASSES).forEach(([key, cls]) => {
      if (active && settings[key]) {
        html.classList.add(cls);
      } else {
        html.classList.remove(cls);
      }
    });
  });
}

function isCurrentlyFocused(s) {
  // Manual toggle always wins
  if (s.focusEnabled) return true;

  // Check schedule
  if (s.scheduleEnabled) {
    const now = new Date();
    const day = now.getDay();
    if (!s.activeDays.includes(day)) return false;

    const [sh, sm] = s.startTime.split(':').map(Number);
    const [eh, em] = s.endTime.split(':').map(Number);
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const startMin = sh * 60 + sm;
    const endMin = eh * 60 + em;

    // Handle overnight schedules
    if (startMin <= endMin) {
      return nowMin >= startMin && nowMin < endMin;
    } else {
      return nowMin >= startMin || nowMin < endMin;
    }
  }

  return false;
}
