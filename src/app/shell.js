import { getLocale, setLocale, SUPPORTED_LOCALES, t } from "../i18n/locale.js";

const TOP_CATEGORIES = [
  ["cardiovascular", "Cardiovascular", "순환기계"],
  ["respiratory", "Respiratory", "호흡기계"],
  ["urinary", "Urinary", "비뇨기계"],
  ["reproductive", "Reproductive", "생식기계"]
];

export function renderShell(activeId) {
  const current = [
    renderNavLink("dashboard", "Home", "./dashboard.html", activeId),
    renderTopCategorySelect(activeId),
    renderNavLink("sources", "Sources", "./sources.html", activeId)
  ].join("");
  const languageOptions = SUPPORTED_LOCALES.map((locale) => {
    const selected = locale.code === getLocale() ? " selected" : "";
    return `<option value="${locale.code}"${selected}>${locale.label}</option>`;
  }).join("");

  return `
    <aside class="app-sidebar">
      <div class="shell-header">
        <a class="brand" href="../index.html" aria-label="MediGuide landing">
          <span class="brand-mark">M</span>
          <span>MediGuide</span>
        </a>
        ${renderLanguageField(languageOptions)}
      </div>
      <nav class="nav-list" aria-label="Primary">${current}</nav>
    </aside>
  `;
}

export function renderLanguageField(optionsHtml = null) {
  const options = optionsHtml || SUPPORTED_LOCALES.map((locale) => {
    const selected = locale.code === getLocale() ? " selected" : "";
    return `<option value="${locale.code}"${selected}>${locale.label}</option>`;
  }).join("");

  return `
    <label class="language-field">
      <span class="sr-only">${t("language")}</span>
      <select data-language-select>${options}</select>
    </label>
  `;
}

export function mountWarning(sourcesHref = "./sources.html") {
  const warning = document.createElement("p");
  warning.className = "app-warning";
  warning.innerHTML = `${t("warning")} <a href="${sourcesHref}">${t("sources")}</a>`;
  document.body.appendChild(warning);
  document.documentElement.lang = getLocale();
  bindLanguageSelect();
  bindTopCategorySelect();
}

export function getQueryParam(name, fallback = "") {
  const params = new URLSearchParams(window.location.search);
  return params.get(name) || fallback;
}

function renderNavLink(id, label, href, activeId) {
  const aria = id === activeId ? ' aria-current="page"' : "";
  return `<a class="nav-link" href="${href}"${aria}>${label}</a>`;
}

function renderTopCategorySelect(activeId) {
  const selectedId = activeId === "category" ? getQueryParam("id", "") : "";
  const locale = getLocale();
  const options = [
    `<option value="">Categories</option>`,
    ...TOP_CATEGORIES.map(([id, en, ko]) => {
      const selected = id === selectedId ? " selected" : "";
      const label = locale === "ko" ? ko : en;
      return `<option value="${id}"${selected}>${label}</option>`;
    })
  ].join("");

  return `
    <label class="nav-select">
      <span class="sr-only">Categories</span>
      <select data-top-category-select aria-label="Categories">${options}</select>
    </label>
  `;
}

function bindLanguageSelect() {
  const select = document.querySelector("[data-language-select]");
  if (!select) return;
  select.addEventListener("change", () => {
    setLocale(select.value);
    window.location.reload();
  });
}

function bindTopCategorySelect() {
  const select = document.querySelector("[data-top-category-select]");
  if (!select) return;
  select.addEventListener("change", () => {
    if (!select.value) return;
    window.location.href = `./category.html?id=${encodeURIComponent(select.value)}`;
  });
}
