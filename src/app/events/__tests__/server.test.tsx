// @vitest-environment node

import { expect, test } from "vitest";
import EventsPage from "../page";
import { renderToString } from "react-dom/server";
import { events } from "@/mocks/fixtures";
import { vi } from "vitest";

vi.mock("@/providers/AuthProvider", () => ({
  useAuth: () => ({ userId: "user-id-1" }),
}));
vi.mock("@/providers/RegistrationProvider", () => ({
  useRegistrations: () => ({
    state: { status: "success", registrations: [] },
    reload: vi.fn(),
    addRegistration: vi.fn(),
    removeRegistration: vi.fn(),
    events: {},
    refreshEvent: vi.fn(),
  }),
  useLiveEvent: (event: unknown) => event,
}));
test("A Server Component renders", async () => {
  const page = await EventsPage();
  const html = renderToString(page);
  expect(html.includes("Learn something new, together.")).toBeTruthy(); //from HeroCard
  events.forEach((e) => expect(html).toContain(e.name));
});
