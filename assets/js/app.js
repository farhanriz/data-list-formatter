(() => {
  "use strict";

  const PREFERENCES_KEY = "data-list-formatter-preferences-v2";
  const THEME_KEY = "dlf-theme";
  const select = (selector) => document.querySelector(selector);
  const selectAll = (selector) => [...document.querySelectorAll(selector)];
  const elements = {
    input: select("#input"), output: select("#output"), delimiter: select("#delimiter"),
    dedupe: select("#dedupe"), sort: select("#sort"), count: select("#count"),
    status: select("#status"), copy: select("#copy"), clear: select("#clear"),
    theme: select("#theme"), themeIcon: select("#themeIcon")
  };
  let copyResetTimer;

  function selectedType() {
    return select('input[name="type"]:checked').value;
  }

  function currentOptions() {
    return {
      type: selectedType(), delimiter: elements.delimiter.value,
      deduplicate: elements.dedupe.checked, sort: elements.sort.checked
    };
  }

  function savePreferences() {
    try { localStorage.setItem(PREFERENCES_KEY, JSON.stringify(currentOptions())); } catch { /* Storage is optional. */ }
  }

  function loadPreferences() {
    try {
      const saved = JSON.parse(localStorage.getItem(PREFERENCES_KEY));
      if (!saved) return;
      const typeControl = select(`input[name="type"][value="${saved.type}"]`);
      if (typeControl) typeControl.checked = true;
      if (typeof saved.delimiter === "string") elements.delimiter.value = saved.delimiter;
      elements.dedupe.checked = Boolean(saved.deduplicate);
      elements.sort.checked = Boolean(saved.sort);
    } catch { /* Invalid or unavailable storage falls back to defaults. */ }
  }

  function update() {
    const transformed = window.DataListFormatter.transform(elements.input.value, currentOptions());
    elements.output.value = transformed.result;
    elements.count.textContent = `${transformed.count} ${transformed.count === 1 ? "value" : "values"}`;
    elements.copy.disabled = !transformed.result;
    elements.status.classList.toggle("error", transformed.invalidValues.length > 0);
    elements.status.textContent = transformed.invalidValues.length
      ? `${transformed.invalidValues.length} invalid integer ${transformed.invalidValues.length === 1 ? "line" : "lines"}. Use whole numbers only.`
      : "";
    savePreferences();
  }

  function paintTheme() {
    const isDark = document.documentElement.dataset.theme === "dark";
    elements.themeIcon.textContent = isDark ? "☀" : "☾";
    elements.theme.setAttribute("aria-checked", String(isDark));
    elements.theme.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
  }

  function loadTheme() {
    let theme = "light";
    try { theme = localStorage.getItem(THEME_KEY) || theme; } catch { /* Use the default theme. */ }
    document.documentElement.dataset.theme = theme === "dark" ? "dark" : "light";
    paintTheme();
  }

  function toggleTheme() {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    try { localStorage.setItem(THEME_KEY, nextTheme); } catch { /* Theme still works for this session. */ }
    paintTheme();
  }

  async function copyResult() {
    if (!elements.output.value) return;
    try {
      await navigator.clipboard.writeText(elements.output.value);
    } catch {
      elements.output.focus();
      elements.output.select();
      if (!document.execCommand("copy")) {
        elements.status.textContent = "Select the result and copy it manually.";
        return;
      }
    }
    elements.status.textContent = "Copied to clipboard";
    elements.copy.textContent = "Copied!";
    clearTimeout(copyResetTimer);
    copyResetTimer = setTimeout(() => { elements.copy.textContent = "Copy result"; }, 1200);
  }

  loadTheme();
  loadPreferences();
  update();
  [elements.input, elements.delimiter].forEach((element) => element.addEventListener("input", update));
  [elements.dedupe, elements.sort, ...selectAll('input[name="type"]')].forEach((element) => element.addEventListener("change", update));
  elements.copy.addEventListener("click", copyResult);
  elements.clear.addEventListener("click", () => { elements.input.value = ""; update(); elements.input.focus(); });
  elements.theme.addEventListener("click", toggleTheme);
  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") { event.preventDefault(); copyResult(); }
  });
})();
