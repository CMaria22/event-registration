import RegistrationsCatalog from "@/components/registrations-page/RegistrationsCatalog";
import { registrations } from "@/mocks/fixtures";
import { server } from "@/mocks/server";
import { fireEvent, render, screen } from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import { beforeEach, expect, test, vi } from "vitest";
import { AuthProvider } from "@/providers/AuthProvider";
import { registrationHandlerTest } from "@/mocks/scenarios";
import { resetMockState, state } from "@/mocks/mockState";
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

function renderCatalog(userId: string | undefined = "user-id-1") {
  return render(
    <AuthProvider userId={userId}>
        <RegistrationsCatalog />
    </AuthProvider>,
  );
}
const TABS = ["Upcoming", "Past"] as const;
async function openTab(name: (typeof TABS)[number]) {
  const tab = await screen.findByRole("tab", {
    name: new RegExp(`^${name}`, "i"),
  });
  fireEvent.click(tab);
}


async function findInAnyTab(text: string | RegExp) {
  for (const name of TABS) {
    await openTab(name);
    const found = screen.queryByRole("heading", { name: text });
    if (found) return found;
  }
  throw new Error(`"${text}" was not found in any tab`);
}

async function expectNotInAnyTab(text: string | RegExp) {
  for (const name of TABS) {
    await openTab(name);
    expect(
      screen.queryByRole("heading", { name: text }),
    ).not.toBeInTheDocument();
  }
}

test("Alice's stale 700ms response does not overwrite Bob's 100ms list", async () => {
  server.use(
    http.get(
      "https://api.example.com/registrations/:userId",
      async ({ params }) => {
        const { userId } = params;

        if (userId === "user-id-1") {
          await delay(700);
          return HttpResponse.json({
            isSuccess: true,
            status: 200,
            data: registrations.filter((r) => r.id_user === "user-id-1"),
          });
        }

        if (userId === "user-id-2") {
          await delay(100);
          return HttpResponse.json({
            isSuccess: true,
            status: 200,
            data: registrations.filter((r) => r.id_user === "user-id-2"),
          });
        }

        return HttpResponse.json({ isSuccess: true, status: 200, data: [] });
      },
    ),
  );
  const ui = (id: string) => (
    <AuthProvider userId={id}>
      <RegistrationsCatalog />
    </AuthProvider>
  );

  const { rerender } = render(ui("user-id-1"));

  rerender(ui("user-id-2"));

  await findInAnyTab(/Design Systems 101/);

  await new Promise((resolve) => setTimeout(resolve, 750));

    await findInAnyTab(/Design Systems 101/);
    await expectNotInAnyTab(/Product Design Sprint/);
    await expectNotInAnyTab(/React Patterns Lab/);
});

test("testing retry", async () => {
  server.use(
    http.get(
      "https://api.example.com/registrations/user-id-1",
      async () => {
        await delay(200);
        return HttpResponse.json(
          {
            isSuccess: false,
            status: 401,
            error: "Session expired — sign in again",
          },
          { status: 401 },
        );
      },
      { once: true },
    ),
    http.get(
      "https://api.example.com/registrations/user-id-1",
      async () => {
        return HttpResponse.json({ isSuccess: true, status: 200, data: [] });
      },
      { once: true },
    ),
  );

  renderCatalog("user-id-1");
  expect(await screen.findByText(/Loading.../)).toBeInTheDocument();
  expect(
    await screen.findByText(/Session expired — sign in again/),
  ).toBeInTheDocument();

  (await screen.findByRole("button")).click();
  expect(
    await screen.findByText(/No registrations found./),
  ).toBeInTheDocument();
});

test("Alice is selected", async () => {
  const mine = registrations.filter((r) => r.id_user === "user-id-2");
  const others = registrations.filter((reg) => reg.id_user !== "user-id-2");
  renderCatalog("user-id-2");
  for (const reg of mine) {
    await findInAnyTab(reg.event_name);
  }
  for (const reg of others) {
    await expectNotInAnyTab(reg.event_name);
  }
});
beforeEach(() => {
  resetMockState();
});
test("Alice registers to Product Design Sprint", async () => {
   server.use(
     registrationHandlerTest,
     http.get("https://api.example.com/registrations/:id", ({ params }) =>
       HttpResponse.json({
         isSuccess: true,
         status: 200,
         data: state.registrations.filter((r) => r.id_user === params.id),
       }),
     ),
   );

  const { unmount } = renderCatalog("user-id-1");
  await findInAnyTab("React Patterns Lab"); 
  await expectNotInAnyTab("Product Design Sprint");
  unmount(); 

  const res = await fetch("https://api.example.com/registrations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id_event: "evt-001",
      event_name: "Product Design Sprint",
      event_date: "2026-11-28",
      id_user: "user-id-1",
      date: "2026-12-17",
    }),
  });
 

  expect(res.status).toBe(201);
  expect(
    state.registrations.filter((r) => r.id_user === "user-id-1"),
  ).toHaveLength(2);

  renderCatalog("user-id-1"); 
  await findInAnyTab("React Patterns Lab");
  await findInAnyTab("Product Design Sprint");
  await expectNotInAnyTab("Design Systems 101");
  await expectNotInAnyTab("Frontend Testing Clinic");
});