<div align="center">

<img src="screenshots/banner.png" alt="Art Collector — scan a page, pick images, save them all" width="100%">

<br>

[![Open Source](https://img.shields.io/badge/Open%20Source-100%25-592DFF?style=for-the-badge&logo=opensourceinitiative&logoColor=white)](LICENSE)
[![License: MIT](https://img.shields.io/badge/License-MIT-592DFF?style=for-the-badge)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-592DFF?style=for-the-badge&logo=googlechrome&logoColor=white)](manifest.json)
[![Chrome 120+](https://img.shields.io/badge/Chrome-120%2B-592DFF?style=for-the-badge&logo=googlechrome&logoColor=white)](#installation)

**A free, open-source Chrome extension that finds every image on a page and saves them in one click.**  
Designed with [Material 3 Expressive](https://m3.material.io/). No accounts. No tracking. Everything stays on your device.

[Features](#-features) · [Screenshots](#-screenshots) · [Installation](#-installation) · [Settings](#-settings) · [Tech stack](#-tech-stack) · [Development](#-development) · [License](#-license)

</div>

---

## 📸 Screenshots

<div align="center">

| Grid view | List view | Dark · Teal |
| :---: | :---: | :---: |
| <img src="screenshots/image01.png" width="250" alt="Grid view with selected images"> | <img src="screenshots/image02.png" width="250" alt="List view"> | <img src="screenshots/image03.png" width="250" alt="Dark theme with teal color"> |

| Saving | Appearance | Dark · Orange |
| :---: | :---: | :---: |
| <img src="screenshots/image04.png" width="250" alt="Saving settings"> | <img src="screenshots/image05.png" width="250" alt="Appearance settings with theme colors"> | <img src="screenshots/image06.png" width="250" alt="Appearance settings, dark theme, orange"> |

<sub>Rendered from the real UI with sample images.</sub>

</div>

## ✨ Features

| | |
| --- | --- |
| 🔍 **Scan & select** | Finds `<img>`, CSS background and `<picture>` images. Click to select, <kbd>Shift</kbd>+click for a range, <kbd>Ctrl/⌘</kbd>+<kbd>A</kbd> for all, <kbd>Esc</kbd> to clear. |
| 🗂️ **Grid or list** | One-tap view toggle, format and size badges, name search, per-format filters. |
| 🏷️ **Hides logos** | Site logos, brand marks and icons are left out automatically (can be turned off in Settings). |
| ⬇️ **Bulk save** | Save everything or just your selection, with live progress and a Cancel button. |
| 🖼️ **Convert to JPG** | Optional per format (WebP, PNG, GIF) with adjustable quality. |
| 📏 **Upload-ready images** | Optional switch for sites that require *at least 262,144 px, max 3:1, no AVIF*. Small images are enlarged, extreme shapes get edge-colored padding, AVIF becomes JPG — **nothing is cropped**. Off by default. |
| 📁 **Smart saving** | Ask each time, Downloads, or a custom folder. File name patterns with a live preview. |
| 🖱️ **Right-click save** | *Save with Art Collector* on any image. |
| 🎨 **Make it yours** | Light / dark / system, 18 Material theme colors, a custom color, and **Auto** (Material You style). |
| 🔤 **Text** | Small / medium / large, or switch to your system font. |
| 🌐 **Languages** | English, Tiếng Việt, or follow the system. |

## 🎨 Design

- **Color** — full Material 3 palettes generated from a seed color. Pick a preset, any custom color, or **Auto**, which follows the page you are on.
- **Typography** — [Roboto Flex](https://fonts.google.com/specimen/Roboto+Flex), the M3 Expressive typeface, bundled locally (Latin + Vietnamese).
- **Shape** — buttons morph on press; selected tiles and list items morph rounder; lists use segmented containers.
- **Motion** — spring curves for movement and shape, softer curves for color and opacity; morphing loading indicator, wavy progress bar, staggered entrances. Respects *reduce motion*.
- **Details** — edge-aware tooltips, adaptive navigation (side rail ↔ bottom bar), icons by [Lucide](https://lucide.dev).

## 🚀 Installation

1. Download or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the `art-collector` folder.
4. Pin **Art Collector** and click it on any page.

> Works in Chromium-based browsers 120+ (Chrome, Edge, Brave, Opera, Vivaldi).

**Using it**

1. Open a page with images and click the icon.
2. Select images — or select none to save everything shown.
3. Click **Save all** / **Save N**.

💡 Scroll the page first so lazy-loaded images appear, then press **Rescan**.

## ⚙️ Settings

| Section | Options |
| --- | --- |
| **Saving** | Location, folder name, if-file-exists, file name pattern (`{original}` `{date}` `{time}` `{datetime}`), notifications |
| **Images** | JPG conversion per format, JPG quality, upload rules, hide logos, minimum size |
| **Appearance** | Language, theme, theme color (presets · custom · Auto), text size, system font |
| **About** | Version, author, AI assistant, license |

Changes save automatically.

## 🧰 Tech stack

<div align="center">

![Chrome Extension](https://img.shields.io/badge/Chrome%20Extension-MV3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css&logoColor=white)
![Material Design](https://img.shields.io/badge/Material%203-Expressive-757575?style=for-the-badge&logo=materialdesign&logoColor=white)
![Lucide](https://img.shields.io/badge/Lucide-Icons-F56565?style=for-the-badge&logo=lucide&logoColor=white)
![Google Fonts](https://img.shields.io/badge/Roboto%20Flex-Font-4285F4?style=for-the-badge&logo=googlefonts&logoColor=white)
![esbuild](https://img.shields.io/badge/esbuild-Vendor%20bundle-FFCF00?style=for-the-badge&logo=esbuild&logoColor=black)

</div>

No framework and no build step for the extension itself. The Material color engine ([`material-color-utilities`](https://github.com/material-foundation/material-color-utilities)) is bundled once into `vendor/mcu.js`.

**Permissions**

| Permission | Why |
| --- | --- |
| `activeTab`, `scripting`, host access | Read image URLs from the current page; convert images to JPG |
| `downloads` | Save files |
| `storage` | Keep your settings |
| `contextMenus` | Right-click *Save with Art Collector* |
| `notifications` | Optional "saved" notification for right-click saves |

## 🛠️ Development

```bash
git clone <your-fork-url> && cd art-collector
```

There is nothing to build. Edit the files, then press **Reload** on the extension card in `chrome://extensions`.

Only if you want to rebuild the color engine:

```bash
npm install
npm run vendor      # → vendor/mcu.js
```

**Package for release**

```bash
zip -r art-collector.zip . -x "node_modules/*" ".git/*" "tools/*" "package*.json" "screenshots/*"
```

## 🗺️ Project structure

```
art-collector/
├── manifest.json
├── background.js          # service worker: saves, converts, context menu
├── popup.html · .css · .js
├── options.html · .css · .js
├── shared.js              # i18n, settings, file-name logic
├── theme.js               # palette, theme, text size, Auto color
├── ui.js                  # shapes, loader, tooltips, snackbar, back-to-top
├── icons.js               # bundled Lucide icons
├── tokens.css · shared.css
├── vendor/mcu.js          # Material color engine (bundled)
├── fonts/                 # Roboto Flex (OFL)
├── icons/                 # logo + extension icons
├── tools/ · package.json  # vendor build
└── screenshots/
```

## 🤝 Contributing

This project is fully open source — issues, ideas and pull requests are welcome. Fork it, change it, ship your own version.

## 👤 Credits

|  |  |
| --- | --- |
| **Author** | minhtrong67 |
| **AI assistant** | Claude Sonnet 5.5 · Anthropic |

## 📄 License

Released under the [MIT License](LICENSE) © 2026 minhtrong67.  
Roboto Flex: [SIL Open Font License](fonts/OFL.txt) · Lucide: ISC · Material Color Utilities: Apache-2.0.
