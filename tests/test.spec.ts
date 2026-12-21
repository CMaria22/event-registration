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


test("non authenticated user tries to register an event", async ({ page }) => {
  await page.goto("/events", { waitUntil: "networkidle" });

  const card = page
    .locator("article")
    .filter({ hasText: "Product Design Sprint" });
  await card.getByRole("link", { name: "View details" }).click();

  const registerButton = page.getByRole("button", { name: "Register now" });
  await expect(registerButton).toBeVisible();
  await registerButton.click();

  await page.getByLabel("First name").fill("ana");
  await page.getByLabel("Last name").fill("example");
  await page.getByLabel("Email").fill("ana@example.com");
  await page.getByLabel("I agree to the event participation terms.").click();
  await page.getByRole("button", { name: "Complete registration" }).click();

  await expect(
    page.getByText("Your session has expired. Please sign in again."),
  ).toBeVisible();
});

test("A user browses or filters events, opens the details and completes the form successfully", async ({page})=>{
  await page.goto("/my-registration", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Bob" }).click();
  await expect(
    page.getByRole("heading", { level: 3, name: "Design Systems 101" }),
  ).toBeVisible();
  await page.goto("/events", { waitUntil: "networkidle" });
  await page.getByLabel("Date").selectOption("year");
    const myCard = page
      .locator("article")
      .filter({ hasText: "Product Design Sprint" });

    await myCard.getByRole("link", { name: "View details" }).click();
    const registerButton = page.getByRole("button", { name: "Register now" });
    await expect(registerButton).toBeVisible();
    await registerButton.click();

    await page.getByLabel("First name").fill("ana");
    await page.getByLabel("Last name").fill("example");
    await page.getByLabel("Email").fill("ana@example.com");
    await page.getByLabel("I agree to the event participation terms.").check();
    await page.getByRole("button", { name: "Complete registration" }).click();
     await expect(page.getByText("Registration complete!")).toBeVisible();

  
}
);
//Your session has expired. Please sign in again.