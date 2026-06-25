import { expect, test } from "@playwright/test";

const email = process.env.E2E_USER_EMAIL;
const password = process.env.E2E_USER_PASSWORD;

test.describe("authenticated public-launch journey", () => {
  test.skip(!email || !password, "Set E2E_USER_EMAIL and E2E_USER_PASSWORD for authenticated journeys");

  test("user can sign in, discover, and open settings controls", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel(/email/i).fill(email!);
    await page.getByLabel(/^password$/i).fill(password!);
    await page.getByRole("button", { name: /sign in|log in/i }).click();

    await expect(page).toHaveURL(/\/(dashboard|onboarding)/);
    if (page.url().includes("/onboarding")) {
      await expect(page.getByText(/set your starting point/i)).toBeVisible();
      return;
    }

    await page.goto("/dashboard/search?q=startup");
    await expect(page.getByRole("heading", { name: "Discover" })).toBeVisible();
    await page.goto("/dashboard/settings");
    await expect(page.getByText("Privacy controls")).toBeVisible();
    await expect(page.getByText("Notification preferences")).toBeVisible();
  });
});
