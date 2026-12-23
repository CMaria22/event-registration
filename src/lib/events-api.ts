import {
  EventDetails,
  EventDetailsResponseSchema,
  EventFilterValues,
} from "@/schemas/event";
import { events } from "@/mocks/fixtures";

import { EventsResponseSchema, type Event } from "@/schemas/event";
import {
  CreateRegistrationResponseSchema,
  DeleteRegistrationResponseSchema,
  DeleteResponse,
  Registration,
  RegistrationsResponseSchema,
} from "@/schemas/registration";

export class ApiError extends Error {
  readonly status: number;
  code: string | undefined;

  constructor(
    status: number,
    message?: string,
    public body?: unknown,
    code?:string,
  ) {
    super(message ?? `Request failed with status ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.body=body;
    this.code = code;
  }
}

export async function getEvents(): Promise<Event[]> {
  const response = await fetch("https://api.example.com/events");
  const json = await response.json();
  const parsed = EventsResponseSchema.safeParse(json);
  if (!parsed.success) {
    throw new ApiError(
      response.status,
      `Invalid response format (${response.status})`,
    );
  }

  if (parsed.data.isSuccess === false) {
    throw new ApiError(
      parsed.data.status,
      `${parsed.data.error} (${parsed.data.status})`,
    );
  }

  return parsed.data.data;
}

export async function getEventById(id: string): Promise<EventDetails> {
  const response = await fetch(`https://api.example.com/events/${id}`);
  const json = await response.json();
  const parsed = EventDetailsResponseSchema.safeParse(json);
  if (!parsed.success) {
    throw new ApiError(
      response.status,
      `Invalid response format (${response.status})`,
    );
  }

  if (parsed.data.isSuccess === false) {
    throw new ApiError(
      parsed.data.status,
      `${parsed.data.error} (${parsed.data.status})`,
    );
  }

  return parsed.data.data;
}

export async function getMyRegistrations(
  user_id: string,
): Promise<Registration[]> {
  const response = await fetch(
    `https://api.example.com/registrations/${user_id}`,
  );
  const json = await response.json();
  const parsed = RegistrationsResponseSchema.safeParse(json);
  if (!parsed.success) {
    throw new ApiError(
      response.status,
      `Invalid response format (${response.status})`,
    );
  }

  if (parsed.data.isSuccess === false) {
    throw new ApiError(
      parsed.data.status,
      `${parsed.data.error} (${parsed.data.status})`,
    );
  }

  return parsed.data.data;
}

export async function createRegistration(registration: {
  id_event: string;
  id_user:string;
  event_name: string;
  event_date:string;
  date: string;
  body?: {
    firstName: string;
    lastName: string;
    email: string;
    attendance: string;
    agreed: boolean;
    notes?: string;
  }
}): Promise<Registration> {
  const response = await fetch("https://api.example.com/registrations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(registration),
  });

  const json = await response.json().catch(() => undefined);

  if (!response.ok) {
    const message =
      (json as { error?: string } | undefined)?.error ??
      `Request failed (${response.status})`;
    throw new ApiError(response.status, message, json, json.code);
  }

  const parsed = CreateRegistrationResponseSchema.safeParse(json);
  if (!parsed.success) {
    throw new ApiError(
      response.status,
      `Invalid response format (${response.status})`,
    );
  }
  if (parsed.data.isSuccess === false) {
    throw new ApiError(
      response.status,
      `${parsed.data.error} (${parsed.data.status})`,
      json,
    );
  }
  return parsed.data.data;
}

export async function deleteRegistration(id: string): Promise<DeleteResponse> {
  const response = await fetch(`https://api.example.com/registrations/${id}`, {
    method: "DELETE",
  });
  const json = await response.json();
  const parsed = DeleteRegistrationResponseSchema.safeParse(json);
  if (!parsed.success) {
    throw new ApiError(
      response.status,
      `Invalid response format (${response.status})`,
    );
  }
  if (parsed.data.isSuccess === false) {
    throw new ApiError(
      parsed.data.status,
      `${parsed.data.error} (${parsed.data.status})`,
    );
  }
  return parsed.data.data;
}

export async function getEventsFiltered(
  filters: EventFilterValues,
): Promise<Event[]> {
  const params = new URLSearchParams(filters);
  const response = await fetch(
    `https://api.example.com/events?${params.toString()}`,
  );
  const json = await response.json();
  const parsed = EventsResponseSchema.safeParse(json);
  if (!parsed.success) {
    throw new ApiError(
      response.status,
      `Invalid response format (${response.status})`,
    );
  }

  if (parsed.data.isSuccess === false) {
    throw new ApiError(
      parsed.data.status,
      `${parsed.data.error} (${parsed.data.status})`,
    );
  }
  console.log(parsed.data.data[0].date);
  return parsed.data.data;
}

export async function getInitialEvents(): Promise<Event[]> {
  return events;
}
