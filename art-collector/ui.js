// ui.js — small DOM helpers shared by popup.js and options.js:
// expressive shapes + loading indicator, snackbar, back-to-top, view transitions.
// (Not loaded by the service worker.)

const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)");

// ── Expressive shapes ────────────────────────────────────
// A "cookie" is a circle whose radius is modulated by cos(n·θ). Every shape is
// sampled with the same point count, so any two of them can morph into each
// other by interpolating the SVG path (Chrome animates the CSS `d` property).

function shapePath({ n = 9, amp = .07, sx = 1, sy = 1, rot = 0, points = 96 } = {}) {
  const c = 50;
  const R = 49 / (1 + amp);
  let d = "";
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    const r = R * (1 + amp * Math.cos(n * a + rot));
    const x = c + r * Math.cos(a) * sx;
    const y = c + r * Math.sin(a) * sy;
    d += (i ? "L" : "M") + x.toFixed(2) + " " + y.toFixed(2);
  }
  return d + "Z";
}

const LOADER_SHAPES = [
  { n: 9, amp: .07 },            // cookie
  { n: 5, amp: .10, rot: .3 },   // flower
  { n: 12, amp: .06 },           // soft burst
  { n: 2, amp: 0, sx: 1, sy: .78 }, // oval
  { n: 4, amp: .14, rot: .78 },  // clover
  { n: 8, amp: .09 }             // sunny
].map(shapePath);

// Morphing loading indicator (M3 Expressive). Static shape if motion is reduced.
function mountLoader(el) {
  el.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="' + LOADER_SHAPES[0] + '"/></svg>';
  if (REDUCED_MOTION.matches) return;
  const path = el.querySelector("path");
  const ease = "cubic-bezier(.34,.8,.34,1)";
  const frames = [...LOADER_SHAPES, LOADER_SHAPES[0]].map(d => ({ d: 'path("' + d + '")', easing: ease }));
  try {
    path.animate(frames, { duration: LOADER_SHAPES.length * 650, iterations: Infinity });
  } catch (_) { /* unsupported: stays a static cookie */ }
}

function cookieSvg(amp = .06) {
  return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="' + shapePath({ n: 9, amp }) + '"/></svg>';
}

// ── Snackbar ─────────────────────────────────────────────

let _snackTimer;
function showSnackbar(msg, type = "success", ms = 2600) {
  const el = document.getElementById("snackbar");
  if (!el) return;
  el.classList.toggle("error", type === "error");
  setIcon(document.getElementById("snackIcon"),
    type === "error" ? "circle-alert" : type === "info" ? "info" : "circle-check", 20);
  document.getElementById("snackMsg").textContent = msg;
  el.classList.add("show");
  clearTimeout(_snackTimer);
  _snackTimer = setTimeout(() => el.classList.remove("show"), ms);
}

// ── Back to top ──────────────────────────────────────────
// `scroller` is an element, or omitted to follow the window scroll.

function setupBackToTop(btn, scroller, threshold = 240) {
  const read = () => (scroller ? scroller.scrollTop : window.scrollY);
  const update = () => {
    const show = read() > threshold;
    btn.classList.toggle("show", show);
    btn.tabIndex = show ? 0 : -1;
    btn.setAttribute("aria-hidden", String(!show));
  };
  (scroller || window).addEventListener("scroll", update, { passive: true });
  btn.addEventListener("click", () => {
    (scroller || window).scrollTo({ top: 0, behavior: REDUCED_MOTION.matches ? "auto" : "smooth" });
  });
  update();
  return update;
}

// ── Tooltips (M3 plain tooltip, edge-aware) ──────────────
// Any element with a `title` or `data-tip` gets one. They flip above/below and
// stay inside the window, so they never get cut off in a corner.

function initTooltips() {
  const tip = document.createElement("div");
  tip.className = "tooltip";
  tip.setAttribute("role", "tooltip");
  document.body.appendChild(tip);
  let target = null, timer = 0;

  function adopt(el) {
    if (!el.hasAttribute || !el.hasAttribute("title")) return;
    const text = el.getAttribute("title");
    el.removeAttribute("title"); // stops the native tooltip
    if (!text) return;
    el.dataset.tip = text;
    if (!el.hasAttribute("aria-label") && !el.textContent.trim()) el.setAttribute("aria-label", text);
  }
  function adoptTree(root) {
    if (root.nodeType !== 1) return;
    adopt(root);
    root.querySelectorAll("[title]").forEach(adopt);
  }

  function place(el) {
    const M = 8, GAP = 8;
    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;
    tip.style.left = "0px";
    tip.style.top = "0px";
    const r = el.getBoundingClientRect();
    const t = { width: tip.offsetWidth, height: tip.offsetHeight }; // unaffected by the scale-in transform
    let side = "bottom";
    let top = r.bottom + GAP;
    if (top + t.height > vh - M) { side = "top"; top = r.top - GAP - t.height; }
    top = Math.max(M, Math.min(top, vh - M - t.height));
    const center = r.left + r.width / 2;
    const left = Math.max(M, Math.min(center - t.width / 2, vw - M - t.width));
    tip.style.left = left + "px";
    tip.style.top = top + "px";
    tip.style.transformOrigin = (center - left) + "px " + (side === "bottom" ? "0" : "100%");
  }

  function show(el) {
    const text = el.dataset.tip;
    if (!text || !el.isConnected) return;
    target = el;
    tip.textContent = text;
    place(el);
    tip.classList.add("show");
  }
  function hide() {
    clearTimeout(timer);
    target = null;
    tip.classList.remove("show");
  }

  document.addEventListener("pointerover", (e) => {
    if (e.pointerType === "touch") return;
    const el = e.target.closest && e.target.closest("[title], [data-tip]");
    if (!el) return;
    adopt(el);
    if (el === target) return;
    clearTimeout(timer);
    timer = setTimeout(() => show(el), tip.classList.contains("show") ? 0 : 400);
  });
  document.addEventListener("pointerout", (e) => {
    const el = e.target.closest && e.target.closest("[data-tip]");
    if (el && !el.contains(e.relatedTarget)) hide();
  });
  document.addEventListener("focusin", (e) => {
    const el = e.target.closest && e.target.closest("[title], [data-tip]");
    if (el && e.target.matches(":focus-visible")) { adopt(el); show(el); }
  });
  document.addEventListener("focusout", hide);
  document.addEventListener("pointerdown", hide);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); });
  document.addEventListener("scroll", hide, true);
  window.addEventListener("blur", hide);
  window.addEventListener("resize", hide);

  // Pick up titles on elements that are rendered later (lists, i18n).
  adoptTree(document.body);
  new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === "attributes") adopt(r.target);
      else r.addedNodes.forEach(adoptTree);
    }
    if (target && !target.isConnected) hide();
  }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["title"] });
}
