import { CONTENT_PATHS } from "./config.js";

async function loadJson(path) {
  const response = await fetch(path, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to load ${path}`);
  }
  return response.json();
}

export function loadCategories() {
  return loadJson(CONTENT_PATHS.categories);
}

export function loadPack(packId) {
  return loadJson(`${CONTENT_PATHS.packsBase}/${packId}.json`);
}

export function loadAnatomy2d(categoryId) {
  return loadJson(`${CONTENT_PATHS.anatomyBase}/${categoryId}/2d.json`);
}

export function loadAnatomy3d(categoryId) {
  return loadJson(`${CONTENT_PATHS.anatomyBase}/${categoryId}/3d.json`);
}

export function findCategory(categories, id) {
  return categories.find((category) => category.id === id) || categories[0];
}
