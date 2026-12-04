/* Shared helpers for popup + options pages */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const S = {
  lang: 'auto',       // 'auto' (system) | 'en' | 'vi'
  theme: 'auto',      // 'auto' (system) | 'light' | 'dark'
  openIn: 'new',      // 'new' | 'current'
  customs: [],
  pinned: []          // ids of pinned shortcuts (preset id or custom id), in pin order
};
const sysLang = () => ((navigator.language || '').toLowerCase().startsWith('vi') ? 'vi' : 'en');
const lang = () => (S.lang === 'auto' ? sysLang() : S.lang);
const t = (k) => (T[lang()] && T[lang()][k]) || T.en[k] || k;

const darkMQ = matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  const dark = S.theme === 'dark' || (S.theme === 'auto' && darkMQ.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
}
darkMQ.addEventListener('change', applyTheme);

function applyI18n(root = document) {
  document.documentElement.lang = lang();
  $$('[data-i18n]', root).forEach((e) => (e.textContent = t(e.dataset.i18n)));
  $$('[data-i18n-ph]', root).forEach((e) => (e.placeholder = t(e.dataset.i18nPh)));
  $$('[data-i18n-title]', root).forEach((e) => { e.title = t(e.dataset.i18nTitle); e.setAttribute('aria-label', e.title); });
  document.title = t('appName');
}

function mirror() {
  try { localStorage.setItem('theme', S.theme); localStorage.setItem('lang', S.lang); } catch (e) { /* ignore */ }
}
function save(o) { Object.assign(S, o); mirror(); return chrome.storage.sync.set(o); }

async function loadSettings() {
  const stored = await chrome.storage.sync.get({ ...S });
  Object.assign(S, stored);
  mirror(); applyTheme();
}
function watchSettings(cb) {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return;
    let dirty = false;   // ignore echoes of this page's own saves (already rendered)
    for (const k of Object.keys(changes)) {
      if (!(k in S)) continue;
      const v = changes[k].newValue ?? S[k];
      if (JSON.stringify(v) !== JSON.stringify(S[k])) { S[k] = v; dirty = true; }
    }
    if (!dirty) return;
    mirror(); applyTheme(); cb(Object.keys(changes));
  });
}

function kbds(sc) {
  if (!sc) return `<span class="unset">${esc(t('notSet'))}</span>`;
  return (sc.includes('+') ? sc.split('+') : [...sc]).map((p) => `<kbd>${esc(p)}</kbd>`).join('');
}
function combo(e) {
  if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return null;
  const p = [];
  if (e.ctrlKey) p.push('Ctrl'); if (e.altKey) p.push('Alt'); if (e.shiftKey) p.push('Shift'); if (e.metaKey) p.push('Meta');
  let k = e.code || '';
  if (/^Key[A-Z]$/.test(k)) k = k.slice(3); else if (/^Digit\d$/.test(k)) k = k.slice(5); else k = e.key.length === 1 ? e.key.toUpperCase() : e.key;
  p.push(k);
  return p.join('+');
}
const openUrl = (url) => chrome.runtime.sendMessage({ type: 'open', url });
const optionsUrl = (hash = '') => chrome.runtime.getURL('options.html') + hash;
const matches = (q, ...parts) => !q || parts.join(' ').toLowerCase().includes(q);

/* ---------- Unified shortcut items + pinning ---------- */
function allItems() {
  const built = PRESETS.map((p) => ({ id: p.id, kind: 'preset', title: p[lang()], url: p.url, icon: p.icon, hay: [p.en, p.vi, p.url] }));
  const custom = S.customs.map((c) => ({ id: c.id, kind: 'custom', title: c.label, url: c.url, icon: 'star', combo: c.combo, hay: [c.label, c.url] }));
  return { built, custom };
}
const isPinned = (id) => S.pinned.includes(id);
function pinnedItems(all) {
  const byId = new Map([...all.built, ...all.custom].map((x) => [x.id, x]));
  return S.pinned.map((id) => byId.get(id)).filter(Boolean);
}
function togglePin(id) {
  return save({ pinned: isPinned(id) ? S.pinned.filter((x) => x !== id) : [...S.pinned, id] });
}

/* ---------- Motion helpers ---------- */
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/* View Transition: kind "list" morphs named elements, "fade" cross-fades the page. Falls back to a plain update. */
function vt(fn, kind = 'list') {
  if (!document.startViewTransition || reduceMotion()) return fn();
  const root = document.documentElement;
  root.dataset.vt = kind;
  const tr = document.startViewTransition(fn);
  tr.finished.finally(() => { delete root.dataset.vt; });
  return tr;
}
/* Material ripple on pointer press */
const RIPPLE = '.btn,.icon-btn,.seg-btn,.nav-item,.fab,.theme-opt,.row-main,.to-top';
document.addEventListener('pointerdown', (e) => {
  if (e.button || reduceMotion()) return;
  const el = e.target.closest(RIPPLE); if (!el) return;
  let host = el.querySelector(':scope > .rip');
  if (!host) { host = document.createElement('span'); host.className = 'rip'; el.appendChild(host); }
  const r = el.getBoundingClientRect(), d = Math.hypot(r.width, r.height) * 2;
  const dot = document.createElement('i');
  dot.style.cssText = `left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px;width:${d}px;height:${d}px`;
  host.appendChild(dot);
  dot.addEventListener('animationend', () => dot.remove());
});
/* Back-to-top button: scroller is window or an element */
function initToTop(btn, scroller) {
  const target = scroller || window;
  const top = () => (scroller ? scroller.scrollTop : window.scrollY);
  const update = () => btn.classList.toggle('show', top() > 240);
  target.addEventListener('scroll', update, { passive: true });
  btn.addEventListener('click', () => target.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }));
  update();
}
const popIcon = (btn) => { if (btn && !reduceMotion()) { btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop'); } };
