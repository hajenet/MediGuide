import { findCategory, loadCategories } from "../app/content-loader.js";
import { getQueryParam, mountWarning, renderShell } from "../app/shell.js";
import { renderAnatomy3d } from "../anatomy-3d/anatomy-3d-renderer.js";

document.querySelector("[data-shell]").outerHTML = renderShell("anatomy");
mountWarning();

loadCategories()
  .then((categories) => {
    const category = findCategory(categories, getQueryParam("id", "cardiovascular"));
    document.querySelector("[data-page-title]").textContent = `${category.title} 3D`;
    return renderAnatomy3d(document, category.id);
  })
  .catch((error) => {
    document.querySelector("[data-page-error]").textContent = error.message;
  });
