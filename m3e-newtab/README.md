<div align="center">

<img src="icons/logo.svg" width="128" alt="M3E New Tab logo">

# M3E New Tab

**An expressive, personal new tab page for Chromium browsers**

![Version](https://img.shields.io/badge/version-7.5.1-6750a4?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-2e7d32?style=for-the-badge)
![Open Source](https://img.shields.io/badge/open_source-100%25-7d5260?style=for-the-badge)
![PRs](https://img.shields.io/badge/PRs-welcome-006874?style=for-the-badge)

<img src="https://skillicons.dev/icons?i=html,css,js,git,github" alt="HTML, CSS, JavaScript, Git, GitHub">

![Manifest V3](https://img.shields.io/badge/Manifest-V3-4285F4?logo=googlechrome&logoColor=white)
![Material 3](https://img.shields.io/badge/Material_3-Expressive-757575?logo=materialdesign&logoColor=white)
![Google Fonts](https://img.shields.io/badge/Google-Fonts-4285F4?logo=googlefonts&logoColor=white)
![Simple Icons](https://img.shields.io/badge/Simple-Icons-111111?logo=simpleicons&logoColor=white)

[Features](#-features) · [Install](#-installation) · [Customize](#️-customization) · [Privacy](#-privacy--permissions) · [Structure](#-project-structure)

</div>

---

## ✨ Features

<table>
<tr>
<td width="33%" valign="top">

### 🎨 Material You
Device, wallpaper or source colors. 9 palette styles and 3 contrast levels.

</td>
<td width="33%" valign="top">

### 🕓 Clock
Analog or digital, 10 morphing shapes, adjustable size.

</td>
<td width="33%" valign="top">

### 📌 Shortcuts
Curated library, sortable and editable menus, adaptive icons.

</td>
</tr>
<tr>
<td valign="top">

### 🚀 Quick launch
Google Apps, AI tools, social networks and bookmarks.

</td>
<td valign="top">

### ✅ Productivity
Search, tasks, focus timer and live weather.

</td>
<td valign="top">

### 🖼️ Backgrounds
Waves, shapes, aurora, your image or a daily photo.

</td>
</tr>
</table>

## 📦 Installation

```bash
git clone https://github.com/minhtrong67/my-browser-extensions.git
```

| Step | Action |
|:-:|---|
| 1️⃣ | Open `chrome://extensions` |
| 2️⃣ | Turn on **Developer mode** |
| 3️⃣ | Click **Load unpacked** |
| 4️⃣ | Select the folder that contains `manifest.json` |

> [!TIP]
> To update, replace the files in the same folder and click **Reload**. Your data is kept.

## 🎛️ Customization

| Tab | Options |
|---|---|
| 🎨 Color & type | Color source, palette, contrast, theme, fonts, text size |
| 🖼️ Background | Style, motion, frosted glass, cursor glow |
| 🕓 Clock | Style, shape, frame, size, 12/24h, seconds |
| 🔧 General | Language (English, Tiếng Việt, system), name, greeting, city, units |
| 👁️ Layout | Show or hide each item, icon-only shortcuts |
| ℹ️ About | Export, import (JSON) and reset |

## ⌨️ Shortcuts

| Key | Action |
|:-:|---|
| <kbd>/</kbd> | Focus search |
| <kbd>,</kbd> | Open settings |
| <kbd>Esc</kbd> | Close settings |

## 🔒 Privacy & permissions

Settings stay in your browser. No analytics, no account.

| Permission | Used for |
|---|---|
| `bookmarks` | Listing your bookmarks on the new tab |
| `identity`, `identity.email` | Suggesting your name from the signed-in profile (stays on device) |

| Service | Data sent | When |
|---|---|---|
| [Open-Meteo](https://open-meteo.com) | City name, coordinates | Weather is on |
| Google Fonts | Standard web request | Optional fonts only (default fonts are bundled) |
| Google favicon service, gstatic | Site domains | Material You icons are off |
| [Lorem Picsum](https://picsum.photos) | Image request | Daily background |

## 📁 Project structure

```text
m3e-newtab/
├── manifest.json     # Extension manifest (V3)
├── index.html        # New tab page
├── style.css         # Theme and motion
├── app.js            # Core: settings, clock, search, shortcuts, weather
├── extra.js          # Popups, bookmarks, daily background
├── fx.js             # Palettes, glass, waves, resets
├── v6.js … v11.js     # Layout, icons, settings UI
├── colors.js         # Bundled Material color library
├── icons.js          # Brand glyphs
├── boot.js           # Cached theme and fonts before first paint
├── bg.js             # Toolbar button
└── icons/            # Logo and extension icons
```

```mermaid
flowchart LR
  A[colors.js + icons.js] --> B[app.js] --> C[extra.js] --> D[fx.js] --> E[v6 to v11] --> F((New tab))
```

## 🤝 Contributing

1. Fork the repository.
2. Create a branch: `git checkout -b feature/my-idea`
3. Commit and push your changes.
4. Open a pull request.

## 🙏 Credits

| | |
|---|---|
| 👤 Author | [@minhtrong67](https://github.com/minhtrong67) |
| 🤖 AI support | Claude Sonnet 5.6 |
| 🎨 Color engine | [material-color-utilities](https://github.com/material-foundation/material-color-utilities) (Apache-2.0) |
| 🔣 Brand glyphs | [Simple Icons](https://simpleicons.org) (CC0) |

Brand names and logos belong to their owners.

## 📄 License

Released under the [MIT License](LICENSE).
