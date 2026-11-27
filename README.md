<div align="center">

# 🚀 My Chrome Extensions

**A collection of lightweight, privacy-first Chromium extensions built on Manifest V3 and styled with Material Design.**

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-10B981?style=for-the-badge&logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)
[![Chromium](https://img.shields.io/badge/Chromium-Compatible-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](#-browser-compatibility)
[![Privacy](https://img.shields.io/badge/Privacy-On--Device-success?style=for-the-badge&logo=shield&logoColor=white)](#-principles)
[![Material Design](https://img.shields.io/badge/UI-Material%20Design-7C3AED?style=for-the-badge&logo=materialdesign&logoColor=white)](https://m3.material.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge)](./LICENSE)

[Overview](#-overview) •
[Extensions](#-extensions) •
[Installation](#-installation) •
[Shortcuts](#%EF%B8%8F-keyboard-shortcuts) •
[Principles](#-principles) •
[Compatibility](#-browser-compatibility) •
[Contributing](#-contributing) •
[License](#-license)

</div>

---

## 🌟 Overview

**My Chrome Extensions** is an open-source monorepo of small, focused browser extensions for Google Chrome and other Chromium-based browsers (Edge, Brave, Opera, Vivaldi, Cốc Cốc, …).

Every extension lives in its own folder, has **no build step**, and can be loaded directly as an *unpacked extension*.

### Highlights

- 🔒 **Privacy first**: processing happens locally in your browser (Canvas, Web Crypto, Chrome APIs). No telemetry, no ads, no third-party servers.
- ⚡ **Manifest V3**: service workers instead of persistent background pages, so extensions stay light on memory.
- 🎨 **Material Design UI**: clean, rounded interface with light and dark theme support.
- 🌐 **Bilingual**: English and Vietnamese interface.
- 🧩 **Independent**: install only the extensions you need.

---

## 📦 Extensions

| Extension | Folder | Category | What it does |
| --------- | ------ | -------- | ------------ |
| 📸 **SmartShot** | [`smartshot`](./smartshot) | Media | Capture the visible area, a selection or the full page, then annotate with arrows, text, numbered steps and blur. |
| 📝 **QuickNote** | [`quicknote`](./quicknote) | Productivity | Instant notepad with autosave, search, pinned notes and JSON/TXT backup. |
| 🔖 **TagMark** | [`bookmark-manager`](./bookmark-manager) | Productivity | Organize Chrome bookmarks with tags and private notes, detect duplicates, bulk actions. |
| 🔤 **Case Converter** | [`case-converter`](./case-converter) | Productivity | Convert text between UPPER, lower, Title, camelCase, snake_case, kebab-case and more, with Vietnamese Unicode support. |
| ⌨️ **Settings Shortcuts** | [`chrome-shortcuts`](./chrome-shortcuts) | Utility | Open Chrome internal pages (`chrome://settings`, `extensions`, `downloads`, …) with custom shortcuts. |
| 🔐 **Password Generator** | [`password-generator`](./password-generator) | Security | Generate passwords, Diceware passphrases and PINs using the Web Crypto API. |
| 🔄 **Photo Converter** | [`photo-converter`](./photo-converter) | Media | Right-click to save images as PNG/JPEG/WEBP, or batch-convert by drag and drop into a `.zip`. |
| 📺 **YouTube Grid** | [`youtube-grid`](./youtube-grid) | YouTube | Set the number of video columns and hide Shorts, comments and end-screen cards. |
| 🎬 **TubeShot** | [`youtube-screenshot`](./youtube-screenshot) | YouTube | Capture clean, full-resolution YouTube frames with frame-by-frame stepping and optional timestamp. |
| 🖼️ **Pics Grab** | [`pics-grab`](./pics-grab) | Media | Scan a page and download images in bulk. |
| 💾 **Save Image As Type** | [`save-image-as-type`](./save-image-as-type) | Media | Save images in a chosen format. |
| 🎞️ **Video Downloader** | [`video-downloader`](./video-downloader) | Media | Download videos from web pages. |
| 🐦 **X Downloader** | [`x-downloader`](./x-downloader) | Media | Download media from X (Twitter). |
| 💬 **Discord Image Downloader** | [`discord-image-downloader`](./discord-image-downloader) | Media | Download images from Discord web. |
| 🛡️ **Lite Shield** | [`lite-shield`](./lite-shield) | Security | Lightweight browsing protection. |
| 📱 **Responsive Tester** | [`responsive-tester`](./responsive-tester) | Developer | Preview pages at different screen sizes. |
| 📂 **Unpacked Loader** | [`unpacked-loader`](./unpacked-loader) | Developer | Helper for loading and managing unpacked extensions. |
| 📷 **YT Screenshot** | [`yt-screenshot`](./yt-screenshot) | YouTube | YouTube screenshot tool. |

> 📝 Short descriptions for the last 9 rows are based on folder names. Open each folder for details.

---

## ⚡ Installation

All extensions are shipped as **unpacked extensions**. You do not need Node.js or a build command.

### 1. Get the source

```bash
git clone https://github.com/minhtrong67/my-chrome-extensions.git
```

Or click **Code → Download ZIP** on GitHub and extract it.

### 2. Open the extensions page

| Browser | Address |
| ------- | ------- |
| Google Chrome | `chrome://extensions` |
| Microsoft Edge | `edge://extensions` |
| Brave | `brave://extensions` |
| Cốc Cốc | `coccoc://extensions` |
| Opera | `opera://extensions` |
| Vivaldi | `vivaldi://extensions` |

### 3. Enable Developer mode

Turn on the **Developer mode** toggle in the top-right corner.

### 4. Load the extension

1. Click **Load unpacked**.
2. Select the folder of the extension you want (for example `smartshot` or `quicknote`).
3. The extension is installed immediately.

> 💡 Click the **puzzle icon** in the toolbar and **pin** the extension for quick access.

To update, run `git pull` and click the **reload** button on the extension card.

---

## ⌨️ Keyboard Shortcuts

| Extension | Default shortcut |
| --------- | ---------------- |
| SmartShot | `Alt` + `Shift` + `S` |
| QuickNote | `Alt` + `Shift` + `N` |
| TagMark | `Alt` + `Shift` + `M` |

You can change any shortcut at `chrome://extensions/shortcuts`.

---

## 🛡️ Principles

1. **Zero data collection**: no analytics or tracking code, and no user data leaves your browser.
2. **Minimal permissions**: each extension requests only what it needs to work.
3. **Manifest V3**: service workers that stop when idle, following current Chromium extension policies.
4. **Consistent design**: Material Design components with automatic light/dark theme.

---

## 🌐 Browser Compatibility

| Browser | Status |
| ------- | ------ |
| Google Chrome 114+ | ✅ Supported |
| Microsoft Edge | ✅ Supported |
| Brave | ✅ Supported |
| Opera / Opera GX | ✅ Supported |
| Vivaldi | ✅ Supported |
| Cốc Cốc | ✅ Supported |

Firefox and Safari are not supported.

---

## 📁 Repository Structure

```text
my-chrome-extensions/
├── bookmark-manager/           # TagMark
├── case-converter/             # Case Converter
├── chrome-shortcuts/           # Settings Shortcuts
├── discord-image-downloader/   # Discord Image Downloader
├── lite-shield/                # Lite Shield
├── password-generator/         # Password Generator
├── photo-converter/            # Photo Converter
├── pics-grab/                  # Pics Grab
├── quicknote/                  # QuickNote
├── responsive-tester/          # Responsive Tester
├── save-image-as-type/         # Save Image As Type
├── smartshot/                  # SmartShot
├── unpacked-loader/            # Unpacked Loader
├── video-downloader/           # Video Downloader
├── x-downloader/               # X Downloader
├── youtube-grid/               # YouTube Grid
├── youtube-screenshot/         # TubeShot
├── yt-screenshot/              # YT Screenshot
├── index.html                  # Landing page
├── LICENSE
└── README.md
```

Each extension folder follows the standard layout: `manifest.json`, popup/options pages, service worker, content scripts and icons.

---

## 🤝 Contributing

Bug reports, ideas and pull requests are welcome.

1. Fork the repository
2. Create a branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "Add my feature"`
4. Push the branch: `git push origin feature/my-feature`
5. Open a Pull Request

---

## 📄 License

Released under the [MIT License](./LICENSE). You are free to use, modify and distribute this code, including for commercial projects.

## 👤 Author

**minhtrong67** · [GitHub](https://github.com/minhtrong67)

---

<div align="center">

⭐ If you find these extensions useful, please give the repository a star!

</div>
