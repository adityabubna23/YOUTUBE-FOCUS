# YouTube Focus – Requirements & Documentation

## Overview
**YouTube Focus** is a Chrome (Manifest V3) browser extension that hides YouTube suggestions during configurable focus hours to help users stay productive.

## Features

### 1. Manual Focus Toggle
- One-click ON/OFF switch in the popup to instantly enable or disable focus mode.
- Overrides any schedule — if the toggle is ON, focus mode is always active.

### 2. Scheduled Focus Hours
- Enable/disable scheduling independently of the manual toggle.
- Configure **start time** and **end time** (supports overnight spans, e.g. 22:00 → 06:00).
- Select **active days** of the week (defaults to Mon–Fri).
- Checked every minute by a background alarm.

### 3. What Gets Hidden
All of the following can be individually toggled:

| Element                    | Description                                    |
|----------------------------|------------------------------------------------|
| **Homepage feed**          | The main video grid on youtube.com             |
| **Sidebar recommendations**| "Up next" and related videos on watch pages    |
| **End screen suggestions** | Overlay cards shown at the end of a video      |
| **Shorts shelf**           | Shorts carousels on homepage and navigation    |

When the homepage feed is hidden, a gentle "🎯 Focus Mode Active" message is displayed instead.

### 4. Persistent Settings
- All settings sync across devices via `chrome.storage.sync`.
- Defaults: focus OFF, schedule OFF, 09:00–17:00 Mon–Fri, all hide options ON.

## Architecture

```
youtube-focus/
├── manifest.json              # Chrome MV3 manifest
├── background/
│   └── background.js          # Service worker: alarms & message relay
├── content/
│   ├── content.js             # Reads settings, toggles CSS classes on <html>
│   └── youtube-focus.css      # CSS rules keyed to .ytf-hide-* classes
├── popup/
│   ├── popup.html             # Extension popup UI
│   ├── popup.css              # Dark-themed popup styles
│   └── popup.js               # Settings management & storage sync
├── icons/
│   ├── icon.svg               # Source SVG icon
│   ├── icon16.png             # 16×16 toolbar icon
│   ├── icon48.png             # 48×48 extensions page icon
│   ├── icon128.png            # 128×128 Chrome Web Store icon
│   └── generate-icons.js      # Script to regenerate PNGs from canvas
└── requirements.md            # This file
```

## How It Works
1. **Content script** runs at `document_start` on all `youtube.com` pages.
2. It reads settings from `chrome.storage.sync` and evaluates whether focus should be active (manual toggle OR within scheduled window).
3. CSS classes (`ytf-hide-home`, `ytf-hide-sidebar`, `ytf-hide-endscreen`, `ytf-hide-shorts`) are added/removed on `<html>`.
4. The companion CSS file uses `!important` rules keyed to those classes to hide elements.
5. **Background service worker** fires an alarm every minute to re-evaluate schedule transitions and notifies content scripts.
6. **Popup** provides the settings UI and broadcasts changes immediately.

## Installation (Developer Mode)
1. Open Chrome → `chrome://extensions/`
2. Enable **Developer mode** (top right toggle)
3. Click **Load unpacked**
4. Select the `youtube-focus/` folder
5. The extension icon appears in the toolbar — click it to configure

## Permissions
| Permission | Why |
|------------|-----|
| `storage`  | Persist and sync settings across devices |
| `alarms`   | Periodic schedule checks (every 1 min) |

## Browser Compatibility
- **Chrome** 102+ (Manifest V3)
- **Edge** 102+ (Chromium-based)
- **Brave** (Chromium-based)
