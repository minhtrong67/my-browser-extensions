// Runs before first paint: restores the last colour scheme / font from a tiny cache so the popup never flashes.
(function () {
  var r = document.documentElement;
  if (/[?&]tab\b/.test(location.search)) r.classList.add("in-tab"); // popup.html opened as a full tab (used for file import)
  try {
    var c = JSON.parse(localStorage.getItem("yg_boot") || "null");
    var sysDark = !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
    var dark = c ? c.mode === "dark" || (c.mode === "system" && sysDark) : sysDark;
    r.setAttribute("data-theme", dark ? "dark" : "light");
    r.style.colorScheme = dark ? "dark" : "light";
    if (c) {
      var v = dark ? c.dark : c.light;
      for (var k in v) r.style.setProperty(k, v[k]);
      if (c.sysFont) r.setAttribute("data-font", "system");
    }
  } catch (e) { /* defaults from tokens.css apply */ }
})();
