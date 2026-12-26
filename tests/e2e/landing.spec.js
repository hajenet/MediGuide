import { expect, test } from "@playwright/test";

test("landing renders and language selector updates visible copy", async ({ page }) => {
  await page.goto("/index.html");

  await expect(page.getByRole("heading", { name: "MediGuide" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Mobile Dashboard", exact: true })).toBeVisible();

  await page.locator("[data-language-select]").selectOption("ko");
  await expect(page.getByText("무료 MVP - 의학 영어 - 해부학 기초")).toBeVisible();
});

test("landing stays usable on mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/index.html");

  await expect(page.getByRole("link", { name: "Open App" })).toBeVisible();
  await expect(page.locator("[data-language-select]")).toBeVisible();
});
