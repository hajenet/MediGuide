import { expect, test } from "@playwright/test";

test("category detail exposes top category select and 2depth study modes", async ({ page }) => {
  await page.goto("/pages/category.html?id=cardiovascular");

  await expect(page.getByRole("heading", { name: "Cardiovascular" })).toBeVisible();
  await expect(page.getByText("순환기계")).toHaveCount(0);
  await expect(page.getByText("Free MVP")).toHaveCount(0);
  await expect(page.locator("[data-top-category-select]")).toBeVisible();

  const modules = page.locator("[data-module-grid]");
  await expect(modules.getByRole("link", { name: /Quiz/ })).toHaveAttribute("href", /quiz\.html\?id=cardiovascular/);
  await expect(modules.getByRole("link", { name: /2D SVG/ })).toHaveAttribute("href", /anatomy-2d\.html\?id=cardiovascular/);
  await expect(modules.getByRole("link", { name: /3D Structure/ })).toHaveAttribute("href", /anatomy-3d\.html\?id=cardiovascular/);
});

test("top category select changes 1depth category", async ({ page }) => {
  await page.goto("/pages/category.html?id=cardiovascular");

  await page.locator("[data-top-category-select]").selectOption("urinary");
  await page.waitForURL(/id=urinary/);
  await expect(page.getByRole("heading", { name: "Urinary" })).toBeVisible();

  const modules = page.locator("[data-module-grid]");
  await expect(modules.getByRole("link", { name: /Quiz/ })).toHaveAttribute("href", /quiz\.html\?id=urinary/);
  await expect(modules.getByRole("link", { name: /2D SVG/ })).toHaveAttribute("href", /anatomy-2d\.html\?id=urinary/);
  await expect(modules.getByRole("link", { name: /3D Structure/ })).toHaveAttribute("href", /anatomy-3d\.html\?id=urinary/);
});

test("app top menu is reduced to core MVP navigation", async ({ page }) => {
  await page.goto("/pages/category.html?id=cardiovascular");

  const nav = page.getByRole("navigation", { name: "Primary" });
  await expect(nav.getByRole("link", { name: "Home" })).toBeVisible();
  await expect(page.locator("[data-top-category-select]")).toBeVisible();
  await expect(nav.getByRole("link", { name: "Sources" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Plans" })).toHaveCount(0);
  await expect(nav.getByRole("link", { name: "Quiz" })).toHaveCount(0);
});
