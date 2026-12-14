// Dùng chung cho service worker, content script, popup và trang cài đặt.
// Không đụng tới DOM ở cấp cao nhất để importScripts() trong background hoạt động.
(() => {
  const DEFAULTS = {
    language: 'system',
    themeMode: 'system',
    colorTheme: 'blue',
    fontSize: 'medium',
    systemFont: false,
    filenameTemplate: '{username}-{tweetId}-{index}',
    saveFolder: '',
    askWhere: false,
    downloadThumbnail: false,
    multiMode: 'all',
    autoReveal: true,
    shortcutEnabled: true,
    shortcut: { code: 'KeyD', label: 'D', ctrl: false, alt: false, shift: false },
    enabled: true,
    onboarded: false
  };

  const COLORS = ['red', 'pink', 'purple', 'deepPurple', 'indigo', 'blue', 'lightBlue', 'cyan', 'teal', 'green', 'lightGreen', 'lime', 'yellow', 'amber', 'orange', 'deepOrange', 'brown', 'blueGrey'];

  const I18N = {
    en: {
      'nav.download': 'Download', 'nav.appearance': 'Appearance', 'nav.activity': 'Activity', 'nav.about': 'About',
      'app.settings': 'Settings', 'autosave': 'Saved',

      'grp.save': 'Save', 'grp.behavior': 'Behavior', 'grp.shortcut': 'Shortcut',
      'path.title': 'Save folder', 'path.desc': 'A sub-folder inside Downloads. Leave empty to use Downloads.',
      'path.abs': 'Absolute paths aren’t allowed. Use a sub-folder or turn on “Ask where to save”.',
      'path.chrome': 'Change Chrome’s Downloads folder',
      'file.title': 'File name', 'file.desc': 'Example: {name}', 'file.template': 'Template',
      'file.help': 'Mix tokens and text. Use “/” for folders. The extension is added for you.',
      'file.tokens': 'Tap a token to insert it', 'file.reset': 'Reset',
      'tok.username': 'Account handle', 'tok.name': 'Display name', 'tok.tweetId': 'Post ID', 'tok.index': 'Media number',
      'tok.date': 'Post date (YYYYMMDD)', 'tok.time': 'Post time (HHmmss)', 'tok.text': 'First words of the post',
      'tok.type': 'photo, video or gif', 'tok.filename': 'Original media name',
      'ask.title': 'Ask where to save', 'ask.desc': 'Show Chrome’s Save dialog for each file.',
      'thumb.title': 'Save video thumbnail', 'thumb.desc': 'Adds the cover image next to videos and GIFs.',
      'multi.title': 'Posts with several media', 'multi.desc': 'You can always right-click the button to pick items.',
      'multi.all': 'Download all', 'multi.menu': 'Let me choose',
      'reveal.title': 'Auto-reveal sensitive media', 'reveal.desc': 'Clicks “View” on hidden media for you.',
      'sc.title': 'Keyboard shortcut', 'sc.desc': 'Hover a post and press the key.',
      'sc.key': 'Current key', 'sc.change': 'Change', 'sc.press': 'Press keys…', 'sc.record': 'Press a new combination',
      'sc.browser': 'Browser shortcut', 'sc.browserDesc': 'Works anywhere in Chrome.', 'sc.open': 'Open',

      'ap.lang': 'Language', 'ap.langDesc': 'Language of the extension.', 'lang.system': 'System',
      'ap.mode': 'Theme', 'ap.modeDesc': 'Light, dark, or follow your system.',
      'mode.light': 'Light', 'mode.dark': 'Dark', 'mode.system': 'System',
      'ap.color': 'Theme color', 'ap.colorDesc': 'Pick a color, or let Material You choose one.',
      'color.dynamic': 'Material You (system color)',
      'color.red': 'Red', 'color.pink': 'Pink', 'color.purple': 'Purple', 'color.deepPurple': 'Deep purple', 'color.indigo': 'Indigo',
      'color.blue': 'Blue', 'color.lightBlue': 'Light blue', 'color.cyan': 'Cyan', 'color.teal': 'Teal', 'color.green': 'Green',
      'color.lightGreen': 'Light green', 'color.lime': 'Lime', 'color.yellow': 'Yellow', 'color.amber': 'Amber', 'color.orange': 'Orange',
      'color.deepOrange': 'Deep orange', 'color.brown': 'Brown', 'color.blueGrey': 'Blue grey',
      'ap.size': 'Text size', 'ap.sizeDesc': 'Scales the whole extension.',
      'size.small': 'Small', 'size.medium': 'Medium', 'size.large': 'Large',
      'ap.font': 'Use system font', 'ap.fontDesc': 'Off uses the Google Sans Flex font.',

      'act.empty': 'All good', 'act.emptyDesc': 'Errors and retries show up here.',
      'act.clear': 'Clear', 'act.copy': 'Copy report',
      'act.race': 'Other download managers can interfere. Turn them off for X if downloads fail.',
      'lvl.error': 'Error', 'lvl.warning': 'Warning', 'lvl.info': 'Info',
      'log.SERVER_FORBIDDEN': 'The media link was refused or expired.', 'log.SERVER_BAD_CONTENT': 'The file no longer exists.',
      'log.SERVER_FAILED': 'The server returned an error.', 'log.NETWORK': 'Network problem.',
      'log.FILE': 'Couldn’t write the file (permission, name or disk space).', 'log.USER_CANCELED': 'Download cancelled.',
      'log.NO_MEDIA': 'No media found in the post.', 'log.LOOKUP': 'Couldn’t look up the post. It may be private or deleted.',
      'log.RETRY_OK': 'Link refreshed and retried.', 'log.UNKNOWN': 'Unexpected error.',

      'ab.tagline': 'Download X videos and images in one click.', 'ab.version': 'Version',
      'ab.author': 'Author', 'ab.ai': 'AI support', 'ab.license': 'Open source', 'ab.licenseDesc': 'Free to use, fork and improve (MIT).',
      'ab.local': 'Runs on your device. No accounts, no tracking.', 'ab.data': 'Your settings',
      'bk.export': 'Export settings', 'bk.exportDesc': 'Save them to a JSON file.', 'bk.exportBtn': 'Export',
      'bk.import': 'Import settings', 'bk.importDesc': 'Load a file you exported before.', 'bk.importBtn': 'Import',
      'ab.reset': 'Reset settings', 'ab.resetDesc': 'Restore every option to default.', 'ab.resetBtn': 'Reset',
      'dlg.resetTitle': 'Reset all settings?', 'dlg.resetBody': 'Every option returns to its default. Your activity log is kept.', 'dlg.cancel': 'Cancel',

      'popup.enable': 'Download button', 'popup.on': 'On', 'popup.off': 'Off',
      'popup.settings': 'Settings', 'popup.settingsDesc': 'Folder, file name, theme and more',
      'popup.errors': '{n} recent error(s)', 'popup.view': 'View',
      'tip.title': 'Quick start', 'tip.body': 'Click the download icon on a post, or hover it and press {key}. Right-click to pick items.', 'tip.ok': 'Got it',

      'toast.copied': 'Report copied', 'toast.imported': 'Settings imported', 'toast.reset': 'Settings reset',
      'err.import': 'Not a valid settings file.', 'err.save': 'Couldn’t save. Please try again.',
      'warn.xkey': '“{key}” is also an X shortcut and will be overridden. Add Alt or Ctrl.',
      'warn.shortcutPage': 'Open chrome://extensions/shortcuts manually.',
      'warn.chromeSettings': 'Open chrome://settings/downloads manually.',

      'btn.download': 'Download media', 'tip.rightClick': 'Right-click to choose',
      'menu.all': 'Download all ({n})', 'menu.photo': 'Photo {n}', 'menu.video': 'Video {n}', 'menu.gif': 'GIF {n}', 'menu.quote': 'Quoted post',
      'toast.none': 'No media found in this post', 'toast.fail': 'Download failed. Try again.'
    },
    vi: {
      'nav.download': 'Tải xuống', 'nav.appearance': 'Giao diện', 'nav.activity': 'Nhật ký', 'nav.about': 'Giới thiệu',
      'app.settings': 'Cài đặt', 'autosave': 'Đã lưu',

      'grp.save': 'Lưu tệp', 'grp.behavior': 'Hành vi', 'grp.shortcut': 'Phím tắt',
      'path.title': 'Thư mục lưu', 'path.desc': 'Thư mục con trong Downloads. Để trống để lưu vào Downloads.',
      'path.abs': 'Không dùng đường dẫn tuyệt đối. Hãy dùng thư mục con hoặc bật “Hỏi nơi lưu”.',
      'path.chrome': 'Đổi thư mục Downloads của Chrome',
      'file.title': 'Tên tệp', 'file.desc': 'Ví dụ: {name}', 'file.template': 'Mẫu tên tệp',
      'file.help': 'Kết hợp token và văn bản. Dùng “/” để tạo thư mục. Phần mở rộng tự thêm.',
      'file.tokens': 'Bấm token để chèn', 'file.reset': 'Đặt lại',
      'tok.username': 'Tên tài khoản', 'tok.name': 'Tên hiển thị', 'tok.tweetId': 'ID bài đăng', 'tok.index': 'Số thứ tự media',
      'tok.date': 'Ngày đăng (YYYYMMDD)', 'tok.time': 'Giờ đăng (HHmmss)', 'tok.text': 'Vài chữ đầu của bài đăng',
      'tok.type': 'photo, video hoặc gif', 'tok.filename': 'Tên gốc của media',
      'ask.title': 'Hỏi nơi lưu', 'ask.desc': 'Hiện hộp thoại Lưu của Chrome cho mỗi tệp.',
      'thumb.title': 'Tải ảnh bìa video', 'thumb.desc': 'Lưu thêm ảnh bìa cạnh video và GIF.',
      'multi.title': 'Bài có nhiều media', 'multi.desc': 'Luôn có thể bấm chuột phải vào nút để chọn từng mục.',
      'multi.all': 'Tải tất cả', 'multi.menu': 'Cho tôi chọn',
      'reveal.title': 'Tự hiện nội dung nhạy cảm', 'reveal.desc': 'Tự bấm “Xem” trên media bị ẩn.',
      'sc.title': 'Phím tắt', 'sc.desc': 'Rê chuột lên bài đăng rồi nhấn phím.',
      'sc.key': 'Phím hiện tại', 'sc.change': 'Đổi', 'sc.press': 'Nhấn phím…', 'sc.record': 'Nhấn tổ hợp phím mới',
      'sc.browser': 'Phím tắt trình duyệt', 'sc.browserDesc': 'Dùng được ở mọi nơi trong Chrome.', 'sc.open': 'Mở',

      'ap.lang': 'Ngôn ngữ', 'ap.langDesc': 'Ngôn ngữ của extension.', 'lang.system': 'Hệ thống',
      'ap.mode': 'Chế độ giao diện', 'ap.modeDesc': 'Sáng, tối hoặc theo hệ thống.',
      'mode.light': 'Sáng', 'mode.dark': 'Tối', 'mode.system': 'Hệ thống',
      'ap.color': 'Màu chủ đề', 'ap.colorDesc': 'Chọn một màu, hoặc để Material You tự chọn.',
      'color.dynamic': 'Material You (màu hệ thống)',
      'color.red': 'Đỏ', 'color.pink': 'Hồng', 'color.purple': 'Tím', 'color.deepPurple': 'Tím đậm', 'color.indigo': 'Chàm',
      'color.blue': 'Xanh dương', 'color.lightBlue': 'Xanh da trời', 'color.cyan': 'Lục lam', 'color.teal': 'Xanh mòng két', 'color.green': 'Xanh lá',
      'color.lightGreen': 'Xanh lá nhạt', 'color.lime': 'Vàng chanh', 'color.yellow': 'Vàng', 'color.amber': 'Hổ phách', 'color.orange': 'Cam',
      'color.deepOrange': 'Cam đậm', 'color.brown': 'Nâu', 'color.blueGrey': 'Xám xanh',
      'ap.size': 'Cỡ chữ', 'ap.sizeDesc': 'Phóng to/thu nhỏ toàn bộ extension.',
      'size.small': 'Nhỏ', 'size.medium': 'Vừa', 'size.large': 'Lớn',
      'ap.font': 'Dùng font hệ thống', 'ap.fontDesc': 'Tắt để dùng font Google Sans Flex.',

      'act.empty': 'Mọi thứ đều ổn', 'act.emptyDesc': 'Lỗi và lần thử lại sẽ hiện ở đây.',
      'act.clear': 'Xoá', 'act.copy': 'Sao chép báo cáo',
      'act.race': 'Extension tải xuống khác có thể gây xung đột. Hãy tắt chúng trên X nếu tải lỗi.',
      'lvl.error': 'Lỗi', 'lvl.warning': 'Cảnh báo', 'lvl.info': 'Thông tin',
      'log.SERVER_FORBIDDEN': 'Liên kết media bị từ chối hoặc đã hết hạn.', 'log.SERVER_BAD_CONTENT': 'Tệp không còn tồn tại.',
      'log.SERVER_FAILED': 'Máy chủ trả về lỗi.', 'log.NETWORK': 'Sự cố mạng.',
      'log.FILE': 'Không ghi được tệp (quyền, tên tệp hoặc dung lượng ổ đĩa).', 'log.USER_CANCELED': 'Đã huỷ tải xuống.',
      'log.NO_MEDIA': 'Không tìm thấy media trong bài đăng.', 'log.LOOKUP': 'Không tra cứu được bài đăng. Có thể bài riêng tư hoặc đã xoá.',
      'log.RETRY_OK': 'Đã làm mới liên kết và thử lại.', 'log.UNKNOWN': 'Lỗi không xác định.',

      'ab.tagline': 'Tải video và ảnh từ X chỉ với một cú nhấp.', 'ab.version': 'Phiên bản',
      'ab.author': 'Tác giả', 'ab.ai': 'AI hỗ trợ', 'ab.license': 'Mã nguồn mở', 'ab.licenseDesc': 'Tự do sử dụng, fork và cải tiến (MIT).',
      'ab.local': 'Chạy ngay trên máy bạn. Không tài khoản, không theo dõi.', 'ab.data': 'Cài đặt của bạn',
      'bk.export': 'Xuất cài đặt', 'bk.exportDesc': 'Lưu ra tệp JSON.', 'bk.exportBtn': 'Xuất',
      'bk.import': 'Nhập cài đặt', 'bk.importDesc': 'Nạp từ tệp đã xuất trước đó.', 'bk.importBtn': 'Nhập',
      'ab.reset': 'Đặt lại cài đặt', 'ab.resetDesc': 'Khôi phục mọi tuỳ chọn về mặc định.', 'ab.resetBtn': 'Đặt lại',
      'dlg.resetTitle': 'Đặt lại toàn bộ cài đặt?', 'dlg.resetBody': 'Mọi tuỳ chọn về mặc định. Nhật ký vẫn được giữ.', 'dlg.cancel': 'Huỷ',

      'popup.enable': 'Nút tải xuống', 'popup.on': 'Bật', 'popup.off': 'Tắt',
      'popup.settings': 'Cài đặt', 'popup.settingsDesc': 'Thư mục, tên tệp, giao diện và hơn thế',
      'popup.errors': '{n} lỗi gần đây', 'popup.view': 'Xem',
      'tip.title': 'Bắt đầu nhanh', 'tip.body': 'Bấm biểu tượng tải trên bài đăng, hoặc rê chuột lên bài rồi nhấn {key}. Bấm chuột phải để chọn từng mục.', 'tip.ok': 'Đã hiểu',

      'toast.copied': 'Đã sao chép báo cáo', 'toast.imported': 'Đã nhập cài đặt', 'toast.reset': 'Đã đặt lại cài đặt',
      'err.import': 'Không phải tệp cài đặt hợp lệ.', 'err.save': 'Không lưu được. Vui lòng thử lại.',
      'warn.xkey': '“{key}” cũng là phím tắt của X và sẽ bị ghi đè. Hãy thêm Alt hoặc Ctrl.',
      'warn.shortcutPage': 'Hãy tự mở chrome://extensions/shortcuts.',
      'warn.chromeSettings': 'Hãy tự mở chrome://settings/downloads.',

      'btn.download': 'Tải media', 'tip.rightClick': 'Chuột phải để chọn',
      'menu.all': 'Tải tất cả ({n})', 'menu.photo': 'Ảnh {n}', 'menu.video': 'Video {n}', 'menu.gif': 'GIF {n}', 'menu.quote': 'Bài được trích dẫn',
      'toast.none': 'Không tìm thấy media trong bài này', 'toast.fail': 'Tải xuống thất bại. Hãy thử lại.'
    }
  };

  // 'system' → ngôn ngữ giao diện của trình duyệt
  const lang = (S) => {
    if (S && (S.language === 'en' || S.language === 'vi')) return S.language;
    const ui = (globalThis.chrome && chrome.i18n && chrome.i18n.getUILanguage && chrome.i18n.getUILanguage()) || navigator.language || 'en';
    return String(ui).toLowerCase().startsWith('vi') ? 'vi' : 'en';
  };

  const t = (l, key, vars) => {
    let s = (I18N[l] && I18N[l][key]) || I18N.en[key] || key;
    if (vars) for (const k in vars) s = s.split(`{${k}}`).join(vars[k]);
    return s;
  };

  // Chuyển mã lỗi (chrome.downloads / nội bộ) thành khoá i18n
  const logKey = (code) => {
    const c = String(code || '');
    if (/^NETWORK_/.test(c)) return 'log.NETWORK';
    if (/^FILE_/.test(c)) return 'log.FILE';
    return I18N.en['log.' + c] ? 'log.' + c : 'log.UNKNOWN';
  };

  // ---------- tên tệp / thư mục ----------
  const sanitize = (s) =>
    String(s ?? '').replace(/\s+/g, ' ').replace(/[<>:"\\|?*\u0000-\u001f]/g, '_').trim();

  function renderParts(tpl, c) {
    let d = c.createdAt ? new Date(c.createdAt) : new Date();
    if (isNaN(d)) d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    const map = {
      username: c.username, name: c.name, tweetId: c.tweetId, index: c.index,
      date: `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`,
      time: `${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`,
      text: (c.text || '').replace(/https?:\/\/\S+/g, '').trim().slice(0, 40),
      type: c.type, filename: c.filename
    };
    const raw = String(tpl || '').replace(/\{(\w+)\}/g, (_, k) =>
      k in map ? sanitize(map[k]).replace(/[\\/]/g, '_') : '');
    return raw.replace(/^\s*[a-zA-Z]:/, '').split(/[\\/]+/)
      .map((x) => sanitize(x).replace(/^\.+|[. ]+$/g, '')).filter(Boolean);
  }
  const isAbsolutePath = (v) => /^\s*([a-zA-Z]:|[\\/]|~)/.test(String(v || ''));
  function buildFilename(tpl, c) {
    const parts = renderParts(tpl, c);
    return parts.length ? parts.join('/') : `${c.username || 'x'}-${c.tweetId}-${c.index}`;
  }
  // Thư mục con bên trong Downloads ('' nếu để trống); luôn là đường dẫn tương đối
  const buildFolder = (tpl, c) => renderParts(tpl, c).join('/');

  // Chuẩn hoá media entry của X/syndication về dạng gọn
  function slimMedia(m) {
    if (!m) return null;
    if (m.type === 'photo') return { type: 'photo', url: m.media_url_https, thumb: m.media_url_https };
    const v = (m.video_info?.variants || []).filter((x) => x.content_type === 'video/mp4')
      .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0))[0];
    return v ? { type: m.type === 'animated_gif' ? 'gif' : 'video', url: v.url, thumb: m.media_url_https } : null;
  }

  const isDarkMode = (S) => S.themeMode === 'dark' || (S.themeMode === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  const fmtShortcut = (sc) => [sc.ctrl && 'Ctrl', sc.alt && 'Alt', sc.shift && 'Shift', sc.label].filter(Boolean).join('+');

  // ---------- giao diện: màu M3, cỡ chữ, font ----------
  const FS = { small: 0.9, medium: 1, large: 1.12 };
  const FONT_M3E = '"Google Sans Flex Variable","Google Sans Flex","Google Sans",Roboto,system-ui,sans-serif';
  const FONT_SYS = 'system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif';

  // dyn: { seed, light, dark } — màu động đã sinh bởi trang cài đặt/popup, lưu ở storage.local
  function themeVars(S, dark, dyn) {
    const X = globalThis.XD;
    const useDyn = S.colorTheme === 'dynamic' && dyn && dyn.light && dyn.dark;
    const tok = useDyn ? X.unpackTokens(dark ? dyn.dark : dyn.light) : X.presetTokens(S.colorTheme === 'dynamic' ? 'blue' : S.colorTheme, dark);
    return { ...tok, '--xd-fs': String(FS[S.fontSize] || 1), '--xd-font': S.systemFont ? FONT_SYS : FONT_M3E };
  }
  function applyTheme(root, S, dark, dyn) {
    const v = themeVars(S, dark, dyn);
    for (const k in v) root.style.setProperty(k, v[k]);
    return v;
  }

  globalThis.XD = Object.assign(globalThis.XD || {}, {
    DEFAULTS, COLORS, I18N, lang, t, logKey, sanitize, buildFilename, buildFolder, isAbsolutePath, slimMedia,
    isDarkMode, fmtShortcut, themeVars, applyTheme
  });
})();
