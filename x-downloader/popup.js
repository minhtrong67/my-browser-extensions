(() => {
  const X = XD;
  const { DEFAULTS, t } = X;
  const $ = (s) => document.querySelector(s);
  const IDS = ['enabled', 'autoReveal', 'downloadThumbnail', 'shortcutEnabled'];
  let S, dyn, unread = 0;
  const L = (k, v) => t(X.lang(S), k, v);
  const toast = X.createToaster();
  X.initTooltips();

  function render() {
    X.page.paint(S, dyn);
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = L(el.dataset.i18n); });
    $('#ver').textContent = 'v' + chrome.runtime.getManifest().version;
    $('#scDesc').textContent = X.fmtShortcut(S.shortcut);
    $('#tipText').textContent = L('tip.body', { key: X.fmtShortcut(S.shortcut) });
    $('#tipBar').hidden = !!S.onboarded;
    $('#errBar').hidden = unread <= 0;
    $('#errText').textContent = L('popup.errors', { n: unread });
    $('#state').textContent = L(S.enabled ? 'popup.on' : 'popup.off');
    $('#heroToggle').classList.toggle('on', !!S.enabled);
    for (const id of IDS) $('#' + id).checked = !!S[id];
    // các tuỳ chọn phụ chỉ có tác dụng khi nút tải đang bật
    document.querySelectorAll('[data-dep]').forEach((row) => {
      row.classList.toggle('dim', !S.enabled);
      row.querySelector('input').disabled = !S.enabled;
    });
  }

  const openSettings = (hash) => {
    chrome.tabs.create({ url: chrome.runtime.getURL('options.html' + (hash || '')) });
    window.close();
  };

  (async () => {
    S = await chrome.storage.sync.get(DEFAULTS);
    dyn = await X.page.getDyn(S);
    try { unread = (await chrome.storage.local.get('unread')).unread || 0; } catch (_) { unread = 0; }
    X.hydrate();
    render();

    for (const id of IDS) {
      $('#' + id).addEventListener('change', async (e) => {
        S[id] = e.target.checked;
        render();
        try { await chrome.storage.sync.set({ [id]: S[id] }); }
        catch (_) { toast(L('err.save'), 'error'); }
      });
    }
    $('#tipOk').addEventListener('click', async () => {
      S.onboarded = true; render();
      try { await chrome.storage.sync.set({ onboarded: true }); } catch (_) { /* bỏ qua */ }
    });
    $('#errView').addEventListener('click', () => openSettings('#activity'));
    const nav = $('#openSettings');
    nav.addEventListener('click', () => openSettings());
    nav.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSettings(); } });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (S.themeMode === 'system') render(); });
  })();
})();
