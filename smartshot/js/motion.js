// SmartShot - motion helpers: View Transition wrapper + Material ripple.
const reduceMotion = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Run a DOM update inside a View Transition (named elements morph); plain update if unsupported. */
function vt(fn) {
  if (!document.startViewTransition || reduceMotion()) return fn();
  return document.startViewTransition(fn);
}

(function () {
  const TARGETS = ".btn,.icon-btn,.seg,.capture-card,.history-item,.setting-row.link";
  document.addEventListener("pointerdown", (e) => {
    if (e.button || reduceMotion()) return;
    const el = e.target.closest && e.target.closest(TARGETS);
    if (!el || el.disabled) return;
    const host = el.classList.contains("seg") ? el.querySelector(".seg-body") : el;
    let layer = host.querySelector(":scope > .rip");
    if (!layer) { layer = document.createElement("span"); layer.className = "rip"; host.appendChild(layer); }
    const r = host.getBoundingClientRect(), d = Math.hypot(r.width, r.height) * 2;
    const dot = document.createElement("i");
    dot.style.cssText = `left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px;width:${d}px;height:${d}px`;
    layer.appendChild(dot);
    dot.addEventListener("animationend", () => dot.remove());
  }, { passive: true });
})();
