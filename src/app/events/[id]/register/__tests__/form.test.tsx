import RegistrationForm from "@/components/registration-page/RegistrationForm";
import { expect, test, vi } from "vitest";
import { Event } from "@/schemas/event";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RegistrationsProvider } from "@/providers/RegistrationProvider";
import { EventCard } from "@/components/reusable-ui/CardEvent";
vi.mock("@/providers/AuthProvider", () => ({
  useAuth: () => ({ userId: "user-id-1" }),
}));

const testEvent: Event = {
  id: "evt-001",
  name: "Product Design Sprint",
  description: "Build better products through a hands-on design sprint.",
  type: "Workshop",
  date: "2026-11-28",
  startTime: "09:00",
  endTime: "12:00",
  location: "Bucharest",
  availability: { kind: "limited", remaining: 5 },
  fee: 0,
};
test("empty form shows the error states", async () => {
  const user = userEvent.setup();
  render(
    <RegistrationsProvider>
      <RegistrationForm event={testEvent} />
    </RegistrationsProvider>,
  );

  await user.click(
    screen.getByRole("button", { name: "Complete registration" }),
  );

  expect(await screen.findByText("First name is required")).toBeVisible();
  expect(screen.getByText("Last name is required")).toBeVisible();
  expect(screen.getByText("Invalid email address")).toBeVisible();
  expect(
    screen.getByText("You need to agree the terms and conditions"),
  ).toBeVisible();
});

test("invalid email + double click on checkbox", async () => {
  const user = userEvent.setup();
  render(
    <RegistrationsProvider>
      <RegistrationForm event={testEvent} />
    </RegistrationsProvider>,
  );
  await user.type(screen.getByLabelText(/first name/i), "Alexandra");
  await user.type(screen.getByLabelText(/last name/i), "Alina");
  await user.type(screen.getByLabelText(/email/i), "email invalid");
  const checkbox = screen.getByRole("checkbox");
  await user.dblClick(checkbox);
  expect(checkbox).not.toBeChecked();

  await user.click(
    screen.getByRole("button", { name: "Complete registration" }),
  );

  expect(screen.getByText("Invalid email address")).toBeVisible();
});

function renderCard(event: Event = testEvent) {
  return render(
    <RegistrationsProvider>
      <EventCard event={event} colorIndex={0} mode="registering" />
    </RegistrationsProvider>,
  );
}

test("event card shows the event name", () => {
  renderCard();

  expect(screen.getByRole("heading", { name: testEvent.name })).toBeVisible();
});
test("event card shows type and price", () => {
  const { container } = renderCard();

  expect(container).toHaveTextContent("Workshop");
  expect(container).toHaveTextContent("Free");
});

test("event card shows date and time", () => {
  const { container } = renderCard();

  expect(container).toHaveTextContent("Saturday, 28 Nov 2026 · 09:00 – 12:00");
});

test("event card shows the remaining places", () => {
  const { container } = renderCard({
    ...testEvent,
    availability: { kind: "limited", remaining: 7 },
  });

  expect(container).toHaveTextContent(/7/);
});

test("event card has a link to the event", () => {
  renderCard();

  expect(screen.getByRole("link")).toHaveAttribute(
    "href",
    expect.stringContaining(testEvent.id),
  );
});