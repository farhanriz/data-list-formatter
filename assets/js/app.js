(() => {
  "use strict";

  const PREFERENCES_KEY = "data-list-formatter-preferences-v2";
  const THEME_KEY = "dlf-theme";
  const select = (selector) => document.querySelector(selector);
  const selectAll = (selector) => [...document.querySelectorAll(selector)];
  const elements = {
    input: select("#input"), output: select("#output"), delimiter: select("#delimiter"), textWrapper: select("#text-wrapper"),
    delimiterSpace: select("#delimiter-space"), dedupe: select("#dedupe"), sort: select("#sort"), count: select("#count"),
    status: select("#status"), copy: select("#copy"), reverse: select("#reverse"), clear: select("#clear"),
    inputLabel: select('label[for="input"]'), outputLabel: select('label[for="output"]'), inputHint: select("#inputHint"),
    theme: select("#theme"), copyKey: select("#copyKey")
  };
  let copyResetTimer;
  let isReversed = false;

  function selectedType() {
    return select('input[name="type"]:checked').value;
  }

  function currentOptions() {
    return {
      type: selectedType(), delimiter: elements.delimiter.value, textWrapper: elements.textWrapper.value,
      delimiterSpace: elements.delimiterSpace.checked, deduplicate: elements.dedupe.checked, sort: elements.sort.checked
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
      if (typeof saved.textWrapper === "string") elements.textWrapper.value = saved.textWrapper;
      if (typeof saved.delimiterSpace === "boolean") elements.delimiterSpace.checked = saved.delimiterSpace;
      elements.dedupe.checked = Boolean(saved.deduplicate);
      elements.sort.checked = Boolean(saved.sort);
    } catch { /* Invalid or unavailable storage falls back to defaults. */ }
  }

  function shorten(value) {
    return value.length > 16 ? `${value.slice(0, 15)}…` : value;
  }

  function describeInvalidLines(invalidLines) {
    const shown = invalidLines.slice(0, 3).map((entry) => `Line ${entry.line}: ${shorten(entry.value)}`);
    const more = invalidLines.length > shown.length ? ` +${invalidLines.length - shown.length} more` : "";
    return `Not a whole number · ${shown.join(" · ")}${more}`;
  }

  function update() {
    elements.textWrapper.disabled = selectedType() === "integer";
    elements.delimiterSpace.disabled = !elements.delimiter.value || /\s$/.test(elements.delimiter.value);
    const output = isReversed
      ? window.DataListFormatter.reverse(elements.input.value, currentOptions())
      : window.DataListFormatter.transform(elements.input.value, currentOptions());
    elements.output.value = isReversed ? output.input : output.result;
    elements.count.textContent = `${output.count} ${output.count === 1 ? "value" : "values"}`;
    elements.copy.disabled = !elements.output.value;
    const invalidLines = isReversed ? [] : output.invalidLines;
    elements.status.classList.toggle("error", invalidLines.length > 0);
    elements.status.textContent = invalidLines.length ? describeInvalidLines(invalidLines) : "";
    savePreferences();
  }

  function paintDirection() {
    elements.inputLabel.textContent = isReversed ? "Paste formatted list" : "Paste values";
    elements.outputLabel.textContent = isReversed ? "Parsed values" : "Result";
    elements.input.placeholder = isReversed ? "'ORDD-833103', 'ORDD-867097'" : "ORDD-833103\nORDD-867097\nORDD-893481";
    elements.output.placeholder = isReversed ? "One value per line will appear here" : "Your formatted list will appear here";
    elements.inputHint.textContent = isReversed ? "Formatted list" : "One value per line";
    elements.reverse.setAttribute("aria-pressed", String(isReversed));
  }

  function paintTheme() {
    const isDark = document.documentElement.dataset.theme === "dark";
    elements.theme.setAttribute("aria-checked", String(isDark));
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

  function paintShortcut() {
    const platform = navigator.userAgentData?.platform || navigator.platform || "";
    if (!/mac|iphone|ipad/i.test(platform)) elements.copyKey.textContent = "Ctrl";
  }

  loadTheme();
  paintShortcut();
  loadPreferences();
  paintDirection();
  update();
  [elements.input, elements.delimiter, elements.textWrapper].forEach((element) => element.addEventListener("input", update));
  [elements.delimiterSpace, elements.dedupe, elements.sort, ...selectAll('input[name="type"]')].forEach((element) => element.addEventListener("change", update));
  elements.copy.addEventListener("click", copyResult);
  elements.reverse.addEventListener("click", () => {
    elements.reverse.classList.remove("is-spinning");
    void elements.reverse.offsetWidth;
    elements.reverse.classList.add("is-spinning");
    if (elements.output.value) elements.input.value = elements.output.value;
    isReversed = !isReversed;
    paintDirection();
    update();
    elements.input.focus();
  });
  elements.reverse.addEventListener("animationend", () => elements.reverse.classList.remove("is-spinning"));
  elements.clear.addEventListener("click", () => { elements.input.value = ""; update(); elements.input.focus(); });
  elements.theme.addEventListener("click", toggleTheme);
  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") { event.preventDefault(); copyResult(); }
  });
})();
