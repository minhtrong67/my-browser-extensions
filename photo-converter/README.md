<div align="center">

<img src="icons/icon128.png" alt="Photo Converter logo" width="120" height="120" />

# Photo Converter

### Convert any image to PNG, JPEG or WEBP — in one click.

A fast, private, **100% open-source** Chrome extension designed with **Material 3 Expressive**.

<p>
  <img alt="Manifest V3" src="https://img.shields.io/badge/Manifest-V3-1E6FEB?style=for-the-badge&logo=googlechrome&logoColor=white" />
  <img alt="Version" src="https://img.shields.io/badge/version-4.0.0-0B5FDB?style=for-the-badge" />
  <img alt="Open Source" src="https://img.shields.io/badge/Open%20Source-100%25-2E9D4F?style=for-the-badge&logo=opensourceinitiative&logoColor=white" />
  <img alt="License MIT" src="https://img.shields.io/badge/License-MIT-F2A900?style=for-the-badge" />
</p>
<p>
  <img alt="Material 3 Expressive" src="https://img.shields.io/badge/Material%203-Expressive-6750A4?style=for-the-badge&logo=materialdesign&logoColor=white" />
  <img alt="Privacy" src="https://img.shields.io/badge/Privacy-100%25%20local-00897B?style=for-the-badge&logo=shield&logoColor=white" />
  <img alt="Languages" src="https://img.shields.io/badge/Language-EN%20%C2%B7%20VI-E0457B?style=for-the-badge&logo=googletranslate&logoColor=white" />
</p>

<br />

<img src="screenshots/home.png" alt="Home" width="260" />&nbsp;
<img src="screenshots/convert.png" alt="Convert" width="260" />&nbsp;
<img src="screenshots/settings-dark-vi.png" alt="Dark theme, Vietnamese" width="260" />

</div>

<br />

## ✨ Highlights

| | Feature | Details |
|:-:|---|---|
| 🖱️ | **Right-click convert** | Save any web image as PNG, JPEG, WEBP or the original file (SVG supported). |
| 📦 | **Batch to `.zip`** | Drop many images, get one archive. |
| 📐 | **Resize & quality** | Exact size with aspect-ratio lock, quality slider for JPEG / WEBP. |
| 📋 | **Paste · Drop · Link** | `Ctrl+V`, drag & drop, or an image URL. |
| 🕘 | **History** | Recent conversions with one-tap *convert again*. |
| 🔒 | **Private by design** | Everything runs locally on the Canvas API. No uploads, no tracking, no analytics. |
| 🎨 | **Material You** | Colours follow your system accent automatically, or pick one of 12 seeds. |
| 🌗 | **Light · Dark · System** | Smooth, flicker-free theme and palette transitions. |
| 🌐 | **English · Tiếng Việt · System** | Language follows your browser by default. |
| 🔤 | **Google Sans Flex** | The M3 Expressive typeface, with a one-tap switch to your system font. |

## 🧰 Tech Stack

<p>
  <img alt="Chrome Extension MV3" src="https://img.shields.io/badge/Chrome%20Extension-MV3-4285F4?style=flat-square&logo=googlechrome&logoColor=white" />
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?style=flat-square&logo=javascript&logoColor=black" />
  <img alt="HTML5" src="https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white" />
  <img alt="CSS3" src="https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white" />
  <img alt="Material Design" src="https://img.shields.io/badge/Material%20Design-757575?style=flat-square&logo=materialdesign&logoColor=white" />
  <img alt="Google Fonts" src="https://img.shields.io/badge/Google%20Sans%20Flex-4285F4?style=flat-square&logo=googlefonts&logoColor=white" />
  <img alt="esbuild" src="https://img.shields.io/badge/esbuild-FFCF00?style=flat-square&logo=esbuild&logoColor=black" />
  <img alt="npm" src="https://img.shields.io/badge/npm-CB3837?style=flat-square&logo=npm&logoColor=white" />
</p>

| Area | Technology |
|---|---|
| Platform | Chrome Extension **Manifest V3** — service worker, offscreen document, `chrome.contextMenus`, `chrome.downloads` |
| UI | Vanilla **HTML · CSS · JavaScript** — no framework, no runtime dependencies |
| Design system | **Material 3 Expressive** — spring motion, shape morphing, connected button groups, cookie shapes |
| Colour | [`@material/material-color-utilities`](https://github.com/material-foundation/material-color-utilities) (bundled with esbuild) + CSS `AccentColor` |
| Imaging | **Canvas / OffscreenCanvas / `createImageBitmap`**, built-in ZIP writer |
| Icons & type | **Material Symbols** (Rounded), **Google Sans Flex** (OFL) |

## 🧩 How it works

```mermaid
flowchart LR
    A[Right-click image] --> B[Service worker]
    P[Popup: drop / paste / link] --> C[Canvas encoder]
    B --> D[Offscreen document]
    D --> E[Decode → Canvas → Blob]
    C --> E
    E --> F[chrome.downloads / .zip]
    E --> G[(History · chrome.storage)]
```

## 🚀 Install

1. Download or clone this repository.
2. Open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select the project folder.

> Requires **Chrome 116+** (or any Chromium browser with Manifest V3 and offscreen documents).

## ⚙️ Settings at a glance

| Section | Options |
|---|---|
| **Appearance** | Theme (light / dark / system) · System font switch |
| **Colour** | Material You switch (on by default) · 12 seed colours, blue by default |
| **Language** | English · Tiếng Việt · System |
| **Conversion** | Default format & quality · ask where to save · notifications |
| **History & menu** | Show history · items to keep · right-click menu formats |
| **Backup** | Export · import · reset |

> **About Material You:** browsers can't read your wallpaper, so the extension uses your **operating-system accent colour** (best on Windows and macOS) and falls back to blue when it isn't available.

## 🗂️ Project structure

```text
photo-converter/
├── manifest.json        # MV3 manifest
├── popup.html           # UI (converter + settings)
├── offscreen.html       # hidden worker page for canvas
├── css/                 # tokens (M3E), fonts, popup styles
├── js/
│   ├── main.js          # popup logic
│   ├── background.js    # service worker: context menu & saving
│   ├── offscreen.js     # fetch → decode → re-encode
│   ├── theme.js         # Material You / M3 colour roles
│   ├── storage.js       # settings & history
│   ├── i18n.js          # EN / VI strings
│   ├── zip.js           # tiny ZIP writer
│   └── mcu.js           # bundled Material Color Utilities
├── fonts/               # Google Sans Flex (OFL)
├── icons/               # extension icons
└── _locales/            # store name & description
```

## 🤝 Contributing

This project is **fully open source** — issues, ideas and pull requests are welcome.

1. Fork the repo and create a branch: `git checkout -b feature/my-idea`
2. Make your changes and test them via **Load unpacked**
3. Open a pull request

## 📄 License

Released under the **[MIT License](LICENSE)** — free to use, modify and distribute.
Bundled font **Google Sans Flex** is licensed under the SIL Open Font License (`fonts/OFL-LICENSE.txt`).

## 👥 Credits

<table>
  <tr>
    <td align="center"><b>👤 Author</b><br /><code>minhtrong67</code></td>
    <td align="center"><img alt="Claude" src="https://img.shields.io/badge/AI%20support-Claude%20Sonnet%205.5-D97757?style=flat-square&logo=claude&logoColor=white" /><br /><b>🤖 AI support</b><br /><code>Claude Sonnet 5.5</code></td>
  </tr>
</table>

<div align="center">

Made with 💙 by **minhtrong67** · Designed with Material 3 Expressive

</div>
