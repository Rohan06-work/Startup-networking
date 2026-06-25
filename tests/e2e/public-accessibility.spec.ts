import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const route of ["/", "/pricing", "/jobs", "/founders", "/ai-transparency"]) {
  test(`${route} has no serious accessibility violations`, async ({ page }) => {
    test.setTimeout(90000);
    await page.goto(route);
    await expect(page.locator("body")).toBeVisible();
    const results = await new AxeBuilder({ page })
      .disableRules(["color-contrast"])
      .analyze();
    const serious = results.violations.filter((violation) =>
      ["serious", "critical"].includes(violation.impact || ""),
    );
    expect(serious).toEqual([]);
  });
}
