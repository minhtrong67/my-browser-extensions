// Expressive Note — popup script (author: minhtrong67)
// Note model: { id, title, content, createdAt, updatedAt, pinned, color, deletedAt }

(() => {
  "use strict";

  const DAY = 86400000;
  const AUTOSAVE_MS = 300;
  const TAGS = ["red", "orange", "yellow", "green", "blue", "purple"];
  const $ = (id) => document.getElementById(id);

  const state = {
    notes: [], activeId: null, view: "active", sortMode: "updated", query: "", sidebarOpen: true,
    settings: { ...DEFAULT_SETTINGS }
  };
  let started = false; // false until the first render is done: no enter animations when the popup opens
  let loadedId = null; // note currently shown in the editor fields

  const el = {
    sidebar: $("sidebar"), list: $("notesList"), search: $("searchInput"), sortBtn: $("sortBtn"), sortMenu: $("sortMenu"), sortValue: $("sortValue"), clear: $("searchClear"), tip: $("tooltip"), viewSeg: $("viewSeg"),
    title: $("titleInput"), content: $("contentInput"), count: $("wordCount"), saved: $("saveIndicator"),
    editor: $("editorBody"), empty: $("emptyState"), trash: $("trashPreview"), actions: $("noteActions"),
    colorMenu: $("colorMenu"), ieMenu: $("ieMenu"), panel: $("settingsPanel"), scrim: $("dialogScrim"), snack: $("snackbar"),
    trashActions: $("trashActionReveal"), sidebarOpen: $("sidebarOpen")
  };
  const t = (key, ...a) => i18n.t(key, ...a);
  const icon = (name, cls = "") => `<svg class="icon ${cls}"><use href="#i-${name}"/></svg>`;

  /* ───────────── helpers ───────────── */
  const genId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const findNote = (id) => state.notes.find((n) => n.id === id);
  const activeNote = () => { const n = findNote(state.activeId); return n && !n.deletedAt ? n : null; };
  const fold = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d"); // accent-insensitive search
  const daysLeft = (ts) => Math.max(0, Math.ceil((ts + TRASH_DAYS * DAY - Date.now()) / DAY));
  const setOpen = (node, open) => node.classList.toggle("is-collapsed", !open);

  /** Notes from very old versions were rich text: flatten them to plain text once. */
  function plainText(html) {
    if (!html || !/[<>]/.test(html)) return html || "";
    const d = document.createElement("div");
    d.innerHTML = html;
    d.querySelectorAll("br").forEach((n) => n.replaceWith("\n"));
    d.querySelectorAll("p,div,li").forEach((n) => n.insertAdjacentText("afterend", "\n"));
    return (d.textContent || "").replace(/\n{3,}/g, "\n\n").trim();
  }

  function normalize(n) {
    const now = Date.now();
    return {
      id: n.id || genId(), title: String(n.title || ""), content: plainText(String(n.content || "")),
      createdAt: Number(n.createdAt) || Number(n.updatedAt) || now, updatedAt: Number(n.updatedAt) || now,
      pinned: !!n.pinned, color: TAGS.includes(n.color) ? n.color : "", deletedAt: n.deletedAt ? Number(n.deletedAt) : null
    };
  }

  function formatDate(ts) {
    const diff = Date.now() - ts;
    if (diff < 60000) return t("justNow");
    if (diff < 3600000) return t("minAgo", Math.floor(diff / 60000));
    if (diff < DAY) return t("hourAgo", Math.floor(diff / 3600000));
    const sameYear = new Date(ts).getFullYear() === new Date().getFullYear();
    return new Intl.DateTimeFormat(i18n.lang === "vi" ? "vi-VN" : "en-GB",
      sameYear ? { day: "2-digit", month: "short" } : { day: "2-digit", month: "short", year: "numeric" }).format(ts);
  }

  let persistFailed = false;
  function persist() {
    return store.set({ notes: state.notes }).then(() => { persistFailed = false; }, () => {
      if (!persistFailed) snackbar(t("toastSaveErr"));
      persistFailed = true;
    });
  }

  function syncViewSeg() {
    el.viewSeg.querySelectorAll(".seg").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.view === state.view)));
  }

  /* ───────────── rendering ───────────── */
  function visibleNotes() {
    const q = fold(state.query.trim());
    let list = state.notes.filter((n) => {
      if (state.view === "trash") return !!n.deletedAt;
      if (n.deletedAt) return false;
      return state.view === "pinned" ? n.pinned : true;
    });
    if (q) list = list.filter((n) => fold(n.title).includes(q) || fold(n.content).includes(q));
    const by = {
      updated: (a, b) => b.updatedAt - a.updatedAt,
      created: (a, b) => b.createdAt - a.createdAt,
      title: (a, b) => (a.title || "\uffff").localeCompare(b.title || "\uffff", i18n.lang)
    }[state.sortMode];
    if (state.view === "trash") return list.sort((a, b) => b.deletedAt - a.deletedAt);
    list.sort(by);
    return state.view === "active" ? [...list.filter((n) => n.pinned), ...list.filter((n) => !n.pinned)] : list;
  }

  function renderAll(animate) { renderList(animate); renderMain(); }

  function makeCard() {
    const card = document.createElement("div");
    card.className = "note-card ripple";
    card.setAttribute("role", "listitem");
    card.tabIndex = 0;
    card.innerHTML = `<span class="note-color"></span><div class="note-main"><div class="note-title-row"><span class="note-title"></span><span class="note-pin" hidden>${icon("pin-on", "icon-sm")}</span></div><div class="note-meta"></div></div>`;
    card.addEventListener("animationend", () => { card.classList.remove("is-new"); card.style.animationDelay = ""; });
    return card;
  }

  function fillCard(card, n) {
    card.classList.toggle("active", n.id === state.activeId);
    card.querySelector(".note-color").style.background = n.color ? `var(--tag-${n.color})` : "";
    const title = card.querySelector(".note-title");
    title.classList.toggle("untitled", !n.title);
    const text = n.title || t("untitled");
    if (title.textContent !== text) title.textContent = text;
    card.querySelector(".note-pin").hidden = !(n.pinned && state.view !== "trash");
    const when = state.view === "trash" ? t("daysLeft", daysLeft(n.deletedAt)) : formatDate(n.updatedAt);
    const preview = n.content.replace(/\s+/g, " ").trim().slice(0, 60);
    const meta = preview ? `${when} · ${preview}` : when;
    const metaEl = card.querySelector(".note-meta");
    if (metaEl.textContent !== meta) metaEl.textContent = meta;
  }

  /** Keyed diff: existing cards are updated in place, so typing never makes the list flicker or lose hover/focus. */
  function renderList(animate) {
    const list = visibleNotes();
    const host = el.list;
    host.querySelectorAll(".list-empty").forEach((n) => n.remove());
    const existing = new Map([...host.querySelectorAll(":scope > .note-card")].map((c) => [c.dataset.id, c]));
    const keep = new Set(list.map((n) => n.id));
    existing.forEach((c, id) => { if (!keep.has(id)) c.remove(); });

    let prev = null;
    list.forEach((n, i) => {
      let card = existing.get(n.id);
      if (!card || !card.isConnected) {
        card = makeCard();
        card.dataset.id = n.id;
        if (animate && started) { card.classList.add("is-new"); card.style.animationDelay = Math.min(i, 10) * 24 + "ms"; }
      }
      fillCard(card, n);
      const expected = prev ? prev.nextSibling : host.firstChild;
      if (card !== expected) host.insertBefore(card, expected);
      prev = card;
    });

    if (!list.length) {
      const d = document.createElement("div");
      d.className = "list-empty";
      d.textContent = state.query.trim() ? t("noResults") : state.view === "trash" ? t("trashEmptyTitle") : state.view === "pinned" ? t("noPinnedTitle") : t("noNotesTitle");
      host.append(d);
    }
  }

  function setPane(name) {
    el.editor.classList.toggle("is-active", name === "editor");
    el.empty.classList.toggle("is-active", name === "empty");
    el.trash.classList.toggle("is-active", name === "trash");
    el.editor.inert = name !== "editor";
    el.trash.inert = name !== "trash";
  }

  function renderMain(force) {
    const inTrash = state.view === "trash";
    const n = findNote(state.activeId);

    if (inTrash && n && n.deletedAt) {
      $("trashTitle").textContent = n.title || t("untitled");
      $("trashDays").textContent = t("daysLeft", daysLeft(n.deletedAt));
      $("trashBody").textContent = n.content;
      setPane("trash");
    } else if (!inTrash && n && !n.deletedAt) {
      if (force || loadedId !== n.id) {   // never overwrite what the user is typing
        el.title.value = n.title;
        el.content.value = n.content;
        loadedId = n.id;
      }
      updateCount();
      setPane("editor");
    } else {
      $("emptyTitle").textContent = inTrash ? t("trashEmptyTitle") : state.view === "pinned" ? t("noPinnedTitle") : t("noNotesTitle");
      $("emptyDesc").textContent = inTrash ? t("trashEmptyDesc") : state.view === "pinned" ? t("noPinnedDesc") : t("noNotesDesc");
      setPane("empty");
    }
    const editable = !inTrash && !!activeNote();
    el.actions.classList.toggle("is-off", !editable);
    el.actions.inert = !editable;
    if (editable) updatePinButton();
    setOpen(el.trashActions, inTrash && state.notes.some((x) => x.deletedAt));
  }

  function updatePinButton() {
    const n = activeNote();
    const pinned = !!(n && n.pinned);
    const b = $("btnPin");
    b.setAttribute("aria-pressed", String(pinned));
    b.dataset.tip = t(pinned ? "unpin" : "pin");
    b.setAttribute("aria-label", b.dataset.tip);
  }

  function updateCount() {
    const v = el.content.value;
    const words = v.trim() ? v.trim().split(/\s+/).length : 0;
    el.count.textContent = t("wordCount", words, v.length);
  }

  /* ───────────── saving ───────────── */
  let saveTimer = null, dirty = false, savedTimer = null;

  function onEdit() {
    dirty = true;
    updateCount();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flushSave, AUTOSAVE_MS);
  }

  /** Writes the editor fields into the active note immediately. Safe to call at any time. */
  function flushSave() {
    clearTimeout(saveTimer);
    if (!dirty) return;
    dirty = false;
    const n = activeNote();
    if (!n) return;
    n.title = el.title.value.trim();
    n.content = el.content.value;
    n.updatedAt = Date.now();
    persist().then(() => {
      el.saved.classList.add("visible");
      clearTimeout(savedTimer);
      savedTimer = setTimeout(() => el.saved.classList.remove("visible"), 1600);
    });
    renderList(false);
  }

  /* ───────────── note actions ───────────── */
  function selectNote(id) {
    if (id === state.activeId) return;
    flushSave();
    state.activeId = id;
    store.set({ activeId: id });
    renderList(false);
    renderMain();
  }

  function setView(view) {
    if (view === state.view) return;
    flushSave();
    state.view = view;
    syncViewSeg();
    const first = visibleNotes()[0];
    state.activeId = first ? first.id : null;
    renderAll(true);
  }

  function goToAll() {
    state.view = "active"; state.query = ""; el.search.value = "";
    syncViewSeg();
  }

  function createNote() {
    flushSave();
    if (state.view !== "active" || state.query) goToAll();
    const now = Date.now();
    const n = { id: genId(), title: "", content: "", createdAt: now, updatedAt: now, pinned: false, color: "", deletedAt: null };
    state.notes.unshift(n);
    state.activeId = n.id;
    store.set({ activeId: n.id });
    persist();
    renderList(true);
    renderMain();
    el.title.focus();
  }

  function togglePin() {
    const n = activeNote(); if (!n) return;
    flushSave();
    n.pinned = !n.pinned;
    persist(); renderList(false); updatePinButton();
    snackbar(t(n.pinned ? "toastPinned" : "toastUnpinned"));
  }

  function setColor(color) {
    const n = activeNote(); if (!n) return;
    n.color = color;
    persist(); renderList(false); closeMenus();
  }

  function duplicateNote() {
    const n = activeNote(); if (!n) return;
    flushSave();
    const now = Date.now();
    const copy = { ...n, id: genId(), title: n.title ? `${n.title} (${t("copySuffix")})` : "", createdAt: now, updatedAt: now, pinned: false };
    state.notes.unshift(copy);
    state.activeId = copy.id;
    store.set({ activeId: copy.id });
    persist(); renderList(true); renderMain();
    snackbar(t("toastDuplicated"));
  }

  let copyTimer = null;
  async function copyContent() {
    const n = activeNote(); if (!n) return;
    flushSave();
    const text = el.content.value;
    if (!text.trim()) return snackbar(t("toastCopyEmpty"));
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text; ta.style.cssText = "position:fixed;opacity:0";
      document.body.append(ta); ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      if (!ok) return snackbar(t("toastCopyFail"));
    }
    const b = $("btnCopy");
    b.classList.add("is-done");               // the icon turns into a check for a moment
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => b.classList.remove("is-done"), 1600);
    snackbar(t("toastCopied"));
  }

  async function moveToTrash() {
    const n = activeNote(); if (!n) return;
    const r = await openDialog({ icon: "trash", danger: true, title: t("deleteTitle"), desc: t("deleteDesc"), ok: t("delete") });
    if (!r.ok) return;
    flushSave();
    n.deletedAt = Date.now(); n.pinned = false;
    const next = visibleNotes()[0];
    state.activeId = next ? next.id : null;
    store.set({ activeId: state.activeId });
    persist(); renderAll(false);
    snackbar(t("toastDeleted"), t("undo"), () => {
      n.deletedAt = null;
      state.view = "active"; syncViewSeg();
      state.activeId = n.id;
      persist(); renderAll(true);
    });
  }

  function restoreNote() {
    const n = findNote(state.activeId); if (!n) return;
    n.deletedAt = null;
    persist();
    state.view = "active"; syncViewSeg();
    state.activeId = n.id;
    store.set({ activeId: n.id });
    renderAll(true);
    snackbar(t("toastRestored"));
  }

  async function deleteForever() {
    const n = findNote(state.activeId); if (!n) return;
    const r = await openDialog({ icon: "forever", danger: true, title: t("deleteForeverTitle"), desc: t("deleteForeverDesc"), ok: t("deleteForever") });
    if (!r.ok) return;
    state.notes = state.notes.filter((x) => x.id !== n.id);
    const next = visibleNotes()[0];
    state.activeId = next ? next.id : null;
    persist(); renderAll(false);
    snackbar(t("toastDeletedForever"));
  }

  async function emptyTrash() {
    const r = await openDialog({ icon: "forever", danger: true, title: t("clearTrashTitle"), desc: t("clearTrashDesc"), ok: t("emptyTrash") });
    if (!r.ok) return;
    state.notes = state.notes.filter((x) => !x.deletedAt);
    state.activeId = null;
    persist(); renderAll(false);
    snackbar(t("toastTrashEmptied"));
  }

  /* ───────────── export ───────────── */
  function download(name, content, mime) {
    const url = URL.createObjectURL(new Blob([content], { type: mime }));
    const a = Object.assign(document.createElement("a"), { href: url, download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000); // revoking immediately can cancel the download
  }
  const stamp = () => new Date().toISOString().slice(0, 10);
  const safeName = (s) => (s.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "").trim().slice(0, 50) || "note");
  const exportable = () => { flushSave(); return state.notes.filter((n) => !n.deletedAt); };

  function exportJson() {
    const notes = exportable(); if (!notes.length) return snackbar(t("toastNoNote"));
    download(`expressive-note-${stamp()}.json`, JSON.stringify({ app: "Expressive Note", version: 4, exported: Date.now(), notes }, null, 2), "application/json");
    snackbar(t("toastExport", notes.length));
  }

  const csvField = (v) => { const s = String(v ?? ""); return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  function exportCsv() {
    const notes = exportable(); if (!notes.length) return snackbar(t("toastNoNote"));
    const rows = notes.map((n) => [n.title, n.content, n.pinned, n.color, n.updatedAt].map(csvField).join(","));
    download(`expressive-note-${stamp()}.csv`, "\uFEFF" + ["title,content,pinned,color,updatedAt", ...rows].join("\r\n"), "text/csv");
    snackbar(t("toastExport", notes.length));
  }

  function exportOne(ext, mime, build) {
    const n = activeNote(); if (!n) return snackbar(t("toastNoNote"));
    flushSave();
    const title = n.title || t("untitled");
    const name = safeName(title) + ext;
    download(name, build(title, n.content), mime);
    snackbar(t("toastExportFile", name));
  }
  const exportMd = () => exportOne(".md", "text/markdown", (ti, c) => `# ${ti}\n\n${c}\n`);
  const exportTxt = () => exportOne(".txt", "text/plain", (ti, c) => `${ti}\n${"─".repeat(Math.min(ti.length, 40))}\n\n${c}\n`);

  /* ───────────── import ───────────── */
  function parseCsv(text) {
    const rows = []; let row = [], field = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; } else field += c; }
      else if (c === '"') q = true;
      else if (c === ",") { row.push(field); field = ""; }
      else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
      else if (c !== "\r") field += c;
    }
    if (field || row.length) { row.push(field); rows.push(row); }
    return rows.filter((r) => r.some((f) => f !== ""));
  }

  function notesFromCsv(text) {
    const rows = parseCsv(text.replace(/^\uFEFF/, "")); if (!rows.length) return [];
    const head = rows[0].map((h) => h.trim().toLowerCase());
    const has = head.includes("title") || head.includes("content");
    const col = (name, fallback) => (has ? head.indexOf(name) : fallback);
    const [ti, co, pi, cl] = [col("title", 0), col("content", 1), col("pinned", -1), col("color", -1)];
    return (has ? rows.slice(1) : rows).map((r) => normalize({
      id: genId(), title: (r[ti] || "").trim(), content: r[co] || "", pinned: pi >= 0 && r[pi] === "true", color: cl >= 0 ? r[cl] : ""
    })).filter((n) => n.title || n.content);
  }

  function notesFromJson(text) {
    const data = JSON.parse(text);
    const arr = Array.isArray(data) ? data : data.notes || [];
    return arr.filter((n) => n && typeof n === "object").map((n) => normalize({ ...n, id: genId(), deletedAt: null })).filter((n) => n.title || n.content);
  }

  function notesFromText(text, filename) {
    const fallback = filename.replace(/\.(txt|md)$/i, "").slice(0, 120);
    const lines = text.replace(/\r\n/g, "\n").split("\n");
    let title = fallback, body = text;
    if (/^#\s+/.test(lines[0] || "")) { title = lines[0].replace(/^#+\s*/, "").trim() || fallback; body = lines.slice(1).join("\n").trim(); }
    return [normalize({ id: genId(), title, content: body })];
  }

  async function runImport(files, parser) {
    try {
      const lists = await Promise.all(Array.from(files).map(async (f) => parser(await f.text(), f.name)));
      const notes = lists.flat();
      if (!notes.length) return snackbar(t("toastImportErr"));
      const r = await openDialog({ icon: "upload", title: t("importTitle"), desc: t("importDesc", notes.length), ok: t("importBtn"), extra: true });
      if (!r.ok) return;
      flushSave();
      state.notes = r.mode === "replace" ? [...notes, ...state.notes.filter((n) => n.deletedAt)] : [...notes, ...state.notes];
      goToAll();
      state.activeId = notes[0].id;
      persist(); renderAll(true);
      snackbar(t("toastImportDone", notes.length));
    } catch { snackbar(t("toastImportErr")); }
  }

  /* ───────────── sort dropdown ───────────── */
  const SORT_KEYS = { updated: "sortUpdated", created: "sortCreated", title: "sortTitle" };
  function syncSort() {
    el.sortValue.textContent = t(SORT_KEYS[state.sortMode]);
    el.sortMenu.querySelectorAll(".menu-item").forEach((o) => o.setAttribute("aria-selected", String(o.dataset.value === state.sortMode)));
  }
  function toggleSort() {
    const open = !el.sortMenu.classList.contains("open");
    closeMenus();
    if (!open) return;
    el.sortMenu.classList.add("open");
    el.sortBtn.setAttribute("aria-expanded", "true");
    el.sortMenu.querySelector('[aria-selected="true"]').focus({ preventScroll: true });
  }
  function pickSort(mode) {
    state.sortMode = mode;
    store.set({ sortMode: mode });
    syncSort(); closeMenus(); el.sortBtn.focus();
    renderList(false);
  }

  /* ───────────── search ───────────── */
  function clearSearch() {
    el.search.value = ""; state.query = "";
    el.clear.classList.add("is-off");
    renderList(false);
  }

  /* ───────────── tooltips (custom, replaces the native title bubble) ───────────── */
  let tipTimer = null, tipTarget = null, tipLastShown = 0;
  function showTip(target) {
    const text = target.dataset.tip;
    if (!text) return;
    tipTarget = target;
    el.tip.replaceChildren(document.createTextNode(text));
    if (target.dataset.kbd) { const k = document.createElement("kbd"); k.textContent = target.dataset.kbd; el.tip.append(k); }
    const r = target.getBoundingClientRect(), w = el.tip.offsetWidth, h = el.tip.offsetHeight;
    const vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
    const left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), vw - w - 8);
    const below = r.bottom + 8 + h <= vh - 4;
    el.tip.style.left = left + "px";
    el.tip.style.top = (below ? r.bottom + 8 : r.top - h - 8) + "px";
    el.tip.style.transformOrigin = `${r.left + r.width / 2 - left}px ${below ? "0" : "100%"}`;
    el.tip.classList.add("show");
    tipLastShown = Date.now();
  }
  function hideTip() {
    clearTimeout(tipTimer); tipTarget = null;
    if (el.tip.classList.contains("show")) { el.tip.classList.remove("show"); tipLastShown = Date.now(); }
  }
  document.addEventListener("pointerover", (e) => {
    const target = e.target.closest && e.target.closest("[data-tip]");
    if (!target || target === tipTarget) return;
    hideTip();
    tipTimer = setTimeout(() => showTip(target), Date.now() - tipLastShown < 400 ? 40 : 450); // quick when moving between buttons
  });
  document.addEventListener("pointerout", (e) => { if (e.target.closest && e.target.closest("[data-tip]")) hideTip(); });
  document.addEventListener("focusin", (e) => { if (e.target.matches && e.target.matches("[data-tip]:focus-visible")) showTip(e.target); });
  document.addEventListener("focusout", hideTip);
  document.addEventListener("pointerdown", hideTip);
  document.addEventListener("keydown", hideTip, true);
  document.addEventListener("scroll", hideTip, true);

  /* ───────────── dialog / menus / snackbar ───────────── */
  let dlgResolve = null;
  function openDialog({ icon: ic, danger, title, desc, ok, extra }) {
    return new Promise((resolve) => {
      closeMenus();
      dlgResolve = resolve;
      $("dlgIcon").innerHTML = icon(ic);
      $("dlgIcon").className = "dialog-icon" + (danger ? " danger" : "");
      $("dlgTitle").textContent = title;
      $("dlgDesc").textContent = desc;
      $("dlgExtra").hidden = !extra;
      const okBtn = $("dlgOk");
      okBtn.textContent = ok;
      okBtn.className = "btn filled ripple" + (danger ? " danger" : "");
      document.querySelector('input[name="importMode"][value="merge"]').checked = true;
      el.scrim.classList.add("show");
      okBtn.focus();
    });
  }
  function closeDialog(ok) {
    if (!dlgResolve) return;
    const mode = document.querySelector('input[name="importMode"]:checked').value;
    el.scrim.classList.remove("show");
    const r = dlgResolve; dlgResolve = null;
    r({ ok, mode });
  }

  function closeMenus() {
    el.colorMenu.classList.remove("open"); el.ieMenu.classList.remove("open"); el.sortMenu.classList.remove("open");
    el.sortBtn.setAttribute("aria-expanded", "false");
  }
  function toggleMenu(menu) {
    const open = !menu.classList.contains("open");
    closeMenus();
    if (!open) return;
    if (menu === el.colorMenu) {
      const cur = (activeNote() || {}).color || "";
      menu.querySelectorAll(".menu-item").forEach((b) => b.classList.toggle("selected", b.dataset.color === cur));
    }
    menu.classList.add("open");
  }

  let snackTimer = null;
  function snackbar(message, actionLabel, action) {
    const btn = $("snackbarAction");
    $("snackbarText").textContent = message;
    btn.hidden = !(actionLabel && action);
    btn.textContent = actionLabel || "";
    btn.onclick = action ? () => { clearTimeout(snackTimer); el.snack.classList.remove("visible"); action(); } : null;
    el.snack.classList.add("visible");
    clearTimeout(snackTimer);
    snackTimer = setTimeout(() => el.snack.classList.remove("visible"), action ? 5500 : 2400);
  }

  /* ───────────── settings panel ───────────── */

  function setSeg(seg, value) { seg.querySelectorAll(".seg").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.value === String(value)))); }
  function bindSeg(seg, onChange) {
    seg.addEventListener("click", (e) => {
      const b = e.target.closest(".seg");
      if (!b || b.getAttribute("aria-checked") === "true") return;
      setSeg(seg, b.dataset.value);
      onChange(b.dataset.value);
    });
  }

  function renderSwatches() {
    const host = $("swatches");
    SWATCHES.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "swatch ripple";
      b.setAttribute("role", "radio");
      b.dataset.hex = c.hex;
      b.style.setProperty("--c", c.hex);
      b.style.setProperty("--on", onColorFor(c.hex));
      b.innerHTML = icon("check");
      b.addEventListener("click", () => {
        if (state.settings.color === c.hex) return;
        state.settings.color = c.hex;
        themeManager.apply(state.settings);
        syncSwatches();
        store.set({ color: c.hex });
      });
      host.appendChild(b);
    });
  }

  function syncSwatches() {
    $("swatches").querySelectorAll(".swatch").forEach((b) => {
      b.setAttribute("aria-checked", String(b.dataset.hex === state.settings.color));
      const name = SWATCHES.find((x) => x.hex === b.dataset.hex)[i18n.lang];
      b.dataset.tip = name;
      b.setAttribute("aria-label", name);
    });
  }

  /** Swatches fold away only while the system accent really drives the palette. */
  function syncColorUI() {
    const unavailable = state.settings.materialYou && !themeManager.accent;
    const sub = $("materialYouSub");
    sub.dataset.i18n = unavailable ? "materialYouNA" : "materialYouSub";
    sub.textContent = t(sub.dataset.i18n);
    setOpen($("swatchReveal"), !themeManager.dynamicActive);
  }

  function applySettingsToUI() {
    setSeg($("themeSeg"), state.settings.theme);
    setSeg($("langSeg"), state.settings.lang);
    $("optMaterialYou").checked = state.settings.materialYou;
    $("optSystemFont").checked = state.settings.systemFont;
    syncSwatches();
    syncColorUI();
  }

  function applyLanguage(pref) {
    state.settings.lang = pref;
    i18n.setLang(resolveLanguage(pref));
    updatePinButton();
    syncSort();
    syncSwatches();
    syncColorUI();
    renderAll(false);
  }

  function openSettings() {
    flushSave(); closeMenus();
    el.panel.classList.add("open");
    el.panel.inert = false;
    el.panel.setAttribute("aria-hidden", "false");
    $("settingsBack").focus({ preventScroll: true });
  }
  function closeSettings() {
    el.panel.classList.remove("open");
    el.panel.inert = true;
    el.panel.setAttribute("aria-hidden", "true");
    $("btnSettings").focus({ preventScroll: true });
  }

  function setSidebar(open, persistIt = true) {
    state.sidebarOpen = open;
    el.sidebar.classList.toggle("collapsed", !open);
    el.sidebar.inert = !open;
    el.sidebarOpen.classList.toggle("is-off", open);
    el.sidebarOpen.inert = open;
    if (persistIt) store.set({ sidebarOpen: open });
  }

  /* ───────────── events ───────────── */
  /** Ripple: one delegated listener for every .ripple element. */
  document.addEventListener("pointerdown", (e) => {
    const host = e.target.closest && e.target.closest(".ripple");
    if (!host || host.disabled) return;
    const r = host.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2;
    const s = document.createElement("span");
    s.className = "ripple-wave";
    s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    host.appendChild(s);
    s.addEventListener("animationend", () => s.remove());
  });

  function bind() {
    el.sidebarOpen.onclick = () => setSidebar(true);
    $("sidebarClose").onclick = () => setSidebar(false);
    $("btnNewNote").onclick = createNote;

    let st = null;
    el.search.addEventListener("input", () => {
      el.clear.classList.toggle("is-off", !el.search.value);
      clearTimeout(st);
      st = setTimeout(() => { state.query = el.search.value; renderList(false); }, 120);
    });
    el.viewSeg.addEventListener("click", (e) => { const b = e.target.closest(".seg"); if (b) setView(b.dataset.view); });
    el.sortBtn.addEventListener("click", (e) => { e.stopPropagation(); toggleSort(); });
    el.sortMenu.addEventListener("click", (e) => { const o = e.target.closest(".menu-item"); if (o) pickSort(o.dataset.value); });
    el.sortMenu.addEventListener("keydown", (e) => {
      const items = [...el.sortMenu.querySelectorAll(".menu-item")], i = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      if (e.key === "ArrowUp") { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      if (e.key === "Tab") closeMenus();
    });
    el.clear.addEventListener("click", () => { clearSearch(); el.search.focus(); });

    el.list.addEventListener("click", (e) => { const c = e.target.closest(".note-card"); if (c) selectNote(c.dataset.id); });
    el.list.addEventListener("keydown", (e) => {
      const c = e.target.closest(".note-card");
      if (!c) return;
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectNote(c.dataset.id); }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        (e.key === "ArrowDown" ? c.nextElementSibling : c.previousElementSibling)?.focus();
      }
    });

    el.title.addEventListener("input", onEdit);
    el.content.addEventListener("input", onEdit);
    el.title.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); el.content.focus(); } });

    $("btnPin").onclick = togglePin;
    $("btnDuplicate").onclick = duplicateNote;
    $("btnCopy").onclick = copyContent;
    $("btnDelete").onclick = moveToTrash;
    $("btnRestore").onclick = restoreNote;
    $("btnForever").onclick = deleteForever;
    $("btnEmptyTrash").onclick = emptyTrash;

    $("btnColor").onclick = (e) => { e.stopPropagation(); toggleMenu(el.colorMenu); };
    el.colorMenu.addEventListener("click", (e) => { const b = e.target.closest(".menu-item"); if (b) setColor(b.dataset.color); });
    $("btnImportExport").onclick = (e) => { e.stopPropagation(); toggleMenu(el.ieMenu); };

    const pick = (id, input) => { $(id).onclick = () => { closeMenus(); $(input).value = ""; $(input).click(); }; };
    pick("ieImportJson", "fileJson"); pick("ieImportCsv", "fileCsv"); pick("ieImportTxt", "fileTxt");
    $("fileJson").onchange = (e) => runImport(e.target.files, notesFromJson);
    $("fileCsv").onchange = (e) => runImport(e.target.files, notesFromCsv);
    $("fileTxt").onchange = (e) => runImport(e.target.files, notesFromText);
    $("ieExportJson").onclick = () => { closeMenus(); exportJson(); };
    $("ieExportCsv").onclick = () => { closeMenus(); exportCsv(); };
    $("ieExportMd").onclick = () => { closeMenus(); exportMd(); };
    $("ieExportTxt").onclick = () => { closeMenus(); exportTxt(); };

    $("btnSettings").onclick = openSettings;
    $("settingsBack").onclick = closeSettings;

    bindSeg($("themeSeg"), (v) => { state.settings.theme = v; themeManager.apply(state.settings); store.set({ theme: v }); syncColorUI(); });
    bindSeg($("langSeg"), (v) => { applyLanguage(v); store.set({ lang: v }); });
    $("optMaterialYou").addEventListener("change", () => {
      state.settings.materialYou = $("optMaterialYou").checked;
      themeManager.apply(state.settings);
      syncColorUI();
      store.set({ materialYou: state.settings.materialYou });
    });
    $("optSystemFont").addEventListener("change", () => {
      state.settings.systemFont = $("optSystemFont").checked;
      themeManager.apply(state.settings);
      store.set({ systemFont: state.settings.systemFont });
    });

    $("dlgOk").onclick = () => closeDialog(true);
    $("dlgCancel").onclick = () => closeDialog(false);
    el.scrim.addEventListener("click", (e) => { if (e.target === el.scrim) closeDialog(false); });
    document.addEventListener("click", (e) => { if (!e.target.closest(".menu")) closeMenus(); });

    document.addEventListener("keydown", (e) => {
      const mod = e.ctrlKey || e.metaKey;
      if (e.key === "Escape") {
        if (dlgResolve) return closeDialog(false);
        if (el.colorMenu.classList.contains("open") || el.ieMenu.classList.contains("open") || el.sortMenu.classList.contains("open")) return closeMenus();
        if (document.activeElement === el.search && el.search.value) return clearSearch();
        if (el.panel.classList.contains("open")) return closeSettings();
      }
      if (mod && e.key.toLowerCase() === "s") { e.preventDefault(); flushSave(); }
      if (e.altKey && !mod) { // Alt-based shortcuts never collide with browser shortcuts
        const k = e.key.toLowerCase();
        if (k === "n") { e.preventDefault(); createNote(); }
        if (k === "f") { e.preventDefault(); setSidebar(true); el.search.focus(); }
        if (k === "p") { e.preventDefault(); togglePin(); }
      }
    });

    // The popup can close at any moment: never lose the last keystrokes.
    window.addEventListener("pagehide", flushSave);
    window.addEventListener("blur", flushSave);
    document.addEventListener("visibilitychange", () => { if (document.hidden) flushSave(); });
  }

  /* ───────────── init ───────────── */
  async function init() {
    const [settings, data] = await Promise.all([loadSettings(), store.get(["notes", "activeId", "sortMode", "sidebarOpen"])]);
    state.settings = settings;
    state.sortMode = ["updated", "created", "title"].includes(data.sortMode) ? data.sortMode : "updated";
    state.sidebarOpen = data.sidebarOpen !== false;

    const cutoff = Date.now() - TRASH_DAYS * DAY; // expired trash is purged on open
    const raw = Array.isArray(data.notes) ? data.notes : [];
    state.notes = raw.filter((n) => n && typeof n === "object").map(normalize).filter((n) => !n.deletedAt || n.deletedAt > cutoff);
    if (state.notes.length !== raw.length) persist();
    const first = state.notes.find((n) => !n.deletedAt);
    state.activeId = (state.notes.find((n) => n.id === data.activeId && !n.deletedAt) || first || {}).id || null;

    i18n.setLang(resolveLanguage(settings.lang));
    themeManager.apply(settings);
    themeManager.watch();
    $("versionLabel").textContent = chrome.runtime.getManifest().version;
    renderSwatches();
    applySettingsToUI();
    setSidebar(state.sidebarOpen, false);
    el.panel.inert = true;
    bind();
    renderAll(false);
    syncSort();

    // Reveal only once the font is ready, so nothing swaps or jumps after the first paint.
    try { await Promise.race([document.fonts.load('500 14px "Google Sans Flex"'), new Promise((r) => setTimeout(r, 400))]); } catch (_) {}
    document.documentElement.classList.add("ready");
    if (activeNote()) { el.content.focus({ preventScroll: true }); el.content.setSelectionRange(el.content.value.length, el.content.value.length); } // ready to type
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document.documentElement.classList.remove("no-anim");
      started = true;
    }));
  }

  init();
})();
