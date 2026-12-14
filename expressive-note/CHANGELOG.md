# Changelog

## [4.1.0]
- Renamed to **Expressive Note**.
- Custom tooltips (with keyboard shortcut hints) and a custom dropdown for sorting, in place of the native ones. Radio buttons in dialogs are styled too.
- The AI support row now shows the Claude logo.
- Better feedback: the copy button turns into a check, pin and theme icons pop when selected, search has a clear button (`Esc` also clears it).
- The editor is focused when the popup opens, so you can type right away.

## [4.0.1]
- Smaller default popup (660 × 520), with a compact sidebar and toolbar.
- Icons are Material Symbols Rounded everywhere, with filled variants for selected states (pin, theme).
- About: the author is now the GitHub username `minhtrong67` with a link to the profile. The license row was removed because all open-source info is on GitHub.

## [4.0.0]

### Changed
- UI rebuilt in **Material 3 Expressive**: spring motion, shape morphing, connected button groups, cookie shapes, Google Sans Flex.
- New blue logo in the M3 Expressive style, with a simplified version for small sizes.
- **Material You** switch (on by default): colours follow your system accent. Turn it off to pick one of 12 colours.
- **System font** switch. The default font is Google Sans Flex.
- Language: English / Tiếng Việt / System.
- Settings are now one compact panel inside the popup: Appearance, Colour, Language, About.
- About shows author `minhtrong67`, AI support `Claude Sonnet 5.5` and the MIT license.
- Notes list updates in place, so typing never flickers or loses focus.
- Shorter, clearer texts in both languages.

### Removed
- `landing.html`, its styles and script, and the `sandbox` / CSP entries in the manifest.
- The separate options page. Settings live in the popup.
- Unused files: `material-theme-indigo.json`, `options.css`, the Lucide icon bundle, the 18-palette table and the old shared settings UI.
- Unused permissions, texts, icons and CSS rules.

## [3.0.0]
- Material Design 3 rewrite, 18 accent colours, Vietnamese / English, autosave fixes, trash with undo, import / export.
