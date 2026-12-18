import { test, expect } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("api-mocking", "enabled"),
  );
});

test("user authenticates as bob, adds an event and deletes it after", async ({
  page,
}) => {
  await page.goto("/my-registration", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Bob" }).click();
  await expect(
    page.getByRole("heading", { level: 3, name: "Design Systems 101" }),
  ).toBeVisible();

  await page.goto("/events", { waitUntil: "networkidle" });
  const card = page
    .locator("article")
    .filter({ hasText: "React Patterns Lab" });

  const registerButton = page
    .locator("article")
    .filter({ hasText: "React Patterns Lab" })
    .getByRole("button", { name: "Register" });

  const [response] = await Promise.all([
    page.waitForResponse(
      (r) =>
        r.url().endsWith("/registrations") && r.request().method() === "POST",
    ),
    registerButton.click(),
  ]);
  expect(response.status()).toBe(201);

  await registerButton.click();

  await page.getByRole("link", { name: "My registrations" }).click();

  const myCard = page
    .locator("article")
    .filter({ hasText: "React Patterns Lab" });

   await myCard.getByRole("button", { name: "Cancel registration" }).click();

const deleteButton = page.getByRole("button", {name: "Yes, cancel"})
await deleteButton.click();
  await expect(
     page.getByRole("heading", { level: 3, name: "React Patterns Lab" }),
  ).toBeHidden();

});
