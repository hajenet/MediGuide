import { expect, test } from "@playwright/test";

test("dashboard renders categories and sample banner ad", async ({ page }) => {
  await page.goto("/pages/dashboard.html");

  await expect(page.getByRole("heading", { name: "Start a short study session" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Cardiovascular/ })).toBeVisible();
  await expect(page.getByText("Sample Ad")).toBeVisible();
});

test("dashboard supports 1depth category and 2depth mode selection", async ({ page }) => {
  await page.goto("/pages/dashboard.html");

  await page.getByRole("link", { name: /Respiratory/ }).click();
  const selected = page.locator("[data-module-grid]").locator("..");

  await expect(selected.getByRole("heading", { name: "Respiratory" })).toBeVisible();
  await expect(selected.getByRole("link", { name: /Quiz/ })).toHaveAttribute("href", /quiz\.html\?id=respiratory/);
  await expect(selected.getByRole("link", { name: /2D SVG/ })).toHaveAttribute("href", /anatomy-2d\.html\?id=respiratory/);
  await expect(selected.getByRole("link", { name: /3D Structure/ })).toHaveAttribute("href", /anatomy-3d\.html\?id=respiratory/);
});
