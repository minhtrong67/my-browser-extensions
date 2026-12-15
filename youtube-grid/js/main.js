// YouTube Grid — popup script (author: minhtrong67)
// state (settings) → render() → DOM. Handlers only call update(), which merges a partial change into storage.

(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const t = (key, ...a) => i18n.t(key, ...a);
  const IN_TAB = document.documentElement.classList.contains("in-tab");

  let settings = sanitize({});
  let dragging = false; // true while a slider is being dragged: render() must not snap it back
  let pendingWrites = 0; // saves in flight: their storage echoes are ignored
  let started = false;
  const reduceMotion = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  const TOGGLES = {
    optEnabled: "enabled", optUseCustom: "useCustomColumns", optPerPage: "perPageColumns", optShowPreview: "showPreview",
    optHideShorts: "hideShorts", optCompactCards: "compactCards", optHideComments: "hideComments", optHideEndCards: "hideEndCards", optFocusMode: "focusMode"
  };
  const PER_PAGE = [
    { slider: "sliderHome", value: "valueHome", key: "columnsHome" },
    { slider: "sliderSubs", value: "valueSubs", key: "columnsSubscriptions" },
    { slider: "sliderChannel", value: "valueChannel", key: "columnsChannel" }
  ];

  /* ───────────── helpers ───────────── */
  const setOpen = (node, open) => node.classList.toggle("is-collapsed", !open);
  const debounce = (fn, ms) => { let id; return (...a) => { clearTimeout(id); id = setTimeout(() => fn(...a), ms); }; };
  const sliderFill = (input) => input.style.setProperty("--pf", String((input.value - input.min) / (input.max - input.min)));

  function update(partial) {
    settings = { ...settings, ...partial };
    pendingWrites++;
    store.patch(partial).finally(() => { pendingWrites--; });
  }

  let snackTimer = null;
  function snackbar(message, ms = 2200) {
    $("snackbarText").textContent = message;
    $("snackbar").classList.add("visible");
    clearTimeout(snackTimer);
    snackTimer = setTimeout(() => $("snackbar").classList.remove("visible"), ms);
  }

  function download(name, content, mime) {
    const url = URL.createObjectURL(new Blob([content], { type: mime }));
    const a = Object.assign(document.createElement("a"), { href: url, download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  /** Ripple: one delegated listener for every .ripple element. */
  document.addEventListener("pointerdown", (e) => {
    const host = e.target.closest && e.target.closest(".ripple");
    if (!host || host.disabled) return;
    const r = host.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2;
    const s = document.createElement("span");
    s.className = "ripple-wave";
    s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    host.appendChild(s);
    s.addEventListener("animationend", () => s.remove());
  });

  /* ───────────── tooltips (custom, replaces the native title bubble) ───────────── */
  const tip = $("tooltip");
  let tipTimer = null, tipTarget = null, tipLastShown = 0;
  function showTip(target) {
    const text = target.dataset.tip;
    if (!text) return;
    tipTarget = target;
    tip.textContent = text;
    const r = target.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    const vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
    const left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), vw - w - 8);
    const below = r.bottom + 8 + h <= vh - 4;
    tip.style.left = left + "px";
    tip.style.top = (below ? r.bottom + 8 : r.top - h - 8) + "px";
    tip.style.transformOrigin = `${r.left + r.width / 2 - left}px ${below ? "0" : "100%"}`;
    tip.classList.add("show");
    tipLastShown = Date.now();
  }
  function hideTip() {
    clearTimeout(tipTimer); tipTarget = null;
    if (tip.classList.contains("show")) { tip.classList.remove("show"); tipLastShown = Date.now(); }
  }
  document.addEventListener("pointerover", (e) => {
    const target = e.target.closest && e.target.closest("[data-tip]");
    if (!target || target === tipTarget) return;
    hideTip();
    tipTimer = setTimeout(() => showTip(target), Date.now() - tipLastShown < 400 ? 40 : 450);
  });
  document.addEventListener("pointerout", (e) => { if (e.target.closest && e.target.closest("[data-tip]")) hideTip(); });
  document.addEventListener("focusin", (e) => { if (e.target.matches && e.target.matches("[data-tip]:focus-visible")) showTip(e.target); });
  document.addEventListener("focusout", hideTip);
  document.addEventListener("pointerdown", hideTip);
  document.addEventListener("keydown", hideTip, true);
  document.addEventListener("scroll", hideTip, true);

  /* ───────────── render (state → DOM, never fires change events) ───────────── */
  let lastCols = null;
  function renderColumns() {
    const el = $("columnsValue");
    if (el.textContent !== String(settings.columns)) {
      el.textContent = settings.columns;
      if (lastCols !== null && !reduceMotion.matches) el.animate([{ transform: "translateY(25%)", opacity: .2 }, { transform: "none", opacity: 1 }], { duration: 200, easing: "cubic-bezier(.1,.9,.2,1)" });
    }
    lastCols = settings.columns;
    $("columnsSlider").value = settings.columns;
    sliderFill($("columnsSlider"));
    $("ticks").querySelectorAll("span").forEach((s) => s.classList.toggle("on", Number(s.textContent) === settings.columns));
    for (const { slider, value, key } of PER_PAGE) {
      $(slider).value = settings[key];
      $(value).textContent = settings[key];
      sliderFill($(slider));
    }
    renderPreview(settings.perPageColumns ? settings.columnsHome : settings.columns);
  }

  /** Mini grid preview; reuses nodes instead of rebuilding them (no flicker). */
  function renderPreview(cols) {
    const el = $("preview");
    el.style.setProperty("--cols", cols);
    const want = cols * 2;
    while (el.children.length > want) el.lastElementChild.remove();
    for (let i = el.children.length; i < want; i++) {
      const c = document.createElement("span");
      c.className = "preview-cell";
      if (!started) c.style.animation = "none";
      el.appendChild(c);
    }
  }

  function render() {
    for (const [id, key] of Object.entries(TOGGLES)) $(id).checked = settings[key];

    $("controls").classList.toggle("is-off", !settings.enabled);
    $("controls").inert = !settings.enabled;
    $("masterSub").textContent = settings.enabled ? "" : t("pausedHint");

    $("columnsSub").textContent = !settings.useCustomColumns ? t("colsDefault") : settings.perPageColumns ? t("colsPerPage") : t("colsCount", settings.columns);
    setOpen($("columnsReveal"), settings.useCustomColumns);
    $("columnsReveal").inert = !settings.useCustomColumns;
    setOpen($("simpleReveal"), !settings.perPageColumns);
    setOpen($("perPageReveal"), settings.perPageColumns);
    setOpen($("previewReveal"), settings.showPreview);
    if (!dragging) renderColumns();
  }

  /* ───────────── settings panel ───────────── */
  function setSeg(seg, value) { seg.querySelectorAll(".seg").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.value === String(value)))); }
  function bindSeg(seg, onChange) {
    seg.addEventListener("click", (e) => {
      const b = e.target.closest(".seg");
      if (!b || b.getAttribute("aria-checked") === "true") return;
      setSeg(seg, b.dataset.value);
      onChange(b.dataset.value);
    });
  }

  function renderSwatches() {
    const host = $("swatches");
    SWATCHES.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "swatch ripple";
      b.setAttribute("role", "radio");
      b.dataset.hex = c.hex;
      b.style.setProperty("--c", c.hex);
      b.style.setProperty("--on", onColorFor(c.hex));
      b.innerHTML = '<svg class="icon"><use href="#i-check"/></svg>';
      b.addEventListener("click", () => {
        if (settings.color === c.hex) return;
        update({ color: c.hex });
        themeManager.apply(settings);
        syncSwatches();
      });
      host.appendChild(b);
    });
  }
  function syncSwatches() {
    $("swatches").querySelectorAll(".swatch").forEach((b) => {
      b.setAttribute("aria-checked", String(b.dataset.hex === settings.color));
      const name = SWATCHES.find((x) => x.hex === b.dataset.hex)[i18n.lang];
      b.dataset.tip = name;
      b.setAttribute("aria-label", name);
    });
  }
  /** Swatches fold away only while the system accent really drives the palette. */
  function syncColorUI() {
    const unavailable = settings.materialYou && !themeManager.accent;
    const sub = $("materialYouSub");
    sub.dataset.i18n = unavailable ? "materialYouNA" : "materialYouSub";
    sub.textContent = t(sub.dataset.i18n);
    setOpen($("swatchReveal"), !themeManager.dynamicActive);
  }

  function renderAppearance() {
    setSeg($("themeSeg"), settings.theme);
    setSeg($("langSeg"), settings.language);
    $("optMaterialYou").checked = settings.materialYou;
    $("optSystemFont").checked = settings.systemFont;
    syncSwatches();
    syncColorUI();
  }

  function applyLanguage(pref) {
    update({ language: pref });
    i18n.setLang(resolveLanguage(pref));
    syncSwatches();
    syncColorUI();
    render();
  }

  function openSettings(animate = true) {
    const p = $("settingsPanel");
    if (!animate) p.style.transition = "none";
    p.classList.add("open");
    p.inert = false;
    p.setAttribute("aria-hidden", "false");
    if (animate) $("backBtn").focus({ preventScroll: true });
    else requestAnimationFrame(() => { p.style.transition = ""; });
  }
  function closeSettings() {
    const p = $("settingsPanel");
    p.classList.remove("open");
    p.inert = true;
    p.setAttribute("aria-hidden", "true");
    $("settingsBtn").focus({ preventScroll: true });
  }

  /* confirm dialog */
  let dlgResolve = null;
  function confirmReset() {
    return new Promise((resolve) => { dlgResolve = resolve; $("dialogScrim").classList.add("show"); $("dlgOk").focus(); });
  }
  function closeDialog(ok) {
    if (!dlgResolve) return;
    $("dialogScrim").classList.remove("show");
    const r = dlgResolve; dlgResolve = null;
    r(ok);
  }

  /* ───────────── events ───────────── */
  function bind() {
    $("settingsBtn").addEventListener("click", () => openSettings());
    $("backBtn").addEventListener("click", closeSettings);

    for (const [id, key] of Object.entries(TOGGLES)) {
      $(id).addEventListener("change", (e) => {
        update({ [key]: e.target.checked });
        render();
        if (key === "enabled") snackbar(t(settings.enabled ? "toastEnabled" : "toastDisabled"), 1600);
      });
    }

    function wireSlider(id, key) {
      const save = debounce((n) => update({ [key]: n }), 90); // live: YouTube updates while you drag
      $(id).addEventListener("input", (e) => {
        dragging = true;
        settings[key] = Number(e.target.value); // keep local state in step so render() never snaps back
        renderColumns();
        $("columnsSub").textContent = settings.useCustomColumns && !settings.perPageColumns ? t("colsCount", settings.columns) : $("columnsSub").textContent;
        save(settings[key]);
      });
      $(id).addEventListener("change", (e) => { dragging = false; update({ [key]: Number(e.target.value) }); });
    }
    wireSlider("columnsSlider", "columns");
    PER_PAGE.forEach(({ slider, key }) => wireSlider(slider, key));

    bindSeg($("themeSeg"), (v) => { update({ theme: v }); themeManager.apply(settings); syncColorUI(); });
    bindSeg($("langSeg"), applyLanguage);
    $("optMaterialYou").addEventListener("change", () => { update({ materialYou: $("optMaterialYou").checked }); themeManager.apply(settings); syncColorUI(); });
    $("optSystemFont").addEventListener("change", () => { update({ systemFont: $("optSystemFont").checked }); themeManager.apply(settings); });

    $("shortcutsBtn").addEventListener("click", () => chrome.tabs.create({ url: "chrome://extensions/shortcuts" }));

    $("exportBtn").addEventListener("click", async () => {
      download(`youtube-grid-settings-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(await store.exportAll(), null, 2), "application/json");
      snackbar(t("toastExported"));
    });
    // Chrome closes a popup when a file picker opens, which would lose the import:
    // from the popup, open the same page in a tab, where the picker is safe.
    $("importBtn").addEventListener("click", () => {
      if (IN_TAB) return $("importFile").click();
      chrome.tabs.create({ url: chrome.runtime.getURL("popup.html?tab=1#settings") });
      window.close();
    });
    $("importFile").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        if (file.size > 256 * 1024) throw new Error("File too large");
        settings = await store.importAll(JSON.parse(await file.text()));
        i18n.setLang(resolveLanguage(settings.language));
        themeManager.apply(settings);
        renderAppearance();
        render();
        snackbar(t("toastImported"));
      } catch { snackbar(t("toastImportFailed"), 3200); }
      finally { e.target.value = ""; }
    });
    $("resetBtn").addEventListener("click", async () => {
      if (!(await confirmReset())) return;
      settings = await store.reset();
      i18n.setLang(resolveLanguage(settings.language));
      themeManager.apply(settings);
      renderAppearance();
      render();
      snackbar(t("toastReset"));
    });

    $("dlgOk").addEventListener("click", () => closeDialog(true));
    $("dlgCancel").addEventListener("click", () => closeDialog(false));
    $("dialogScrim").addEventListener("click", (e) => { if (e.target === $("dialogScrim")) closeDialog(false); });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (dlgResolve) return closeDialog(false);
      if ($("settingsPanel").classList.contains("open") && !IN_TAB) closeSettings();
    });

    // Stay in sync when settings change elsewhere (the keyboard shortcut).
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local" || !changes[SETTINGS_KEY] || pendingWrites > 0) return;
      settings = sanitize(changes[SETTINGS_KEY].newValue);
      render();
    });
  }

  /* ───────────── init ───────────── */
  (async function init() {
    for (const id of ["columnsSlider", "sliderHome", "sliderSubs", "sliderChannel"]) { $(id).min = COLUMN_MIN; $(id).max = COLUMN_MAX; }
    $("ticks").innerHTML = Array.from({ length: COLUMN_MAX - COLUMN_MIN + 1 }, (_, i) => `<span>${COLUMN_MIN + i}</span>`).join("");
    $("versionLabel").textContent = chrome.runtime.getManifest().version;

    settings = await store.load();
    i18n.setLang(resolveLanguage(settings.language));
    themeManager.apply(settings);
    themeManager.watch();
    renderSwatches();
    renderAppearance();
    bind();
    render();
    if (IN_TAB && location.hash === "#settings") openSettings(false);

    try { await Promise.race([document.fonts.load('500 14px "Google Sans Flex"'), new Promise((r) => setTimeout(r, 400))]); } catch (_) {}
    document.documentElement.classList.add("ready");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document.documentElement.classList.remove("no-anim");
      started = true;
    }));
  })();
})();
