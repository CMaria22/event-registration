import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { test, expect, vi } from "vitest";

import RegistrationForm from "@/components/registration-page/RegistrationForm";
import { EventCard } from "@/components/reusable-ui/CardEvent";
import { useGetEventById } from "@/components/hooks/useGetEventById";
import { RegistrationsProvider } from "@/providers/RegistrationProvider";
import { server } from "@/mocks/server";
import { EventDetails } from "@/schemas/event";

vi.mock("@/providers/AuthProvider", () => ({
  useAuth: () => ({ userId: "user-id-1" }),
}));

const testEventDetails: EventDetails = {
  id: "evt-001",
  name: "Frontend Testing Clinic",
  description: "Workshop despre testarea aplicațiilor frontend.",
  type: "Workshop",
  date: "2027-01-26",
  startTime: "09:00",
  endTime: "12:00",
  location: "Iași",
  availability: { kind: "limited", remaining: 1 },
  fee: 0,
};
function TestPage({ id }: { id: string }) {
  const { event, error, loading } = useGetEventById(id);
  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error}</p>;
  if (!event) return null;
  return (
    <div>
      <EventCard event={event} colorIndex={0} mode="registering" />
      <RegistrationForm event={event} />
    </div>
  );
}

test("409 updates Available seats to 0", async () => {
  let full = false;

  server.use(
    http.get(`https://api.example.com/events/${testEventDetails.id}`, () =>
      HttpResponse.json({
        data: {
          ...testEventDetails,
          availability: { kind: "limited", remaining: full ? 0 : 1 },
        },
        status: 200,
        isSuccess: true,
      }),
    ),
    http.post("https://api.example.com/registrations", () => {
      full = true;
      return HttpResponse.json(
        { status: 409, isSuccess: false, message: "The event is full!" },
        { status: 409 },
      );
    }),
  );

  const user = userEvent.setup();

  render(
    <RegistrationsProvider>
      <TestPage id={testEventDetails.id} />
    </RegistrationsProvider>,
  );

  expect(await screen.findByTestId("available-seats")).toHaveTextContent("1");

  const firstName = screen.getByLabelText(/First name/i);
  await user.click(firstName);
  await user.keyboard("Test");

  const lastName = screen.getByLabelText(/Last name/i);
  await user.click(lastName);
  await user.keyboard("Test");

  const email = screen.getByLabelText(/email/i);
  await user.click(email);
  await user.keyboard("test@test.com");

  const check = screen.getByLabelText(
    "I agree to the event participation terms.",
  );
  await user.click(check);
  await user.click(
    screen.getByRole("button", { name: "Complete registration" }),
  );

  expect(
    await screen.findByText("Sorry, this event is full."),
  ).toBeInTheDocument();

  await waitFor(() =>
    expect(screen.getByTestId("available-seats")).toHaveTextContent("0"),
  );
});
