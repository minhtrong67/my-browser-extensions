// theme.js — appearance engine for popup and options (loaded in <head>, so the
// cached look is applied before first paint — no flash of the wrong theme).
//
//   • Material 3 color roles are generated from a seed color (vendor/mcu.js).
//   • "Auto" is Material You style: the seed comes from the page you are on.
//   • Also handles light/dark/system, text size and the system-font switch.
// Not loaded by the service worker.

// The full Material color family, in rainbow order, plus the brand violet (default).
// `tonal` keeps the muted look of low-chroma seeds (brown, blue grey).
const THEME_PRESETS = [
  { id: "red",        hex: "#F44336" },
  { id: "deepOrange", hex: "#FF5722" },
  { id: "orange",     hex: "#FF9800" },
  { id: "amber",      hex: "#FFC107" },
  { id: "yellow",     hex: "#FFEB3B" },
  { id: "lime",       hex: "#CDDC39" },
  { id: "lightGreen", hex: "#8BC34A" },
  { id: "green",      hex: "#4CAF50" },
  { id: "teal",       hex: "#009688" },
  { id: "cyan",       hex: "#00BCD4" },
  { id: "lightBlue",  hex: "#03A9F4" },
  { id: "blue",       hex: "#2196F3" },
  { id: "indigo",     hex: "#3F51B5" },
  { id: "violet",     hex: "#6A4CFF" },
  { id: "purple",     hex: "#9C27B0" },
  { id: "pink",       hex: "#E91E63" },
  { id: "brown",      hex: "#795548", tonal: true },
  { id: "blueGrey",   hex: "#607D8B", tonal: true }
];
const DEFAULT_PRESET = "violet";
const DEFAULT_SEED = "#6A4CFF";
const FONT_SCALE = { small: .9, medium: 1, large: 1.12 };
const APPEARANCE_KEY = "artcollector_appearance";

const ROLE_NAMES = [
  "primary", "onPrimary", "primaryContainer", "onPrimaryContainer",
  "secondary", "onSecondary", "secondaryContainer", "onSecondaryContainer",
  "tertiary", "onTertiary", "tertiaryContainer", "onTertiaryContainer",
  "error", "onError", "errorContainer", "onErrorContainer",
  "surface", "onSurface", "surfaceVariant", "onSurfaceVariant",
  "surfaceDim", "surfaceBright",
  "surfaceContainerLowest", "surfaceContainerLow", "surfaceContainer",
  "surfaceContainerHigh", "surfaceContainerHighest",
  "outline", "outlineVariant",
  "inverseSurface", "inverseOnSurface", "inversePrimary", "scrim", "shadow"
];
const _kebab = (s) => s.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
const _paletteCache = new Map();

// → { "--md-primary": "#592dff", … } for one seed / mode / variant.
function buildPalette(seed, dark, variant) {
  const key = seed + "|" + dark + "|" + variant;
  if (_paletteCache.has(key)) return _paletteCache.get(key);
  const M = globalThis.MCU;
  const Scheme = variant === "tonal" ? M.SchemeTonalSpot : M.SchemeVibrant;
  const scheme = new Scheme(M.Hct.fromInt(M.argbFromHex(seed)), dark, 0);
  const vars = {};
  for (const name of ROLE_NAMES) {
    vars["--md-" + _kebab(name)] = M.hexFromArgb(M.MaterialDynamicColors[name].getArgb(scheme));
  }
  _paletteCache.set(key, vars);
  return vars;
}

// Settings → what to paint. `autoSeed` is the last color picked up from a page.
function appearanceFromSettings(s, autoSeed) {
  let seed = DEFAULT_SEED, variant = "vibrant";
  if (s.themeColor === "auto") { seed = autoSeed || DEFAULT_SEED; variant = "tonal"; }
  else if (s.themeColor === "custom") seed = s.customColor || DEFAULT_SEED;
  else {
    const preset = THEME_PRESETS.find((p) => p.id === s.themeColor) || THEME_PRESETS.find((p) => p.id === DEFAULT_PRESET);
    seed = preset.hex;
    if (preset.tonal) variant = "tonal";
  }
  return {
    theme: s.theme || "system",
    language: s.language || "system",
    seed, variant,
    fontSize: s.fontSize || "medium",
    systemFont: !!s.systemFont
  };
}

let _darkMedia = null;
function applyAppearance(ap) {
  const root = document.documentElement;
  if (!_darkMedia) {
    _darkMedia = window.matchMedia("(prefers-color-scheme: dark)");
    _darkMedia.addEventListener("change", () => {
      if (root.dataset.themeMode === "system") applyAppearance(readAppearance());
    });
  }
  const dark = ap.theme === "dark" || (ap.theme === "system" && _darkMedia.matches);
  root.dataset.themeMode = ap.theme;
  root.dataset.theme = dark ? "dark" : "light";
  root.dataset.font = ap.systemFont ? "system" : "m3e";
  root.style.setProperty("--fs", String(FONT_SCALE[ap.fontSize] || 1));
  const vars = buildPalette(ap.seed || DEFAULT_SEED, dark, ap.variant || "vibrant");
  for (const k in vars) root.style.setProperty(k, vars[k]);
}

// Black or white, whichever reads better on `hex` (for swatch ticks).
function readableOn(hex) {
  const n = parseInt(hex.slice(1), 16);
  const lin = (c) => { c /= 255; return c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); };
  const L = .2126 * lin(n >> 16 & 255) + .7152 * lin(n >> 8 & 255) + .0722 * lin(n & 255);
  return L > .4 ? "#1B1B1F" : "#FFFFFF";
}

// Cross-fades the whole page when the palette changes (falls back to a plain swap).
function applyAppearanceAnimated(ap) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduce) { applyAppearance(ap); return; }
  const root = document.documentElement;
  root.classList.add("vt-theme");
  const vt = document.startViewTransition(() => applyAppearance(ap));
  vt.finished.finally(() => root.classList.remove("vt-theme"));
}

// Small synchronous cache so the next open paints in the right look at once.
function saveAppearance(ap) {
  try { localStorage.setItem(APPEARANCE_KEY, JSON.stringify(ap)); } catch (_) {}
}
function readAppearance() {
  try {
    const raw = localStorage.getItem(APPEARANCE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return { theme: "system", language: "system", seed: DEFAULT_SEED, variant: "vibrant", fontSize: "medium", systemFont: false };
}

// ── Auto color (Material You style) ──────────────────────
// Samples the visible tab (allowed because the popup was opened on it) and
// takes the most fitting accent. Everything stays on the device.

async function getAutoSeed() {
  try { return (await chrome.storage.local.get({ autoSeed: null })).autoSeed; } catch (_) { return null; }
}

async function sampleSeedFromTab() {
  try {
    const shot = await chrome.tabs.captureVisibleTab(undefined, { format: "jpeg", quality: 40 });
    const img = new Image();
    img.src = shot;
    await img.decode();
    const M = globalThis.MCU;
    const hex = M.hexFromArgb(await M.sourceColorFromImage(img));
    chrome.storage.local.set({ autoSeed: hex });
    return hex;
  } catch (_) { return null; } // restricted page, no permission, …
}

applyAppearance(readAppearance());
