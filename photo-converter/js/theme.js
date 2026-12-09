// Photo Converter — theme module (Material 3 Expressive)
// Builds the M3 colour roles with Material Color Utilities (js/mcu.js → window.M3) and writes them
// to :root. tokens.css registers every role as a <color> property, so changes morph in sync.

const SWATCHES = [
  { hex: "#1E6FEB", en: "Blue", vi: "Xanh dương" },
  { hex: "#4F46E5", en: "Indigo", vi: "Chàm" },
  { hex: "#7C4DFF", en: "Violet", vi: "Tím lam" },
  { hex: "#A83FD0", en: "Purple", vi: "Tím" },
  { hex: "#E0457B", en: "Pink", vi: "Hồng" },
  { hex: "#E5484D", en: "Red", vi: "Đỏ" },
  { hex: "#F57C00", en: "Orange", vi: "Cam" },
  { hex: "#F2A900", en: "Amber", vi: "Hổ phách" },
  { hex: "#8DAA17", en: "Lime", vi: "Xanh chanh" },
  { hex: "#2E9D4F", en: "Green", vi: "Xanh lá" },
  { hex: "#00897B", en: "Teal", vi: "Xanh ngọc" },
  { hex: "#00A3C4", en: "Cyan", vi: "Lục lam" }
];

/** The OS accent colour via the CSS `AccentColor` keyword (Chrome 111+). Returns "#RRGGBB" or null. */
function readSystemAccent() {
  try {
    if (!(window.CSS && CSS.supports("color", "AccentColor")) || !document.body) return null;
    const el = document.createElement("span");
    el.style.cssText = "color:AccentColor;position:absolute;visibility:hidden;pointer-events:none";
    document.body.appendChild(el);
    const c = getComputedStyle(el).color;
    el.remove();
    const m = c.match(/rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/);
    if (!m) return null;
    const hex = "#" + [m[1], m[2], m[3]].map((v) => Number(v).toString(16).padStart(2, "0")).join("").toUpperCase();
    return M3.chromaOf(hex) >= 8 ? hex : null; // grey accents have no hue to build a palette from
  } catch (_) { return null; }
}

/** Readable text colour (black/white) on top of an arbitrary swatch colour. */
function onColorFor(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.4 ? "#1b1b1f" : "#ffffff";
}

const themeManager = {
  mode: "system",
  accent: null, // system accent, when available
  dynamicActive: false, // true while the palette really comes from the system accent
  mql: window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null,
  _last: null,

  isDark() {
    return this.mode === "dark" || (this.mode === "system" && !!(this.mql && this.mql.matches));
  },

  /** Applies theme mode, seed colour and font from the settings object. */
  apply(s) {
    if (s) this._last = s;
    s = this._last;
    if (!s) return;
    this.mode = s.theme;
    this.accent = readSystemAccent();
    this.dynamicActive = !!(s.materialYou && this.accent);
    const seed = this.dynamicActive ? this.accent : s.color;

    const light = M3.buildM3(seed, false);
    const dark = M3.buildM3(seed, true);
    const isDark = this.isDark();
    const root = document.documentElement;
    root.setAttribute("data-theme", isDark ? "dark" : "light");
    root.style.colorScheme = isDark ? "dark" : "light";
    const vars = isDark ? dark : light;
    for (const k in vars) root.style.setProperty(k, vars[k]);
    if (s.systemFont) root.setAttribute("data-font", "system"); else root.removeAttribute("data-font");

    try { localStorage.setItem("pc_boot", JSON.stringify({ light, dark, mode: s.theme, sysFont: !!s.systemFont })); } catch (_) {}
  },

  /** Re-applies when the OS switches light/dark (mode "system") or its accent colour changes. */
  watch() {
    if (this.mql) this.mql.addEventListener("change", () => { if (this.mode === "system") this.apply(); });
    window.addEventListener("focus", () => { if (this._last && this._last.materialYou && readSystemAccent() !== this.accent) this.apply(); });
  }
};
