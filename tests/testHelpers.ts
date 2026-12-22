import { expect, Locator, Page } from "@playwright/test";

const TABS = ["Upcoming", "Past"] as const;

export async function openTab(page: Page, name: (typeof TABS)[number]) {
  await page.getByRole("tab", { name: new RegExp(`^${name}`, "i") }).click();
}

export async function expectVisibleInAnyTab(page: Page, text: string | RegExp) {
  for (const name of TABS) {
    await openTab(page, name);
    const heading = page.getByRole("heading", { name: text });
    if (await heading.isVisible()) {
      return;
    }
  }
  throw new Error(`"${text}" was not visible in any tab`);
}

export async function expectNotInAnyTab(page: Page, text: string | RegExp) {
  for (const name of TABS) {
    await openTab(page, name);
    await expect(page.getByRole("heading", { name: text })).toHaveCount(0);
  }
}



export async function openTabWithCard(
  page: Page,
  title: string,
): Promise<Locator> {
  const card = page
    .getByRole("article")
    .filter({ has: page.getByRole("heading", { name: title }) });

  await expect(async () => {
    for (const name of TABS) {
      await openTab(page, name);
      try {
       
        await card.waitFor({ state: "visible", timeout: 1000 });
        return;
      } catch {
      }
    }
    throw new Error(`Card "${title}" was not found in any tab`);
  }).toPass({ timeout: 10_000 });

  return card;
}