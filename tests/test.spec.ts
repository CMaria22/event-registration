import { registrations } from "@/mocks/fixtures";
import { test, expect } from "@playwright/test";

test("user authenticates as bob", async ({ page }) => {
  await page.route("https://api.example.com/registrations/*", (route) => {
    const url = new URL(route.request().url());
    const id = url.pathname.split("/").pop();

    const myRegistration = registrations.filter((r) => r.id_user === id);

    if (myRegistration.length === 0) {
      return route.fulfill({
        status: 404,
        contentType: "application/json",
        body: JSON.stringify({
          error: "Registration not found",
          status: 404,
          isSuccess: false,
        }),
      });
    }

    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        data: myRegistration,
        status: 200,
        isSuccess: true,
      }),
    });
  });
  await page.goto("/my-registration", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Bob" }).click();
  await expect(
    page.getByRole("heading", { level: 3, name: "Design Systems 101" }),
  ).toBeVisible();
});
