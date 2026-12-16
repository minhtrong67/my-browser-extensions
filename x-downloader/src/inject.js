// Chạy trong MAIN world: đọc phản hồi GraphQL của chính trang X để biết URL media gốc.
// Được thiết kế để nhẹ: chỉ xử lý phản hồi JSON nhỏ, xử lý lúc rảnh, giới hạn độ sâu/số node.
(() => {
  if (window.__xdHooked) return;
  window.__xdHooked = true;

  // GraphQL (trang chính, tìm kiếm, TweetDeck…) và REST cũ /i/api/ (vd. /i/timeline, thông báo)
  const API = /\/(?:graphql|i\/api)\//;
  const MAX_BYTES = 6e6;
  const MAX_NODES = 300000;
  const idle = (fn) => (window.requestIdleCallback ? window.requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 0));

  const slim = (m) => {
    if (!m) return null;
    if (m.type === 'photo') return { type: 'photo', url: m.media_url_https, thumb: m.media_url_https };
    const v = (m.video_info?.variants || []).filter((x) => x.content_type === 'video/mp4')
      .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0))[0];
    return v ? { type: m.type === 'animated_gif' ? 'gif' : 'video', url: v.url, thumb: m.media_url_https } : null;
  };

  // Tweet dạng cũ (REST v1.1/v2: id_str, extended_entities)
  const legacyEntry = (t, user) => {
    const media = t.extended_entities?.media || t.entities?.media || [];
    const quotedId = t.quoted_status_id_str || '';
    if (!media.length && !quotedId) return null;
    return {
      id: t.id_str,
      screenName: user?.screen_name || '',
      name: user?.name || '',
      text: t.full_text || t.text || '',
      createdAt: t.created_at || '',
      quotedId,
      media: media.map(slim).filter(Boolean)
    };
  };

  const walk = (root, out) => {
    const stack = [root];
    let nodes = 0;
    while (stack.length && nodes++ < MAX_NODES) {
      const n = stack.pop();
      if (!n || typeof n !== 'object') continue;
      if (Array.isArray(n)) { for (let i = 0; i < n.length; i++) stack.push(n[i]); continue; }

      // REST v2: { globalObjects: { tweets: {id: tweet}, users: {id: user} } }
      if (n.tweets && n.users && typeof n.tweets === 'object' && !Array.isArray(n.tweets)) {
        for (const id in n.tweets) {
          const t = n.tweets[id];
          const e = t && t.id_str && legacyEntry(t, n.users[t.user_id_str]);
          if (e) out[e.id] = e;
        }
        continue;
      }
      // REST v1.1: tweet kèm user lồng bên trong
      if (n.id_str && n.user && n.user.screen_name && (n.full_text !== undefined || n.text !== undefined)) {
        const e = legacyEntry(n, n.user);
        if (e) out[e.id] = e;
      }

      const leg = n.legacy;
      const media = leg && (leg.extended_entities?.media || leg.entities?.media);
      const q = n.quoted_status_result?.result;
      const quotedId = (leg && leg.quoted_status_id_str) || (q && (q.rest_id || q.tweet?.rest_id)) || '';
      if (n.rest_id && leg && ((media && media.length) || quotedId)) {
        const u = n.core?.user_results?.result;
        out[n.rest_id] = {
          id: n.rest_id,
          screenName: u?.core?.screen_name || u?.legacy?.screen_name || '',
          name: u?.core?.name || u?.legacy?.name || '',
          text: n.note_tweet?.note_tweet_results?.result?.text || leg.full_text || '',
          createdAt: leg.created_at || '',
          quotedId,
          media: (media || []).map(slim).filter(Boolean)
        };
      }
      for (const k in n) { const v = n[k]; if (v && typeof v === 'object') stack.push(v); }
    }
  };

  const handle = (json) => idle(() => {
    try {
      const out = {};
      walk(json, out);
      if (Object.keys(out).length) window.postMessage({ __xd: true, tweets: out }, '*');
    } catch (_) { /* bỏ qua */ }
  });

  // fetch: giữ nguyên Promise gốc, chỉ nhánh phụ để đọc dữ liệu
  const _fetch = window.fetch;
  window.fetch = function (...args) {
    const p = _fetch.apply(this, args);
    try {
      const a = args[0];
      const url = typeof a === 'string' ? a : (a && a.url) || String(a);
      if (API.test(url)) {
        p.then((res) => {
          try {
            const ct = res.headers.get('content-type') || '';
            const len = Number(res.headers.get('content-length')) || 0;
            if (res.ok && /json/.test(ct) && len < MAX_BYTES) res.clone().json().then(handle).catch(() => {});
          } catch (_) { /* bỏ qua */ }
        }, () => {});
      }
    } catch (_) { /* bỏ qua */ }
    return p;
  };

  const _open = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (m, u, ...r) {
    this.__xdUrl = String(u);
    return _open.call(this, m, u, ...r);
  };
  const _send = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.send = function (...a) {
    if (API.test(this.__xdUrl || '')) {
      this.addEventListener('load', () => {
        try {
          const rt = this.responseType;
          if (rt === '' || rt === 'text') { if (this.responseText.length < MAX_BYTES) handle(JSON.parse(this.responseText)); }
          else if (rt === 'json' && this.response) handle(this.response);
        } catch (_) { /* bỏ qua */ }
      });
    }
    return _send.apply(this, a);
  };
})();
