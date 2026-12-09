<div align="center">

<img src="icons/logo.svg" width="112" alt="Art Collector logo">

# Art Collector

**Scan any web page, pick the images you like, and save them all in one go.**

A Chrome extension built with [Material 3 Expressive](https://m3.material.io/) — no accounts, no tracking, no remote code.

![Manifest V3](https://img.shields.io/badge/Manifest-V3-592DFF)
![Chrome 120+](https://img.shields.io/badge/Chrome-120%2B-592DFF)
![License: MIT](https://img.shields.io/badge/License-MIT-592DFF)

</div>

## Screenshots

| Grid view | List view | Dark theme |
| :---: | :---: | :---: |
| <img src="screenshots/image01.png" width="260" alt="Grid view with selected images"> | <img src="screenshots/image02.png" width="260" alt="List view"> | <img src="screenshots/image03.png" width="260" alt="Dark theme"> |

| Settings | Settings (dark) |
| :---: | :---: |
| <img src="screenshots/image04.png" width="420" alt="Saving settings"> | <img src="screenshots/image05.png" width="420" alt="Image settings in dark theme"> |

> Screenshots are rendered from the real UI using sample images.

## Features

- **Scan and select** — finds `<img>`, CSS background and `<picture>` images; click to select, Shift+click for a range, `Ctrl/Cmd+A` for all, `Esc` to clear.
- **Grid or list view** with format and size badges, plus a name search and per-format filters.
- **Hide logos** — detects site logos, brand marks and favicons from file name, page position and shape. A chip reveals them on demand.
- **Bulk save with progress** and a Cancel button, or save a single image from its tile.
- **Convert to JPG** — optional per format (WebP, PNG, GIF) with adjustable quality.
- **Flexible save location** — ask every time, Downloads, or a custom subfolder, with file name patterns (`{original}`, `{date}`, `{time}`, `{datetime}`) and a live preview.
- **Right-click to save** — *Save with Art Collector* on any image.
- **Back to top** button in the popup and the settings page.
- **Languages** — English, Tiếng Việt, or follow the system.
- **Themes** — light, dark, or follow the system.
- **Private by design** — everything runs locally; fonts and icons are bundled.

## Design

The interface follows Material 3 Expressive:

- **Color** — tonal palette generated from seed `#6A4CFF` (Vibrant scheme), with light and dark roles.
- **Typography** — [Roboto Flex](https://fonts.google.com/specimen/Roboto+Flex), the default type scale of M3 Expressive, bundled locally (Latin + Vietnamese).
- **Shape** — a shared shape scale; buttons morph on press, selected tiles and list items morph rounder, lists use segmented containers.
- **Motion** — spring-based curves for spatial changes, softer curves for color and opacity; a morphing loading indicator, wavy progress bar, and staggered entrances. Reduced-motion preferences are respected.
- **Icons** — [Lucide](https://lucide.dev), bundled locally.

## Installation

1. Download or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the `art-collector` folder.
4. Pin the extension, open any page, and click the icon.

## Usage

1. Open a page with images and click the **Art Collector** icon.
2. Select images — or leave nothing selected to save everything shown.
3. Click **Save all** / **Save N**.

Tip: scroll the page first so lazy-loaded images appear, then press **Rescan**.

## Settings

| Section | What you can change |
| --- | --- |
| **Saving** | Save location, folder name, conflict handling, file name pattern, notifications |
| **Images** | JPG conversion per format, JPG quality, hide logos, minimum image size |
| **Appearance** | Theme (light / dark / system), language (English / Tiếng Việt / system) |
| **About** | Version, author, AI assistant |

Changes are saved automatically.

## Tech stack

- Chrome Extension **Manifest V3**, service worker
- Vanilla HTML, CSS and JavaScript — no build step, no dependencies at runtime
- Roboto Flex (OFL) and Lucide (ISC), bundled locally

## Permissions

| Permission | Why |
| --- | --- |
| `activeTab`, `scripting`, host access | Read image URLs from the current page |
| `downloads` | Save files |
| `storage` | Keep your settings |
| `contextMenus` | Right-click *Save with Art Collector* |
| `notifications` | Optional "saved" notification for right-click saves |

## Project structure

```
art-collector/
├── manifest.json
├── background.js        # service worker: context menu, right-click saves
├── popup.html/.css/.js  # scan, select and save
├── options.html/.css/.js# settings page
├── shared.js            # i18n, settings schema, save/convert logic
├── ui.js                # shapes, loader, snackbar, back-to-top helpers
├── icons.js             # bundled Lucide icons
├── tokens.css           # M3E color, shape and motion tokens
├── shared.css           # M3E components
├── fonts/               # Roboto Flex (variable, OFL)
├── icons/               # logo and extension icons
└── screenshots/
```

## Development

There is nothing to build. Edit the files, then press **Reload** on the extension card in `chrome://extensions`.

To regenerate colors, create a scheme from a new seed with `@material/material-color-utilities` and replace the `--md-*` roles in `tokens.css`.

## Credits

Author: **minhtrong67** · AI assistant: **Claude Sonnet 5.5** (Anthropic)

## License

[MIT](LICENSE) © 2026 minhtrong67. Roboto Flex is licensed under the [SIL Open Font License](fonts/OFL.txt).
