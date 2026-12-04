const PANEL = { pinned: '#panelPinned', presets: '#panelPresets', custom: '#panelCustom' };
let cmds = {}, tab = 'presets', editId = null, recorded = '', recording = false, toastTimer = null, animate = true;

const keysOf = (it) => (it.kind === 'preset' ? cmds['open_' + it.id] : it.combo);

/* ---------- views / routing ---------- */
const currentView = () => (location.hash === '#settings' ? 'settings' : 'shortcuts');
function renderView() {
  const v = currentView();
  $('#viewShortcuts').hidden = v !== 'shortcuts';
  $('#viewSettings').hidden = v !== 'settings';
  $$('.nav-item').forEach((b) => (b.dataset.nav === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
  renderFab();
}

/* ---------- shortcut cards ---------- */
function iconBtn(attr, ic, label, extra = '') {
  return `<button class="icon-btn ${extra}" ${attr} title="${esc(label)}" aria-label="${esc(label)}">${icon(ic, 22)}</button>`;
}
function cardHtml(it, i) {
  const pinned = isPinned(it.id), pinLabel = t(pinned ? 'unpin' : 'pin');
  const acts = [iconBtn(`data-open="${esc(it.url)}"`, 'arrow-up-right', t('open'))];
  if (it.kind === 'preset') acts.push(`<button class="btn tonal sm" data-assign>${icon('keyboard', 18)}<span>${esc(t('assign'))}</span></button>`);
  else acts.push(iconBtn(`data-edit="${esc(it.id)}"`, 'pencil', t('edit')), iconBtn(`data-del="${esc(it.id)}"`, 'trash-2', t('del'), 'danger'));
  return `<article class="card${pinned ? ' pinned' : ''}${animate ? ' enter' : ''}" style="view-transition-name:c-${esc(it.id)};animation-delay:${Math.min(i, 12) * 30}ms">
    <div class="card-top">
      <div class="tile">${icon(it.icon, 24)}</div>
      <div class="info"><h3 title="${esc(it.title)}">${esc(it.title)}</h3><code>${esc(it.url)}</code></div>
      <button class="icon-btn" data-pin="${esc(it.id)}" aria-pressed="${pinned}" title="${esc(pinLabel)}" aria-label="${esc(pinLabel)}">${icon(pinned ? 'pin-fill' : 'pin', 22)}</button>
    </div>
    <div class="card-bottom"><div class="keys">${kbds(keysOf(it))}</div><div class="card-actions">${acts.join('')}</div></div>
  </article>`;
}
function renderEmpty(count) {
  const box = $('#empty');
  const noPinned = tab === 'pinned' && !S.pinned.length;
  const noCustoms = tab === 'custom' && !S.customs.length;
  box.hidden = count > 0 && !noPinned && !noCustoms;
  if (box.hidden) return;
  if (noPinned) box.innerHTML = `<div class="cookie">${icon('pin', 44)}</div><b>${esc(t('pinnedEmptyTitle'))}</b><span>${esc(t('pinnedEmpty'))}</span>`;
  else if (noCustoms) box.innerHTML = `<div class="cookie">${icon('star', 44)}</div><b>${esc(t('customEmptyTitle'))}</b><span>${esc(t('customEmpty'))}</span><button class="btn filled lg" data-add style="margin-top:16px">${icon('plus', 22)}<span>${esc(t('add'))}</span></button>`;
  else box.innerHTML = `<div class="cookie">${icon('search-x', 44)}</div><b>${esc(t('noResults'))}</b><span>${esc(t('noResultsHint'))}</span>`;
}
function renderLists() {
  const q = $('#q').value.trim().toLowerCase();
  const f = (it) => matches(q, ...it.hay);
  const all = allItems();
  const sets = { pinned: pinnedItems(all).filter(f), presets: all.built.filter(f), custom: all.custom.filter(f) };
  const fid = document.activeElement && document.activeElement.dataset.pin;
  $('#pinnedGrid').innerHTML = sets.pinned.map(cardHtml).join('');
  $('#presetGrid').innerHTML = sets.presets.map(cardHtml).join('');
  $('#customGrid').innerHTML = sets.custom.map(cardHtml).join('');
  animate = false;
  if (fid) { const b = $(`${PANEL[tab]} [data-pin="${CSS.escape(fid)}"]`); if (b) b.focus(); }   // keep focus on the toggled pin
  $('#clear').hidden = !q;
  renderEmpty(sets[tab].length);
}
function renderFab() {
  $('#addBtn').hidden = currentView() !== 'shortcuts' || tab !== 'custom' || !S.customs.length;
  document.body.classList.toggle('has-fab', !$('#addBtn').hidden);
}
function renderTabs() {
  $$('#tabs .seg-btn').forEach((b) => { b.setAttribute('aria-selected', String(b.dataset.tab === tab)); });
  $('#pinCount').textContent = S.pinned.length; $('#pinCount').hidden = !S.pinned.length;
  $('#panelPinned').hidden = tab !== 'pinned';
  $('#panelPresets').hidden = tab !== 'presets';
  $('#panelCustom').hidden = tab !== 'custom';
  $('#customGrid').hidden = !S.customs.length;
  renderFab();
}

/* ---------- settings ---------- */
function renderSettings() {
  $$('[data-seg]').forEach((b) => b.setAttribute('aria-checked', String(S[b.dataset.seg] === b.dataset.val)));
  $$('#themes .theme-opt').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.themeV === S.theme)));
}
function renderAll() {
  applyTheme(); applyI18n(); renderView(); renderTabs(); renderLists(); renderSettings(); renderRec();
}

/* ---------- snackbar ---------- */
function toast(msg, actionLabel, onAction) {
  clearTimeout(toastTimer);
  const host = $('#toastHost');
  host.innerHTML = `<div class="toast" role="status"><span>${esc(msg)}</span>${actionLabel ? `<button class="btn text inv" id="toastAct">${esc(actionLabel)}</button>` : ''}</div>`;
  if (actionLabel) $('#toastAct').onclick = () => { host.innerHTML = ''; onAction(); };
  toastTimer = setTimeout(hideToast, 5000);
}
function hideToast() {
  const el = $('.toast'); if (!el) return;
  if (reduceMotion()) { el.remove(); return; }
  el.classList.add('out'); setTimeout(() => el.remove(), 200);
}

/* ---------- dialog ---------- */
function renderRec() {
  const r = $('#rec');
  r.classList.toggle('live', recording);
  r.innerHTML = recording ? esc(t('recLive')) : recorded ? kbds(recorded) : esc(t('recIdle'));
}
function openDlg(item) {
  editId = item ? item.id : null;
  $('#dlgTitle').textContent = t(item ? 'editTitle' : 'newTitle');
  $('#fLabel').value = item ? item.label : '';
  $('#fUrl').value = item ? item.url : '';
  recorded = item ? item.combo : ''; recording = false; $('#err').textContent = '';
  renderRec(); $('#dlg').showModal(); $('#fLabel').focus();
}
function closeDlg(after) {
  const dlg = $('#dlg');
  if (!dlg.open) return;
  const done = () => { dlg.close(); dlg.classList.remove('closing'); if (after) after(); };
  if (reduceMotion()) return done();
  dlg.classList.add('closing'); setTimeout(done, 180);
}
function submitDlg() {
  const url = $('#fUrl').value.trim();
  const label = $('#fLabel').value.trim() || url;
  const fail = (k) => { $('#err').textContent = t(k); };
  if (!/^(chrome|https?):\/\/\S+/i.test(url)) return fail('eUrl');
  if (!/^(Ctrl|Alt|Shift|Meta)\+/.test(recorded)) return fail('eKeys');
  if (S.customs.some((c) => c.combo === recorded && c.id !== editId)) return fail('eDup');
  const item = { id: editId || 'c' + Date.now(), label, url, combo: recorded };
  const wasEdit = !!editId;
  save({ customs: wasEdit ? S.customs.map((c) => (c.id === editId ? item : c)) : [...S.customs, item] });
  closeDlg(() => vt(() => { renderTabs(); renderLists(); }));
  toast(t(wasEdit ? 'toastSaved' : 'toastAdded'));
}
$('#rec').addEventListener('click', () => { recording = true; renderRec(); $('#rec').focus(); });
$('#rec').addEventListener('blur', () => { recording = false; renderRec(); });
$('#rec').addEventListener('keydown', (e) => {
  if (!recording) return;
  e.preventDefault(); e.stopPropagation();
  if (e.key === 'Escape') { recording = false; renderRec(); return; }
  const c = combo(e);
  if (c) { recorded = c; recording = false; renderRec(); }
});
$('#dlg').addEventListener('cancel', (e) => { e.preventDefault(); if (!recording) closeDlg(); });
$('#dlg').addEventListener('click', (e) => { if (e.target === $('#dlg')) closeDlg(); });
['#fLabel', '#fUrl'].forEach((s) => $(s).addEventListener('keydown', (e) => { if (e.key === 'Enter') submitDlg(); }));
$('#cancel').onclick = () => closeDlg();
$('#save').onclick = submitDlg;

/* ---------- events ---------- */
const openChromeShortcuts = () => chrome.tabs.create({ url: 'chrome://extensions/shortcuts' });
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.pin) {
    const id = d.pin, was = isPinned(id);
    togglePin(id);
    vt(() => { renderTabs(); renderLists(); popIcon($(`${PANEL[tab]} [data-pin="${CSS.escape(id)}"]`)); });
    toast(t(was ? 'toastUnpinned' : 'toastPinned'));
  }
  else if (d.open) openUrl(d.open);
  else if ('assign' in d || b.id === 'openShortcuts' || b.id === 'openShortcuts2') openChromeShortcuts();
  else if (d.edit) openDlg(S.customs.find((c) => c.id === d.edit));
  else if (d.del) {
    const idx = S.customs.findIndex((c) => c.id === d.del);
    const item = S.customs[idx], pinIdx = S.pinned.indexOf(d.del);
    save({ customs: S.customs.filter((c) => c.id !== d.del), pinned: S.pinned.filter((x) => x !== d.del) });
    vt(() => { renderTabs(); renderLists(); });
    toast(t('toastDeleted'), t('undo'), () => {
      const next = [...S.customs]; next.splice(Math.min(idx, next.length), 0, item);
      const pins = [...S.pinned]; if (pinIdx >= 0) pins.splice(Math.min(pinIdx, pins.length), 0, d.del);
      save({ customs: next, pinned: pins });
      vt(() => { renderTabs(); renderLists(); });
    });
  }
  else if ('add' in d || b.id === 'addBtn') openDlg(null);
  else if (d.tab) { tab = d.tab; animate = true; renderTabs(); renderLists(); }
  else if (d.nav) { location.hash = d.nav === 'settings' ? '#settings' : '#shortcuts'; }
  else if (d.themeV) { save({ theme: d.themeV }); vt(() => { applyTheme(); renderSettings(); }, 'fade'); }
  else if (d.seg) {
    save({ [d.seg]: d.val });
    if (d.seg === 'lang') vt(renderAll, 'fade'); else renderSettings();
  }
  else if (b.id === 'clear') { $('#q').value = ''; animate = true; renderLists(); $('#q').focus(); }
});
window.addEventListener('hashchange', renderView);
$('#q').addEventListener('input', () => { animate = true; renderLists(); });
$('#q').addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#q').value) { $('#q').value = ''; renderLists(); e.stopPropagation(); } });
document.addEventListener('keydown', (e) => {
  const typing = /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName);
  if (((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) && currentView() === 'shortcuts' && !$('#dlg').open) {
    e.preventDefault(); $('#q').focus(); $('#q').select();
  }
});

async function refreshCmds() {
  cmds = Object.fromEntries((await chrome.commands.getAll()).map((c) => [c.name, c.shortcut]));
  renderLists();
}
window.addEventListener('focus', refreshCmds);
watchSettings(() => renderAll());
initToTop($('#toTop'));

(async () => {
  hydrateIcons();
  $('#ver').textContent = chrome.runtime.getManifest().version;
  await loadSettings();
  cmds = Object.fromEntries((await chrome.commands.getAll()).map((c) => [c.name, c.shortcut]));
  renderAll();
})();
