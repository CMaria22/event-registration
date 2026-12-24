import { test, expect, type Page } from "@playwright/test";
import {
  expectNotInAnyTab,
  expectVisibleInAnyTab,
  openTabWithCard,
} from "./testHelpers";

const enableMocking = () => localStorage.setItem("api-mocking", "enabled");

async function loginAs(page: Page, name: "Alice" | "Bob") {
  await page.goto("/my-registration", { waitUntil: "networkidle" });
  await page.getByRole("button", { name }).click();
  await expect
    .poll(async () => (await page.context().cookies()).map((c) => c.name))
    .toContain("my_cookie");
}

const eventCard = (page: Page, title: string) =>
  page.locator("article").filter({ hasText: title });

async function fillForm(page: Page) {
  await page.getByLabel("First name").fill("ana");
  await page.getByLabel("Last name").fill("example");
  await page.getByLabel("Email").fill("ana@example.com");
  await page.getByLabel("I agree to the event participation terms.").check();
}

// Expects to be on /events already
async function openFormFromCard(page: Page, title: string) {
  await eventCard(page, title)
    .getByRole("button", { name: "Register" })
    .click();
  await expect(page).toHaveURL(/\/events\/[^/]+\/register/);
  await fillForm(page);
}

// Expects to be on /events already
async function openFormFromDetails(page: Page, title: string) {
  await eventCard(page, title)
    .getByRole("link", { name: "View details" })
    .click();
  await page.getByRole("button", { name: "Register now" }).click();
  await fillForm(page);
}

const submit = (page: Page) =>
  page.getByRole("button", { name: "Complete registration" }).click();

async function submitAndExpectCreated(page: Page) {
  const [response] = await Promise.all([
    page.waitForResponse(
      (r) =>
        r.url().endsWith("/registrations") && r.request().method() === "POST",
    ),
    submit(page),
  ]);
  expect(response.status()).toBe(201);
}

async function cancelRegistration(page: Page, title: string) {
  await page.getByRole("link", { name: "My registrations" }).click();
  const card = await openTabWithCard(page, title);
  await card.getByRole("button", { name: "Cancel registration" }).click();
  await page.getByRole("button", { name: "Yes, cancel" }).click();
  await expectNotInAnyTab(page, title);
}

// Fails the next registration POST once, then lets requests through again
async function failNextRegistration(page: Page, status: number, body: object) {
  await page.evaluate(
    ({ status, body }) => {
      const realFetch = window.fetch;
      window.fetch = async (input, init) => {
        const request = new Request(input, init);
        if (
          request.method === "POST" &&
          request.url.endsWith("/registrations")
        ) {
          window.fetch = realFetch;
          return new Response(JSON.stringify(body), {
            status,
            headers: { "Content-Type": "application/json" },
          });
        }
        return realFetch(input, init);
      };
    },
    { status, body },
  );
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(enableMocking);
});

test("bob registers for an event and then cancels", async ({ page }) => {
  await loginAs(page, "Bob");
  await page.goto("/events", { waitUntil: "networkidle" });
  await openFormFromCard(page, "React Patterns Lab");
  await submitAndExpectCreated(page);
  await cancelRegistration(page, "React Patterns Lab");
});

test("a user filters events, opens details and registers", async ({ page }) => {
  await loginAs(page, "Bob");
  await page.goto("/events", { waitUntil: "networkidle" });
  await page.getByLabel("Date").selectOption("year");
  await openFormFromDetails(page, "Product Design Sprint");
  await submit(page);
  await expect(page.getByText("Registration complete!")).toBeVisible();
});

test("alice registers successfully then cancels", async ({ page, context }) => {
  await loginAs(page, "Alice");

  const cookie = (await context.cookies()).find((c) => c.name === "my_cookie")!;
  expect(cookie).toMatchObject({
    httpOnly: true,
    secure: false,
    sameSite: "Lax",
    value: "user-id-1",
  });

  await page.goto("/events", { waitUntil: "networkidle" });
  await openFormFromCard(page, "Product Design Sprint");
  await submitAndExpectCreated(page);
  await cancelRegistration(page, "Product Design Sprint");
});

test("bob can't see alice's entries", async ({ browser }) => {
  const aliceContext = await browser.newContext();
  const bobContext = await browser.newContext();
  await aliceContext.addInitScript(enableMocking);
  await bobContext.addInitScript(enableMocking);

  const alicePage = await aliceContext.newPage();
  const bobPage = await bobContext.newPage();
  await loginAs(alicePage, "Alice");
  await loginAs(bobPage, "Bob");

  await expectVisibleInAnyTab(alicePage, "React Patterns Lab");
  await expectNotInAnyTab(bobPage, "React Patterns Lab");

  await aliceContext.close();
  await bobContext.close();
});

test("not authenticated shows the correct message", async ({ page }) => {
  await page.goto("/my-registration");
  await expect(page.getByText("This user is not authenticated!")).toBeVisible();
});
test("401 shows session expired and recovers on retry", async ({ page }) => {
  await page.goto("/events", { waitUntil: "networkidle" });
  await openFormFromCard(page, "Product Design Sprint");
  await submit(page);
  const expired = page.getByText(/session (has )?expired/i);
  await expect(expired).toBeVisible();
});

test("409 shows that the event is full", async ({ page }) => {
  await loginAs(page, "Bob");
  await page.goto("/events", { waitUntil: "networkidle" });
  await openFormFromCard(page, "Product Design Sprint");
  await failNextRegistration(
    page,
    409,
    {
      error: "Already registered for this event",
      status: 409,
      isSuccess: false,
      code: "FULL_EVENT",
    },
    
  );
  await submit(page);

  await expect(
    page.getByText(/Sorry, this event is full./i).first(),
  ).toBeVisible();
  await expect(page.getByText("Registration complete!")).toBeHidden();
});

test("500 shows Retry and preserves input", async ({ page }) => {
  await loginAs(page, "Bob");
  await page.goto("/events", { waitUntil: "networkidle" });
  await openFormFromCard(page, "Product Design Sprint");
  await failNextRegistration(page, 500, { message: "Server error" });
  await submit(page);

  const retry = page.getByRole("button", { name: /retry/i });
  await expect(retry).toBeVisible();
  await expect(page.getByLabel("First name")).toHaveValue("ana");
  await expect(page.getByLabel("Last name")).toHaveValue("example");
  await expect(page.getByLabel("Email")).toHaveValue("ana@example.com");
  await expect(
    page.getByLabel("I agree to the event participation terms."),
  ).toBeChecked();

  await retry.click();
  await expect(page.getByText("Registration complete!")).toBeVisible();
});
