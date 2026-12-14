// Dùng cho popup và trang cài đặt: áp dụng theme, màu động Material You, bộ nhớ đệm chống nháy.
(() => {
  const X = globalThis.XD;

  // Màu nhấn của hệ điều hành (CSS system color) — nguồn cho Material You
  function systemAccent() {
    try {
      if (!CSS.supports('color', 'AccentColor')) return null;
      const el = document.createElement('i');
      el.style.cssText = 'color:AccentColor;position:fixed;visibility:hidden';
      document.body.append(el);
      const m = getComputedStyle(el).color.match(/[\d.]+/g);
      el.remove();
      if (!m || m.length < 3) return null;
      return '#' + m.slice(0, 3).map((n) => Math.round(+n).toString(16).padStart(2, '0')).join('');
    } catch (_) { return null; }
  }

  // Trả về màu động đã lưu; nếu đang dùng Material You thì làm mới theo màu hệ thống
  async function getDyn(S) {
    let dyn;
    try { dyn = (await chrome.storage.local.get('dyn')).dyn; } catch (_) { /* bỏ qua */ }
    if (S.colorTheme !== 'dynamic' || !X.scheme) return dyn;
    const seed = systemAccent() || '#2196f3';
    if (!dyn || dyn.seed !== seed) {
      dyn = { seed, light: X.packTokens(X.scheme(seed, false)), dark: X.packTokens(X.scheme(seed, true)) };
      try { await chrome.storage.local.set({ dyn }); } catch (_) { /* bỏ qua */ }
    }
    return dyn;
  }

  // Áp dụng theme lên <html> và ghi cache cho lần mở sau
  function paint(S, dyn) {
    const dark = X.isDarkMode(S);
    const root = document.documentElement;
    X.applyTheme(root, S, dark, dyn);
    root.style.colorScheme = dark ? 'dark' : 'light';
    root.lang = X.lang(S);
    try {
      localStorage.setItem('xd-boot', JSON.stringify({
        mode: S.themeMode, light: X.themeVars(S, false, dyn), dark: X.themeVars(S, true, dyn)
      }));
    } catch (_) { /* bỏ qua */ }
    return dark;
  }

  X.page = { getDyn, paint };
})();
