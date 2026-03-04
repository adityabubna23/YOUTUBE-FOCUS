/**
 * YouTube Focus – Popup Script
 * Manages settings UI, persists to chrome.storage, and notifies content scripts.
 */

const DEFAULT_SETTINGS = {
  focusEnabled: false,
  scheduleEnabled: false,
  startTime: '09:00',
  endTime: '17:00',
  activeDays: [1, 2, 3, 4, 5], // Mon–Fri
  hideHome: true,
  hideSidebar: true,
  hideEndscreen: true,
  hideShorts: true,
};

// ── DOM References ──────────────────────────────

const focusToggle = document.getElementById('focus-toggle');
const scheduleEnabled = document.getElementById('schedule-enabled');
const scheduleSettings = document.getElementById('schedule-settings');
const startTimeInput = document.getElementById('start-time');
const endTimeInput = document.getElementById('end-time');
const dayButtons = document.querySelectorAll('.day-btn');
const statusBadge = document.getElementById('status-badge');
const toggleHint = document.getElementById('toggle-hint');

const hideHome = document.getElementById('hide-home');
const hideSidebar = document.getElementById('hide-sidebar');
const hideEndscreen = document.getElementById('hide-endscreen');
const hideShorts = document.getElementById('hide-shorts');

// ── Init ────────────────────────────────────────

document.addEventListener('DOMContentLoaded', async () => {
  const settings = await loadSettings();
  applySettingsToUI(settings);
  updateStatusBadge(settings);
});

// ── Settings Persistence ────────────────────────

async function loadSettings() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(DEFAULT_SETTINGS, (result) => {
      resolve(result);
    });
  });
}

async function saveSettings(updates) {
  return new Promise((resolve) => {
    chrome.storage.sync.set(updates, () => {
      resolve();
      notifyContentScripts();
      chrome.runtime.sendMessage({ type: 'SETTINGS_UPDATED' });
    });
  });
}

function applySettingsToUI(s) {
  focusToggle.checked = s.focusEnabled;
  scheduleEnabled.checked = s.scheduleEnabled;
  startTimeInput.value = s.startTime;
  endTimeInput.value = s.endTime;
  hideHome.checked = s.hideHome;
  hideSidebar.checked = s.hideSidebar;
  hideEndscreen.checked = s.hideEndscreen;
  hideShorts.checked = s.hideShorts;

  // Schedule panel visibility
  scheduleSettings.classList.toggle('hidden', !s.scheduleEnabled);

  // Day buttons
  dayButtons.forEach((btn) => {
    const day = parseInt(btn.dataset.day, 10);
    btn.classList.toggle('active', s.activeDays.includes(day));
  });
}

// ── Status Badge ────────────────────────────────

function updateStatusBadge(settings) {
  const isActive = isCurrentlyFocused(settings);
  statusBadge.textContent = isActive ? 'ON' : 'OFF';
  statusBadge.className = isActive ? 'badge badge-on' : 'badge badge-off';
  toggleHint.textContent = isActive
    ? 'Focus mode is active — suggestions are hidden.'
    : 'Toggle to manually enable or disable focus mode.';
}

function isCurrentlyFocused(s) {
  if (s.focusEnabled) return true;

  if (s.scheduleEnabled) {
    const now = new Date();
    const day = now.getDay(); // 0=Sun, 1=Mon ...
    if (!s.activeDays.includes(day)) return false;

    const [sh, sm] = s.startTime.split(':').map(Number);
    const [eh, em] = s.endTime.split(':').map(Number);
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const startMin = sh * 60 + sm;
    const endMin = eh * 60 + em;

    // Handle overnight schedules (e.g., 22:00 → 06:00)
    if (startMin <= endMin) {
      return nowMin >= startMin && nowMin < endMin;
    } else {
      return nowMin >= startMin || nowMin < endMin;
    }
  }

  return false;
}

// ── Event Handlers ──────────────────────────────

focusToggle.addEventListener('change', async () => {
  await saveSettings({ focusEnabled: focusToggle.checked });
  const settings = await loadSettings();
  updateStatusBadge(settings);
});

scheduleEnabled.addEventListener('change', async () => {
  const checked = scheduleEnabled.checked;
  scheduleSettings.classList.toggle('hidden', !checked);
  await saveSettings({ scheduleEnabled: checked });
  const settings = await loadSettings();
  updateStatusBadge(settings);
});

startTimeInput.addEventListener('change', async () => {
  await saveSettings({ startTime: startTimeInput.value });
  const settings = await loadSettings();
  updateStatusBadge(settings);
});

endTimeInput.addEventListener('change', async () => {
  await saveSettings({ endTime: endTimeInput.value });
  const settings = await loadSettings();
  updateStatusBadge(settings);
});

dayButtons.forEach((btn) => {
  btn.addEventListener('click', async () => {
    btn.classList.toggle('active');
    const activeDays = [...document.querySelectorAll('.day-btn.active')].map((b) =>
      parseInt(b.dataset.day, 10)
    );
    await saveSettings({ activeDays });
    const settings = await loadSettings();
    updateStatusBadge(settings);
  });
});

hideHome.addEventListener('change', () => saveSettings({ hideHome: hideHome.checked }));
hideSidebar.addEventListener('change', () => saveSettings({ hideSidebar: hideSidebar.checked }));
hideEndscreen.addEventListener('change', () => saveSettings({ hideEndscreen: hideEndscreen.checked }));
hideShorts.addEventListener('change', () => saveSettings({ hideShorts: hideShorts.checked }));

// ── Notify Content Scripts ──────────────────────

function notifyContentScripts() {
  chrome.tabs.query({ url: '*://*.youtube.com/*' }, (tabs) => {
    tabs.forEach((tab) => {
      chrome.tabs.sendMessage(tab.id, { type: 'REFRESH_FOCUS' }).catch(() => {});
    });
  });
}
