import { findCategory, loadCategories } from "../app/content-loader.js";
import { getQueryParam, mountWarning, renderShell } from "../app/shell.js";
import { renderAnatomy2d } from "../anatomy-2d/anatomy-2d-renderer.js";

document.querySelector("[data-shell]").outerHTML = renderShell("anatomy");
mountWarning();

loadCategories()
  .then((categories) => {
    const category = findCategory(categories, getQueryParam("id", "cardiovascular"));
    document.querySelector("[data-page-title]").textContent = `${category.title} 2D`;
    document.querySelector("[data-page-subtitle]").textContent =
      "Choose a label and connect the English term to the diagram.";
    return renderAnatomy2d(document, category.id);
  })
  .catch((error) => {
    document.querySelector("[data-page-error]").textContent = error.message;
  });
