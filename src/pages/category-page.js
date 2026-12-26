import { findCategory, loadCategories } from "../app/content-loader.js";
import { getCategorySubtitle, getCategoryTitle } from "../app/category-labels.js";
import { getQueryParam, mountWarning, renderShell } from "../app/shell.js";
import { createModuleLink, getCategoryModules } from "../dashboard/category-modules.js";

document.querySelector("[data-shell]").outerHTML = renderShell("category");
mountWarning();

loadCategories()
  .then((categories) => {
    const category = findCategory(categories, getQueryParam("id", "cardiovascular"));
    renderSelectedCategory(category);
  })
  .catch((error) => {
    document.querySelector("[data-page-error]").textContent = error.message;
  });

function renderSelectedCategory(category) {
  document.querySelector("[data-category-title]").textContent = getCategoryTitle(category);
  document.querySelector("[data-category-subtitle]").textContent = getCategorySubtitle(category);

  const moduleGrid = document.querySelector("[data-module-grid]");
  moduleGrid.textContent = "";
  getCategoryModules(category).forEach((module) => {
    moduleGrid.appendChild(createModuleLink(module, category));
  });
}
