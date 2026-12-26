import { expect, test } from "@playwright/test";

test("category quiz loads JSON and shows aggregate insight", async ({ page }) => {
  await page.goto("/pages/quiz.html?id=respiratory");

  await expect(page.getByRole("heading", { name: "Respiratory Quiz" })).toBeVisible();
  await page.getByRole("button", { name: "COPD" }).click();
  await expect(page.getByText(/learners miss it/i)).toBeVisible();
});

test("quiz interstitial sample appears after two answers", async ({ page }) => {
  await page.goto("/pages/quiz.html?id=cardiovascular");

  await page.getByRole("button", { name: "CV" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "EKG" }).click();

  await expect(page.getByText("Sample Interstitial")).toBeVisible();
});

test("cardiovascular MVP quiz includes expanded vessel and valve questions", async ({ page }) => {
  await page.goto("/pages/quiz.html?id=cardiovascular");

  await page.getByRole("button", { name: "CV" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "EKG" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "AMI" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "CHF" }).click();
  await page.getByRole("button", { name: "Next" }).click();

  await expect(page.getByText("Which vessel carries oxygenated blood")).toBeVisible();
  await page.getByRole("button", { name: "Aorta" }).click();
  await expect(page.getByText("great vessels")).toBeVisible();
});

test("quiz supports back and forward question navigation", async ({ page }) => {
  await page.goto("/pages/quiz.html?id=cardiovascular");

  await page.getByRole("button", { name: "CV" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText("Which abbreviation refers to an electrocardiogram?")).toBeVisible();

  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByText("Which abbreviation means Cardiovascular?")).toBeVisible();
  await expect(page.getByRole("button", { name: "CV" })).toBeDisabled();

  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText("Which abbreviation refers to an electrocardiogram?")).toBeVisible();
});

test("respiratory quiz includes expanded airway questions", async ({ page }) => {
  await page.goto("/pages/quiz.html?id=respiratory");

  await page.getByRole("button", { name: "COPD" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "PNA" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "SpO2" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Asthma" }).click();
  await page.getByRole("button", { name: "Next" }).click();

  await expect(page.getByText("large airway branch")).toBeVisible();
});

test("reproductive quiz uses learning questions, not locked-preview copy", async ({ page }) => {
  await page.goto("/pages/quiz.html?id=reproductive");

  await expect(page.getByText("locked in the MVP")).toHaveCount(0);
  await expect(page.getByText("Which term names the muscular organ")).toBeVisible();
  await page.getByRole("button", { name: "Uterus" }).click();
  await expect(page.getByText("muscular reproductive organ")).toBeVisible();
});
