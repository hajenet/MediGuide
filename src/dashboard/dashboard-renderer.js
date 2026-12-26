import { loadCategories } from "../app/content-loader.js";
import { getCategorySubtitle, getCategoryTitle } from "../app/category-labels.js";
import { loadProgress } from "../app/storage.js";
import { renderBottomAd } from "../ads/ad-controller.js";
import { buildProgressSummary } from "./progress-summary.js";
import { createCategoryCard } from "./category-cards.js";
import { createModuleLink, getCategoryModules } from "./category-modules.js";

function renderMetrics(container, progress) {
  const metrics = buildProgressSummary(progress);
  container.textContent = "";

  metrics.forEach((item) => {
    const metric = document.createElement("div");
    metric.className = "metric";

    const label = document.createElement("span");
    label.textContent = item.label;

    const value = document.createElement("strong");
    value.textContent = item.value;

    metric.append(label, value);
    container.appendChild(metric);
  });
}

function renderCategories(container, categories) {
  container.textContent = "";
  categories.forEach((category) => {
    container.appendChild(createCategoryCard(category));
  });
}

function renderSelectedCategory(category) {
  document.querySelector("[data-selected-category-title]").textContent = getCategoryTitle(category);
  document.querySelector("[data-selected-category-subtitle]").textContent = getCategorySubtitle(category);

  const moduleGrid = document.querySelector("[data-module-grid]");
  moduleGrid.textContent = "";
  getCategoryModules(category).forEach((module) => {
    moduleGrid.appendChild(createModuleLink(module, category));
  });

  document.querySelectorAll("[data-category-id]").forEach((card) => {
    card.classList.toggle("selected", card.dataset.categoryId === category.id);
    card.setAttribute("aria-current", card.dataset.categoryId === category.id ? "true" : "false");
  });
}

function bindCategorySelection(categories) {
  document.querySelector("[data-category-grid]").addEventListener("click", (event) => {
    const card = event.target.closest("[data-category-id]");
    if (!card) return;

    const category = categories.find((item) => item.id === card.dataset.categoryId);
    if (!category) return;

    event.preventDefault();
    renderSelectedCategory(category);
  });

}

export async function renderDashboard() {
  const categories = await loadCategories();
  const progress = loadProgress();

  renderMetrics(document.querySelector("[data-progress-metrics]"), progress);
  renderCategories(document.querySelector("[data-category-grid]"), categories);
  bindCategorySelection(categories);
  renderSelectedCategory(categories.find((category) => category.id === progress.lastCategoryId) || categories[0]);
  renderBottomAd(document.querySelector("[data-ad-slot]"), "dashboard-bottom");

  const startButton = document.querySelector("[data-start-quiz]");
  startButton.href = `./quiz.html?id=${encodeURIComponent(progress.lastCategoryId)}`;
}
