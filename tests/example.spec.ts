import { test, expect, Page } from "@playwright/test";
import { registrations } from "@/mocks/fixtures";



const TABS = ["Upcoming", "Past"] as const;

async function openTab(page: Page, name: (typeof TABS)[number]) {
  await page.getByRole("tab", { name: new RegExp(`^${name}`, "i") }).click();
}

async function expectVisibleInAnyTab(page: Page, text: string | RegExp) {
  for (const name of TABS) {
    await openTab(page, name);
    const heading = page.getByRole("heading", { name: text });
    if (await heading.isVisible()) {
      return;
    }
  }
  throw new Error(`"${text}" was not visible in any tab`);
}

async function expectNotInAnyTab(page: Page, text: string | RegExp) {
  for (const name of TABS) {
    await openTab(page, name);
    await expect(page.getByRole("heading", { name: text })).toHaveCount(0);
  }
}
test("has h2 Events", async ({ page }) => {
  await page.goto("/events");

  await expect(
    page.getByRole("heading", { name: "Upcoming events" }),
  ).toBeVisible();

  await expect(
    page.getByRole("heading", { name: "Product Design Sprint" }),
  ).toBeVisible();
});
test("alice page contains alice's events", async ({ page }) => {
  await page.route("https://api.example.com/registrations/user-id-1", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        data: registrations.filter((r) => r.id_user === "user-id-1"),
        status: 200,
        isSuccess: true,
      }),
    }),
  );

  await page.goto("/my-registration");
  await page.getByRole("button", { name: /Alice/i }).click();

  const aliceRegs = registrations.filter((r) => r.id_user === "user-id-1");
  const otherRegs = registrations.filter((r) => r.id_user !== "user-id-1");

  for (const r of aliceRegs) {
    await expectVisibleInAnyTab(page, r.event_name);
  }

  for (const r of otherRegs) {
    await expectNotInAnyTab(page, r.event_name);
  }
});
test("401 handling response", async ({ page }) => {
  await page.route("**/registrations/*", async (route) => {
    if (route.request().resourceType() === "fetch") {
      await route.fulfill({
        status: 401,
        contentType: "application/json",
        body: JSON.stringify({
          error: "Unauthorized",
          status: 401,
          isSuccess: false,
        }),
      });
    }
  });
  await page.goto("/my-registration");
  await page.click('button:has-text("Alice")');

  const alert = page
    .getByRole("alert")
    .filter({ has: page.getByRole("button", { name: "Retry" }) });
  await expect(alert).toBeVisible();
});

test("A request is pending", async ({ page }) => {
  await page.goto("/events");
  const button = page.locator("button", { hasText: "Register" });
  await button.first().click();
  expect(await button.first().textContent()).toBe("Registering...");
  expect(await button.first().isDisabled()).toBeTruthy();
});

test("events are rendered on the server", async ({ request }) => {
  const res = await request.get("/events");
  expect(res.status()).toBe(200);

  const html = await res.text();
  const markup = html.replace(/<script[\s\S]*?<\/script>/g, "");

  expect(markup).toMatch(/<h2[^>]*>\s*Upcoming events/);
  expect(markup).toMatch(/<h3[^>]*>\s*Product Design Sprint/);
});

test("eventDate: '2027-01-04' in New York", async ({ browser }) => {
  const context = await browser.newContext({
    timezoneId: "America/New_York",
  });
  const page = await context.newPage();
  await page.route(
    "https://api.example.com/events?query=&category=all&date=anytime",
    (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          data: [
            {
              id: "evt-test",
              name: "Test",
              description: "Testing event",
              type: "Workshop",
              date: "2027-01-04",
              startTime: "09:00",
              location: "Bucharest",
              availability: {
                kind: "limited",
                remaining: 5,
              },
              fee: 0,
            },
          ],
          status: 200,
          isSuccess: true,
        }),
      }),
  );
  await page.goto("/events");
  const button = page.locator("button", { hasText: "Search" });
  await button.click();
  const card = page.locator("article").first();
  await expect(card.getByText("JAN", { exact: false })).toBeVisible();
  await expect(card.getByText("4", { exact: true })).toBeVisible();
});

test("eventDate: '2027-01-04' in Bucharest", async ({ browser }) => {
  const context = await browser.newContext({ timezoneId: "Europe/Bucharest" });
  const page = await context.newPage();
  await page.route(
    "https://api.example.com/events?query=&category=all&date=anytime",
    (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          data: [
            {
              id: "evt-test",
              name: "Test",
              description: "Testing event",
              type: "Workshop",
              date: "2027-01-04",
              startTime: "09:00",
              location: "Bucharest",
              availability: {
                kind: "limited",
                remaining: 5,
              },
              fee: 0,
            },
          ],
          status: 200,
          isSuccess: true,
        }),
      }),
  );
  await page.goto("/events");
  const button = page.locator("button", { hasText: "Search" });
  await button.click();
  const card = page.locator("article").first();
  await expect(card.getByText("JAN", { exact: false })).toBeVisible();
  await expect(card.getByText("4", { exact: true })).toBeVisible();
});

test("eventDate: '2027-01-04' in Shanghai", async ({ browser }) => {
  const context = await browser.newContext({ timezoneId: "Asia/Shanghai" });
  const page = await context.newPage();
  await page.route(
    "https://api.example.com/events?query=&category=all&date=anytime",
    (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          data: [
            {
              id: "evt-test",
              name: "Test",
              description: "Testing event",
              type: "Workshop",
              date: "2027-01-04",
              startTime: "09:00",
              location: "Bucharest",
              availability: {
                kind: "limited",
                remaining: 5,
              },
              fee: 0,
            },
          ],
          status: 200,
          isSuccess: true,
        }),
      }),
  );
  await page.goto("/events");
  const button = page.locator("button", { hasText: "Search" });
  await button.click();
  const card = page.locator("article").first();
  await expect(card.getByText("JAN", { exact: false })).toBeVisible();
  await expect(card.getByText("4", { exact: true })).toBeVisible();
});

test("limited/0", async ({ page }) => {
  await page.route(
    "https://api.example.com/events?query=&category=all&date=anytime",
    (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          data: [
            {
              id: "evt-test",
              name: "Test",
              description: "Testing event",
              type: "Workshop",
              date: "2027-01-04",
              startTime: "09:00",
              location: "Bucharest",
              availability: {
                kind: "limited",
                remaining: 0,
              },
              fee: 0,
            },
          ],
          status: 200,
          isSuccess: true,
        }),
      }),
  );
  await page.goto("/events");
  const button = page.locator("button", { hasText: "Search" });
  await button.click();
  const card = page.locator("article").first();
  await expect(card.getByText("Sold out")).toBeVisible();
  await expect(card.getByText("Register")).toBeDisabled();
});

test("limited/5", async ({ page }) => {
  await page.route(
    "https://api.example.com/events?query=&category=all&date=anytime",
    (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          data: [
            {
              id: "evt-test",
              name: "Test",
              description: "Testing event",
              type: "Workshop",
              date: "2027-01-04",
              startTime: "09:00",
              location: "Bucharest",
              availability: {
                kind: "limited",
                remaining: 5,
              },
              fee: 0,
            },
          ],
          status: 200,
          isSuccess: true,
        }),
      }),
  );
  await page.goto("/events");
  const button = page.locator("button", { hasText: "Search" });
  await button.click();
  const card = page.locator("article").first();
  await expect(card.getByText("5 spots left")).toBeVisible();
  await expect(card.getByText("Register")).toBeEnabled();
});

test("unlimited vs unknown", async ({ page }) => {
  await page.route(
    "https://api.example.com/events?query=&category=all&date=anytime",
    (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          data: [
            {
              id: "evt-test",
              name: "Test",
              description: "Testing event",
              type: "Workshop",
              date: "2027-01-04",
              startTime: "09:00",
              location: "Bucharest",
              availability: {
                kind: "unlimited",
              },
              fee: 0,
            },
            {
              id: "evt-test2",
              name: "Test2",
              description: "Testing event",
              type: "Workshop",
              date: "2027-01-04",
              startTime: "09:00",
              location: "Bucharest",
              availability: {
                kind: "unknown",
              },
              fee: 0,
            },
          ],
          status: 200,
          isSuccess: true,
        }),
      }),
  );
  await page.goto("/events");
  const button = page.locator("button", { hasText: "Search" });
  await button.click();
  const card1 = page.locator("article").first();
  const card2 = page.locator("article").nth(1);
  const status1 = await card1.getByTestId("status-badge").innerText();
  const status2 = await card2.getByTestId("status-badge").innerText();
  await expect(status1).toBe("Unlimited seats");
  await expect(status2).toBe("Availability unavailable");
  await expect(status1).not.toBe("0");
  await expect(status2).not.toBe("0");
});

test("Invalid response shape", async ({ page }) => {
  await page.route(
    "https://api.example.com/events?query=&category=all&date=anytime",
    (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          data: [
            {
              id: "evt-test",
              name: "Test",
              description: "Testing event",
              type: "Workshop",
              date: "tomorrow",
              startTime: "09:00",
              availability: {
                kind: "limited",
                remaining: 5,
              },
            },
          ],
          status: 200,
          isSuccess: true,
        }),
      }),
  );
  await page.goto("/events");
  const button = page.locator("button", { hasText: "Search" });
  await button.click();
  await expect(page.getByText("Invalid response format")).toBeVisible();
  await expect(page.getByRole("button", { name: "Retry" })).toBeVisible();
});
