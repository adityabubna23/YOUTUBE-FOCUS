<div align="center">

# 🎯 YouTube Focus

**Stop the scroll. Start the focus.**

A Chrome extension that hides YouTube's distracting suggestions during your focus hours — so you can watch what you came for and get back to work.

[![Chrome MV3](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/mv3/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](manifest.json)

</div>

---

## 🚀 The Problem

You open YouTube to watch *one* tutorial. 30 minutes later, you're deep into a rabbit hole of recommended videos. Sound familiar?

**YouTube Focus** removes the temptation by hiding all suggestion surfaces — homepage feed, sidebar recommendations, end-screen cards, and Shorts — during the hours you choose.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔘 **Manual Toggle** | Instant ON/OFF from the popup — focus when you need it |
| ⏰ **Scheduled Hours** | Set start & end time + active days (supports overnight spans) |
| 🏠 **Hide Homepage Feed** | Replaces the video grid with a calm focus message |
| 📺 **Hide Sidebar** | Removes "Up next" — video player expands to full width |
| 🎬 **Hide End Screen** | No more overlay cards pulling you to the next video |
| 🩳 **Hide Shorts** | Shorts shelves and navigation links disappear |
| ⚡ **Instant Reactivity** | Changes apply immediately — no page reload needed |
| 🔄 **Synced Settings** | Your preferences sync across devices via Chrome Sync |

---

## 📸 How It Looks

When focus mode is active on the YouTube homepage:

```
┌─────────────────────────────────────────┐
│                                         │
│    🎯 Focus Mode Active                │
│       Suggestions are hidden.           │
│                                         │
└─────────────────────────────────────────┘
```

The video player page removes sidebar distractions and expands to full width.

---

## 📦 Installation

### From Source (Developer Mode)

1. **Clone the repo**
   ```bash
   git clone https://github.com/adityabubna23/YOUTUBE-FOCUS.git
   cd YOUTUBE-FOCUS
   ```

2. **Load in Chrome**
   - Navigate to `chrome://extensions/`
   - Enable **Developer mode** (top-right toggle)
   - Click **Load unpacked**
   - Select the project folder

3. **Pin the extension** for easy access from the toolbar

> Also works on **Edge**, **Brave**, and other Chromium-based browsers.

---

## 🛠️ Usage

1. Click the **YouTube Focus** icon in your toolbar
2. **Toggle Focus Mode** to instantly hide suggestions
3. Enable **Scheduled Hours** to automate it:
   - Pick a start and end time
   - Select which days of the week
4. Customize **what gets hidden** with the checkboxes

That's it — head to YouTube and enjoy distraction-free browsing.

---

## 🏗️ Project Structure

```
youtube-focus/
├── manifest.json                # Chrome MV3 manifest
├── background/
│   └── background.js            # Service worker — alarms & message relay
├── content/
│   ├── content.js               # Reads settings, toggles CSS classes on <html>
│   └── youtube-focus.css        # Hiding rules keyed to .ytf-hide-* classes
├── popup/
│   ├── popup.html               # Extension popup UI
│   ├── popup.css                # Dark-themed styling
│   └── popup.js                 # Settings management & chrome.storage sync
├── icons/
│   ├── icon16.png               # Toolbar icon
│   ├── icon48.png               # Extensions page icon
│   └── icon128.png              # Chrome Web Store icon
└── README.md
```

---

## ⚙️ How It Works

1. **Content script** injects at `document_start` on all YouTube pages
2. Reads settings from `chrome.storage.sync` and evaluates focus state
3. Adds CSS classes (`ytf-hide-home`, `ytf-hide-sidebar`, etc.) to `<html>`
4. Companion CSS uses `!important` rules to hide matching YouTube elements
5. `chrome.storage.onChanged` listener ensures **instant** updates — no reload
6. Background **service worker** checks the schedule every minute via `chrome.alarms`
7. YouTube's SPA navigation is handled via the `yt-navigate-finish` event

---

## 🔒 Permissions

| Permission | Why |
|------------|-----|
| `storage` | Save and sync your settings across devices |
| `alarms` | Check the schedule every minute in the background |
| `host_permissions` (youtube.com) | Inject content scripts to hide suggestions |

**No data is collected. No analytics. No external requests.** Everything runs locally.

---

## 🤝 Contributing

Contributions are welcome! Here's how:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "Add my feature"`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">

**Built with focus, for focus.** 🎯

*If this helped you stay productive, consider giving it a ⭐*

</div>
