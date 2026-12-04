let cmds = {}, active = 0, flat = [];

const keysOf = (it) => (it.kind === 'preset' ? cmds['open_' + it.id] : it.combo);
const filt = (q) => (it) => matches(q, ...it.hay);

function rowHtml(it, idx) {
  const pinned = isPinned(it.id), keys = keysOf(it), label = t(pinned ? 'unpin' : 'pin');
  return `<li class="row${pinned ? ' pinned' : ''}" data-i="${idx}" data-id="${esc(it.id)}" style="view-transition-name:r-${esc(it.id)}">
    <button class="row-main" data-url="${esc(it.url)}">
      <span class="tile">${icon(it.icon, 22)}</span>
      <span class="info"><b title="${esc(it.title)}">${esc(it.title)}</b><small>${esc(it.url)}</small></span>
      <span class="keys">${keys ? kbds(keys) : ''}</span>
    </button>
    <button class="icon-btn pin" data-pin="${esc(it.id)}" aria-pressed="${pinned}" title="${esc(label)}" aria-label="${esc(label)}">${icon(pinned ? 'pin-fill' : 'pin', 22)}</button>
  </li>`;
}
function section(title, list, iconName) {
  if (!list.length) return '';
  return `<section><h2 class="sec-title">${iconName ? icon(iconName, 16) : ''}${esc(title)}</h2><ul class="seg-list">${list.map((it) => rowHtml(it, flat.push(it) - 1)).join('')}</ul></section>`;
}
function render() {
  const q = $('#q').value.trim().toLowerCase();
  const all = allItems(), f = filt(q);
  const pinned = pinnedItems(all).filter(f);
  const rest = (list) => list.filter((it) => f(it) && !isPinned(it.id));
  flat = [];
  let html = section(t('tabPinned'), pinned, 'pin-fill') + section(t('tabPresets'), rest(all.built)) + section(t('tabCustom'), rest(all.custom));
  if (!flat.length) html = `<div class="empty"><div class="cookie">${icon('search-x', 36)}</div><b>${esc(t('noResults'))}</b><span>${esc(t('noResultsHint'))}</span></div>`;
  const keep = $('#list').scrollTop, fid = document.activeElement && document.activeElement.dataset.pin;
  $('#list').innerHTML = html;
  $('#list').scrollTop = keep;
  if (fid) { const b = $(`[data-pin="${CSS.escape(fid)}"]`); if (b) b.focus(); }   // keep keyboard focus on the toggled pin
  $('#clear').hidden = !q;
  active = Math.min(active, Math.max(flat.length - 1, 0));
  mark(false);
}
function mark(scroll = true) {
  $$('.row').forEach((r) => r.classList.toggle('active', +r.dataset.i === active));
  const a = $('.row.active'); if (a && scroll) a.scrollIntoView({ block: 'nearest' });
}
const go = (url) => { openUrl(url); window.close(); };

$('#list').addEventListener('click', (e) => {
  const pin = e.target.closest('[data-pin]');
  if (pin) {
    const id = pin.dataset.pin;
    togglePin(id);
    vt(() => {
      render();
      const row = $(`.row[data-id="${CSS.escape(id)}"]`);
      if (row) { active = +row.dataset.i; mark(false); popIcon($('.pin', row)); }
    });
    return;
  }
  const r = e.target.closest('.row-main'); if (r) go(r.dataset.url);
});
$('#list').addEventListener('mousemove', (e) => {
  const r = e.target.closest('.row');
  if (r && +r.dataset.i !== active) { active = +r.dataset.i; mark(false); }
});
$('#q').addEventListener('input', () => { active = 0; render(); });
$('#clear').onclick = () => { $('#q').value = ''; active = 0; render(); $('#q').focus(); };
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') { e.preventDefault(); active = Math.min(active + 1, flat.length - 1); mark(); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); active = Math.max(active - 1, 0); mark(); }
  else if (e.key === 'Enter' && flat[active] && !e.target.closest('button')) { e.preventDefault(); go(flat[active].url); }
});
$('#manage').onclick = () => { chrome.tabs.create({ url: optionsUrl('#shortcuts') }); window.close(); };
$('#gear').onclick = () => { chrome.tabs.create({ url: optionsUrl('#settings') }); window.close(); };
watchSettings(() => { applyI18n(); render(); });
initToTop($('#toTop'), $('#list'));

(async () => {
  hydrateIcons();
  await loadSettings();
  applyI18n();
  cmds = Object.fromEntries((await chrome.commands.getAll()).map((c) => [c.name, c.shortcut]));
  render();
  $('#q').focus();
})();
