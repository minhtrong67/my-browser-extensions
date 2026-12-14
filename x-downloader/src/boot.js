// Chạy đồng bộ trong <head>: áp dụng theme đã lưu trước khi vẽ trang để không bị nháy sáng/tối.
(() => {
  try {
    const c = JSON.parse(localStorage.getItem('xd-boot') || 'null');
    if (!c) return;
    const dark = c.mode === 'dark' || (c.mode === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    const r = document.documentElement, v = dark ? c.dark : c.light;
    for (const k in v) r.style.setProperty(k, v[k]);
    r.style.colorScheme = dark ? 'dark' : 'light';
  } catch (_) { /* dùng màu mặc định trong CSS */ }
})();
