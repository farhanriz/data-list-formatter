// Loaded without `defer` so the saved theme is applied before first paint.
(() => {
  "use strict";
  try {
    if (localStorage.getItem("dlf-theme") === "dark") document.documentElement.dataset.theme = "dark";
  } catch { /* Storage is optional; the light theme is the default. */ }
})();
