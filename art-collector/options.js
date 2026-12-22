// options.js — settings page. Every change is saved automatically,
// so there is no Save button to forget about.

let t = I18N.en;
let current = {};
const state = { mode: "ask", theme: "system", lang: "system", conflict: "uniquify",
                color: "violet", customColor: "#6A4CFF", fontSize: "medium", systemFont: false };
let autoSeed = null;
const PANES = ["saving", "images", "appearance", "about"];

const $ = (id) => document.getElementById(id);

async function init() {
  initTooltips();
  current = await getSettings();
  autoSeed = await getAutoSeed();
  state.mode = current.saveMode || "ask";
  state.theme = current.theme || "system";
  state.lang = current.language || "system";
  state.conflict = current.conflictAction || "uniquify";
  state.color = current.themeColor || "violet";
  state.customColor = current.customColor || "#6A4CFF";
  state.fontSize = current.fontSize || "medium";
  state.systemFont = !!current.systemFont;

  t = I18N[resolveLang(state.lang)];
  buildSwatches();
  applyLook(false);
  loadValues();
  applyLang();
  bindEvents();
  setupBackToTop($("btnTop"));
  openPane(location.hash.slice(1));
}

// Re-translates the static markup and everything that embeds translated text.
function applyLang() {
  document.documentElement.lang = resolveLang(state.lang);
  applyI18n(document, t);
  document.title = `${t.settings} – ${APP_NAME}`;
  $("aboutVersion").textContent = chrome.runtime.getManifest().version;
  $("aboutAuthor").textContent = APP_AUTHOR;
  $("aboutAi").textContent = APP_AI_ASSISTANT;
  updateBadges();
  updatePreview();
  validateSubfolder();
  paintSwatches();
}

// ── Appearance ───────────────────────────────────────────

function liveLook() {
  return appearanceFromSettings({
    theme: state.theme, language: state.lang, themeColor: state.color,
    customColor: state.customColor, fontSize: state.fontSize, systemFont: state.systemFont
  }, autoSeed);
}

function applyLook(animated) {
  const look = liveLook();
  (animated ? applyAppearanceAnimated : applyAppearance)(look);
  saveAppearance(look);
  paintSwatches();
}

const SWATCH_NAMES = { auto: "colorAuto", custom: "colorCustom" };
THEME_PRESETS.forEach(p => { SWATCH_NAMES[p.id] = "color" + p.id[0].toUpperCase() + p.id.slice(1); });

function buildSwatches() {
  const box = $("swatches");
  const mk = (id, extraClass) => {
    const b = document.createElement("button");
    b.className = "swatch " + (extraClass || "");
    b.dataset.color = id;
    b.setAttribute("role", "radio");
    b.innerHTML = '<span class="tick">' + icon("check", 24) + "</span>";
    return b;
  };
  THEME_PRESETS.forEach(p => box.appendChild(mk(p.id)));

  const auto = mk("auto", "auto");
  auto.insertAdjacentHTML("afterbegin", '<span class="glyph">' + icon("sparkles", 24) + "</span>");
  box.appendChild(auto);

  const custom = mk("custom");
  custom.insertAdjacentHTML("afterbegin", '<span class="glyph">' + icon("palette", 24) + "</span>");
  const picker = document.createElement("input");
  picker.type = "color";
  picker.tabIndex = -1;
  custom.appendChild(picker);
  box.appendChild(custom);

  box.addEventListener("click", (e) => {
    const b = e.target.closest(".swatch");
    if (!b || e.target === picker) return;
    state.color = b.dataset.color;
    applyLook(true);
    scheduleSave();
  });
  picker.addEventListener("input", () => {
    state.color = "custom";
    state.customColor = picker.value.toUpperCase();
    applyLook(false); // no cross-fade while dragging
    scheduleSave();
  });
}

function paintSwatches() {
  const dark = document.documentElement.dataset.theme === "dark";
  document.querySelectorAll(".swatch").forEach(b => {
    const id = b.dataset.color;
    if (id === "auto") {
      const pal = buildPalette(autoSeed || DEFAULT_SEED, dark, "tonal");
      b.style.setProperty("--a1", pal["--md-primary"]);
      b.style.setProperty("--a2", pal["--md-tertiary"]);
      b.style.setProperty("--a3", pal["--md-secondary"]);
    } else {
      // The swatch is the seed color itself, so it shows the hue you are choosing.
      const seed = id === "custom" ? state.customColor : THEME_PRESETS.find(p => p.id === id).hex;
      b.style.setProperty("--sw", seed);
      b.style.setProperty("--on-sw", readableOn(seed));
      b.style.setProperty("--ring", dark ? "#FFFFFF" : "#1B1B1F");
    }
    b.setAttribute("aria-checked", String(state.color === id));
    const label = t[SWATCH_NAMES[id]] || id;
    b.title = id === "auto" ? `${label} · ${t.colorAutoHint}` : label;
    b.setAttribute("aria-label", label);
    if (id === "custom") b.querySelector("input").value = state.customColor.toLowerCase();
  });
  $("swatchHint").textContent = state.color === "auto" ? t.colorAutoHint
    : (t[SWATCH_NAMES[state.color]] || "") + (state.color === "custom" ? " · " + state.customColor : "");
}

function loadValues() {
  const s = current;
  $("quality").value = s.quality;
  $("minImageSize").value = Number.isFinite(s.minImageSize) ? s.minImageSize : 32;
  $("saveSubfolder").value = s.saveSubfolder || "";
  $("filenameTemplate").value = s.filenameTemplate || "{original}";
  $("showNotification").checked = !!s.showNotification;
  $("convertWebp").checked = !!s.convertWebp;
  $("convertPng").checked = !!s.convertPng;
  $("convertGif").checked = !!s.convertGif;
  $("hideLogos").checked = !!s.hideLogos;
  $("fitImageRules").checked = !!s.fitImageRules;
  setSegment("themeSegment", state.theme);
  setSegment("langSegment", state.lang);
  setSegment("conflictSegment", state.conflict);
  setSegment("sizeSegment", state.fontSize);
  $("systemFont").checked = state.systemFont;
  applyModeUI();
}

// ── Navigation ───────────────────────────────────────────

function openPane(name) {
  if (!PANES.includes(name)) name = "saving";
  PANES.forEach(p => { $("pane-" + p).hidden = p !== name; });
  document.querySelectorAll(".nav-item").forEach(b => {
    const on = b.dataset.pane === name;
    b.setAttribute("aria-selected", String(on));
    b.tabIndex = on ? 0 : -1;
  });
  try { history.replaceState(null, "", "#" + name); } catch (_) {}
  window.scrollTo({ top: 0 });
}

// ── Controls ─────────────────────────────────────────────

function setSegment(id, value) {
  $(id).querySelectorAll("button").forEach(b =>
    b.setAttribute("aria-pressed", String(b.dataset.val === value)));
}

function applyModeUI() {
  document.querySelectorAll(".option").forEach(o =>
    o.setAttribute("aria-checked", String(o.dataset.mode === state.mode)));
  $("subfolderReveal").classList.toggle("open", state.mode === "subfolder");
  // The Save As dialog already asks about conflicts, so hide the setting then.
  $("conflictReveal").classList.toggle("open", state.mode !== "ask");
  updatePreview();
}

function paintSlider(el) {
  const k = (el.value - el.min) / (el.max - el.min);
  el.style.setProperty("--pct", (k * 100) + "%");
  el.style.setProperty("--k", String(k));
}

function updateBadges() {
  $("qualityBadge").textContent = $("quality").value;
  $("minSizeBadge").textContent = t.minSizePx($("minImageSize").value);
  paintSlider($("quality"));
  paintSlider($("minImageSize"));
}

function validateSubfolder() {
  const input = $("saveSubfolder");
  const err = $("subfolderError");
  const bad = !!input.value.trim() && INVALID_FOLDER_CHARS.test(input.value);
  input.classList.toggle("invalid", bad);
  err.textContent = bad ? t.errorInvalidFolder : "";
  err.classList.toggle("show", bad);
  $("subfolderField").classList.toggle("invalid", bad);
  $("subfolderHint").hidden = bad;
  return !bad;
}

function updatePreview() {
  const template = $("filenameTemplate").value || "{original}";
  const name = buildFilenameOnly("https://example.com/photo_sunset.png", { filenameTemplate: template }, "jpg");
  const folder = sanitizeFolderPath($("saveSubfolder").value);
  let preview;
  if (state.mode === "ask") preview = `Save As → ${name}`;
  else if (state.mode === "subfolder" && folder) preview = `Downloads/${folder}/${name}`;
  else preview = `Downloads/${name}`;
  $("previewValue").textContent = preview;
}

// ── Autosave ─────────────────────────────────────────────

let _saveTimer;
function scheduleSave() {
  clearTimeout(_saveTimer);
  _saveTimer = setTimeout(saveSettings, 300);
}

async function saveSettings() {
  // Never persist a folder name Windows would reject — keep the last good one,
  // but still save everything else.
  const folderOk = validateSubfolder();

  const next = {
    quality:          parseInt($("quality").value, 10),
    saveMode:         state.mode,
    saveSubfolder:    folderOk ? $("saveSubfolder").value.trim() : (current.saveSubfolder || ""),
    filenameTemplate: $("filenameTemplate").value.trim() || "{original}",
    conflictAction:   state.conflict,
    theme:            state.theme,
    themeColor:       state.color,
    customColor:      state.customColor,
    fontSize:         state.fontSize,
    systemFont:       state.systemFont,
    language:         state.lang,
    showNotification: $("showNotification").checked,
    convertWebp:      $("convertWebp").checked,
    convertPng:       $("convertPng").checked,
    convertGif:       $("convertGif").checked,
    hideLogos:        $("hideLogos").checked,
    fitImageRules:    $("fitImageRules").checked,
    minImageSize:     parseInt($("minImageSize").value, 10)
  };

  await chrome.storage.sync.set(next);
  current = { ...current, ...next };
  showSnackbar(t.saved);
}

// ── Events ───────────────────────────────────────────────

function bindEvents() {
  // Navigation
  document.querySelectorAll(".nav-item").forEach(b =>
    b.addEventListener("click", () => openPane(b.dataset.pane)));
  $("nav").addEventListener("keydown", (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = Array.from(document.querySelectorAll(".nav-item"));
    const i = items.findIndex(b => b.getAttribute("aria-selected") === "true");
    const next = items[(i + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length];
    openPane(next.dataset.pane);
    next.focus();
  });

  // Save location
  document.querySelectorAll(".option").forEach(o =>
    o.addEventListener("click", () => {
      state.mode = o.dataset.mode;
      applyModeUI();
      scheduleSave();
    }));

  $("saveSubfolder").addEventListener("input", () => { validateSubfolder(); updatePreview(); scheduleSave(); });
  $("filenameTemplate").addEventListener("input", () => { updatePreview(); scheduleSave(); });
  $("conflictSegment").querySelectorAll("button").forEach(b =>
    b.addEventListener("click", () => {
      state.conflict = b.dataset.val;
      setSegment("conflictSegment", state.conflict);
      scheduleSave();
    }));

  $("varChips").querySelectorAll(".chip").forEach(chip =>
    chip.addEventListener("click", () => {
      const input = $("filenameTemplate");
      const v = chip.dataset.var;
      const pos = input.selectionStart ?? input.value.length;
      input.value = input.value.slice(0, pos) + v + input.value.slice(input.selectionEnd ?? pos);
      input.selectionStart = input.selectionEnd = pos + v.length;
      input.focus();
      updatePreview();
      scheduleSave();
    }));

  // Switches
  ["showNotification", "convertWebp", "convertPng", "convertGif", "hideLogos", "fitImageRules"].forEach(id =>
    $(id).addEventListener("change", scheduleSave));

  // Sliders
  ["quality", "minImageSize"].forEach(id =>
    $(id).addEventListener("input", () => { updateBadges(); scheduleSave(); }));

  // Theme
  $("themeSegment").querySelectorAll("button").forEach(b =>
    b.addEventListener("click", () => {
      state.theme = b.dataset.val;
      setSegment("themeSegment", state.theme);
      applyLook(true);
      scheduleSave();
    }));

  // Text size + font
  $("sizeSegment").querySelectorAll("button").forEach(b =>
    b.addEventListener("click", () => {
      state.fontSize = b.dataset.val;
      setSegment("sizeSegment", state.fontSize);
      applyLook(false);
      scheduleSave();
    }));
  $("systemFont").addEventListener("change", () => {
    state.systemFont = $("systemFont").checked;
    applyLook(false);
    scheduleSave();
  });

  // Language — takes effect immediately
  $("langSegment").querySelectorAll("button").forEach(b =>
    b.addEventListener("click", () => {
      state.lang = b.dataset.val;
      setSegment("langSegment", state.lang);
      t = I18N[resolveLang(state.lang)];
      applyLang();
      saveAppearance(liveLook());
      scheduleSave();
    }));
}

init();
