// background.js — service worker.
//
// The ONE place that turns an image URL into a downloaded file. Both the
// right-click menu and the popup (via the SAVE_IMAGE message) go through
// processImage(), so naming, folders and JPG conversion can never differ
// between the two entry points. Settings logic lives in shared.js.
importScripts("shared.js");

chrome.runtime.onInstalled.addListener(async () => {
  const stored = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  await chrome.storage.sync.set({ ...DEFAULT_SETTINGS, ...stored });
  createContextMenu();
});

chrome.runtime.onStartup.addListener(createContextMenu);

function createContextMenu() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: "saveWithArtCollector",
      title: "Save with Art Collector",
      contexts: ["image"]
    });
  });
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "saveWithArtCollector" && info.srcUrl) {
    processImage(info.srcUrl, tab && tab.id, true).catch((err) => console.error("save failed:", err));
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message && message.type === "SAVE_IMAGE") {
    processImage(message.url, message.tabId, false)
      .then((r) => sendResponse({ ok: true, unfixed: !!(r && r.unfixed) }))
      .catch((err) => sendResponse({ ok: false, error: String(err && err.message || err) }));
    return true; // async response
  }
});

// Returns { unfixed: true } when the upload rules were requested but this
// image could not be adjusted (the page blocks reading its pixels); the
// original is then saved as is.
async function processImage(srcUrl, tabId, notify) {
  const settings = await getSettings();
  const openSaveAs = settings.saveMode === "ask";
  if (tabId == null) tabId = (await getActiveTab())?.id;

  // Re-encode as JPG when the format settings ask for it, and/or adjust the
  // image to the upload rules. If the page won't let us read the pixels (no
  // CORS) the original file is saved instead — in its own format.
  const ext = getExtFromUrl(srcUrl);
  const wantFit = !!settings.fitImageRules;
  const wantConvert = shouldConvertExt(ext, settings);
  let processed = null;
  let unfixed = false;
  if (tabId != null && (wantFit || wantConvert)) {
    const res = await processInTab(tabId, srcUrl, settings.quality, wantFit, wantConvert);
    if (res && res.status === "ok") processed = res.url;
    else if (wantFit && (!res || res.status === "fail")) unfixed = true;
  }
  const finalExt = processed ? "jpg" : ext;
  const filename = finalExt === "unknown" ? undefined : buildDownloadPath(srcUrl, settings, finalExt);
  const url = processed || srcUrl;
  const base = {
    url,
    conflictAction: openSaveAs ? undefined : settings.conflictAction,
    saveAs: openSaveAs
  };

  try {
    await chrome.downloads.download({ ...base, filename });
  } catch (err) {
    if (!filename) throw err;
    await chrome.downloads.download({ url, saveAs: openSaveAs }); // retry with the browser's own name
  }

  if (notify && !openSaveAs && settings.showNotification) {
    chrome.notifications.create({
      type: "basic",
      iconUrl: "icons/icon48.png",
      title: APP_NAME,
      message: (filename || srcUrl).split("/").pop()
    });
  }
  return { unfixed };
}

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function processInTab(tabId, srcUrl, quality, fit, convert) {
  try {
    const res = await chrome.scripting.executeScript({
      target: { tabId },
      func: processImageInPage,
      args: [srcUrl, quality, fit, convert, { minPixels: RULE_MIN_PIXELS, maxRatio: RULE_MAX_RATIO }]
    });
    return res?.[0]?.result || null;
  } catch (_) {
    return null;
  }
}

// Runs inside the page (so it must be self-contained). Re-encodes the image as
// JPG and, when `fit` is on, makes it satisfy the upload rules without cropping:
// extreme shapes get padding, small images are enlarged. Returns
//   { status: "ok", url }  a blob: URL (no size limit, unlike a data: URL)
//   { status: "skip" }     nothing to change — save the original
//   { status: "fail" }     the image can't be read
function processImageInPage(srcUrl, quality, fit, convert, rules) {
  const looksAvif = /[.=\/]avif(?:$|[?&#])/i.test(srcUrl) || /^data:image\/avif/i.test(srcUrl);

  function plan(w, h) {
    let W = w, H = h, padded = false;
    if (W > rules.maxRatio * H) { H = Math.ceil(W / rules.maxRatio); padded = true; }
    else if (H > rules.maxRatio * W) { W = Math.ceil(H / rules.maxRatio); padded = true; }
    if (W * H < rules.minPixels) {
      const k = Math.sqrt(rules.minPixels / (W * H));
      W = Math.ceil(W * k); H = Math.ceil(H * k);
    }
    while (W * H < rules.minPixels) { if (W <= H) W++; else H++; }
    while (W > rules.maxRatio * H) H++;
    while (H > rules.maxRatio * W) W++;
    return { w: W, h: H, padded };
  }

  function loadElement(crossOrigin) {
    return new Promise((resolve) => {
      const im = new Image();
      if (crossOrigin) im.crossOrigin = "anonymous";
      im.onload = () => resolve({ src: im, w: im.naturalWidth, h: im.naturalHeight, type: "" });
      im.onerror = () => resolve(null);
      im.src = srcUrl;
    });
  }

  // Fetch first: it also tells us the real file type (AVIF often hides behind .jpg).
  async function load() {
    try {
      const res = await fetch(srcUrl);
      if (res.ok) {
        const blob = await res.blob();
        const bmp = await createImageBitmap(blob);
        return { src: bmp, w: bmp.width, h: bmp.height, type: blob.type };
      }
    } catch (_) { /* blocked by CORS / CSP / not a bitmap: try an <img> */ }
    return (await loadElement(true)) || (await loadElement(false));
  }

  // Average color of the image border — padding that blends in.
  function edgeColor(source) {
    try {
      const n = 24, c = document.createElement("canvas");
      c.width = c.height = n;
      const x = c.getContext("2d");
      x.drawImage(source, 0, 0, n, n);
      const d = x.getImageData(0, 0, n, n).data;
      let r = 0, g = 0, b = 0, k = 0;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        if (i && j && i < n - 1 && j < n - 1) continue;
        const o = (i * n + j) * 4;
        const a = d[o + 3] / 255;
        r += d[o] * a + 255 * (1 - a); g += d[o + 1] * a + 255 * (1 - a); b += d[o + 2] * a + 255 * (1 - a); k++;
      }
      return `rgb(${Math.round(r / k)},${Math.round(g / k)},${Math.round(b / k)})`;
    } catch (_) { return "#ffffff"; }
  }

  return (async () => {
    const img = await load();
    if (!img || !img.w || !img.h) return { status: "fail" };

    const isAvif = looksAvif || /avif/i.test(img.type);
    let W = img.w, H = img.h, padded = false;
    if (fit) ({ w: W, h: H, padded } = plan(img.w, img.h));
    const resized = W !== img.w || H !== img.h;
    if (!(convert || (fit && (isAvif || resized)))) return { status: "skip" };

    try {
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.fillStyle = padded ? edgeColor(img.src) : "#ffffff"; // JPG has no transparency
      ctx.fillRect(0, 0, W, H);
      if (padded) {
        const k = Math.min(W / img.w, H / img.h);
        const dw = Math.round(img.w * k), dh = Math.round(img.h * k);
        ctx.drawImage(img.src, Math.round((W - dw) / 2), Math.round((H - dh) / 2), dw, dh);
      } else {
        ctx.drawImage(img.src, 0, 0, W, H);
      }
      const blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", (quality || 92) / 100));
      if (!blob) return { status: "fail" };
      const url = URL.createObjectURL(blob);
      setTimeout(() => URL.revokeObjectURL(url), 5 * 60 * 1000);
      return { status: "ok", url };
    } catch (_) { return { status: "fail" }; }
  })();
}
