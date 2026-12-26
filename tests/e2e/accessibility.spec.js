import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("landing has no critical accessibility violations", async ({ page }) => {
  await page.goto("/index.html");

  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter((item) => ["critical", "serious"].includes(item.impact));

  expect(serious).toEqual([]);
});
