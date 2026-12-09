// Photo Converter — popup script (author: minhtrong67)

const MAX_SIDE = 16384;
const MAX_AREA = 268435456; // Chrome canvas area limit

let settings = sanitizeSettings({});
let historyCache = [];
let queue = []; // { id, blob, objectUrl, name, width, height, size, aspect }
let queueSeq = 0;
let singleId = null; // id of the image the single-image fields were last synced to
let hadImages = false;
let busy = false;
let started = false; // false until the first render is done (no enter animations on open)
const opt = { format: "png", quality: 90 };

const $ = (id) => document.getElementById(id);
const refs = {};
[
  "view-converter", "view-settings", "settingsBtn", "backBtn", "dropZone", "fileInput", "urlInput", "loadUrlBtn",
  "queueReveal", "queueList", "queueCount", "clearQueueBtn", "optionsReveal", "formatSeg", "qualityRow", "qualitySlider",
  "qualityValue", "resizeSwitchRow", "optResize", "hintReveal", "resizeRow", "widthInput", "heightInput", "lockBtn",
  "filenameRow", "filenameInput", "convertBtn", "convertLabel", "historyReveal", "historyList", "exportHistoryBtn",
  "clearHistoryBtn", "swatches", "swatchReveal", "optMaterialYou", "materialYouSub", "optSystemFont", "themeSeg", "langSeg",
  "defaultFormatSeg", "defaultQualitySlider", "defaultQualityValue", "optShowHistory", "historyLimitReveal", "historyLimitSeg",
  "menuOriginal", "menuPng", "menuJpeg", "menuWebp", "optAskFilename", "optShowNotification", "exportSettingsBtn",
  "importSettingsBtn", "importSettingsFile", "resetBtn", "resetLabel", "versionLabel", "toast", "settingsScroll", "converterScroll"
].forEach((id) => (refs[id] = $(id)));

/* ============ Small helpers ============ */

let toastTimer = null;
function showToast(key, ...args) {
  refs.toast.textContent = i18n.t(key, ...args);
  refs.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => refs.toast.classList.remove("show"), 2400);
}

function persist() { return store.saveSettings(settings); }

function requestMenuRebuild() {
  try { chrome.runtime.sendMessage({ type: "rebuild-context-menus" }, () => void chrome.runtime.lastError); } catch (_) {}
}

function formatBytes(b) {
  if (b < 1024) return `${b} B`;
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1048576).toFixed(2)} MB`;
}

const EXT = { png: "png", jpeg: "jpg", webp: "webp" };
const MIME = { png: "image/png", jpeg: "image/jpeg", webp: "image/webp" };
const FORMAT_LABEL = { original: "menuOriginal", png: "menuPng", jpeg: "menuJpeg", webp: "menuWebp" };
const baseName = (n) => String(n || "image").replace(/\.[a-z0-9]{1,5}$/i, "");
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));

function safeFilename(name) {
  return String(name).replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "_").replace(/\s+/g, " ").trim().slice(0, 120) || "image";
}

function downloadBlobAs(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

/** Ripple — one delegated listener for every .ripple element. */
document.addEventListener("pointerdown", (e) => {
  const t = e.target.closest && e.target.closest(".ripple");
  if (!t || t.disabled) return;
  const r = t.getBoundingClientRect();
  const size = Math.max(r.width, r.height) * 2;
  const s = document.createElement("span");
  s.className = "ripple-wave";
  s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
  t.appendChild(s);
  s.addEventListener("animationend", () => s.remove());
});

/** Destructive actions use "tap again to confirm" (native confirm() is unreliable in popups). */
function armDestructive(btn, labelEl, normalKey, onConfirm) {
  let armed = false, timer = null;
  const disarm = () => { armed = false; clearTimeout(timer); btn.classList.remove("is-armed"); labelEl.textContent = i18n.t(normalKey); };
  return () => {
    if (!armed) {
      armed = true;
      btn.classList.add("is-armed");
      labelEl.textContent = i18n.t("confirmAgain");
      timer = setTimeout(disarm, 3000);
    } else { disarm(); onConfirm(); }
  };
}

/** Shows/hides an animated .reveal wrapper. */
function setOpen(el, open) { el.classList.toggle("is-collapsed", !open); }

/** Segmented (connected button group) helpers. */
function setSeg(seg, value) {
  seg.querySelectorAll(".seg").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.value === String(value))));
}
function bindSeg(seg, onChange) {
  seg.addEventListener("click", (e) => {
    const b = e.target.closest(".seg");
    if (!b || b.getAttribute("aria-checked") === "true") return;
    setSeg(seg, b.dataset.value);
    onChange(b.dataset.value);
  });
}

function setSliderFill(slider) {
  slider.style.setProperty("--pf", String((slider.value - slider.min) / (slider.max - slider.min)));
}

/* ============ Views ============ */

function showView(name) {
  const settingsOn = name === "settings";
  refs["view-settings"].classList.toggle("is-active", settingsOn);
  refs["view-converter"].classList.toggle("is-active", !settingsOn);
  refs["view-settings"].inert = !settingsOn;
  refs["view-converter"].inert = settingsOn;
  if (settingsOn) refs.settingsScroll.scrollTop = 0;
  (settingsOn ? refs.backBtn : refs.settingsBtn).focus({ preventScroll: true });
}

/* ============ Decoding & queue ============ */

/** Decodes a blob to something drawable. Falls back to <img> for formats createImageBitmap rejects (SVG). */
async function decodeBlob(blob) {
  try {
    const bmp = await createImageBitmap(blob);
    return { src: bmp, width: bmp.width, height: bmp.height, close: () => bmp.close() };
  } catch (_) {
    const url = URL.createObjectURL(blob);
    try {
      const img = await new Promise((res, rej) => {
        const i = new Image();
        i.onload = () => res(i);
        i.onerror = () => rej(new Error("decode failed"));
        i.src = url;
      });
      const w = img.naturalWidth || 512, h = img.naturalHeight || 512; // SVG without intrinsic size
      return { src: img, width: w, height: h, close: () => URL.revokeObjectURL(url) };
    } catch (e) { URL.revokeObjectURL(url); throw e; }
  }
}

async function addImageBlob(blob, name) {
  if (blob.type && !blob.type.startsWith("image/")) return false; // empty type: still try to decode
  try {
    const d = await decodeBlob(blob);
    const { width, height } = d;
    d.close();
    queue.push({
      id: ++queueSeq, blob, objectUrl: URL.createObjectURL(blob), name: name || "image",
      width, height, size: blob.size, aspect: width / height
    });
    return true;
  } catch (_) { return false; }
}

async function loadImagesFromFiles(files) {
  const list = Array.from(files || []);
  if (!list.length) return;
  let ok = 0;
  for (const f of list) if (await addImageBlob(f, f.name)) ok++;
  renderQueue();
  const skipped = list.length - ok;
  if (ok === 0) showToast("toastInvalidFile");
  else if (skipped > 0) showToast("toastSkipped", skipped);
  else showToast(ok > 1 ? "toastImagesLoaded" : "toastLoaded", ok);
}

async function loadImageFromUrl(raw) {
  const url = (raw || "").trim();
  if (!url) return;
  let parsed;
  try { parsed = new URL(url); } catch (_) { return showToast("toastInvalidUrl"); }
  if (!(parsed.protocol === "http:" || parsed.protocol === "https:" || (parsed.protocol === "data:" && /^image\//i.test(parsed.pathname)))) return showToast("toastInvalidUrl");
  refs.loadUrlBtn.disabled = true;
  try {
    const resp = await fetch(url, { credentials: "omit" });
    if (!resp.ok) throw new Error("fetch failed");
    const blob = await resp.blob();
    let name = "image";
    try { if (parsed.protocol !== "data:") name = decodeURIComponent(parsed.pathname.split("/").filter(Boolean).pop() || "image"); } catch (_) {}
    if (await addImageBlob(blob, name)) {
      refs.urlInput.value = "";
      renderQueue();
      showToast("toastLoaded");
    } else showToast("toastInvalidFile");
  } catch (_) {
    showToast("toastLoadFailed");
  } finally { refs.loadUrlBtn.disabled = false; }
}

function resetQueue() {
  queue.forEach((i) => URL.revokeObjectURL(i.objectUrl));
  queue = [];
  singleId = null;
  refs.urlInput.value = "";
  renderQueue();
}

function removeFromQueue(id, li) {
  const img = queue.find((i) => i.id === id);
  if (!img || img.removing) return;
  img.removing = true;
  li.classList.add("leaving");
  setTimeout(() => {
    URL.revokeObjectURL(img.objectUrl);
    queue = queue.filter((i) => i.id !== id);
    renderQueue();
  }, 260);
}

function makeQueueItem(img) {
  const li = document.createElement("li");
  li.className = "li" + (started ? " is-new" : "");
  li.dataset.id = img.id;
  li.innerHTML = `
    <div class="li-in"><div class="li-body">
      <img class="thumb checker" alt="">
      <div class="info"><span class="name"></span><span class="meta"></span></div>
      <button class="icon-btn ripple" type="button"><svg class="icon icon-sm"><use href="#i-close"/></svg></button>
    </div></div>`;
  li.querySelector("img").src = img.objectUrl;
  li.querySelector(".name").textContent = img.name;
  li.querySelector(".meta").textContent = `${img.width}\u00D7${img.height} \u00B7 ${formatBytes(img.size)}`;
  const btn = li.querySelector("button");
  btn.dataset.i18nTitle = "removeImage";
  btn.title = i18n.t("removeImage");
  btn.setAttribute("aria-label", i18n.t("removeImage"));
  btn.addEventListener("click", () => removeFromQueue(img.id, li));
  li.addEventListener("animationend", () => li.classList.remove("is-new"), { once: true });
  return li;
}

function renderQueue() {
  const n = queue.length;
  setOpen(refs.queueReveal, n > 0);
  setOpen(refs.optionsReveal, n > 0);
  if (n > 0) refs.queueCount.textContent = i18n.t("queueCount", n);

  // keyed diff: keep existing nodes (no flicker / re-animation), add new, drop stale
  const existing = new Map([...refs.queueList.children].map((li) => [Number(li.dataset.id), li]));
  queue.forEach((img) => {
    if (existing.has(img.id)) existing.delete(img.id);
    else refs.queueList.appendChild(makeQueueItem(img));
  });
  existing.forEach((li) => li.remove());
  if (n === 0) refs.queueList.textContent = ""; // nothing visible anymore → clean up after the collapse starts

  if (n > 0 && !hadImages) { // first image → start from the user's defaults
    opt.format = settings.defaultFormat;
    opt.quality = settings.defaultQuality;
  }
  hadImages = n > 0;

  const single = n === 1;
  setOpen(refs.resizeSwitchRow, single);
  setOpen(refs.hintReveal, n > 1);
  setOpen(refs.filenameRow, single);
  if (!single) { refs.optResize.checked = false; singleId = null; }
  setOpen(refs.resizeRow, single && refs.optResize.checked);

  if (single && singleId !== queue[0].id) { // sync fields only when the single image actually changed
    singleId = queue[0].id;
    refs.widthInput.value = queue[0].width;
    refs.heightInput.value = queue[0].height;
    refs.filenameInput.value = baseName(queue[0].name);
    refs.optResize.checked = false;
    setOpen(refs.resizeRow, false);
  }
  syncOptionsUI();
}

function syncOptionsUI() {
  setSeg(refs.formatSeg, opt.format);
  refs.qualitySlider.value = opt.quality;
  refs.qualityValue.textContent = `${opt.quality}%`;
  setSliderFill(refs.qualitySlider);
  setOpen(refs.qualityRow, opt.format !== "png");
  updateConvertLabel();
}

function updateConvertLabel() {
  if (busy) return;
  const n = queue.length;
  if (n > 0) refs.convertLabel.textContent = n > 1 ? i18n.t("convertAll", n) : i18n.t("convertOne");
  refs.convertBtn.disabled = n === 0;
}

/* ============ Conversion ============ */

const workCanvas = document.createElement("canvas");
const thumbCanvas = document.createElement("canvas");

async function encodeImage(decoded, format, quality, w, h) {
  workCanvas.width = w;
  workCanvas.height = h;
  const ctx = workCanvas.getContext("2d");
  if (format === "jpeg") { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h); } // JPEG has no alpha → avoid black background
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(decoded.src, 0, 0, w, h);
  const mime = MIME[format] || "image/png";
  const blob = await new Promise((res, rej) =>
    workCanvas.toBlob((b) => (b ? res(b) : rej(new Error("encode failed"))), mime, mime === "image/png" ? undefined : quality)
  );
  const scale = Math.min(1, 96 / Math.max(w, h));
  thumbCanvas.width = Math.max(1, Math.round(w * scale));
  thumbCanvas.height = Math.max(1, Math.round(h * scale));
  thumbCanvas.getContext("2d").drawImage(workCanvas, 0, 0, thumbCanvas.width, thumbCanvas.height);
  return { blob, thumbnail: thumbCanvas.toDataURL("image/webp", 0.7) };
}

function uniqueFilename(base, ext, used) {
  let name = `${base}.${ext}`, n = 2;
  while (used.has(name.toLowerCase())) name = `${base} (${n++}).${ext}`;
  used.add(name.toLowerCase());
  return name;
}

function setBusy(on, label) {
  busy = on;
  refs.convertBtn.classList.toggle("is-busy", on);
  refs.convertBtn.disabled = on;
  if (label) refs.convertLabel.textContent = label;
}

async function convertAndDownload() {
  if (busy) return;
  if (!queue.length) return showToast("toastNoImage");
  const format = opt.format;
  const quality = opt.quality / 100;
  const ext = EXT[format] || "png";
  const items = queue.slice();
  setBusy(true, i18n.t("converting", 1, items.length));
  await nextFrame();

  try {
    if (items.length === 1) {
      const src = items[0];
      let w = src.width, h = src.height;
      if (refs.optResize.checked) {
        w = Math.round(Number(refs.widthInput.value)) || src.width;
        h = Math.round(Number(refs.heightInput.value)) || src.height;
      }
      if (w < 1 || h < 1 || w > MAX_SIDE || h > MAX_SIDE) return showToast("toastBadSize");
      if (w * h > MAX_AREA) return showToast("toastTooLarge");
      const d = await decodeBlob(src.blob);
      let out;
      try { out = await encodeImage(d, format, quality, w, h); } finally { d.close(); }
      const filename = `${safeFilename(baseName(refs.filenameInput.value.trim() || src.name))}.${ext}`;
      downloadBlobAs(out.blob, filename);
      historyCache = await store.addToHistory({ source: "popup", originalName: src.name, filename, format, thumbnail: out.thumbnail }, settings.historyLimit);
      renderHistory();
      showToast("toastConverted");
    } else {
      const used = new Set(), entries = [], records = [];
      for (let i = 0; i < items.length; i++) {
        refs.convertLabel.textContent = i18n.t("converting", i + 1, items.length);
        await nextFrame(); // keep the UI responsive between heavy encodes
        const src = items[i];
        if (src.width * src.height > MAX_AREA) continue;
        const d = await decodeBlob(src.blob);
        let out;
        try { out = await encodeImage(d, format, quality, src.width, src.height); } finally { d.close(); }
        const filename = uniqueFilename(safeFilename(baseName(src.name)), ext, used);
        entries.push({ name: filename, bytes: new Uint8Array(await out.blob.arrayBuffer()) });
        records.push({ source: "popup", originalName: src.name, filename, format, thumbnail: out.thumbnail });
      }
      if (!entries.length) return showToast("toastConvertFailed");
      downloadBlobAs(createZip(entries), `photo-converter-${new Date().toISOString().slice(0, 10)}.zip`);
      historyCache = await store.addToHistory(records, settings.historyLimit);
      renderHistory();
      showToast("toastConvertedZip", entries.length);
    }
  } catch (_) {
    showToast("toastConvertFailed");
  } finally {
    setBusy(false);
    updateConvertLabel();
  }
}

/* ============ History (keyed, so open popups never flicker) ============ */

const historyKey = (h) => `${h.ts}|${h.filename}`;

function makeHistoryItem(item) {
  const li = document.createElement("li");
  li.className = "li" + (started ? " is-new" : "");
  li.dataset.key = historyKey(item);
  const canRedo = item.source === "context-menu" && item.originalUrl;
  if (canRedo) li.classList.add("is-clickable");

  const inner = document.createElement("div");
  inner.className = "li-in";
  const body = document.createElement("div");
  body.className = "li-body" + (canRedo ? " ripple" : "");
  const thumb = document.createElement("img");
  thumb.className = "thumb checker";
  thumb.alt = "";
  if (item.thumbnail) thumb.src = item.thumbnail;
  const info = document.createElement("div");
  info.className = "info";
  const name = document.createElement("span");
  name.className = "name";
  name.textContent = item.filename || item.originalName || "image";
  const meta = document.createElement("span");
  meta.className = "meta";
  meta.dataset.source = item.source === "context-menu" ? "sourceContextMenu" : "sourcePopup";
  meta.dataset.format = FORMAT_LABEL[item.format] || "menuPng";
  info.append(name, meta);
  body.append(thumb, info);
  if (canRedo) {
    const b = document.createElement("span");
    b.className = "icon-btn";
    b.dataset.i18nTitle = "redoAction";
    b.innerHTML = '<svg class="icon icon-sm"><use href="#i-convert"/></svg>';
    body.appendChild(b);
    body.addEventListener("click", () => redoHistoryItem(item));
  }
  inner.appendChild(body);
  li.appendChild(inner);
  li.addEventListener("animationend", () => li.classList.remove("is-new"), { once: true });
  return li;
}

function labelHistoryMeta(root) {
  root.querySelectorAll(".meta[data-source]").forEach((m) => {
    m.textContent = `${i18n.t(m.dataset.source)} \u00B7 ${i18n.t(m.dataset.format)}`;
  });
}

function renderHistory() {
  const list = refs.historyList;
  list.querySelectorAll(".history-empty").forEach((n) => n.remove());
  const existing = new Map([...list.querySelectorAll(":scope > .li")].map((li) => [li.dataset.key, li]));
  const wanted = historyCache.map(historyKey);
  existing.forEach((li, key) => { if (!wanted.includes(key)) li.remove(); });

  let prev = null;
  historyCache.forEach((item) => {
    const key = historyKey(item);
    let li = existing.get(key);
    if (!li || !li.isConnected) li = makeHistoryItem(item);
    const expected = prev ? prev.nextSibling : list.firstChild;
    if (li !== expected) list.insertBefore(li, expected);
    prev = li;
  });
  if (!historyCache.length) {
    const li = document.createElement("li");
    li.className = "history-empty";
    li.textContent = i18n.t("historyEmpty");
    li.dataset.i18n = "historyEmpty";
    list.appendChild(li);
  }
  i18n.apply(list);
  labelHistoryMeta(list);
}

function redoHistoryItem(item) {
  if (item.source !== "context-menu" || !item.originalUrl) return showToast("toastRedoUnavailable");
  showToast("toastRedoing");
  try {
    chrome.runtime.sendMessage({ type: "redo-save", payload: { url: item.originalUrl, format: item.format } }, () => void chrome.runtime.lastError);
  } catch (_) {}
}

/* ============ Settings UI ============ */

function renderSwatches() {
  refs.swatches.textContent = "";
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
      settings.color = c.hex;
      themeManager.apply(settings);
      syncSwatches();
      persist();
    });
    refs.swatches.appendChild(b);
  });
  syncSwatches();
}

function syncSwatches() {
  refs.swatches.querySelectorAll(".swatch").forEach((b) => {
    const on = b.dataset.hex === settings.color;
    b.setAttribute("aria-checked", String(on));
    const c = SWATCHES.find((x) => x.hex === b.dataset.hex);
    b.title = c[i18n.lang];
    b.setAttribute("aria-label", c[i18n.lang]);
  });
}

/** Material You row: swatches fold away only while the system accent really drives the palette. */
function syncColorUI() {
  const unavailable = settings.materialYou && !themeManager.accent;
  refs.materialYouSub.textContent = i18n.t(unavailable ? "materialYouNA" : "materialYouSub");
  refs.materialYouSub.dataset.i18n = unavailable ? "materialYouNA" : "materialYouSub";
  setOpen(refs.swatchReveal, !themeManager.dynamicActive);
}

function setChip(el, on) { el.setAttribute("aria-pressed", String(!!on)); }

function applySettingsToUI() {
  setSeg(refs.themeSeg, settings.theme);
  setSeg(refs.langSeg, settings.language);
  setSeg(refs.defaultFormatSeg, settings.defaultFormat);
  setSeg(refs.historyLimitSeg, settings.historyLimit);
  refs.defaultQualitySlider.value = settings.defaultQuality;
  refs.defaultQualityValue.textContent = `${settings.defaultQuality}%`;
  setSliderFill(refs.defaultQualitySlider);
  refs.optMaterialYou.checked = settings.materialYou;
  refs.optSystemFont.checked = settings.systemFont;
  refs.optShowHistory.checked = settings.showHistory;
  refs.optAskFilename.checked = settings.askFilename;
  refs.optShowNotification.checked = settings.showNotification;
  ["menuOriginal", "menuPng", "menuJpeg", "menuWebp"].forEach((k) => setChip(refs[k], settings[k]));
  setOpen(refs.historyReveal, settings.showHistory);
  setOpen(refs.historyLimitReveal, settings.showHistory);
  syncSwatches();
  syncColorUI();
}

function applyLanguage(pref) {
  settings.language = pref;
  i18n.setLang(resolveLanguage(pref));
  updateConvertLabel();
  if (queue.length) refs.queueCount.textContent = i18n.t("queueCount", queue.length);
  labelHistoryMeta(refs.historyList);
  refs.resetLabel.textContent = i18n.t("resetDefault");
  syncSwatches();
  syncColorUI();
}

/* ============ Event wiring ============ */

refs.settingsBtn.addEventListener("click", () => showView("settings"));
refs.backBtn.addEventListener("click", () => showView("converter"));

// Drop zone (multi-file). A counter avoids flicker when the pointer crosses child nodes.
const dz = refs.dropZone;
let dragDepth = 0;
dz.addEventListener("click", () => refs.fileInput.click());
dz.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); refs.fileInput.click(); } });
dz.addEventListener("dragenter", () => { dragDepth++; dz.classList.add("drag-over"); });
dz.addEventListener("dragleave", () => { dragDepth = Math.max(0, dragDepth - 1); if (!dragDepth) dz.classList.remove("drag-over"); });
dz.addEventListener("drop", (e) => {
  e.preventDefault();
  dragDepth = 0;
  dz.classList.remove("drag-over");
  if (e.dataTransfer.files.length) loadImagesFromFiles(e.dataTransfer.files);
});
// Dropping outside the zone must never navigate the popup to the file.
["dragover", "drop"].forEach((t) => document.addEventListener(t, (e) => e.preventDefault()));
refs.fileInput.addEventListener("change", (e) => {
  if (e.target.files.length) loadImagesFromFiles(e.target.files);
  refs.fileInput.value = "";
});

document.addEventListener("paste", (e) => {
  if (refs["view-settings"].classList.contains("is-active")) return;
  const files = [...(e.clipboardData ? e.clipboardData.items : [])].filter((i) => i.type.startsWith("image/")).map((i) => i.getAsFile()).filter(Boolean);
  if (!files.length) return;
  e.preventDefault();
  (async () => {
    let ok = 0;
    for (let i = 0; i < files.length; i++) if (await addImageBlob(files[i], `pasted-${Date.now()}-${i + 1}.png`)) ok++;
    renderQueue();
    if (ok) showToast("toastPasted");
  })();
});

refs.loadUrlBtn.addEventListener("click", () => loadImageFromUrl(refs.urlInput.value));
refs.urlInput.addEventListener("keydown", (e) => { if (e.key === "Enter") loadImageFromUrl(refs.urlInput.value); });
refs.clearQueueBtn.addEventListener("click", resetQueue);

bindSeg(refs.formatSeg, (v) => { opt.format = v; syncOptionsUI(); });
refs.qualitySlider.addEventListener("input", () => {
  opt.quality = Number(refs.qualitySlider.value);
  refs.qualityValue.textContent = `${opt.quality}%`;
  setSliderFill(refs.qualitySlider);
});
refs.optResize.addEventListener("change", () => setOpen(refs.resizeRow, refs.optResize.checked));
refs.lockBtn.addEventListener("click", () => {
  const on = refs.lockBtn.getAttribute("aria-pressed") !== "true";
  refs.lockBtn.setAttribute("aria-pressed", String(on));
  if (on && queue.length === 1) refs.heightInput.value = Math.round(Number(refs.widthInput.value) / queue[0].aspect) || queue[0].height;
});
function syncDims(from) {
  if (queue.length !== 1 || refs.lockBtn.getAttribute("aria-pressed") !== "true") return;
  const v = Number(from.value);
  if (!(v > 0)) return;
  if (from === refs.widthInput) refs.heightInput.value = Math.max(1, Math.round(v / queue[0].aspect));
  else refs.widthInput.value = Math.max(1, Math.round(v * queue[0].aspect));
}
refs.widthInput.addEventListener("input", () => syncDims(refs.widthInput));
refs.heightInput.addEventListener("input", () => syncDims(refs.heightInput));
refs.convertBtn.addEventListener("click", convertAndDownload);

refs.exportHistoryBtn.addEventListener("click", async () => {
  const history = await store.loadHistory();
  if (!history.length) return showToast("toastHistoryEmpty");
  const lines = history.map((h) => {
    const src = i18n.t(h.source === "context-menu" ? "sourceContextMenu" : "sourcePopup");
    return `[${new Date(h.ts).toLocaleString()}] ${h.filename || h.originalName || "image"} — ${i18n.t(FORMAT_LABEL[h.format] || "menuPng")} (${src})`;
  });
  downloadBlobAs(new Blob(["\uFEFF" + lines.join("\n") + "\n"], { type: "text/plain;charset=utf-8" }), `photo-converter-history-${new Date().toISOString().slice(0, 10)}.txt`);
  showToast("toastHistoryExported");
});
refs.clearHistoryBtn.addEventListener("click", armDestructive(refs.clearHistoryBtn, refs.clearHistoryBtn, "clear", async () => {
  await store.clearHistory();
  historyCache = [];
  renderHistory();
  showToast("toastCleared");
}));

// --- settings controls
bindSeg(refs.themeSeg, (v) => { settings.theme = v; themeManager.apply(settings); persist(); });
bindSeg(refs.langSeg, (v) => { applyLanguage(v); persist(); requestMenuRebuild(); });
refs.optMaterialYou.addEventListener("change", () => {
  settings.materialYou = refs.optMaterialYou.checked;
  themeManager.apply(settings);
  syncColorUI();
  persist();
});
refs.optSystemFont.addEventListener("change", () => {
  settings.systemFont = refs.optSystemFont.checked;
  themeManager.apply(settings);
  persist();
});
bindSeg(refs.defaultFormatSeg, (v) => { settings.defaultFormat = v; persist(); });
bindSeg(refs.historyLimitSeg, async (v) => {
  settings.historyLimit = Number(v);
  persist();
  historyCache = (await store.loadHistory()).slice(0, settings.historyLimit);
  await store.saveHistory(historyCache);
  renderHistory();
});
refs.defaultQualitySlider.addEventListener("input", () => {
  refs.defaultQualityValue.textContent = `${refs.defaultQualitySlider.value}%`;
  setSliderFill(refs.defaultQualitySlider);
});
refs.defaultQualitySlider.addEventListener("change", () => { settings.defaultQuality = Number(refs.defaultQualitySlider.value); persist(); });

refs.optShowHistory.addEventListener("change", () => {
  settings.showHistory = refs.optShowHistory.checked;
  setOpen(refs.historyReveal, settings.showHistory);
  setOpen(refs.historyLimitReveal, settings.showHistory);
  persist();
});
refs.optAskFilename.addEventListener("change", () => { settings.askFilename = refs.optAskFilename.checked; persist(); });
refs.optShowNotification.addEventListener("change", () => { settings.showNotification = refs.optShowNotification.checked; persist(); });
["menuOriginal", "menuPng", "menuJpeg", "menuWebp"].forEach((k) => {
  refs[k].addEventListener("click", () => {
    settings[k] = !settings[k];
    setChip(refs[k], settings[k]);
    persist();
    requestMenuRebuild();
  });
});

refs.exportSettingsBtn.addEventListener("click", async () => {
  const data = await store.exportAll();
  downloadBlobAs(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }), `photo-converter-settings-${new Date().toISOString().slice(0, 10)}.json`);
  showToast("toastExported");
});
refs.importSettingsBtn.addEventListener("click", () => refs.importSettingsFile.click());
refs.importSettingsFile.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    if (file.size > 5 * 1024 * 1024) throw new Error("too big");
    settings = await store.importAll(JSON.parse(await file.text()));
    i18n.setLang(resolveLanguage(settings.language));
    themeManager.apply(settings);
    applySettingsToUI();
    historyCache = await store.loadHistory();
    renderQueue();
    renderHistory();
    requestMenuRebuild();
    showToast("toastImported");
  } catch (_) {
    showToast("toastImportFailed");
  } finally { refs.importSettingsFile.value = ""; }
});
refs.resetBtn.addEventListener("click", armDestructive(refs.resetBtn, refs.resetLabel, "resetDefault", async () => {
  settings = await store.resetSettings();
  i18n.setLang(resolveLanguage(settings.language));
  themeManager.apply(settings);
  applySettingsToUI();
  renderQueue();
  historyCache = (await store.loadHistory()).slice(0, settings.historyLimit);
  renderHistory();
  requestMenuRebuild();
  showToast("toastReset");
}));

/* ============ Init ============ */
(async function init() {
  settings = await store.loadSettings();
  i18n.setLang(resolveLanguage(settings.language));
  themeManager.apply(settings);
  themeManager.watch();
  refs.versionLabel.textContent = APP_VERSION;
  refs["view-settings"].inert = true;
  renderSwatches();
  applySettingsToUI();
  renderQueue();
  historyCache = await store.loadHistory();
  renderHistory();
  persist(); // saves the migrated / auto-detected defaults on first run

  // Keep history live when background.js finishes a right-click save while the popup is open.
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes[HISTORY_KEY]) {
      historyCache = (changes[HISTORY_KEY].newValue || []).slice(0, settings.historyLimit);
      renderHistory();
    }
  });

  // Reveal only when the font is ready, so nothing swaps or jumps after the first paint.
  try { await Promise.race([document.fonts.load('500 14px "Google Sans Flex"'), new Promise((r) => setTimeout(r, 400))]); } catch (_) {}
  document.documentElement.classList.add("ready");
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.documentElement.classList.remove("no-anim");
    started = true;
  }));
})();
