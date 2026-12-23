import { test, expect } from "@playwright/test";
import { expectNotInAnyTab, expectVisibleInAnyTab, openTabWithCard } from "./testHelpers";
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


  await page
    .locator("article")
    .filter({ hasText: "React Patterns Lab" })
    .getByRole("button", { name: "Register" })
    .click();
  await expect(page).toHaveURL(/\/events\/[^/]+\/register/);

  
      await page.getByLabel("First name").fill("ana");
      await page.getByLabel("Last name").fill("example");
      await page.getByLabel("Email").fill("ana@example.com");
      await page
        .getByLabel("I agree to the event participation terms.")
        .check();

  const [response] = await Promise.all([
    page.waitForResponse(
      (r) =>
        r.url().endsWith("/registrations") && r.request().method() === "POST",
    ),
      await page.getByRole("button", { name: "Complete registration" }).click()
  ]);
  expect(response.status()).toBe(201);

  await page.getByRole("link", { name: "My registrations" }).click();

  const myCard = await openTabWithCard(page, "React Patterns Lab");
  await myCard.getByRole("button", { name: "Cancel registration" }).click();
  await page.getByRole("button", { name: "Yes, cancel" }).click();

  await expectNotInAnyTab(page, "React Patterns Lab");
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


test("alice registers successfully then cancels", async ({page, context})=>{

  await page.goto("/my-registration", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Alice" }).click();

  await expect
    .poll(async () => (await context.cookies()).map((c) => c.name))
    .toContain("my_cookie");

  const cookie = (await context.cookies()).find((c) => c.name === "my_cookie")!;
  expect(cookie.httpOnly).toBe(true);
  expect(cookie.secure).toBe(false);
  expect(cookie.sameSite).toBe("Lax");
  expect(cookie.value).toBe("user-id-1");

   await page.goto("/events", { waitUntil: "networkidle" });

   const registerButton = page
     .locator("article")
     .filter({ hasText: "Product Design Sprint" })
     .getByRole("button", { name: "Register" });
     await registerButton.click();
     await page.getByLabel("First name").fill("ana");
     await page.getByLabel("Last name").fill("example");
     await page.getByLabel("Email").fill("ana@example.com");
     await page.getByLabel("I agree to the event participation terms.").check();

   const [response] = await Promise.all([
     page.waitForResponse(
       (r) =>
         r.url().endsWith("/registrations") && r.request().method() === "POST",
     ),
     page.getByRole("button", { name: "Complete registration" }).click(),
   ]);
   expect(response.status()).toBe(201);

   //await page.getByRole("button", { name: "Complete registration" }).click();

   await page.getByRole("link", { name: "My registrations" }).click();

   const myCard = await openTabWithCard(page, "Product Design Sprint");

   await myCard.getByRole("button", { name: "Cancel registration" }).click();

   const deleteButton = page.getByRole("button", { name: "Yes, cancel" });
   await deleteButton.click();
   await expectNotInAnyTab(page, "Product Design Sprint");
});

test("bob can't see alice's entries", async ({browser})=>{
  const aliceContext = await browser.newContext();
  const bobContext = await browser.newContext();

  for (const context of [aliceContext, bobContext]) {
    await context.addInitScript(() =>
      localStorage.setItem("api-mocking", "enabled"),
    );
  }

  const alicePage = await aliceContext.newPage();
  const bobPage =  await bobContext.newPage();

  await alicePage.goto("/my-registration", { waitUntil: "networkidle" });
  await alicePage.getByRole("button",{name: "Alice" }).click();

  await bobPage.goto("/my-registration", { waitUntil: "networkidle" });
  await bobPage.getByRole("button", { name: "Bob" }).click();

  await expectVisibleInAnyTab( alicePage, "React Patterns Lab");
  await expectNotInAnyTab( bobPage, "React Patterns Lab");
})

test("not authenticated shows correct log", async ({page})=>{
  await page.goto("/my-registration");
  await expect(page.getByText("This user is not authenticated!")).toBeVisible();
})

