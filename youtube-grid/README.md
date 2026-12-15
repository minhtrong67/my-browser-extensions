<div align="center">

<img src="icons/icon128.png" alt="YouTube Grid logo" width="120" height="120" />

# YouTube Grid

### Your YouTube grid, your rules.

Choose how many video columns YouTube shows, and declutter the page.
A **100% open-source** Chrome extension designed with **Material 3 Expressive**.

<p>
  <img alt="Manifest V3" src="https://img.shields.io/badge/Manifest-V3-1E6FEB?style=for-the-badge&logo=googlechrome&logoColor=white" />
  <img alt="Version" src="https://img.shields.io/badge/version-5.0.0-0B5FDB?style=for-the-badge" />
  <img alt="Open Source" src="https://img.shields.io/badge/Open%20Source-100%25-2E9D4F?style=for-the-badge&logo=opensourceinitiative&logoColor=white" />
  <img alt="License MIT" src="https://img.shields.io/badge/License-MIT-F2A900?style=for-the-badge" />
</p>
<p>
  <img alt="Material 3 Expressive" src="https://img.shields.io/badge/Material%203-Expressive-6750A4?style=for-the-badge&logo=materialdesign&logoColor=white" />
  <img alt="YouTube" src="https://img.shields.io/badge/Works%20on-YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white" />
  <img alt="Languages" src="https://img.shields.io/badge/Language-EN%20%C2%B7%20VI-E0457B?style=for-the-badge&logo=googletranslate&logoColor=white" />
</p>

<br />

<img src="screenshots/columns.png" alt="Columns" width="260" />&nbsp;
<img src="screenshots/per-page.png" alt="Per-page columns" width="260" />&nbsp;
<img src="screenshots/settings-dark-vi.png" alt="Dark theme, Vietnamese" width="260" />

</div>

<br />

## ✨ Highlights

| | Feature | Details |
|:-:|---|---|
| 🧱 | **Custom columns** | 2 to 8 videos per row, applied live while you drag the slider. |
| 📄 | **Per-page counts** | Different columns for Home, Subscriptions and Channel pages. |
| 👀 | **Grid preview** | A mini grid shows the result before you look at YouTube. |
| 🚫 | **Declutter** | Hide Shorts, comments and end cards, use compact cards or focus mode. |
| ⏯️ | **Master switch** | Pause everything and keep your configuration. |
| ⌨️ | **Shortcut** | `Alt+Shift+Y` toggles custom columns on any tab. |
| 🎨 | **Material You** | Colours follow your system accent, or pick one of 12 colours (blue by default). |
| 🌗 | **Light · Dark · System** | Smooth, flicker-free theme changes. |
| 🌐 | **English · Tiếng Việt · System** | Language follows your browser by default. |
| 🔤 | **Google Sans Flex** | The M3 Expressive typeface, with a switch to your system font. |
| 🔒 | **Private by design** | Only runs on youtube.com. No accounts, no tracking, no network requests. |

<details>
<summary><b>More screenshots</b></summary>
<br />

<img src="screenshots/declutter.png" alt="Declutter" width="260" />&nbsp;
<img src="screenshots/tooltip.png" alt="Tooltip" width="260" />

</details>

## 🧰 Tech Stack

<p>
  <img alt="Chrome Extension MV3" src="https://img.shields.io/badge/Chrome%20Extension-MV3-4285F4?style=flat-square&logo=googlechrome&logoColor=white" />
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?style=flat-square&logo=javascript&logoColor=black" />
  <img alt="HTML5" src="https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white" />
  <img alt="CSS3" src="https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white" />
  <img alt="Material Design" src="https://img.shields.io/badge/Material%20Design-757575?style=flat-square&logo=materialdesign&logoColor=white" />
  <img alt="Google Fonts" src="https://img.shields.io/badge/Google%20Sans%20Flex-4285F4?style=flat-square&logo=googlefonts&logoColor=white" />
  <img alt="esbuild" src="https://img.shields.io/badge/esbuild-FFCF00?style=flat-square&logo=esbuild&logoColor=black" />
</p>

| Area | Technology |
|---|---|
| Platform | Chrome Extension **Manifest V3**: content script, service worker, `chrome.storage.local`, `chrome.commands` |
| Layout engine | One generated `<style>` element with CSS Grid: no `MutationObserver`, no per-element work |
| UI | Vanilla **HTML · CSS · JavaScript**, no framework, no runtime dependencies |
| Design system | **Material 3 Expressive**: spring motion, shape morphing, connected button groups |
| Colour | [`@material/material-color-utilities`](https://github.com/material-foundation/material-color-utilities) (bundled with esbuild) + CSS `AccentColor` |
| Icons & type | **Material Symbols** (Rounded), **Google Sans Flex** (OFL) |

## 🧩 How it works

```mermaid
flowchart LR
    P[Popup] -->|chrome.storage| S[(Settings)]
    K[Alt+Shift+Y] --> B[Service worker]
    B --> S
    S --> C[Content script on youtube.com]
    C -->|cached CSS, applied before first paint| Y[Your grid]
    S --> B2[Toolbar badge]
```

## 🚀 Install

1. Download or clone this repository.
2. Open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select the project folder.

> Requires **Chrome 116+** (or any Chromium browser with Manifest V3).

## ⚙️ Settings

| Section | Options |
|---|---|
| **Appearance** | Theme (light / dark / system) · System font switch |
| **Colour** | Material You switch (on by default) · 12 colours, blue by default |
| **Language** | English · Tiếng Việt · System |
| **Layout** | Grid preview |
| **Shortcut** | `Alt+Shift+Y` · change it in the browser's shortcuts page |
| **Backup** | Export · import · reset |
| **About** | Version · author (GitHub `minhtrong67`) · AI support · privacy |

> **About Material You:** browsers can't read your wallpaper, so the extension uses your **operating-system accent colour** (best on Windows and macOS) and falls back to blue when it isn't available.

## 🗂️ Project structure

```text
youtube-grid/
├── manifest.json     # MV3 manifest
├── popup.html        # the whole UI: controls and settings
├── css/              # M3E tokens, fonts, popup styles
├── js/
│   ├── content.js    # injected into youtube.com: builds and keeps the grid CSS
│   ├── background.js # badge and keyboard shortcut
│   ├── storage.js    # settings schema, validation, storage (shared by every part)
│   ├── main.js       # popup logic
│   ├── theme.js      # Material You / M3 colour roles
│   ├── i18n.js       # EN / VI strings
│   ├── boot.js       # restores theme before first paint
│   └── mcu.js        # bundled Material Color Utilities
├── fonts/            # Google Sans Flex (OFL)
├── icons/            # extension icons
└── _locales/         # store name, description, shortcut label
```

## 🤝 Contributing

This project is **fully open source**, and all the source code lives on GitHub: [**github.com/minhtrong67**](https://github.com/minhtrong67). Issues, ideas and pull requests are welcome.

1. Fork the repo and create a branch: `git checkout -b feature/my-idea`
2. Make your changes and test them with **Load unpacked**
3. Open a pull request

## 📄 License

Released under the **[MIT License](LICENSE)**: free to use, modify and distribute.
The bundled font **Google Sans Flex** is licensed under the SIL Open Font License (`fonts/OFL-LICENSE.txt`).

## 👥 Credits

<table>
  <tr>
    <td align="center"><a href="https://github.com/minhtrong67"><img alt="GitHub" src="https://img.shields.io/badge/GitHub-minhtrong67-181717?style=flat-square&logo=github&logoColor=white" /></a><br /><b>👤 Author</b><br /><code>minhtrong67</code></td>
    <td align="center"><img alt="Claude" src="https://img.shields.io/badge/AI%20support-Claude%20Sonnet%205.5-D97757?style=flat-square&logo=claude&logoColor=white" /><br /><b>🤖 AI support</b><br /><code>Claude Sonnet 5.5</code></td>
  </tr>
</table>

<div align="center">

Made with 💙 by **minhtrong67** · Designed with Material 3 Expressive

</div>
