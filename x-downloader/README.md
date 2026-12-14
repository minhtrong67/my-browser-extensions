<div align="center">

<img src="icons/logo.svg" alt="X Downloader logo" width="120" height="120">

# X Downloader

**Download videos and images from X (Twitter) in one click.**
Material 3 Expressive · Manifest V3 · 100% open source

[![License: MIT](https://img.shields.io/badge/License-MIT-36618E?style=for-the-badge)](LICENSE)
[![Chrome 111+](https://img.shields.io/badge/Chrome-111%2B-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](#install)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-34A853?style=for-the-badge&logo=googlechrome&logoColor=white)](manifest.json)
[![Open Source](https://img.shields.io/badge/Open%20Source-100%25-E91E63?style=for-the-badge&logo=opensourceinitiative&logoColor=white)](#contributing)

</div>

---

## ✨ Features

| | |
|---|---|
| ⬇️ **One-click download** | A button in every post’s action bar, with a progress ring and a check mark when done. |
| 🖼️ **Original quality** | Highest-bitrate MP4 for videos and GIFs, `name=orig` for photos. |
| 🧩 **Multiple media & quotes** | Right-click the button to pick single items, including from quoted posts. |
| 📝 **Custom names & folders** | Template tokens, sub-folders inside Downloads, live example. |
| 🔓 **Sensitive media** | Optional auto-reveal for hidden media. |
| 🎞️ **Video thumbnail** | Optionally save the cover image next to each video. |
| ⌨️ **Shortcuts** | Hover a post and press `D`, or use the browser-wide `Alt+Shift+D`. |
| 🩺 **Activity log** | Recent failures and automatic retries, with a badge on the toolbar icon. |

**Out of scope by design:** tweet crawling, batch download and file compression.

## 🎨 Design & customization

Built with **Material 3 Expressive**: spring motion, shape morphing, segmented lists and the Google Sans Flex typeface.

| Setting | Options |
|---|---|
| 🌐 Language | English · Tiếng Việt · System |
| 🌓 Theme | Light · Dark · System |
| 🎨 Color | 18 Material colors, plus **Material You** (follows your system accent color) |
| 🔠 Text size | Small · Medium · Large |
| 🅰️ Font | Google Sans Flex (default) or your system font |

## 🧰 Tech stack

<div align="center">

![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![Chrome Extensions](https://img.shields.io/badge/Chrome%20Extensions-MV3-4285F4?style=flat-square&logo=googlechrome&logoColor=white)
![Material Design](https://img.shields.io/badge/Material%203-Expressive-6750A4?style=flat-square&logo=materialdesign&logoColor=white)
![Lucide](https://img.shields.io/badge/Icons-Lucide-F56565?style=flat-square&logo=lucide&logoColor=white)
![Google Fonts](https://img.shields.io/badge/Font-Google%20Sans%20Flex-4285F4?style=flat-square&logo=googlefonts&logoColor=white)

</div>

No framework, no build step, no runtime dependencies. Just load the folder.

## 🚀 Install

1. Download or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the `x-downloader` folder.
4. Open [x.com](https://x.com). Posts with media now show a download button.

After editing files, click the reload icon on the extension card and refresh open X tabs.

## 📁 Project structure

```
x-downloader/
├─ manifest.json
├─ background.js            service worker: downloads, retry, log, badge
├─ popup.html · popup.js    toolbar popup
├─ options.html · options.js  settings page
├─ m3e.css                  Material 3 Expressive styles
├─ fonts/                   Google Sans Flex (OFL)
├─ icons/                   logo (SVG + PNG)
└─ src/
   ├─ shared.js             defaults, i18n, file-name helpers, theme tokens
   ├─ themes.js             color schemes for the 18 preset colors
   ├─ dynamic-color.js      Material You color generator (vendor)
   ├─ page.js · boot.js     theme for popup/settings, flicker-free start
   ├─ ui.js · overlay.css   toast, tooltip, menu, dialog
   ├─ content.js · content.css  download button on X pages
   ├─ inject.js             reads X’s own GraphQL responses (MAIN world)
   └─ icons.js              Lucide icons in use
```

## 🔒 Privacy

Everything runs on your device. No accounts, no analytics, no tracking. The only network calls are the media downloads and, as a fallback, X’s public syndication endpoint.

## 🤝 Contributing

This project is fully open source under the [MIT License](LICENSE). Issues, forks and pull requests are welcome.

## 🙏 Credits

- **Author:** `minhtrong67`
- **AI support:** Claude Sonnet 5.5 (Anthropic)
- [Material Color Utilities](https://github.com/material-foundation/material-color-utilities) (Apache-2.0) · [Lucide](https://lucide.dev) (ISC) · [Google Sans Flex](https://fonts.google.com/specimen/Google+Sans+Flex) (OFL-1.1)
