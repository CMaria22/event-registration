"use client";

import { DescriptionSection } from "@/components/events-details/DescriptionSection";
import NameHero from "@/components/events-details/NameHero";
import { RegisterSection } from "@/components/events-details/RegisterSection";
import { createRegistration, getEventById } from "@/lib/events-api";
import { EventDetails } from "@/schemas/event";
import { use, useEffect, useState } from "react";



export default function EventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [event, setEvent] = useState<EventDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  //const [registrationSuccessMessage, setRegistrationSuccess] = useState("");
  //const [registrationErrorMessage, setRegistrationError] = useState("");
  useEffect(() => {
    const loadEvent = async () => {
      try {
        const res = await getEventById(id);
        setEvent(res);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "An unknown error occurred",
        );
      } finally {
        setLoading(false);
      }
    };
    loadEvent();
  }, [id]);
  /*
  const handleRegister = async () => {
    if (!event) return;
    const registration = {
      id_event: event.id,
      id_user: "user-id-1", // Replace with the actual user ID
      event_name: event.name,
      date: new Date().toISOString(),
    };
    try {
      await createRegistration(registration);
      setRegistrationSuccess("Registration successful!");
      setRegistrationError("");
    } catch (err) {
      setRegistrationError(
        err instanceof Error ? err.message : "An unknown error occurred",
      );
      setRegistrationSuccess("");
    }
  };8*/

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error}</p>;
  if (!event) return null;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 p-6 lg:flex-row lg:gap-6">
      <div className="flex flex-1 flex-col gap-6">
        <NameHero name={event.name} />
        <DescriptionSection
          detailedDescription={event.detailedDescription}
          skillsDeveloped={event.skillsDeveloped}
        />
      </div>
      <RegisterSection event={event} />
    </div>
  );
}

