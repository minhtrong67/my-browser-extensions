// SmartShot — i18n module (English + Vietnamese).
// The language follows the device automatically ("auto") unless the user picks one.
// Shared by popup.html and background.js.

const I18N = {
  en: {
    tagline: "Capture your screen",

    captureVisible: "Visible area",
    captureVisibleSub: "What you see right now",
    captureFullPage: "Full page",
    captureFullPageSub: "The whole page in one image",
    captureArea: "Selected area",
    captureAreaSub: "Drag to select",
    restrictedTitle: "Can't capture this page",
    restrictedSub: "Open a regular website and try again.",

    history: "Recent captures",
    clear: "Clear",
    historyEmpty: "No captures yet",
    historyEmptySub: "Your captures will appear here.",
    typeVisible: "Visible area",
    typeFullPage: "Full page",
    typeArea: "Selected area",
    showInFolder: "Show in folder",
    toastCleared: "History cleared",
    undo: "Undo",
    toastFileMissing: "File moved or deleted",
    toastSavedToDownloads: "Saved to Downloads",
    capturing: "Capturing…",

    settings: "Settings",
    back: "Back",
    appearance: "Appearance",
    general: "General",
    theme: "Theme",
    themeDesc: "Light, dark or system",
    themeSystem: "System",
    themeLight: "Light",
    themeDark: "Dark",
    language: "Language",
    languageDesc: "Language of the extension",
    langAuto: "System",
    shortcuts: "Keyboard shortcuts",
    shortcutsDesc: "Change them in Chrome",
    shortcutNone: "Not set",

    about: "About",
    author: "Author",
    aiAssist: "AI assistance",
    aiAssistValue: "Claude Sonnet 5.5",
    version: "Version",
    license: "Free and open source · MIT",
    privacy: "100% on-device. No tracking.",

    selectHint: "Drag to select · Esc to cancel",
    errRestricted: "Can't capture this page",
    errFailed: "Capture failed",
    errTooTall: "Page too tall. Captured the top part."
  },

  vi: {
    tagline: "Chụp màn hình",

    captureVisible: "Vùng hiển thị",
    captureVisibleSub: "Phần đang hiện trên màn hình",
    captureFullPage: "Toàn trang",
    captureFullPageSub: "Cả trang trong một ảnh",
    captureArea: "Vùng chọn",
    captureAreaSub: "Kéo để chọn vùng",
    restrictedTitle: "Không thể chụp trang này",
    restrictedSub: "Hãy mở một trang web thông thường rồi thử lại.",

    history: "Ảnh chụp gần đây",
    clear: "Xoá",
    historyEmpty: "Chưa có ảnh chụp",
    historyEmptySub: "Ảnh chụp sẽ hiện ở đây.",
    typeVisible: "Vùng hiển thị",
    typeFullPage: "Toàn trang",
    typeArea: "Vùng chọn",
    showInFolder: "Hiện trong thư mục",
    toastCleared: "Đã xoá lịch sử",
    undo: "Hoàn tác",
    toastFileMissing: "Tệp đã bị di chuyển hoặc xoá",
    toastSavedToDownloads: "Đã lưu vào Downloads",
    capturing: "Đang chụp…",

    settings: "Cài đặt",
    back: "Quay lại",
    appearance: "Giao diện",
    general: "Chung",
    theme: "Chủ đề",
    themeDesc: "Sáng, tối hoặc theo hệ thống",
    themeSystem: "Hệ thống",
    themeLight: "Sáng",
    themeDark: "Tối",
    language: "Ngôn ngữ",
    languageDesc: "Ngôn ngữ của tiện ích",
    langAuto: "Hệ thống",
    shortcuts: "Phím tắt",
    shortcutsDesc: "Đổi trong Chrome",
    shortcutNone: "Chưa đặt",

    about: "Giới thiệu",
    author: "Tác giả",
    aiAssist: "AI hỗ trợ",
    aiAssistValue: "Claude Sonnet 5.5",
    version: "Phiên bản",
    license: "Miễn phí, mã nguồn mở · MIT",
    privacy: "Xử lý 100% trên máy. Không theo dõi.",

    selectHint: "Kéo để chọn vùng · Esc để huỷ",
    errRestricted: "Không thể chụp trang này",
    errFailed: "Chụp không thành công",
    errTooTall: "Trang quá dài. Đã chụp phần đầu."
  }
};

const i18n = {
  current: "en",

  t(key) {
    return (I18N[this.current] && I18N[this.current][key]) || I18N.en[key] || key;
  },

  /** @param setting "auto" | "en" | "vi" */
  setLang(setting) {
    this.current = resolveLanguage(setting);
    if (typeof document !== "undefined") this.apply();
  },

  apply(root) {
    const scope = root || document;
    if (!root) document.documentElement.lang = this.current;

    scope.querySelectorAll("[data-i18n]").forEach((node) => {
      node.textContent = this.t(node.getAttribute("data-i18n"));
    });
    scope.querySelectorAll("[data-i18n-title]").forEach((node) => {
      const text = this.t(node.getAttribute("data-i18n-title"));
      node.title = text;
      node.setAttribute("aria-label", text);
    });
  }
};
