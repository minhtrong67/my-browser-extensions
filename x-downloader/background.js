importScripts('src/shared.js');
const { DEFAULTS, buildFilename, buildFolder, slimMedia } = XD;

const MAX_ACTIVE = 3;       // số tệp tải đồng thời tối đa
const LOG_MAX = 60;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const notify = (tabId, msg) => { if (tabId != null) chrome.tabs.sendMessage(tabId, msg).catch(() => {}); };

chrome.commands.onCommand.addListener((cmd, tab) => {
  if (cmd === 'download-media' && tab && tab.id != null) notify(tab.id, { type: 'trigger' });
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    if (msg.type === 'fetchTweet') return sendResponse(await fetchSyndication(msg.id));
    if (msg.type === 'download') return sendResponse(await doDownload(msg.jobs, sender.tab && sender.tab.id, msg.tid));
    if (msg.type === 'log') { await log({ level: msg.level, code: msg.code, tweetId: msg.tweetId }); return sendResponse(true); }
    sendResponse(null);
  })().catch((e) => sendResponse({ ok: false, error: String(e) }));
  return true;
});

// ---------- nhật ký ----------
async function log(entry) {
  try {
    const { log: arr = [], unread = 0 } = await chrome.storage.local.get(['log', 'unread']);
    arr.unshift({ ts: Date.now(), ...entry });
    const patch = { log: arr.slice(0, LOG_MAX) };
    if (entry.level === 'error') patch.unread = unread + 1;   // hiện huy hiệu đỏ trên icon extension
    await chrome.storage.local.set(patch);
  } catch (_) { /* bỏ qua */ }
}

function updateBadge(n) {
  chrome.action.setBadgeText({ text: n > 0 ? (n > 9 ? '9+' : String(n)) : '' });
  if (n > 0) chrome.action.setBadgeBackgroundColor({ color: '#BA1A1A' });
}
chrome.storage.onChanged.addListener((ch, area) => { if (area === 'local' && ch.unread) updateBadge(ch.unread.newValue || 0); });
chrome.storage.local.get('unread').then((r) => updateBadge(r.unread || 0)).catch(() => {});

// ---------- theo dõi lượt tải (lưu ở storage.session để sống sót khi service worker ngủ) ----------
const getDl = async () => (await chrome.storage.session.get('dl')).dl || {};
// Mọi thay đổi đi qua một hàng đợi để hai lượt tải kết thúc cùng lúc không ghi đè lẫn nhau
let queue = Promise.resolve();
function mutateDl(fn) {
  const run = queue.then(async () => {
    const store = await getDl();
    const out = await fn(store);
    await chrome.storage.session.set({ dl: store });
    return out;
  });
  queue = run.catch(() => {});
  return run;
}
const addDl = (id, meta) => mutateDl((store) => {
  const now = Date.now();
  for (const k in store) if (store[k].ts < now - 15 * 60 * 1000) delete store[k];
  store[id] = { ...meta, ts: now };
});
const removeDl = (id) => mutateDl((store) => { delete store[id]; });

async function activeCount() {
  const store = await getDl();
  const ids = new Set(Object.keys(store).map(Number));
  const running = await chrome.downloads.search({ state: 'in_progress' });
  return running.filter((d) => ids.has(d.id)).length;
}
async function waitSlot() {
  const t0 = Date.now();
  while (Date.now() - t0 < 120000 && (await activeCount()) >= MAX_ACTIVE) await sleep(400);
}

// ---------- tra cứu dự phòng: API syndication công khai ----------
function fromSyndication(j, id) {
  return {
    id: id || j.id_str || '',
    screenName: (j.user && j.user.screen_name) || '',
    name: (j.user && j.user.name) || '',
    text: j.text || '',
    createdAt: j.created_at || '',
    quotedId: (j.quoted_tweet && j.quoted_tweet.id_str) || '',
    media: (j.mediaDetails || []).map(slimMedia).filter(Boolean)
  };
}
async function fetchSyndication(id) {
  try {
    const token = ((Number(id) / 1e15) * Math.PI).toString(36).replace(/(0+|\.)/g, '');
    const r = await fetch(`https://cdn.syndication.twimg.com/tweet-result?id=${id}&lang=en&token=${token}`);
    if (!r.ok) { await log({ level: 'warning', code: 'LOOKUP', tweetId: id }); return null; }
    const j = await r.json();
    const tw = fromSyndication(j, id);
    if (j.quoted_tweet) tw.quoted = fromSyndication(j.quoted_tweet);
    return tw;
  } catch (_) {
    await log({ level: 'warning', code: 'LOOKUP', tweetId: id });
    return null;
  }
}

// ---------- tải xuống ----------
function photoInfo(u) {
  const m = u.match(/^(.*)\.(\w+)(?:\?.*)?$/);
  if (!m) return { url: u, ext: 'jpg', base: 'media' };
  const ext = m[2] === 'jpeg' ? 'jpg' : m[2];
  return { url: `${m[1]}?format=${ext}&name=orig`, ext, base: m[1].split('/').pop() };
}
const urlFor = (m, thumb) => (thumb ? photoInfo(m.thumb) : m.type === 'photo' ? photoInfo(m.url) : { url: m.url });

async function startDownload(url, filename, fallback, saveAs) {
  const opts = { conflictAction: 'uniquify', saveAs: !!saveAs };
  try {
    return await chrome.downloads.download({ url, filename, ...opts });
  } catch (e) {
    // người dùng đóng hộp thoại "Lưu như" → dừng hẳn, không thử tên dự phòng
    if (saveAs && /cancel/i.test(String(e && e.message))) { const err = new Error('USER_CANCELED'); err.canceled = true; throw err; }
    return chrome.downloads.download({ url, filename: fallback, ...opts });
  }
}

const recent = new Map();

// jobs: [{ tweet, only: [chỉ số 1-based] | null }]
async function doDownload(jobs, tabId, tid) {
  if (!Array.isArray(jobs) || !jobs.length) return { ok: false, count: 0 };
  const key = jobs.map((j) => `${j.tweet.id}:${(j.only || []).join(',')}`).join('|');
  const now = Date.now();
  if ((recent.get(key) || 0) > now - 3000) return { ok: true, count: 0, dup: true };
  recent.set(key, now);
  if (recent.size > 50) for (const [k, v] of recent) if (v < now - 10000) recent.delete(k);

  const s = await chrome.storage.sync.get(DEFAULTS);
  let count = 0;
  for (const { tweet: tw, only } of jobs) {
    for (let i = 0; i < tw.media.length; i++) {
      const index = i + 1;
      if (only && !only.includes(index)) continue;
      const m = tw.media[i];
      const p = m.type === 'photo' ? photoInfo(m.url)
        : { url: m.url, ext: 'mp4', base: (m.url.split('?')[0].split('/').pop() || 'video').replace(/\.\w+$/, '') };
      const c = { username: tw.screenName, name: tw.name, tweetId: tw.id, index, createdAt: tw.createdAt, text: tw.text, type: m.type, filename: p.base };
      const folder = buildFolder(s.saveFolder, c);
      const base = (folder ? folder + '/' : '') + buildFilename(s.filenameTemplate, c);
      const fb = `${tw.id}-${index}`;
      const files = [{ url: p.url, name: `${base}.${p.ext}`, fb: `${fb}.${p.ext}`, thumb: false }];
      if (m.type !== 'photo' && s.downloadThumbnail && m.thumb) {
        const th = photoInfo(m.thumb);
        files.push({ url: th.url, name: `${base}-thumb.${th.ext}`, fb: `${fb}-thumb.${th.ext}`, thumb: true });
      }
      for (const f of files) {
        await waitSlot();
        let id;
        try { id = await startDownload(f.url, f.name, (folder ? folder + '/' : '') + f.fb, s.askWhere); }
        catch (e) {
          if (e && e.canceled) { await log({ level: 'info', code: 'USER_CANCELED', tweetId: tw.id, index }); return { ok: false, count, canceled: true }; }
          throw e;
        }
        await addDl(id, { tweetId: tw.id, index, thumb: f.thumb, filename: f.name, fallback: (folder ? folder + '/' : '') + f.fb, tabId, tid, retried: false });
        count++;
      }
    }
  }
  if (count && tid && tabId != null) trackProgress(tid, tabId, count);
  return { ok: count > 0, count };
}

// Báo tiến độ về nút trên trang (poll nhẹ, kết thúc khi mọi lượt tải xong/lỗi)
async function trackProgress(tid, tabId, total) {
  const t0 = Date.now();
  const failKey = 'fail_' + tid;
  while (Date.now() - t0 < 10 * 60 * 1000) {
    await sleep(500);
    const store = await getDl();
    const mine = Object.entries(store).filter(([, m]) => m.tid === tid);
    let partial = 0;
    for (const [id] of mine) {
      const [it] = await chrome.downloads.search({ id: Number(id) });
      if (it && it.totalBytes > 0) partial += it.bytesReceived / it.totalBytes;
    }
    const done = total - mine.length;
    const finished = mine.length === 0;
    let failed = false;
    if (finished) {
      failed = !!(await chrome.storage.session.get(failKey))[failKey];
      await chrome.storage.session.remove(failKey);
    }
    notify(tabId, { type: 'progress', tid, pct: Math.min(1, (done + partial) / total), done: finished, failed });
    if (finished) return;
  }
}

chrome.downloads.onChanged.addListener(async (d) => {
  const st = d.state && d.state.current;
  if (st !== 'complete' && st !== 'interrupted') return;
  const meta = (await getDl())[d.id];
  if (!meta) return;
  if (st === 'complete') { await removeDl(d.id); return; }

  const [item] = await chrome.downloads.search({ id: d.id });
  const code = (item && item.error) || (d.error && d.error.current) || 'UNKNOWN';
  if (code === 'USER_CANCELED') {
    await log({ level: 'info', code, tweetId: meta.tweetId, index: meta.index });
    await removeDl(d.id);
    return;
  }

  // Hết hạn / lỗi mạng: làm mới liên kết bằng API dự phòng và thử lại đúng một lần
  if (!meta.retried && /^(SERVER_|NETWORK_)/.test(code)) {
    const fresh = await fetchSyndication(meta.tweetId);
    const m = fresh && fresh.media && fresh.media[meta.index - 1];
    if (m) {
      try {
        const id = await startDownload(urlFor(m, meta.thumb).url, meta.filename, meta.fallback, false);
        await addDl(id, { ...meta, retried: true });
        await removeDl(d.id);
        await log({ level: 'info', code: 'RETRY_OK', tweetId: meta.tweetId, index: meta.index });
        return;
      } catch (_) { /* rơi xuống lỗi cuối */ }
    }
  }
  // Đánh dấu lỗi trước khi gỡ khỏi danh sách để nút trên trang không báo "xong"
  if (meta.tid) await chrome.storage.session.set({ ['fail_' + meta.tid]: true });
  await log({ level: 'error', code, tweetId: meta.tweetId, index: meta.index });
  await removeDl(d.id);
  notify(meta.tabId, { type: 'dlFailed', tid: meta.tid });
});
