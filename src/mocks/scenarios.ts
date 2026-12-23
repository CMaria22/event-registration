import { http, HttpResponse } from "msw/http";
import { state } from "./mockState";
import { Registration } from "@/schemas/registration";
import { NewRegistration, newRegistrationSchema } from "@/schemas/api";
//malformed event
export const malformedResponse = http.get(
  "https://api.example.com/events",
  () =>
    HttpResponse.json({
      data: [
        {
          id: "evt-test",
          name: "Test",
          description: "Testing event",
          type: "Workshop",
          date: "tommorow",
          startTime: "09:00",
          location: "Bucharest",
          availability: { kind: "limited", remaining: null },
          fee: 0,
        },
      ],
      status: 200,
      isSuccess: true,
    }),
);

//401
export const unauthorizedResponse = http.get(
  "https://api.example.com/registrations/:id",
  () => {
    return HttpResponse.json(
      { error: "Unauthorized", status: 401, isSuccess: false },
      { status: 401 },
    );
  },
);
//401 cu retry

let registrationsCalls = 0;
const FAIL_UNTIL = 2; // primele 2 cereri = 401 (mount dublu din Strict Mode)

export const unauthorizedThenOkResponse = http.get(
  "https://api.example.com/registrations/:id",
  () => {
    registrationsCalls++;

    if (registrationsCalls <= FAIL_UNTIL) {
      return HttpResponse.json(
        { error: "Unauthorized", status: 401, isSuccess: false },
        { status: 401 },
      );
    }

    return HttpResponse.json({
      data: [
        {
          id: "reg-1",
          id_event: "evt-test",
          id_user: "u1",
          event_name: "Test",
          date: "2027-01-04",
        },
      ],
      status: 200,
      isSuccess: true,
    });
  },
);
//409

export const eventResponse = http.get(
  "https://api.example.com/events/:id",
  () =>
    HttpResponse.json({
      data: {
        id: "evt-test",
        name: "Test",
        description: "Testing event",
        type: "Workshop",
        date: "2027-01-04",
        startTime: "09:00",
        endTime: "12:00",
        location: "Bucharest",
        availability: { kind: "limited", remaining: 5 },
        fee: 0,
      },
      status: 200,
      isSuccess: true,
    }),
);

export const conflictResponse = http.post(
  "https://api.example.com/registrations",
  () => {
    return HttpResponse.json(
      {
        error: "Already registered for this event",
        status: 409,
        isSuccess: false,
        code: "FULL_EVENT"
      },
      {
        status: 409,
      },
    );
  },
);

//422
export const unprocessableRegistrationResponse = http.post(
  "https://api.example.com/registrations",
  () => {
    return HttpResponse.json(
      { error: "Invalid registration data", status: 422, isSuccess: false },
      { status: 422 },
    );
  },
);

//500
export const serverErrorResponse = http.get(
  "https://api.example.com/events",
  () => {
    return HttpResponse.json(
      {
        error: "Internal Server Error",
        status: 500,
        isSuccess: false,
      },
      { status: 500 },
    );
  },
);
//slow response
export const slowResponse = http.get(
  "https://api.example.com/events",
  async () => {
    await new Promise((resolve) => setTimeout(resolve, 5000)); // 5 seconds delay
    return HttpResponse.json(
      { error: "Request timed out", status: 408, isSuccess: false },
      { status: 408 },
    );
  },
);
// invalid json structure
export const invalidJsonResponse = http.get(
  "https://api.example.com/events",
  () => {
    return HttpResponse.json(
      {
        invalidField: "This is not the expected structure",
        status: 200,
        isSuccess: false,
      },
      { status: 200 },
    );
  },
);

export const expiredRegistrationResponse = http.post(
  "https://api.example.com/registrations",
  () => {
    return HttpResponse.json(
      {
        status: 401,
        isSuccess: false,
      },
      { status: 401 },
    );
  },
);
export const fullEventRegistrationResponse = http.post(
  "https://api.example.com/registrations",
  () => {
    return HttpResponse.json(
      {
        status: 409,
        isSuccess: false,
        message: "The event is full!",
        code: "FULL_EVENT"
      },
      { status: 409 },
    );
  },
);

export const fieldErrorsRegistrationResponse = http.post(
  "https://api.example.com/registrations",
  () => {
        const errors = {
          email: "Enter a valid email address.",
        };

      return HttpResponse.json(
        {
          error: "Invalid registration data",
          fields: Object.keys(errors),
          errors,
          status: 422,
          isSuccess: false,
        },
        { status: 422 },
      );
  },
);
export const networkRegistrationResponse = http.post(
  "https://api.example.com/registrations",
  () => {
    return HttpResponse.json(
      {
        status: 500,
        isSuccess: false,
      },
      { status: 500 },
    );
  },
);

export const registrationHandlerTest = http.post(
  "https://api.example.com/registrations",
  async ({ request }) => {
    const body = (await request.json()) as Partial<NewRegistration>;
    const validationResult = newRegistrationSchema.safeParse(body);

    if (!validationResult.success) {
      const errors: Record<string, string> = {};
      for (const issue of validationResult.error.issues) {
        const key = issue.path.filter((p) => p !== "body").join(".");
        if (!(key in errors)) errors[key] = issue.message;
      }
      return HttpResponse.json(
        {
          error: "Invalid registration data",
          fields: Object.keys(errors),
          errors,
          status: 422,
          isSuccess: false,
        },
        { status: 422 },
      );
    }

    const registration = {
      id: `reg-${state.registrations.length + 1}`,
      ...validationResult.data,
    } as Registration;

    state.registrations.push(registration);

    return HttpResponse.json(registration, { status: 201 });
  },
);
export const scenarios = {
  default: [],
  malformedEvents: [malformedResponse],
  serverError: [serverErrorResponse],
  slow: [slowResponse],
  invalidJson: [invalidJsonResponse],
  conflict: [conflictResponse],
  unauthorized: [unauthorizedResponse],
  unauthorizedThenOk: [unauthorizedThenOkResponse],
  unprocessable: [unprocessableRegistrationResponse],
  expiredRegistrationResponse: [expiredRegistrationResponse],
  fullEventRegistrationResponse: [fullEventRegistrationResponse],
  fieldErrorsRegistrationResponse: [fieldErrorsRegistrationResponse],
  networkRegistrationResponse: [networkRegistrationResponse],
};
