// Thành phần giao diện dùng chung (Material 3 Expressive): toast, tooltip, menu, hộp thoại xác nhận.
// Màu/cỡ chữ/font lấy từ biến CSS đã được đặt trên <html>, nên các thành phần này không cần biết theme.
(() => {
  const X = globalThis.XD;
  const host = () => document.body || document.documentElement;
  const vw = () => document.documentElement.clientWidth || innerWidth;
  const vh = () => document.documentElement.clientHeight || innerHeight;

  // Đặt phần tử cố định gần một mục tiêu, luôn nằm trọn trong khung nhìn (lật lên/xuống khi thiếu chỗ).
  function place(el, r, { prefer = 'above', align = 'center', gap = 8 } = {}) {
    const m = 8, w = el.offsetWidth, h = el.offsetHeight, W = vw(), H = vh();
    const yAbove = r.top - gap - h, yBelow = r.bottom + gap;
    const fitsAbove = yAbove >= m, fitsBelow = yBelow + h <= H - m;
    const above = prefer === 'above' ? (fitsAbove || !fitsBelow) : (!fitsBelow && fitsAbove);
    const y = Math.max(m, Math.min(H - h - m, above ? yAbove : yBelow));
    const cx = r.left + r.width / 2;
    const x = Math.max(m, Math.min(W - w - m, align === 'end' ? r.right - w : cx - w / 2));
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    // gốc co giãn hướng về mục tiêu
    const ox = Math.max(0, Math.min(100, ((align === 'end' ? r.right - 16 : cx) - x) / w * 100));
    el.style.setProperty('--ox', ox + '%');
    el.style.setProperty('--oy', above ? '100%' : '0%');
    return above;
  }

  // ---------- toast (info / success / warning / error) ----------
  const TOAST_ICON = { info: 'info', success: 'circle-check', warning: 'triangle-alert', error: 'circle-alert' };
  function createToaster() {
    let el, timer;
    return function show(msg, variant = 'info', ms) {
      const h = host();
      if (!h) return;
      if (!el || !el.isConnected) { el = document.createElement('div'); el.className = 'xd-toast'; h.append(el); }
      el.dataset.variant = variant;
      el.setAttribute('role', variant === 'error' || variant === 'warning' ? 'alert' : 'status');
      const ico = document.createElement('span'); ico.className = 'xd-ico';
      ico.innerHTML = X.icon(TOAST_ICON[variant] || 'info');
      const tx = document.createElement('span'); tx.className = 'xd-msg'; tx.textContent = msg;
      el.replaceChildren(ico, tx);
      requestAnimationFrame(() => el.classList.add('show'));
      clearTimeout(timer);
      timer = setTimeout(() => el.classList.remove('show'), ms || (variant === 'error' || variant === 'warning' ? 5000 : 3000));
    };
  }

  // ---------- tooltip: gắn thuộc tính data-xd-tip ----------
  function initTooltips() {
    const SEL = '[data-xd-tip]';
    let tip, timer, cur;
    const hide = () => { clearTimeout(timer); cur = null; if (tip) tip.classList.remove('show'); };
    const show = (el) => {
      const text = el.getAttribute('data-xd-tip');
      if (!text || !el.isConnected) return;
      if (!tip || !tip.isConnected) {
        tip = document.createElement('div'); tip.className = 'xd-tip'; tip.setAttribute('role', 'tooltip');
        host().append(tip);
      }
      const visible = tip.classList.contains('show');
      cur = el;
      tip.textContent = text;
      tip.style.left = '0px'; tip.style.top = '0px';
      place(tip, el.getBoundingClientRect(), { prefer: 'above' });
      // đang hiện sẵn (chuyển giữa hai mục) thì chỉ dời chỗ, không nhấp nháy
      if (!visible) requestAnimationFrame(() => { if (cur === el) tip.classList.add('show'); });
    };
    const target = (e) => (e.target && e.target.closest ? e.target.closest(SEL) : null);
    document.addEventListener('mouseover', (e) => {
      const el = target(e);
      if (!el || el === cur) return;
      clearTimeout(timer);
      timer = setTimeout(() => show(el), tip && tip.classList.contains('show') ? 0 : 400);
    }, true);
    document.addEventListener('mouseout', (e) => {
      const el = target(e);
      if (el && !el.contains(e.relatedTarget)) hide();
    }, true);
    document.addEventListener('focusin', (e) => {
      const el = target(e);
      if (el && el.matches(':focus-visible')) show(el);
    }, true);
    document.addEventListener('focusout', hide, true);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); }, true);
    document.addEventListener('pointerdown', hide, true);
    window.addEventListener('scroll', hide, { capture: true, passive: true });
    window.addEventListener('resize', hide);
    window.addEventListener('blur', hide);
  }

  // ---------- menu ----------
  function createMenu() {
    let el = null;
    const close = () => {
      if (!el) return;
      const old = el; el = null;
      old.classList.remove('show');
      setTimeout(() => old.remove(), 160);
      document.removeEventListener('pointerdown', onOutside, true);
      document.removeEventListener('keydown', onKey, true);
      window.removeEventListener('resize', close);
    };
    const onOutside = (e) => { if (el && !el.contains(e.target)) close(); };
    const onKey = (e) => {
      if (!el) return;
      const its = [...el.querySelectorAll('.xd-mi')];
      const i = its.indexOf(document.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); its[(i + 1) % its.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); its[(i - 1 + its.length) % its.length].focus(); }
    };
    // rows: [{ label, sub?, thumb?, onPick }]
    function open(anchor, rows) {
      close();
      el = document.createElement('div');
      el.className = 'xd-menu';
      el.setAttribute('role', 'menu');
      rows.forEach((r, n) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'xd-mi'; b.setAttribute('role', 'menuitem');
        if (r.thumb) { const im = document.createElement('img'); im.src = r.thumb; im.alt = ''; im.referrerPolicy = 'no-referrer'; b.append(im); }
        else { const ic = document.createElement('span'); ic.className = 'xd-mi-ic'; ic.innerHTML = X.icon('download'); b.append(ic); }
        const tx = document.createElement('span'); tx.className = 'xd-mi-tx';
        const l1 = document.createElement('span'); l1.textContent = r.label; tx.append(l1);
        if (r.sub) { const l2 = document.createElement('small'); l2.textContent = r.sub; tx.append(l2); }
        b.append(tx);
        b.addEventListener('click', (e) => { e.stopPropagation(); close(); r.onPick(); });
        el.append(b);
        if (n === 0 && rows.length > 1) { const s = document.createElement('div'); s.className = 'xd-sep'; el.append(s); }
      });
      el.style.left = '0px'; el.style.top = '0px';
      host().append(el);
      place(el, anchor.getBoundingClientRect(), { prefer: 'below', align: 'end', gap: 6 });
      const menuEl = el;
      requestAnimationFrame(() => { if (el === menuEl) { el.classList.add('show'); const f = el.querySelector('.xd-mi'); if (f) f.focus({ preventScroll: true }); } });
      document.addEventListener('pointerdown', onOutside, true);
      document.addEventListener('keydown', onKey, true);
      window.addEventListener('resize', close);
    }
    return { open, close, isOpen: () => !!el };
  }

  // ---------- hộp thoại xác nhận: trả về Promise<boolean> ----------
  function confirmDialog({ title, body, ok, cancel, danger }) {
    return new Promise((resolve) => {
      const prev = document.activeElement;
      const scrim = document.createElement('div');
      scrim.className = 'xd-scrim';
      const dlg = document.createElement('div');
      dlg.className = 'xd-dialog';
      dlg.setAttribute('role', 'alertdialog'); dlg.setAttribute('aria-modal', 'true');
      dlg.setAttribute('aria-labelledby', 'xd-dlg-t'); dlg.setAttribute('aria-describedby', 'xd-dlg-b');
      dlg.innerHTML = '<h2 id="xd-dlg-t"></h2><p id="xd-dlg-b"></p><div class="xd-dlg-actions"><button type="button" class="xd-dlg-btn"></button><button type="button" class="xd-dlg-btn"></button></div>';
      dlg.querySelector('h2').textContent = title;
      dlg.querySelector('p').textContent = body;
      const [bNo, bYes] = dlg.querySelectorAll('button');
      bNo.textContent = cancel; bYes.textContent = ok;
      if (danger) bYes.classList.add('danger');
      const done = (v) => {
        document.removeEventListener('keydown', onKey, true);
        scrim.classList.remove('show');
        setTimeout(() => scrim.remove(), 220);
        if (prev && prev.focus) prev.focus();
        resolve(v);
      };
      const onKey = (e) => {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(false); }
        else if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === bNo ? bYes : bNo).focus(); }
      };
      bNo.addEventListener('click', () => done(false));
      bYes.addEventListener('click', () => done(true));
      scrim.addEventListener('pointerdown', (e) => { if (e.target === scrim) done(false); });
      scrim.append(dlg);
      host().append(scrim);
      document.addEventListener('keydown', onKey, true);
      requestAnimationFrame(() => { scrim.classList.add('show'); bYes.focus(); });
    });
  }

  Object.assign(X, { createToaster, initTooltips, createMenu, confirmDialog });
})();
