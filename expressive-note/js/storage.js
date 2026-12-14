// Expressive Note — settings storage (author: minhtrong67)

const DEFAULT_COLOR = "#1E6FEB"; // blue
const DEFAULT_SETTINGS = {
  lang: "system", // system | en | vi
  theme: "system", // light | dark | system
  color: DEFAULT_COLOR, // seed colour, used when Material You is off or unavailable
  materialYou: true, // take the seed colour from the system accent
  systemFont: false // false = M3 Expressive font (Google Sans Flex)
};
const SETTING_KEYS = Object.keys(DEFAULT_SETTINGS);
const TRASH_DAYS = 30;

const store = {
  get: (keys) => chrome.storage.local.get(keys),
  set: (obj) => chrome.storage.local.set(obj)
};

/** Reads and validates preferences. Older versions stored lang "auto" and a palette name instead of a hex colour. */
async function loadSettings() {
  const r = await store.get(SETTING_KEYS);
  return {
    lang: ["system", "en", "vi"].includes(r.lang) ? r.lang : "system",
    theme: ["system", "light", "dark"].includes(r.theme) ? r.theme : "system",
    color: /^#[0-9a-f]{6}$/i.test(r.color) ? r.color.toUpperCase() : DEFAULT_COLOR,
    materialYou: typeof r.materialYou === "boolean" ? r.materialYou : true,
    systemFont: r.systemFont === true
  };
}

/** "system" → the browser language (Vietnamese or English). */
function resolveLanguage(pref) {
  if (pref === "vi" || pref === "en") return pref;
  const ui = (chrome.i18n && chrome.i18n.getUILanguage && chrome.i18n.getUILanguage()) || navigator.language || "en";
  return /^vi\b/i.test(ui) ? "vi" : "en";
}
