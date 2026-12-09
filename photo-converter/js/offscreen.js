// Photo Converter — offscreen document (author: minhtrong67)
// Hidden extension page with canvas access. background.js sends it an image URL; it fetches,
// decodes, re-encodes and returns a blob: URL (no base64 round-trip = faster and lighter).

const MIME_BY_FORMAT = { png: "image/png", jpeg: "image/jpeg", webp: "image/webp" };
const EXT_BY_FORMAT = { png: "png", jpeg: "jpg", webp: "webp" };
const MAX_AREA = 268435456;

const work = new OffscreenCanvas(1, 1);
const thumb = new OffscreenCanvas(1, 1);

function blobToDataURL(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error || new Error("FileReader failed"));
    r.readAsDataURL(blob);
  });
}

function extFromMime(mime) {
  if (!mime) return "img";
  if (mime.includes("png")) return "png";
  if (mime.includes("jpeg") || mime.includes("jpg")) return "jpg";
  if (mime.includes("webp")) return "webp";
  if (mime.includes("gif")) return "gif";
  if (mime.includes("svg")) return "svg";
  if (mime.includes("bmp")) return "bmp";
  if (mime.includes("avif")) return "avif";
  return "img";
}

/** Decodes a blob to something drawable. Falls back to <img> for formats createImageBitmap rejects (SVG). */
async function decode(blob) {
  try {
    const bmp = await createImageBitmap(blob);
    return { src: bmp, width: bmp.width, height: bmp.height, close: () => bmp.close() };
  } catch (_) {
    const url = URL.createObjectURL(blob);
    try {
      const img = await new Promise((res, rej) => {
        const i = new Image();
        i.onload = () => res(i);
        i.onerror = () => rej(new Error("Decode failed"));
        i.src = url;
      });
      return { src: img, width: img.naturalWidth || 512, height: img.naturalHeight || 512, close: () => URL.revokeObjectURL(url) };
    } catch (e) { URL.revokeObjectURL(url); throw e; }
  }
}

async function makeThumbnail(d) {
  const scale = Math.min(1, 96 / Math.max(d.width, d.height));
  thumb.width = Math.max(1, Math.round(d.width * scale));
  thumb.height = Math.max(1, Math.round(d.height * scale));
  thumb.getContext("2d").drawImage(d.src, 0, 0, thumb.width, thumb.height);
  return blobToDataURL(await thumb.convertToBlob({ type: "image/webp", quality: 0.7 }));
}

// blob: URLs are revoked after a while so nothing leaks (the download has long started by then).
function publish(blob) {
  const url = URL.createObjectURL(blob);
  setTimeout(() => URL.revokeObjectURL(url), 120000);
  return url;
}

async function convertImage({ url, format, quality }) {
  const resp = await fetch(url, { credentials: "omit" });
  if (!resp.ok) throw new Error(`Fetch failed (${resp.status})`);
  const source = await resp.blob();

  // "original": no re-encoding — save the exact bytes that were fetched.
  if (format === "original") {
    let thumbnail = null;
    try { const d = await decode(source); try { thumbnail = await makeThumbnail(d); } finally { d.close(); } } catch (_) {}
    return { blobUrl: publish(source), thumbnail, ext: extFromMime(source.type) };
  }

  const d = await decode(source);
  try {
    if (d.width * d.height > MAX_AREA) throw new Error("Image too large");
    work.width = d.width;
    work.height = d.height;
    const ctx = work.getContext("2d");
    if (format === "jpeg") { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, work.width, work.height); } // no black background for transparent images
    else ctx.clearRect(0, 0, work.width, work.height);
    ctx.drawImage(d.src, 0, 0, d.width, d.height);

    const type = MIME_BY_FORMAT[format] || "image/png";
    const q = Math.min(Math.max(Number(quality) || 92, 1), 100) / 100;
    const out = await work.convertToBlob(type === "image/png" ? { type } : { type, quality: q });
    return { blobUrl: publish(out), thumbnail: await makeThumbnail(d), ext: EXT_BY_FORMAT[format] || "img" };
  } finally {
    d.close();
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || message.target !== "offscreen" || message.type !== "convert-image") return false;
  convertImage(message.payload)
    .then((r) => sendResponse({ ok: true, ...r }))
    .catch((e) => sendResponse({ ok: false, error: e && e.message ? e.message : String(e) }));
  return true;
});
