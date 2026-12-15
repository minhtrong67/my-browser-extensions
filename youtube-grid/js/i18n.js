// YouTube Grid — i18n (English / Tiếng Việt)
//   data-i18n="key" → textContent · data-i18n-title="key" → tooltip (data-tip) + aria-label

const I18N = {
  en: {
    appName: "YouTube Grid",
    tagline: "Your grid, your rules",
    enableExtension: "Enable extension",
    pausedHint: "All effects paused",
    customColumns: "Custom columns",
    colsDefault: "YouTube default",
    colsCount: (n) => `${n} per row`,
    colsPerPage: "Set per page",
    columnsPerRow: "columns per row",
    gridColumns: "Grid columns",
    perPageColumns: "Different count per page",
    perPageColumnsDesc: "Home, Subscriptions, Channel",
    columnsHome: "Home",
    columnsSubscriptions: "Subscriptions",
    columnsChannel: "Channel",

    declutter: "Declutter",
    hideShorts: "Hide Shorts",
    hideShortsDesc: "Shelves and menu entry",
    compactCards: "Compact cards",
    compactCardsDesc: "Hide avatar and details",
    hideComments: "Hide comments",
    hideCommentsDesc: "On watch pages",
    hideEndCards: "Hide end cards",
    hideEndCardsDesc: "Suggestions over the video end",
    focusMode: "Focus mode",
    focusModeDesc: "Hide the related sidebar",

    settings: "Settings",
    back: "Back",
    secAppearance: "Appearance",
    theme: "Theme",
    themeLight: "Light", themeDark: "Dark", themeSystem: "System",
    systemFont: "System font",
    systemFontSub: "Use your device’s font",
    secColor: "Colour",
    materialYou: "Material You",
    materialYouSub: "Match your system accent",
    materialYouNA: "System colour unavailable",
    secLang: "Language",
    langEn: "English", langVi: "Tiếng Việt", langSystem: "System",
    secLayout: "Layout",
    showPreview: "Grid preview",
    showPreviewDesc: "Mini grid under the slider",
    secShortcut: "Shortcut",
    shortcutTitle: "Toggle columns",
    shortcutDesc: "On any YouTube tab",
    manageShortcuts: "Change shortcut",
    manageShortcutsDesc: "Open browser shortcuts",
    secBackup: "Backup",
    exportBtn: "Export",
    importBtn: "Import",
    resetBtn: "Reset settings",
    resetDialogTitle: "Reset all settings?",
    resetDialogBody: "Every option returns to its default.",
    cancel: "Cancel",
    confirmReset: "Reset",
    secAbout: "About",
    version: "Version",
    author: "Author",
    aiSupport: "AI support",
    privacy: "Privacy",
    privacyText: "No accounts, no tracking. Settings stay on your device.",
    openGithub: "Open GitHub profile",

    toastEnabled: "Extension on",
    toastDisabled: "Extension paused",
    toastExported: "Settings exported",
    toastImported: "Settings imported",
    toastImportFailed: "Not a valid backup file",
    toastReset: "Settings reset"
  },

  vi: {
    appName: "YouTube Grid",
    tagline: "Lưới video theo ý bạn",
    enableExtension: "Bật tiện ích",
    pausedHint: "Mọi hiệu ứng đang tạm dừng",
    customColumns: "Tuỳ chỉnh số cột",
    colsDefault: "Mặc định của YouTube",
    colsCount: (n) => `${n} cột mỗi hàng`,
    colsPerPage: "Đặt riêng từng trang",
    columnsPerRow: "cột mỗi hàng",
    gridColumns: "Số cột lưới",
    perPageColumns: "Số cột riêng từng trang",
    perPageColumnsDesc: "Trang chủ, Kênh đăng ký, Kênh",
    columnsHome: "Trang chủ",
    columnsSubscriptions: "Kênh đăng ký",
    columnsChannel: "Kênh",

    declutter: "Dọn giao diện",
    hideShorts: "Ẩn Shorts",
    hideShortsDesc: "Khối Shorts và mục trên menu",
    compactCards: "Thẻ video gọn",
    compactCardsDesc: "Ẩn ảnh đại diện và chi tiết",
    hideComments: "Ẩn bình luận",
    hideCommentsDesc: "Ở trang xem video",
    hideEndCards: "Ẩn thẻ cuối video",
    hideEndCardsDesc: "Gợi ý che phần cuối video",
    focusMode: "Chế độ tập trung",
    focusModeDesc: "Ẩn cột video đề xuất",

    settings: "Cài đặt",
    back: "Quay lại",
    secAppearance: "Giao diện",
    theme: "Chế độ",
    themeLight: "Sáng", themeDark: "Tối", themeSystem: "Hệ thống",
    systemFont: "Font hệ thống",
    systemFontSub: "Dùng font của thiết bị",
    secColor: "Màu sắc",
    materialYou: "Material You",
    materialYouSub: "Theo màu hệ thống",
    materialYouNA: "Không lấy được màu hệ thống",
    secLang: "Ngôn ngữ",
    langEn: "English", langVi: "Tiếng Việt", langSystem: "Hệ thống",
    secLayout: "Bố cục",
    showPreview: "Xem trước lưới",
    showPreviewDesc: "Lưới thu nhỏ dưới thanh trượt",
    secShortcut: "Phím tắt",
    shortcutTitle: "Bật/tắt số cột",
    shortcutDesc: "Trên mọi tab YouTube",
    manageShortcuts: "Đổi phím tắt",
    manageShortcutsDesc: "Mở phím tắt của trình duyệt",
    secBackup: "Sao lưu",
    exportBtn: "Xuất",
    importBtn: "Nhập",
    resetBtn: "Đặt lại cài đặt",
    resetDialogTitle: "Đặt lại mọi cài đặt?",
    resetDialogBody: "Mọi tuỳ chọn về mặc định.",
    cancel: "Huỷ",
    confirmReset: "Đặt lại",
    secAbout: "Giới thiệu",
    version: "Phiên bản",
    author: "Tác giả",
    aiSupport: "Hỗ trợ AI",
    privacy: "Riêng tư",
    privacyText: "Không tài khoản, không theo dõi. Cài đặt chỉ lưu trên máy.",
    openGithub: "Mở trang GitHub",

    toastEnabled: "Đã bật tiện ích",
    toastDisabled: "Đã tạm dừng",
    toastExported: "Đã xuất cài đặt",
    toastImported: "Đã nhập cài đặt",
    toastImportFailed: "Tệp sao lưu không hợp lệ",
    toastReset: "Đã đặt lại cài đặt"
  }
};

const i18n = {
  lang: "en",

  setLang(lang) {
    this.lang = I18N[lang] ? lang : "en";
    document.documentElement.lang = this.lang;
    this.apply();
  },

  t(key, ...args) {
    const v = (I18N[this.lang] && I18N[this.lang][key]) ?? I18N.en[key] ?? key;
    return typeof v === "function" ? v(...args) : v;
  },

  apply(root) {
    const scope = root || document;
    scope.querySelectorAll("[data-i18n]").forEach((n) => {
      const text = this.t(n.dataset.i18n);
      if (n.textContent !== text) n.textContent = text;
    });
    scope.querySelectorAll("[data-i18n-title]").forEach((n) => {
      const text = this.t(n.dataset.i18nTitle);
      n.dataset.tip = text; // shown by the custom tooltip (no native title tooltips)
      n.setAttribute("aria-label", text);
    });
    scope.querySelectorAll("[data-i18n-aria]").forEach((n) => n.setAttribute("aria-label", this.t(n.dataset.i18nAria)));
    if (!root) document.title = this.t("appName");
  }
};
