<div align="center">

<img src="icons/icon128.png" alt="SmartShot" width="96" height="96" />

# SmartShot — Screenshot

**Capture the visible area, a full page or any selection and save it as a PNG.**
Free, open source and 100% on-device.

![Version](https://img.shields.io/badge/version-1.5.0-0060AB)
![Manifest](https://img.shields.io/badge/Manifest-V3-0060AB)
![Design](https://img.shields.io/badge/design-Material%203%20Expressive-0060AB)
![License](https://img.shields.io/badge/license-MIT-0060AB)
![Languages](https://img.shields.io/badge/lang-EN%20%7C%20VI-0060AB)

[English](README.md) · [Tiếng Việt](README.vi.md)

</div>

---

## Screenshots

| Capture · Light | Settings · Light | Capture · Dark · Tiếng Việt | Settings · Dark · Tiếng Việt |
|---|---|---|---|
| ![Popup](screenshots/popup-light.png) | ![Settings](screenshots/settings-light.png) | ![Popup dark](screenshots/popup-dark-vi.png) | ![Settings dark](screenshots/settings-dark-vi.png) |

## Features

**Capture**
- **Visible area** — exactly what is on screen.
- **Full page** — scrolls and stitches one seamless image. Sticky and fixed elements appear once, and pages with `scroll-behavior: smooth` are handled. Very tall pages are capped at the browser's canvas limit.
- **Selected area** — drag a rectangle with a live size label.
- Every capture is saved as a PNG to your default Downloads folder.

**Recent captures**
- The last 10 captures with thumbnails. Select one to show the file in its folder.
- **Clear** the list, with **Undo** if it was a misclick.

**Settings** (inside the popup, no extra tab)
- **Theme** — Light, Dark or System.
- **Language** — English, Tiếng Việt or System.
- **Keyboard shortcuts** — one click to Chrome's shortcut page.
- **About** — version, author and AI assistance.

**Design** — Material 3 Expressive: tonal color roles, shape morphing, spring motion and ripples. It uses the system font and respects reduced-motion settings.

**Privacy** — no analytics, no network requests and minimal permissions.

## Installation

**From the release package**
1. Download `download/SmartShot-Setup.zip` and extract it to a permanent folder.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the extracted folder.
4. Pin SmartShot to the toolbar.

**From source**
```bash
git clone https://github.com/minhtrong67/web-screenshot-ext.git
```
Load the cloned folder with **Load unpacked**. No build step is needed to run the extension.

> Requires Chrome, Edge or Brave **109+** (Offscreen Documents API).

## Keyboard shortcuts

| Action | Default |
|---|---|
| Visible area | `Alt+Shift+V` |
| Full page | `Alt+Shift+F` |
| Selected area | `Alt+Shift+S` |

Change them at `chrome://extensions/shortcuts`. The popup always shows the current keys.

## Permissions

| Permission | Why |
|---|---|
| `activeTab`, `scripting` | Capture and draw the selection overlay on the current tab only |
| `offscreen` | Stitch and encode images off the main thread |
| `downloads` | Save PNG files and reveal them in their folder |
| `storage` | Keep your settings and the recent-captures list |

## Tech stack

- **Manifest V3** — service worker, Offscreen Document for canvas work, content script injected on demand
- Plain **HTML, CSS and JavaScript** — no framework, no runtime dependencies
- **Material 3 Expressive** tokens written by hand in `css/m3e.css` (seed `#0F6CBD`, vibrant scheme)
- **[Material Symbols](https://fonts.google.com/icons)** icons, bundled inline

## Project structure

```
manifest.json   popup.html   offscreen.html
css/            m3e.css (tokens + components) · popup.css (layout)
js/             background · content · offscreen · main (popup) · i18n · storage
                theme · boot · icons · motion
icons/          extension icons (M3E)      screenshots/   README images
scripts/        build-symbols · build-icons · pack
```

## Development

```bash
npm install
npm run build:assets   # js/icons.js (Material Symbols) + extension icons
npm run pack           # dist/SmartShot-v<version>.zip + download/SmartShot-Setup.zip
```

## Known limitations

- Pages that scroll inside an inner container (not the whole page) are captured as a single visible frame.
- Browser pages (`chrome://…`) and the Web Store cannot be captured.
- Chrome allows about two captures per second, so long pages take a moment.

## Credits

- **Author:** minhtrong67
- **AI assistance:** Claude Sonnet 5.5
- **Icons:** [Material Symbols](https://fonts.google.com/icons) (Apache License 2.0)
- Released under the [MIT License](LICENSE).
