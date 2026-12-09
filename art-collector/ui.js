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

// ── View transition (cross-fade a re-render) ─────────────

function withTransition(update) {
  if (document.startViewTransition && !REDUCED_MOTION.matches) {
    try { document.startViewTransition(update); return; } catch (_) {}
  }
  update();
}
