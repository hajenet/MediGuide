import { expect, test } from "@playwright/test";

test("2D anatomy loads category JSON and label interaction works", async ({ page }) => {
  await page.goto("/pages/anatomy-2d.html?id=urinary");

  await expect(page.getByRole("heading", { name: "Urinary 2D" })).toBeVisible();
  await page.getByRole("button", { name: "Bladder" }).click();
  await expect(page.getByText("Stores urine before elimination.")).toBeVisible();
});

test("urinary 2D exposes expanded labels and etymology tips", async ({ page }) => {
  await page.goto("/pages/anatomy-2d.html?id=urinary");

  await page.getByRole("button", { name: "Ureter" }).click();
  await expect(page.getByText("Carries urine from the kidney to the bladder.")).toBeVisible();
  await page.getByRole("button", { name: "Tip" }).click();
  await expect(page.getByText("urinary duct")).toBeVisible();
});

test("respiratory 2D exposes expanded labels and etymology tips", async ({ page }) => {
  await page.goto("/pages/anatomy-2d.html?id=respiratory");

  await page.getByRole("button", { name: "Alveoli" }).click();
  await expect(page.getByText("Tiny air sacs where gas exchange occurs.")).toBeVisible();
  await page.getByRole("button", { name: "Tip" }).click();
  await expect(page.getByText("small cavity")).toBeVisible();
});

test("3D anatomy loads category JSON and label interaction works", async ({ page }) => {
  await page.goto("/pages/anatomy-3d.html?id=respiratory");

  await expect(page.getByRole("heading", { name: "Respiratory 3D" })).toBeVisible();
  await expect(page.getByLabel("Visible 3D labels").getByText("Airway")).toBeVisible();
  await page.getByRole("button", { name: "Airway" }).click();
  await expect(page.getByText("Air travels through branching tubes")).toBeVisible();
});

test("cardiovascular 2D and 3D content exposes MVP heart labels", async ({ page }) => {
  await page.goto("/pages/anatomy-2d.html?id=cardiovascular");

  await page.getByRole("button", { name: "Aorta" }).click();
  await expect(page.getByText("Main artery that carries oxygenated blood")).toBeVisible();

  await page.goto("/pages/anatomy-3d.html?id=cardiovascular");
  await expect(page.getByText("Vena cava")).toBeVisible();
  await expect(page.getByLabel("Visible 3D labels").getByText("Aorta")).toBeVisible();
  await page.getByRole("button", { name: "Valves" }).click();
  await expect(page.getByText("reduce backward flow")).toBeVisible();
});

test("2D anatomy term tip is shown on demand", async ({ page }) => {
  await page.goto("/pages/anatomy-2d.html?id=cardiovascular");

  await page.getByRole("button", { name: "Ventricles" }).click();
  await expect(page.getByRole("button", { name: "Tip" })).toBeVisible();
  await page.getByRole("button", { name: "Tip" }).click();
  await expect(page.getByText("small belly or small cavity")).toBeVisible();
});

test("reproductive 2D and 3D content is real learning content", async ({ page }) => {
  await page.goto("/pages/anatomy-2d.html?id=reproductive");

  await page.getByRole("button", { name: "Uterus" }).click();
  await expect(page.getByText("muscular reproductive organ")).toBeVisible();
  await expect(page.getByText("Premium educational preview")).toHaveCount(0);

  await page.goto("/pages/anatomy-3d.html?id=reproductive");
  await expect(page.getByLabel("Visible 3D labels").getByText("Ovary")).toBeVisible();
  await page.getByRole("button", { name: "Prostate" }).click();
  await expect(page.getByText("Gland below the bladder")).toBeVisible();
});
