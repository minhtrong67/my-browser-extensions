<div align="center">

<img src="icons/logo.svg" width="96" alt="Settings Shortcuts logo">

# Settings Shortcuts

**Open any Chrome page with one keystroke.**

![Manifest V3](https://img.shields.io/badge/Manifest-V3-6227ff)
![Version](https://img.shields.io/badge/version-1.2.0-6227ff)
![Design](https://img.shields.io/badge/design-Material%203%20Expressive-6227ff)
![Languages](https://img.shields.io/badge/languages-EN%20%7C%20VI-6227ff)

</div>

Settings Shortcuts is a lightweight Chrome extension that jumps straight to the pages you use most, such as Settings, Extensions, History or Downloads. It ships with 18 built-in Chrome pages, supports your own custom URLs and lets you pin favorites to the top of the popup.

<div align="center">
<img src="docs/shortcuts.png" width="720" alt="Shortcuts page">
</div>

## Features

- **18 built-in pages** — Chrome settings, extensions, history, passwords, flags and more
- **Custom shortcuts** — bind any `chrome://`, `http://` or `https://` URL to your own key combo
- **Pinning** — keep favorites at the top of the popup and in a dedicated *Pinned* tab
- **Quick search** — filter pages by name or URL in the popup and on the manager page
- **Material 3 Expressive UI** — tonal color roles, shape morphing, spring motion and ripples
- **Light, dark and system themes**
- **English and Vietnamese**, or follow the system language
- **Open in a new or the current tab**
- **Accessible** — full keyboard support, visible focus, reduced-motion friendly

## Screenshots

<table>
  <tr>
    <td align="center"><img src="docs/popup.png" width="300" alt="Popup"><br><sub>Popup with pinned shortcuts</sub></td>
    <td align="center"><img src="docs/settings-dark.png" width="520" alt="Settings in dark theme"><br><sub>Settings, dark theme</sub></td>
  </tr>
</table>

## Installation

1. Download or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the `chrome-shortcuts` folder.
4. Pin the extension to the toolbar for quick access.

## Usage

### Popup

Click the toolbar icon to see all shortcuts. Type to search, use <kbd>↑</kbd> <kbd>↓</kbd> to move and <kbd>Enter</kbd> to open the selected page.

### Pin a shortcut

Select the pin button on any shortcut. Pinned items appear first in the popup and in the **Pinned** tab, in the order you pinned them. Deleting a custom shortcut also unpins it, and **Undo** restores both.

### Built-in shortcuts

Built-in pages use Chrome's own extension commands, so they work everywhere, including `chrome://` pages. Four have default keys; assign the rest from **Manage in Chrome** (`chrome://extensions/shortcuts`).

| Page | URL | Default keys |
| --- | --- | --- |
| Chrome Settings | `chrome://settings` | `Alt+Shift+S` |
| Download settings | `chrome://settings/downloads` | `Alt+Shift+D` |
| History | `chrome://history` | `Alt+Shift+H` |
| Extensions | `chrome://extensions` | `Alt+Shift+E` |
| Downloads list | `chrome://downloads` | – |
| Bookmarks | `chrome://bookmarks` | – |
| Extension shortcuts | `chrome://extensions/shortcuts` | – |
| Passwords | `chrome://password-manager/passwords` | – |
| Privacy and security | `chrome://settings/privacy` | – |
| Cookies and site data | `chrome://settings/cookies` | – |
| Appearance | `chrome://settings/appearance` | – |
| Search engine | `chrome://settings/search` | – |
| On startup | `chrome://settings/onStartup` | – |
| Languages | `chrome://settings/languages` | – |
| Accessibility | `chrome://settings/accessibility` | – |
| System | `chrome://settings/system` | – |
| Reset settings | `chrome://settings/reset` | – |
| Experiments (flags) | `chrome://flags` | – |

### Custom shortcuts

Open the **Custom** tab, choose **Add shortcut**, enter a name, a URL and press your keys. A combo must include <kbd>Ctrl</kbd>, <kbd>Alt</kbd> or <kbd>Shift</kbd> and cannot duplicate another custom shortcut.

> **Limitation:** Chrome does not let extensions read keys on `chrome://` pages or the New Tab page, so custom shortcuts work on regular web pages only.

## Project structure

```
chrome-shortcuts/
├── manifest.json     Extension manifest (MV3) and built-in commands
├── background.js     Service worker: opens pages for commands and messages
├── content.js        Listens for custom key combos on web pages
├── popup.html/js     Toolbar popup
├── options.html/js   Manager and settings page
├── common.js         Shared state, storage, pinning, theme and motion helpers
├── presets.js        Built-in page definitions
├── i18n.js           English and Vietnamese strings
├── icons.js          Bundled Material Symbols paths
├── style.css         Material 3 Expressive tokens and components
├── _locales/         Store name and description
└── icons/            Logo (SVG) and toolbar icons (PNG)
```

## Privacy and permissions

| Item | Why |
| --- | --- |
| `storage` | Saves your settings, custom shortcuts and pins with Chrome sync |
| Content script on all URLs | Detects your custom key combos; keystrokes are matched locally and never stored or sent |

The extension makes no network requests and collects no data.

## Design

The UI follows [Material 3 Expressive](https://m3.material.io/). Color roles are generated from the seed `#6C4FDB` for light and dark themes. Shape morphing, spring motion and View Transitions are disabled automatically when the system asks for reduced motion.

## Credits

- **Author:** minhtrong67
- **AI assistance:** Claude Sonnet 5.5
- **Icons:** [Material Symbols](https://fonts.google.com/icons) (Apache License 2.0)
