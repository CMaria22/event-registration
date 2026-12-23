import { http, HttpResponse } from "msw/http";
import { eventDetails, events, registrations } from "./fixtures";
import { NewRegistration, newRegistrationSchema } from "@/schemas/api";
import { Registration } from "@/schemas/registration";

export const handlers = [
  http.get("https://api.example.com/events", ({ request }) => {
    const url = new URL(request.url);
    const query = (url.searchParams.get("query") ?? "").toLowerCase();
    const category = url.searchParams.get("category") ?? "all";
    const date = url.searchParams.get("date") ?? "anytime";

    const todayStr = new Date().toLocaleDateString("sv-SE");

    const filtered = events.filter((e) => {
      const matchesQuery = e.name.toLowerCase().includes(query);
      const matchesCategory =
        category === "all" || e.type.toLowerCase() === category;
      const matchesDate =
        date === "anytime" ||
        (date === "today" && e.date === todayStr) ||
        (date === "month" && e.date.startsWith(todayStr.slice(0, 7))) ||
        (date === "year" && e.date.startsWith(todayStr.slice(0, 4)));
      return matchesQuery && matchesCategory && matchesDate;
    });

    return HttpResponse.json(
      { data: filtered, status: 200, isSuccess: true },
      { status: 200 },
    );
  }),
  http.get("https://api.example.com/events/:id", ({ params }) => {
    const { id } = params;
    const event = eventDetails.find((e) => e.id === id);
    if (!event) {
      return HttpResponse.json(
        {
          error: "Event not found",
          status: 404,
          isSuccess: false,
        },
        { status: 404 },
      );
    }
    return HttpResponse.json(
      { data: event, status: 200, isSuccess: true },
      { status: 200 },
    );
  }),

  http.get("https://api.example.com/registrations/:id", ({ params }) => {
    const { id } = params;
    const my_registration: Registration[] = registrations.filter(
      (r) => r.id_user === id,
    );
    if (my_registration.length === 0) {
      return HttpResponse.json(
        {
          error: "Registration not found",
          status: 404,
          isSuccess: false,
        },
        { status: 404 },
      );
    }
    return HttpResponse.json(
      {
        data: my_registration,
        status: 200,
        isSuccess: true,
      },
      { status: 200 },
    );
  }),
  http.post("https://api.example.com/registrations", async ({ request }) => {
    const body = (await request.json()) as Partial<NewRegistration>;

    if (!body.id_user) {
      return HttpResponse.json(
        { error: "Unauthorized", status: 401, isSuccess: false },
        { status: 401 },
      );
    }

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

    const data = body as NewRegistration;

    const event = events.find((e) => e.id === data.id_event);
    const detailedEvent = eventDetails.find((e) => e.id === data.id_event);

    if (!event || !detailedEvent) {
      return HttpResponse.json(
        {
          error: "Event not found",
          code: "EVENT_NOT_FOUND",
          status: 404,
          isSuccess: false,
        },
        { status: 404 },
      );
    }

    const alreadyExists = registrations.some(
      (r) => r.id_event === data.id_event && r.id_user === data.id_user,
    );

    if (alreadyExists) {
      return HttpResponse.json(
        {
          error: "Already registered",
          code: "USER_ALREADY_REGISTERED",
          status: 409,
          isSuccess: false,
        },
        { status: 409 },
      );
    }

    if (
      event.availability.kind === "limited" &&
      detailedEvent?.availability.kind === "limited"
    ) {
      if (event.availability.remaining <= 0) {
        return HttpResponse.json(
          {
            error: "Event is full",
            code: "EVENT_FULL",
            status: 409,
            isSuccess: false,
          },
          { status: 409 },
        );
      }
      event.availability.remaining -= 1;
      detailedEvent.availability.remaining -= 1;
    }

    const newRegistration: Registration = {
      id: `regi-${registrations.length + 1}`,
      ...data,
    };

    registrations.push(newRegistration);

    return HttpResponse.json(
      { data: newRegistration, status: 201, isSuccess: true },
      { status: 201 },
    );
  }),
  
  http.delete("https://api.example.com/registrations/:id", ({ params }) => {
    const index = registrations.findIndex((r) => r.id === params.id);
    if (index === -1) {
      return HttpResponse.json(
        { error: "Registration not found", status: 404, isSuccess: false },
        { status: 404 },
      );
    }

    const [removed] = registrations.splice(index, 1);

    const availabilities = new Set(
      [
        events.find((e) => e.id === removed.id_event),
        eventDetails.find((e) => e.id === removed.id_event),
      ].map((e) => e?.availability),
    );
    for (const availability of availabilities) {
      if (availability?.kind === "limited") availability.remaining += 1;
    }

    return HttpResponse.json(
      { data: { id: removed.id }, status: 200, isSuccess: true },
      { status: 200 },
    );
  }),
];
