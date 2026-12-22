import RegistrationForm from "@/components/registration-page/RegistrationForm";
import { EventDetails } from "@/schemas/event";
import { render, screen, waitFor } from "@testing-library/react";
import { test, expect, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { server } from "@/mocks/server";
import { delay, http, HttpResponse } from "msw";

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

export const testEventDetails: EventDetails = {
  id: "evt-001",
  name: "React & TypeScript Workshop",
  description:
    "Un workshop practic despre construirea de aplicații React tipizate.",
  type: "Workshop",
  date: "2026-12-20",
  startTime: "10:00",
  endTime: "16:00",
  location: "Iași, Palas Business Center, Sala 3",
  availability: { kind: "limited", remaining: 12 },
  fee: 150,
  fixedLocation: "Palas Business Center, Etaj 2, Sala 3",
  detailedDescription:
    "Pe parcursul unei zile vei construi de la zero o aplicație React cu TypeScript, " +
    "formulare validate cu react-hook-form și zod, și vei învăța cum să structurezi " +
    "un proiect scalabil. Se recomandă cunoștințe de bază de JavaScript.",
  skillsDeveloped: [
    "React Hooks",
    "TypeScript",
    "Validare cu Zod",
    "Formulare cu react-hook-form",
  ],
};
test("Enter 101 characters in Notes", async () => {
  const user = userEvent.setup();
  render(<RegistrationForm event={testEventDetails} />);
  const notes = screen.getByLabelText(/notes/i);
  await user.click(notes);
  await user.keyboard("{a>101/}");
  const button = screen.getByRole("button", { name: "Complete registration" });
  await user.click(button);
  expect(
    screen.getByText("Notes must be less than 100 characters"),
  ).toBeInTheDocument();
});



test("MSW returns 500", async () => {
  server.use(
    http.post("https://api.example.com/registrations", async () => {
      return HttpResponse.json(
        {
          status: 500,
          isSuccess: false,
        },
        { status: 500 },
      );
    }),
  );
  const user = userEvent.setup();
  render(<RegistrationForm event={testEventDetails} />);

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
  const button = screen.getByRole("button", { name: "Complete registration" });
  await user.click(button);
  expect(
    await screen.findByText("Something went wrong. Your details are saved."),
  ).toBeInTheDocument();
  expect(
    await screen.findByRole("button", {name: "Retry"}),
  ).toBeInTheDocument();
  expect(firstName).toHaveValue("Test");
  expect(lastName).toHaveValue("Test");
  expect(email).toHaveValue("test@test.com");
  expect(check).toBeChecked();
});

test("Double-click Register", async () => {
    let calls = 0;
  server.use(
    http.post("https://api.example.com/registrations", async () => {
      calls++;
      await delay("infinite");
      return HttpResponse.json({}, { status: 201 });
    }),
  );
  const user = userEvent.setup();
  render(<RegistrationForm event={testEventDetails} />);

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
  const button = screen.getByRole("button", { name: "Complete registration" });
  await user.dblClick(button);
  await waitFor(() => expect(calls).toBe(1));

  
  await new Promise((r) => setTimeout(r, 700));
  expect(calls).toBe(1);
});


test("MSW returns 422 for email", async () => {
  server.use(
    http.post("https://api.example.com/registrations", () =>
      HttpResponse.json(
        { errors: { email: "Email is already registered" } },
        { status: 422 },
      ),
    ),
  );
  const user = userEvent.setup();
  render(<RegistrationForm event={testEventDetails} />);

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
  const button = screen.getByRole("button", { name: "Complete registration" });
  await user.click(button);
  expect(
    await screen.findByText("Email is already registered"),
  ).toBeInTheDocument();
  expect(email).toHaveValue("test@test.com");
  expect(email).toHaveFocus();
});


test("Submit with the terms box unticked", async () => {
  let calls = 0;
  server.use(
    http.post("https://api.example.com/registrations", async () => {
      calls++;
      await delay("infinite");
      return HttpResponse.json({}, { status: 201 });
    }),
  );
  const user = userEvent.setup();
  render(<RegistrationForm event={testEventDetails} />);

  const firstName = screen.getByLabelText(/First name/i);
  await user.click(firstName);
  await user.keyboard("Test");

  const lastName = screen.getByLabelText(/Last name/i);
  await user.click(lastName);
  await user.keyboard("Test");

  const email = screen.getByLabelText(/email/i);
  await user.click(email);
  await user.keyboard("test@test.com");

  //didn't check the agreement checkbutton


  const button = screen.getByRole("button", { name: "Complete registration" });
  await user.click(button);
  await waitFor(() => expect(calls).toBe(0));

  await new Promise((r) => setTimeout(r, 700));
  expect(calls).toBe(0);

  expect(
    await screen.findByText("You need to agree the terms and conditions"),
  ).toBeInTheDocument();
});

test("Use only keyboard", async () => {
    server.use(
      http.post("https://api.example.com/registrations", () =>
        HttpResponse.json(
          {
            data: {
      id: "reg-1",
      id_event: testEventDetails.id,
      event_name: testEventDetails.name,
      event_date: testEventDetails.date,
      id_user: "user-id-1",
      date: new Date().toISOString(),
      body: {
        firstName: "Test",
        lastName: "Test",
        email: "test@test.com",
        attendance: "Online",
        agreed: true,
        notes: "",
      }},
            status: 201,
            isSuccess: true,
          },
          { status: 201 },
        ),
      ),
    );
  const user = userEvent.setup();
  render(<RegistrationForm event={testEventDetails} />);

  await user.tab();
  await user.keyboard("Test");

  await user.tab(); 
  await user.keyboard("Test");
  await user.tab();
  await user.keyboard("test@test.com");
  await user.tab(); 
  await user.tab(); 
  await user.tab(); 
  await user.keyboard(" "); 
  await user.tab();
  await user.keyboard("{Enter}"); 

  expect(await screen.findByText("Registration complete!")).toBeInTheDocument();
});