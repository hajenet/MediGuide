import { getCategorySubtitle, getCategoryTitle } from "../app/category-labels.js";

export function createCategoryCard(category) {
  const card = document.createElement("a");
  card.className = "card category-card";
  card.href = `./category.html?id=${encodeURIComponent(category.id)}`;
  card.dataset.categoryId = category.id;
  card.style.setProperty("--category-color", category.accent);

  const dot = document.createElement("span");
  dot.className = "category-dot";
  dot.setAttribute("aria-hidden", "true");

  const title = document.createElement("h2");
  title.textContent = getCategoryTitle(category);

  const subtitle = document.createElement("p");
  subtitle.textContent = getCategorySubtitle(category);

  card.append(dot, title, subtitle);
  return card;
}
