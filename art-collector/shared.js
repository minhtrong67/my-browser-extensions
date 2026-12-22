// shared.js — i18n, theme, settings schema, and the save/convert decision
// logic shared by background.js, popup.js and options.js.
// (Also loaded as a service-worker script, so nothing here may touch the DOM
// at top level.)

const APP_NAME = "Art Collector";
const APP_AUTHOR = "minhtrong67";
const APP_AI_ASSISTANT = "Claude Sonnet 5.5";

const I18N = {
  en: {
    appTagline: "Save images in bulk",
    appDesc: "Scan any page, pick the images you like and save them all in one go.",
    settings: "Settings",

    // Navigation
    navSaving: "Saving",
    navImages: "Images",
    navAppearance: "Appearance",
    navAbout: "About",

    // Saving
    saveLocation: "Where to save",
    saveModeAsk: "Ask every time",
    saveModeAskDesc: "Opens the Save As dialog",
    saveModeDownloads: "Downloads",
    saveModeDownloadsDesc: "Straight to your Downloads folder",
    saveModeSubfolder: "Custom folder",
    saveModeSubfolderDesc: "A subfolder inside Downloads",
    subfolderLabel: "Folder name",
    subfolderPlaceholder: "Art/Wallpapers",
    subfolderHint: "Use / for nested folders",
    errorInvalidFolder: "Can't use \\ : * ? \" < > |",
    conflictAction: "If the file already exists",
    uniquify: "Rename",
    overwrite: "Replace",
    prompt: "Ask",
    filenameTemplate: "File name",
    filenameLabel: "Name pattern",
    filenameTemplateHint: "Tap a tag to add it",
    previewLabel: "Preview",
    notifications: "Notify when saved",
    notificationsHint: "For right-click saves",

    // Images
    sectionConversion: "Convert to JPG",
    sectionRules: "Upload rules",
    fitImageRules: "Make images upload-ready",
    fitImageRulesHint: "At least 262,144 px, max 3:1, no AVIF. Never crops.",
    sectionScanning: "Scanning",
    quality: "JPG quality",
    qualityHint: "Higher means larger files",
    convertWebp: "WebP to JPG",
    convertWebpHint: "Off keeps the original",
    convertPng: "PNG to JPG",
    convertPngHint: "Off keeps transparency",
    convertGif: "GIF to JPG",
    convertGifHint: "On saves the first frame only",
    hideLogos: "Hide logos",
    hideLogosHint: "Skips site logos and icons",
    minSize: "Minimum size",
    minSizeHint: "Hides smaller images",
    minSizePx: (n) => `${n}px`,

    // Appearance
    theme: "Theme",
    themeColor: "Theme color",
    colorAuto: "Auto",
    colorAutoHint: "Matches the page you're on",
    colorCustom: "Custom",
    colorRed: "Red", colorDeepOrange: "Deep orange", colorOrange: "Orange", colorAmber: "Amber",
    colorYellow: "Yellow", colorLime: "Lime", colorLightGreen: "Light green", colorGreen: "Green",
    colorTeal: "Teal", colorCyan: "Cyan", colorLightBlue: "Light blue", colorBlue: "Blue",
    colorIndigo: "Indigo", colorViolet: "Violet", colorPurple: "Purple", colorPink: "Pink",
    colorBrown: "Brown", colorBlueGrey: "Blue grey",
    sectionText: "Text",
    fontSize: "Text size",
    sizeSmall: "Small",
    sizeMedium: "Medium",
    sizeLarge: "Large",
    systemFont: "Use system font",
    systemFontHint: "Off uses Roboto Flex",
    licenseLabel: "License",
    licenseValue: "MIT · Open source",
    themeLight: "Light",
    themeDark: "Dark",
    themeSystem: "System",
    language: "Language",
    langEn: "English",
    langVi: "Tiếng Việt",
    langSystem: "System",

    // About
    aboutVersion: "Version",
    aboutAuthor: "Author",
    aboutAi: "AI assistant",
    aboutAiHint: "Design and code",
    saved: "Saved",
    backToTop: "Back to top",

    // Popup
    searchPlaceholder: "Search images",
    clearSearch: "Clear search",
    gridView: "Grid",
    listView: "List",
    rescan: "Rescan",
    openSettings: "Settings",
    selectAll: "Select all",
    deselectAll: "Deselect all",
    clearSelection: "Clear selection",
    saveImage: "Save image",
    cancel: "Cancel",
    count: (n) => `${n} image${n !== 1 ? "s" : ""}`,
    selectedOf: (n) => `${n} selected`,
    saveAll: (n) => `Save all (${n})`,
    saveSelected: (n) => `Save ${n}`,
    savingProgress: (i, n) => `Saving ${i}/${n}`,
    savedN: (n) => `Saved ${n} image${n !== 1 ? "s" : ""}`,
    savedWithErrors: (ok, fail) => `${ok} saved, ${fail} failed`,
    stoppedAt: (done, n) => `Stopped at ${done}/${n}`,
    imageSaved: "Saved",
    imageError: "Couldn't save",
    imageUnfixed: "Saved, but couldn't adjust it",
    savedUnfixed: (ok, n) => `${ok} saved, ${n} not adjusted`,
    unknown: "Unknown",
    filterAll: "All",
    logoBadge: "Logo",
    noImagesTitle: "No images found",
    noImagesDesc: "Scroll the page to load more, then rescan.",
    restrictedTitle: "Can't scan this page",
    restrictedDesc: "Open a regular website and try again.",
    noMatchTitle: "No matches",
    noMatchDesc: "Try a different search or filter.",
    resetFilters: "Reset filters",
    scanning: "Scanning…",
  },
  vi: {
    appTagline: "Tải ảnh hàng loạt",
    appDesc: "Quét trang web, chọn ảnh bạn thích và lưu tất cả chỉ với một lần bấm.",
    settings: "Cài đặt",

    navSaving: "Lưu ảnh",
    navImages: "Hình ảnh",
    navAppearance: "Giao diện",
    navAbout: "Giới thiệu",

    saveLocation: "Nơi lưu",
    saveModeAsk: "Hỏi mỗi lần",
    saveModeAskDesc: "Mở hộp thoại Save As",
    saveModeDownloads: "Downloads",
    saveModeDownloadsDesc: "Lưu thẳng vào thư mục Downloads",
    saveModeSubfolder: "Thư mục riêng",
    saveModeSubfolderDesc: "Một thư mục con trong Downloads",
    subfolderLabel: "Tên thư mục",
    subfolderPlaceholder: "Art/Hình nền",
    subfolderHint: "Dùng / để tạo thư mục lồng nhau",
    errorInvalidFolder: "Không dùng \\ : * ? \" < > |",
    conflictAction: "Khi tệp đã tồn tại",
    uniquify: "Đổi tên",
    overwrite: "Ghi đè",
    prompt: "Hỏi",
    filenameTemplate: "Tên tệp",
    filenameLabel: "Mẫu tên",
    filenameTemplateHint: "Bấm một thẻ để thêm vào",
    previewLabel: "Xem trước",
    notifications: "Thông báo khi lưu",
    notificationsHint: "Khi lưu bằng chuột phải",

    sectionConversion: "Chuyển sang JPG",
    sectionRules: "Quy định ảnh",
    fitImageRules: "Ảnh sẵn sàng tải lên",
    fitImageRulesHint: "Tối thiểu 262.144 px, tối đa 3:1, không AVIF. Không cắt ảnh.",
    sectionScanning: "Quét ảnh",
    quality: "Chất lượng JPG",
    qualityHint: "Càng cao, tệp càng nặng",
    convertWebp: "WebP sang JPG",
    convertWebpHint: "Tắt: giữ nguyên bản gốc",
    convertPng: "PNG sang JPG",
    convertPngHint: "Tắt: giữ nền trong suốt",
    convertGif: "GIF sang JPG",
    convertGifHint: "Bật: chỉ lưu khung hình đầu",
    hideLogos: "Ẩn logo",
    hideLogosHint: "Bỏ qua logo và biểu tượng của trang",
    minSize: "Kích thước tối thiểu",
    minSizeHint: "Ẩn các ảnh nhỏ hơn mức này",
    minSizePx: (n) => `${n}px`,

    theme: "Chủ đề",
    themeColor: "Màu chủ đề",
    colorAuto: "Tự động",
    colorAutoHint: "Theo màu của trang đang mở",
    colorCustom: "Tuỳ chọn",
    colorRed: "Đỏ", colorDeepOrange: "Cam đậm", colorOrange: "Cam", colorAmber: "Hổ phách",
    colorYellow: "Vàng", colorLime: "Xanh chanh", colorLightGreen: "Xanh lá nhạt", colorGreen: "Xanh lá",
    colorTeal: "Xanh ngọc", colorCyan: "Xanh lơ", colorLightBlue: "Xanh da trời", colorBlue: "Xanh dương",
    colorIndigo: "Chàm", colorViolet: "Tím", colorPurple: "Tím sẫm", colorPink: "Hồng",
    colorBrown: "Nâu", colorBlueGrey: "Xám xanh",
    sectionText: "Chữ",
    fontSize: "Cỡ chữ",
    sizeSmall: "Nhỏ",
    sizeMedium: "Vừa",
    sizeLarge: "Lớn",
    systemFont: "Dùng font hệ thống",
    systemFontHint: "Tắt: dùng Roboto Flex",
    licenseLabel: "Giấy phép",
    licenseValue: "MIT · Mã nguồn mở",
    themeLight: "Sáng",
    themeDark: "Tối",
    themeSystem: "Hệ thống",
    language: "Ngôn ngữ",
    langEn: "English",
    langVi: "Tiếng Việt",
    langSystem: "Hệ thống",

    aboutVersion: "Phiên bản",
    aboutAuthor: "Tác giả",
    aboutAi: "Trợ lý AI",
    aboutAiHint: "Thiết kế và viết mã",
    saved: "Đã lưu",
    backToTop: "Lên đầu trang",

    searchPlaceholder: "Tìm ảnh",
    clearSearch: "Xoá tìm kiếm",
    gridView: "Lưới",
    listView: "Danh sách",
    rescan: "Quét lại",
    openSettings: "Cài đặt",
    selectAll: "Chọn tất cả",
    deselectAll: "Bỏ chọn tất cả",
    clearSelection: "Bỏ chọn",
    saveImage: "Lưu ảnh",
    cancel: "Huỷ",
    count: (n) => `${n} ảnh`,
    selectedOf: (n) => `Đã chọn ${n}`,
    saveAll: (n) => `Lưu tất cả (${n})`,
    saveSelected: (n) => `Lưu ${n}`,
    savingProgress: (i, n) => `Đang lưu ${i}/${n}`,
    savedN: (n) => `Đã lưu ${n} ảnh`,
    savedWithErrors: (ok, fail) => `Đã lưu ${ok}, lỗi ${fail}`,
    stoppedAt: (done, n) => `Đã dừng ở ${done}/${n}`,
    imageSaved: "Đã lưu",
    imageError: "Không lưu được",
    imageUnfixed: "Đã lưu, nhưng chưa chỉnh được ảnh",
    savedUnfixed: (ok, n) => `Đã lưu ${ok}, ${n} ảnh chưa chỉnh được`,
    unknown: "Không rõ",
    filterAll: "Tất cả",
    logoBadge: "Logo",
    noImagesTitle: "Không tìm thấy ảnh",
    noImagesDesc: "Hãy cuộn trang để tải thêm ảnh rồi quét lại.",
    restrictedTitle: "Không quét được trang này",
    restrictedDesc: "Hãy mở một trang web thông thường rồi thử lại.",
    noMatchTitle: "Không có kết quả",
    noMatchDesc: "Thử tìm kiếm hoặc bộ lọc khác.",
    resetFilters: "Đặt lại bộ lọc",
    scanning: "Đang quét…",
  }
};

// saveMode: "ask" | "downloads" | "subfolder"
// viewMode: "grid" | "list"
const DEFAULT_SETTINGS = {
  quality: 92,
  saveMode: "ask",
  saveSubfolder: "",
  filenameTemplate: "{original}",
  conflictAction: "uniquify",
  theme: "system",
  themeColor: "violet",     // preset id | "auto" (Material You) | "custom"
  customColor: "#6A4CFF",
  fontSize: "medium",       // "small" | "medium" | "large"
  systemFont: false,        // false = Roboto Flex (M3 Expressive), true = system font
  language: "system",
  showNotification: true,
  convertWebp: true,
  convertPng: true,
  convertGif: false,
  minImageSize: 32,
  hideLogos: true,
  fitImageRules: false,     // make saved images meet: >= 262,144 px, ratio <= 3:1, not AVIF
  viewMode: "grid"
};

function getSettings() {
  return chrome.storage.sync.get(DEFAULT_SETTINGS);
}

async function getLang(settings) {
  if (!settings) settings = await getSettings();
  return resolveLang(settings.language);
}

function resolveLang(choice) {
  if (choice === "vi") return "vi";
  if (choice === "en") return "en";
  return (navigator.language || "en").startsWith("vi") ? "vi" : "en";
}

// Fills every [data-i18n] / [data-i18n-placeholder] / [data-i18n-title] node.
// String values only; function values (count, selectedOf…) are used from JS.
function applyI18n(root, dict) {
  root.querySelectorAll("[data-i18n]").forEach(el => {
    const v = dict[el.dataset.i18n];
    if (typeof v === "string") el.textContent = v;
  });
  root.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    const v = dict[el.dataset.i18nPlaceholder];
    if (typeof v === "string") el.placeholder = v;
  });
  root.querySelectorAll("[data-i18n-title]").forEach(el => {
    const v = dict[el.dataset.i18nTitle];
    if (typeof v === "string") { el.title = v; el.setAttribute("aria-label", v); }
  });
}

// Removes characters that are invalid in Windows folder names, trims
// trailing dots/spaces from each path segment (also invalid on Windows),
// but otherwise allows free-form naming — including Vietnamese diacritics,
// spaces, dashes, underscores, and any other Unicode letters.
function sanitizeFolderPath(path) {
  return (path || "")
    .replace(/\\/g, "/")
    .split("/")
    .map(seg => seg
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
      .replace(/[. ]+$/, "")
      .trim())
    .filter(Boolean)
    .join("/");
}

// Characters that are always invalid in a Windows folder/file name.
const INVALID_FOLDER_CHARS = /[<>:"\\|?*\x00-\x1F]/;

// ── Format / conversion decision ────────────────────────────
//
// Single source of truth for "does this image get converted to JPG, or
// downloaded in its original format?" — used by both background.js
// (right-click menu) and popup.js (popup list), so the two entry points can
// never drift out of sync.
const KNOWN_IMAGE_EXTS = ["jpg", "jpeg", "png", "webp", "gif", "svg", "avif", "bmp"];

function getExtFromUrl(src) {
  try {
    const last = new URL(src).pathname.split("/").pop() || "";
    const ext = last.split(".").pop().toLowerCase().split("?")[0];
    return KNOWN_IMAGE_EXTS.includes(ext) ? ext : "unknown";
  } catch (_) {
    return "unknown";
  }
}

// Upload rules (e.g. "must have at least 262144 total pixels, be no more
// elongated than 3:1 and not be AVIF").
const RULE_MIN_PIXELS = 262144;
const RULE_MAX_RATIO = 3;

function shouldConvertExt(ext, settings) {
  switch (ext) {
    case "jpg":
    case "jpeg":
      return false; // already a JPG — never re-encode
    case "webp":
      return !!settings.convertWebp;
    case "png":
      return !!settings.convertPng;
    case "gif":
      return !!settings.convertGif;
    default:
      // svg / avif / bmp / unknown — no dedicated toggle exists, so keep the
      // original promise ("save any image as JPG") for these formats.
      return true;
  }
}

// Build filename (no folder prefix — folder handled by saveMode).
function buildFilenameOnly(srcUrl, settings, finalExt) {
  let name = "image";
  try {
    const url = new URL(srcUrl);
    const parts = url.pathname.split("/").filter(Boolean);
    let last = parts[parts.length - 1] || "image";
    try { last = decodeURIComponent(last); } catch (_) {}
    name = last.replace(/\.[^.]+$/, "") || "image";
    name = name.replace(/[<>:"/\\|?*]/g, "_").substring(0, 100);
  } catch (_) {}

  const now = new Date();
  const pad = n => String(n).padStart(2, "0");
  const date = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

  let filename = (settings.filenameTemplate || "{original}")
    .replaceAll("{datetime}", `${date}_${time}`)
    .replaceAll("{original}", name)
    .replaceAll("{date}", date)
    .replaceAll("{time}", time);

  const ext = finalExt || "jpg";
  return filename.replace(/[<>:"/\\|?*]/g, "_") + "." + ext;
}

// Build full download path based on saveMode.
function buildDownloadPath(srcUrl, settings, finalExt) {
  const filename = buildFilenameOnly(srcUrl, settings, finalExt);
  if (settings.saveMode === "subfolder" && settings.saveSubfolder) {
    const folder = sanitizeFolderPath(settings.saveSubfolder);
    if (folder) return folder + "/" + filename;
  }
  return filename;
}
