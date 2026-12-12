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
      .then(() => sendResponse({ ok: true }))
      .catch((err) => sendResponse({ ok: false, error: String(err && err.message || err) }));
    return true; // async response
  }
});

async function processImage(srcUrl, tabId, notify) {
  const settings = await getSettings();
  const openSaveAs = settings.saveMode === "ask";
  if (tabId == null) tabId = (await getActiveTab())?.id;

  // Convert to JPG when the settings ask for it. If the page won't let us read
  // the pixels (no CORS), the original file is saved instead — in its own format.
  const ext = getExtFromUrl(srcUrl);
  let converted = null;
  if (tabId != null && shouldConvertExt(ext, settings)) {
    converted = await convertInTab(tabId, srcUrl, settings.quality);
  }
  const finalExt = converted ? "jpg" : ext;
  const filename = finalExt === "unknown" ? undefined : buildDownloadPath(srcUrl, settings, finalExt);
  const url = converted || srcUrl;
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
}

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function convertInTab(tabId, srcUrl, quality) {
  try {
    const res = await chrome.scripting.executeScript({
      target: { tabId },
      func: convertToJpgBlobUrl,
      args: [srcUrl, quality]
    });
    return res?.[0]?.result || null;
  } catch (_) {
    return null;
  }
}

// Runs inside the page. Returns a blob: URL of the JPG (no size limit, unlike a
// data: URL), or null when the image can't be read.
function convertToJpgBlobUrl(srcUrl, quality) {
  return new Promise((resolve) => {
    function encode(img) {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || img.width || 1;
        canvas.height = img.naturalHeight || img.height || 1;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff"; // JPG has no transparency
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        canvas.toBlob((blob) => {
          if (!blob) return resolve(null);
          const url = URL.createObjectURL(blob);
          setTimeout(() => URL.revokeObjectURL(url), 5 * 60 * 1000);
          resolve(url);
        }, "image/jpeg", (quality || 92) / 100);
      } catch (_) { resolve(null); }
    }
    const withCors = new Image();
    withCors.crossOrigin = "anonymous";
    withCors.onload = () => encode(withCors);
    withCors.onerror = () => {
      const plain = new Image();
      plain.onload = () => encode(plain);
      plain.onerror = () => resolve(null);
      plain.src = srcUrl;
    };
    withCors.src = srcUrl;
  });
}
